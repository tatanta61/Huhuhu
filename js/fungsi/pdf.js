/* =====================================================================
   10. PERANGKUM PDF AI
   ===================================================================== */


let pdfLoadedName = '';

async function loadPdfFile(input) {
    const f = input.files && input.files[0];

    if (!f)
        return;

    const label = document.getElementById('pdf-file-label'), area = document.getElementById('pdf-text-input');

    label.innerText = 'Membaca ' + f.name + '...';

    try {
        let text = '';

        if (/\.txt$/i.test(f.name))
            text = await f.text();
        else {
            pdfjsLib.GlobalWorkerOptions.workerSrc = window.GZ_VENDOR && window.GZ_VENDOR.pdfWorker ? 'vendor/pdf.worker.min.js' : 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

            const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;

            const lim = Math.min(pdf.numPages, 300);

            for (let p = 1; p <= lim; p++) {
                label.innerText = 'Membaca halaman ' + p + ' dari ' + lim + '...';
                const c = await (await pdf.getPage(p)).getTextContent();
                text += c.items.map(i => i.str).join(' ') + '\n';
            }
        }

        if (!text.trim())
            throw new Error('Tidak ada teks yang dapat dibaca (PDF hasil scan?).');

        area.value = text.trim();
        pdfLoadedName = f.name;
        label.innerText = f.name + ' berhasil dibaca';
    }
    catch (e) {
        label.innerText = 'Pilih file PDF atau TXT';
        toast('Gagal membaca file: ' + e.message, 'error', 6000);
    }
}

function localSummary(text) {
    const sents = text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(s => s.length > 30);

    if (!sents.length)
        return text.slice(0, 300);

    const freq = {};
    text.toLowerCase().match(/[a-zà-ÿ]{4,}/g)?.forEach(w => freq[w] = (freq[w] || 0) + 1);

    return sents.map((s, i) => ({
        s,
        i,
        sc: (s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []).reduce((a, w) => a + (freq[w] || 0), 0) / Math.sqrt(s.length)
    })).sort((a, b) => b.sc - a.sc).slice(0, 4).sort((a, b) => a.i - b.i).map(x => '- ' + x.s).join('\n');
}

async function summarizePdfText() {
    const text = document.getElementById('pdf-text-input').value.trim();

    if (!text)
        return toast('Masukkan teks atau unggah file terlebih dahulu.', 'warn');

    const output = document.getElementById('pdf-summary-output'), btn = document.getElementById('pdf-btn');

    output.classList.remove('hidden');
    output.innerHTML = thinkHtml('Sedang merangkum dokumen');
    btn.disabled = true;

    let summary = '';

    try {
        summary = await gzSumDoc(text, label => { output.innerHTML = thinkHtml(label); });
    }
    catch (e) {
        summary = '';
    }

    if (!summary)
        summary = cleanSummary(gzSumLocal(text));

    const sid = rid('sum');

    appState.pdfSummaries.push({
        id: sid,
        src: text.slice(0, 4000),
        title: pdfLoadedName || text.slice(0, 32) + '...',
        summary,
        date: new Date().toLocaleDateString('id-ID')
    });

    if (appState.pdfSummaries.length > 20)
        appState.pdfSummaries.shift();

    output.innerHTML = `${mdLite(summary)}${sumDiagBtn(sid)}${fitHtml(sid)}`;
    icons();

    markStudy();
    saveState();
    btn.disabled = false;
    gzCheckFit(sid);
}
