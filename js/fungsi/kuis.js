/* =====================================================================
   7. LEMBAR SOAL (dari ringkasan dokumen, topik materi, atau kesalahan)
   Tampilan seperti lembar ujian: soal bernomor, opsi A-D, tanpa chat dan tanpa sesi.
   ===================================================================== */

let quizRun = null;

const normTopic = t => String(t || '').toLowerCase().replace(/\s*(?:atau|\/)\s*/g, '|');

function qcol(p) {
    return p >= 70 ? '#059669' : p >= 40 ? '#d97706' : '#dc2626';
}

function subjectOfTopic(t) {
    const n = normTopic(t);

    if (mathTopics.some(x => normTopic(x) === n))
        return 'Matematika';
    /* Bahasa Indonesia: segera hadir, tidak dipakai untuk latihan */

    return null;
}
/* ---- parser JSON longgar (tahan pagar kode, koma berlebih, JSON terpotong) ---- */

function parseLooseJson(raw) {
    const t = String(raw || '').replace(/`{2,}\s*(?:json)?/gi, '\n');

    const a = t.indexOf('{'), b = t.lastIndexOf('}');

    if (a < 0 || b <= a)
        return null;

    const s = t.slice(a, b + 1);

    const rest = (t.slice(0, a) + ' ' + t.slice(b + 1)).replace(/`+/g, '').trim();

    let cur = s;

    for (let i = 0; i < 10; i++) {
        for (const v of [cur, cur + ']}', cur + '}]}']) {
            try {
                return { obj: JSON.parse(v.replace(/,\s*([}\]])/g, '$1')), rest };
            }
            catch (e) {
            }
        }

        const cutAt = cur.lastIndexOf('}', cur.length - 2);

        if (cutAt <= 0)
            break;

        cur = cur.slice(0, cutAt + 1);
    }

    return null;
}

function normQuestion(q) {
    if (!q || !q.question || !Array.isArray(q.options) || q.options.length < 2)
        return null;

    const strip = o => String(o).trim().replace(/^\(?[A-Ha-h][\)\.\:]\s*/, '').trim();

    const raw = q.options.map(o => texToText(String(o)).trim());

    const opts = raw.map(strip);

    const c = q.correct ?? q.answer ?? q.jawaban ?? q.correct_answer;

    let idx = -1;

    if (typeof c === 'number')
        idx = (c >= 0 && c < raw.length) ? c : ((c - 1 >= 0 && c - 1 < raw.length) ? c - 1 : -1);
    else if (c != null) {
        const cs = texToText(String(c)).trim();

        const m = cs.match(/^\(?([A-Ha-h])(?:[\)\.\:]|$)/);

        if (m)
            idx = 'ABCDEFGH'.indexOf(m[1].toUpperCase());

        if (idx < 0 || idx >= raw.length) {
            const t = strip(cs).toLowerCase();

            idx = opts.findIndex(o => o.toLowerCase() === t);

            if (idx < 0 && t.length > 1)
                idx = opts.findIndex(o => o.toLowerCase().includes(t) || t.includes(o.toLowerCase()));
        }
    }

    if (idx < 0 || idx >= raw.length || !opts[idx])
        return null;

    const correct = opts[idx];

    const seen = new Set(), options = [];

    opts.forEach(o => {
        const k = o.toLowerCase();

        if (o && !seen.has(k)) {
            seen.add(k);
            options.push(o);
        }
    });

    if (options.length < 2)
        return null;

    return {
        topic: String(q.topic || 'Umum'),
        question: texToText(String(q.question)).trim(),
        options: shuffle(options),
        correct,
        explanation: texToText(String(q.explanation || q.pembahasan || '')),
        answered: null
    };
}

function parseQuizArray(raw) {
    const r = parseLooseJson(raw);

    if (!r)
        return null;

    const arr = Array.isArray(r.obj) ? r.obj : (r.obj.questions || r.obj.soal || (r.obj.question ? [r.obj] : null));

    return Array.isArray(arr) ? arr : null;
}
/* ---- poin ringkasan: satu poin = satu soal ---- */

