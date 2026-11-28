/* =====================================================================
   AI CHAT (rewind.js + model kustom DigiAi, diadaptasi untuk browser)
   Catatan: endpoint ini harus mengizinkan CORS dari asal halamanmu.
   Jika diblokir browser, AI Agent otomatis memakai mode offline lokal.
   Untuk produksi, panggil API lewat server/proxy milikmu sendiri agar kunci tidak terbuka di sisi klien.
   ===================================================================== */

const AI_API = 'https://api.rewind.ai/v1/chat/completions';
// DigiAi = model kustom (prompt khusus agen belajar) yang berjalan di atas qwen.
// Model lain dari rewind.js dipakai "polos" + prompt tutor TKA yang sama.

const AI_MODELS = [
    'DigiAi',
    'qwen/qwen-2.5-7b-instruct',
    'z-ai/glm-4.7-flash',
    'meta-llama/llama-4-scout',
    'x-ai/grok-4.20',
    'nvidia/nemotron-3-ultra-550b-a55b'
];

const AI_MODEL_LABELS = {
    'DigiAi': 'DigiAi (Agen Belajar)',
    'qwen/qwen-2.5-7b-instruct': 'Qwen 2.5 7B',
    'z-ai/glm-4.7-flash': 'GLM 4.7 Flash',
    'meta-llama/llama-4-scout': 'Llama 4 Scout',
    'x-ai/grok-4.20': 'Grok 4.20',
    'nvidia/nemotron-3-ultra-550b-a55b': 'Nemotron 3 Ultra'
};

const AGENT_AI = {
    model: 'qwen/qwen-2.5-7b-instruct',
    prompt: `MODE DigiAi: kamu bertindak sebagai agen belajar proaktif. Setiap kali membalas: (1) baca data siswa dan tentukan SATU topik prioritas, (2) beri rencana belajar singkat 3 langkah (konsep, contoh, latihan), (3) tawarkan soal latihan berikutnya yang tingkat kesulitannya disesuaikan dengan akurasi siswa (di bawah 40% mulai dari dasar, 40-70% menengah, di atas 70% tantangan). Saat membimbing soal, beri petunjuk bertahap, bukan jawaban akhir. Saat diminta soal, patuhi aturan format JSON.`
};
// Provider mentah rewind (OpenAI-style messages + stream SSE), diadaptasi dari rewind.js

async function rawAskAI(messages, model) {
    const ctrl = new AbortController();

    const timer = setTimeout(() => ctrl.abort(), 60000);

    try {
        const response = await fetch(AI_API, {
            method: 'POST',
            signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages, model, stream: true })
        });

        if (!response.ok)
            return { status: false, code: response.status, error: await response.text() };

        const reader = response.body.getReader();

        const decoder = new TextDecoder();

        let buffer = '', fullText = '';

        while (true) {
            const { value, done } = await reader.read();

            if (done)
                break;

            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split('\n');

            buffer = lines.pop() || '';

            for (const rawLine of lines) {
                const line = rawLine.trim();

                if (!line || line === 'data: [DONE]')
                    continue;

                if (line.startsWith('data: ')) {
                    try {
                        fullText += JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || '';
                    }
                    catch (e) {
                    }
                }
            }
        }

        if (!fullText.trim())
            return {
                status: false,
                code: 502,
                error: 'AI tidak memberi balasan (stream kosong).'
            };

        return { status: true, code: response.status, answer: fullText.trim() };
    }
    catch (e) {
        return { status: false, code: 0, error: e.message };
    }
    finally {
        clearTimeout(timer);
    }
}
// Antarmuka tetap: chatWithAI(question, { model, messages })

async function chatWithAI(question, { model = AI_MODELS[0], messages = null } = {}) {
    if (!question && !messages)
        throw new Error('Question is required.');

    if (!AI_MODELS.includes(model))
        model = 'DigiAi';

    const realModel = model === 'DigiAi' ? AGENT_AI.model : model;

    const msgs = messages || [
        { role: 'user', content: question }
    ];

    const r = await rawAskAI(msgs, realModel);

    if (!r.status)
        throw new Error(`Chat request failed: ${r.error || r.code}`);

    return r.answer;
}
/* =====================================================================
   PERANGKUM AI: Nexray Claude (GET https://api.nexray.eu.cc/ai/claude?text=...)
   Dipakai khusus untuk Perangkum PDF (ringkasan + diagram). Fitur AI lain tetap memakai chatWithAI.
   ===================================================================== */

const NEXRAY_API = 'https://api.nexray.eu.cc/ai/claude';

function nexrayPickText(d) {
    if (d == null)
        return '';

    if (typeof d === 'string')
        return d;

    for (const k of ['result', 'answer', 'response', 'message', 'text', 'content', 'data', 'output', 'reply']) {
        if (d[k] != null) {
            const v = nexrayPickText(d[k]);

            if (v && v.trim())
                return v;
        }
    }

    return '';
}

async function nexrayAsk(prompt) {
    const ctrl = new AbortController();

    const timer = setTimeout(() => ctrl.abort(), 60000);

    try {
        const res = await fetch(NEXRAY_API + '?text=' + encodeURIComponent(prompt), {
            method: 'GET',
            signal: ctrl.signal
        });

        const raw = await res.text();

        if (!res.ok)
            throw new Error('Nexray HTTP ' + res.status);

        let out = raw;

        try {
            out = nexrayPickText(JSON.parse(raw));
        }
        catch (e) {
        }

        out = String(out || '').replace(/\s*[\u2022\u25CF\u25AA\u2023]\s*/g, '\n- ').trim();

        if (!out)
            throw new Error('Nexray tidak memberi balasan.');

        if (out.length < 400 && /(mohon|silakan|silahkan|tolong)\s+(berikan|kirim|sertakan|lampirkan|masukkan)|belum\s+(ada|menerima|melihat)|tidak\s+ada\s+(teks|dokumen)/i.test(out))
            throw new Error('Nexray tidak menerima teks dokumen.');

        if (/^\s*(terjemahan|translation)\b/i.test(out) || /\bDOCUMENT\s*:/.test(out))
            throw new Error('Nexray menerjemahkan, bukan merangkum.');

        return out;
    }
    finally {
        clearTimeout(timer);
    }
}