function extractPoints(summary) {
    const out = [], seen = new Set();

    String(summary || '').split('\n').forEach(raw => {
        let l = texToText(raw).replace(/\*\*/g, '').replace(/`/g, '').replace(/^\s*#{1,6}\s+/, '').replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();

        l = l.replace(/^(?:gambaran umum|ringkasan|poin penting|kesimpulan|inti)\s*:\s*/i, '').trim();

        if (l.length < 15)
            return;

        if (/:\s*$/.test(l))
            return; // judul bagian

        if (/\?\s*$/.test(l))
            return; // pertanyaan refleksi

        if (/^(?:pertanyaan refleksi|refleksi)\b/i.test(l))
            return;

        const k = l.toLowerCase();

        if (seen.has(k))
            return;

        seen.add(k);
        out.push(l);
    });

    if (!out.length && String(summary || '').trim())
        out.push(String(summary).trim().slice(0, 300));

    return out;
}
/* ---- penyusun soal offline per poin (isian rumpang) ---- */

const STOPW = new Set([
    'dengan',
    'untuk',
    'dalam',
    'adalah',
    'merupakan',
    'karena',
    'sehingga',
    'dapat',
    'tersebut',
    'antara',
    'sebagai',
    'secara',
    'lebih',
    'sangat',
    'bahwa',
    'mereka',
    'sedangkan',
    'namun',
    'tetapi',
    'setelah',
    'sebelum',
    'ketika',
    'berbagai',
    'banyak',
    'beberapa',
    'semua',
    'setiap',
    'dilakukan',
    'digunakan',
    'memiliki',
    'menjadi',
    'terdapat',
    'hanya',
    'harus',
    'sudah',
    'serta',
    'tentang',
    'melalui',
    'seperti'
]);

function contentWords(t) {
    return (String(t).match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\-]{4,}/g) || []).filter(w => !STOPW.has(w.toLowerCase()));
}

function localPointQuestion(point, all) {
    const mine = contentWords(point), mineSet = new Set(mine.map(w => w.toLowerCase()));

    const key = mine.slice().sort((a, b) => b.length - a.length)[0];

    const pool = Array.from(new Set(all.flatMap(contentWords).map(w => w.toLowerCase()).filter(w => !mineSet.has(w))));

    if (key && pool.length >= 3) {
        const cap = k => (w => (key[0] !== key[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w))(k);

        const wrong = pool.sort((a, b) => Math.abs(a.length - key.length) - Math.abs(b.length - key.length)).slice(0, 8);

        const picked = shuffle(wrong).slice(0, 3).map(cap);

        return {
            question: 'Lengkapi pernyataan berikut sesuai materi:\n“' + point.replace(key, '_____') + '”',
            options: shuffle([key, ...picked]),
            correct: key,
            explanation: 'Pernyataan lengkapnya: “' + point + '”',
            answered: null
        };
    }

    return {
        question: 'Benar atau salah? Pernyataan berikut sesuai dengan materi:\n“' + point + '”',
        options: ['Benar', 'Salah'],
        correct: 'Benar',
        explanation: 'Pernyataan tersebut memang terdapat pada materi.',
        answered: null
    };
}
/* ---- penyusun soal dari rangkuman: tepat satu soal untuk setiap poin ---- */

async function generateDocQuestions(d) {
    const pts = extractPoints(d.summary), byNo = {};

    const ask = async (nums) => {
        const list = nums.map(n => n + '. ' + pts[n - 1]).join('\n');

        const sys = 'Kamu penyusun soal ujian untuk siswa SMP. Ubah daftar poin materi menjadi soal pilihan ganda. ATURAN: buat TEPAT satu soal untuk setiap poin, nomor soal sama dengan nomor poin; soal harus menguji isi poinnya dan dapat dijawab dari materi; tepat 4 opsi berbeda tanpa awalan huruf; hanya satu opsi benar; field "correct" berisi teks lengkap salah satu opsi (bukan huruf); beri pembahasan singkat. Balas HANYA satu blok JSON valid: {"questions":[{"no":1,"question":"","options":["","","",""],"correct":"","explanation":""}]}. Tulis rumus dengan teks biasa, jangan memakai LaTeX.';

        const user = 'JUDUL DOKUMEN: ' + d.title + '\nPOIN MATERI:\n' + list + '\n\nBuat ' + nums.length + ' soal, satu untuk setiap poin di atas.' + (d.src ? '\n\nKONTEKS TAMBAHAN (untuk membuat pilihan pengecoh yang masuk akal):\n' + String(d.src).slice(0, 2000) : '');

        const raw = await chatWithAI(null, {
            model: appState.settings.aiModel,
            messages: [
                { role: 'system', content: sys },
                { role: 'user', content: user }
            ]
        });

        (parseQuizArray(raw) || []).forEach((q, i) => {
            const nq = normQuestion(q);

            if (!nq)
                return;

            let no = parseInt(q.no ?? q.nomor ?? q.point, 10);

            if (!nums.includes(no) || byNo[no])
                no = nums[i];

            if (no && !byNo[no])
                byNo[no] = nq;
        });
    };

    let offline = false;

    try {
        await ask(pts.map((_, i) => i + 1));
    }
    catch (e) {
        offline = true;
    }

    if (!offline) {
        const miss = pts.map((_, i) => i + 1).filter(n => !byNo[n]);

        if (miss.length) {
            try {
                await ask(miss);
            }
            catch (e) {
            }
        }
    }

    const short = String(d.title || 'Dokumen').slice(0, 28);

    const questions = pts.map((p, i) => {
        const q = byNo[i + 1] || localPointQuestion(p, pts);

        q.topic = 'Dokumen: ' + short;
        q.label = 'Poin ' + (i + 1);
        q.point = p;
        q.image = null;
        q.answered = null;

        return q;
    });

    return { questions, offline };
}
/* ---- soal dari bank (topik materi & latihan ulang kesalahan) ---- */

function bankQuiz(subject, topic, n) {
    const all = getBank().filter(q => q.subject === subject && q.type !== 'double_choice');

    let pool = topic ? all.filter(q => normTopic(q.topic) === normTopic(topic)) : all;

    if (!pool.length)
        pool = all;

    pool = shuffle(pool);

    const img = pool.filter(q => q.image), plain = pool.filter(q => !q.image), k = Math.min(img.length, Math.round(n / 3));

    return shuffle([...img.slice(0, k), ...plain.slice(0, n - k)]).slice(0, n).map(q => ({
        topic: q.topic,
        label: q.topic,
        question: q.question,
        options: q.options.slice(),
        correct: q.correct,
        explanation: q.explanation || '',
        image: q.image || null,
        answered: null
    }));
}

function buildMistakeQuiz() {
    const seen = [], tp = [];

    for (let i = appState.mistakes.length - 1; i >= 0 && tp.length < 3; i--) {
        const t = appState.mistakes[i].topic, s = subjectOfTopic(t);

        if (s && !seen.includes(normTopic(t))) {
            seen.push(normTopic(t));
            tp.push([s, t]);
        }
    }

    if (!tp.length)
        return bankQuiz('Matematika', null, 5);

    const per = Math.ceil(5 / tp.length);

    return shuffle(tp.flatMap(([s, t]) => bankQuiz(s, t, per))).slice(0, 5);
}
/* ---- memulai sebuah lembar soal ---- */

function startQuiz(p) {
    const run = {
        token: rid('q'),
        kind: p.kind,
        loading: true,
        questions: null,
        finished: false,
        back: 'practice',
        backLabel: 'Kembali',
        title: '',
        sub: '',
        n: 5,
        loadLabel: 'Menyusun soal',
        docId: null,
        subject: p.subject || null,
        topic: p.topic || null,
        error: ''
    };

    quizRun = run;

    const finishLoad = qs => {
        if (quizRun !== run)
            return;

        run.questions = qs;
        run.loading = false;

        if (router.current === 'quiz')
            paintQuiz();
    };

    if (p.kind === 'doc') {
        const d = appState.pdfSummaries.find(x => x.id === p.id);

        run.back = 'pdfsummarizer';
        run.backLabel = 'Kembali ke Perangkum';

        if (!d) {
            run.loading = false;
            run.questions = [];
            run.error = 'Dokumen tidak ditemukan.';
            return;
        }

        const n = extractPoints(d.summary).length;

        run.docId = d.id;
        run.title = d.title;
        run.n = n;

        run.sub = n + ' soal · satu soal untuk setiap poin ringkasan';

        run.loadLabel = 'Menyusun ' + n + ' soal dari rangkuman';

        if (d.quiz && d.quiz.questions && d.quiz.questions.length && !p.regen) {
            run.finished = !!d.quiz.finished;
            run.questions = d.quiz.questions;
            run.loading = false;
            return;
        }

        generateDocQuestions(d).then(res => {
            d.quiz = { questions: res.questions, createdAt: Date.now(), finished: false };
            saveState();

            if (res.offline)
                toast('Soal disusun langsung dari isi rangkuman.', 'info', 4000);

            finishLoad(d.quiz.questions);
        }).catch(e => {
            if (quizRun === run) {
                run.loading = false;
                run.questions = [];
                run.error = 'Soal gagal disusun. Coba lagi.';

                if (router.current === 'quiz')
                    paintQuiz();
            }
        });

        return;
    }

    if (p.kind === 'topic') {
        run.back = 'modules';
        run.backLabel = 'Kembali ke Materi';
        run.title = p.topic;
        run.sub = p.subject + ' · 5 soal';

        run.loadLabel = 'Menyusun soal ' + p.topic;

        setTimeout(() => finishLoad(bankQuiz(p.subject, p.topic, 5)), 600);

        return;
    }

    run.back = 'dashboard';
    run.backLabel = 'Kembali ke Ringkasan';
    run.title = 'Latihan Ulang dari Kesalahan';
    run.sub = '5 soal sesuai topik yang paling sering salah';

    run.loadLabel = 'Menyusun soal latihan ulang';

    if (!appState.mistakes.length) {
        run.loading = false;
        run.questions = [];
        run.error = 'Belum ada kesalahan tercatat. Kerjakan tes terlebih dahulu untuk mendapatkan soal latihan ulang.';
        return;
    }

    setTimeout(() => finishLoad(buildMistakeQuiz()), 600);
}






function paintQuiz() {
    const root = document.getElementById('quiz-root'), r = quizRun;

    if (!root || !r)
        return;

    if (r.loading) {
        root.innerHTML = `<div class="flex-1 bg-slate-50 py-6 px-4 sm:px-6 lg:px-8">${quizLoadingHtml(r.loadLabel)}</div>`;
        return;
    }

    if (!r.questions || !r.questions.length) {
        root.innerHTML = `<div class="flex-1 flex items-center justify-center py-12 px-4"><div class="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center"><p class="font-bold text-slate-900">${esc(r.error || 'Belum ada soal untuk ditampilkan.')}</p><button onclick="router.navigate('${r.back}')" class="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm smooth-trans">${esc(r.backLabel)}</button></div></div>`;

        return;
    }

    root.innerHTML = `<div class="flex-1 bg-slate-50 py-6 px-4 sm:px-6 lg:px-8 animate-fade-in"><div class="max-w-3xl w-full mx-auto space-y-5">
                <div id="quiz-head" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">${quizHeadHtml()}</div>
                <div id="quiz-sheet" class="space-y-4">${r.questions.map((_, i) => qCardHtml(i)).join('')}</div>
                <div id="quiz-result-slot"></div>
            </div></div>`;

    paintQuizResult(false);
    icons();
}

function paintQuizResult(scroll) {
    const slot = document.getElementById('quiz-result-slot');

    if (!slot || !quizRun || !quizRun.questions)
        return;

    const done = quizRun.questions.every(q => q.answered !== null);

    slot.innerHTML = done ? quizResultHtml() : '';

    icons();

    if (done && scroll)
        slot.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'center'
        });
}

function answerQuizQ(i, oi) {
    const r = quizRun;

    if (!r || !r.questions)
        return;

    const q = r.questions[i];

    if (!q || q.answered !== null)
        return;

    q.answered = oi;

    const ok = q.options[oi] === q.correct;

    recordAnswer(q.topic, ok);

    if (!ok)
        appState.mistakes.push({
            id: rid('mis'),
            question: q.question,
            userAnswer: q.options[oi],
            correctAnswer: q.correct,
            topic: q.topic,
            explanation: q.explanation,
            date: new Date().toLocaleDateString('id-ID'),
            ts: Date.now(),
            options: Array.isArray(q.options) ? q.options.slice() : undefined,
            img: q.image && JSON.stringify(q.image).length <= 4000 ? q.image : undefined,
            noImg: !!(q.image && JSON.stringify(q.image).length > 4000)
        });

    const all = r.questions.every(x => x.answered !== null);

    if (all && !r.finished) {
        r.finished = true;
        appState.stats.completedSessions += 1;

        if (r.docId) {
            const d = appState.pdfSummaries.find(x => x.id === r.docId);

            if (d && d.quiz) {
                d.quiz.finished = true;
                d.quiz.score = r.questions.filter(x => x.options[x.answered] === x.correct).length;
            }
        }
    }

    saveState();
    publishScore();

    const el = document.getElementById('qq-' + i);

    if (el)
        el.outerHTML = qCardHtml(i);

    const head = document.getElementById('quiz-head');

    if (head)
        head.innerHTML = quizHeadHtml();

    paintQuizResult(true);

    icons();
}

function resetQuiz() {
    const r = quizRun;

    if (!r || !r.questions)
        return;

    r.questions.forEach(q => {
        q.answered = null;

        if (!(q.options.includes('Benar') && q.options.includes('Salah')))
            q.options = shuffle(q.options);
    });

    r.finished = false;

    if (r.docId) {
        const d = appState.pdfSummaries.find(x => x.id === r.docId);

        if (d && d.quiz) {
            d.quiz.finished = false;
            delete d.quiz.score;
        }
    }

    saveState();
    paintQuiz();
    window.scrollTo(0, 0);
}
