/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderPdfSummarizer(container) {
    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-4xl mx-auto space-y-6">
                        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                            <div>
                                <h1 class="text-2xl font-bold text-slate-900 mb-1">Perangkum PDF</h1>
                                <p class="text-sm text-slate-600">Unggah PDF/TXT atau tempel teks materi untuk diringkas secara otomatis.</p>
                            </div>
                            <label class="flex items-center justify-center space-x-2 w-full py-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-sm text-slate-600 cursor-pointer smooth-trans">
                                <i data-lucide="upload" class="w-4 h-4"></i><span id="pdf-file-label">Pilih file PDF atau TXT</span>
                                <input type="file" accept=".pdf,.txt,application/pdf,text/plain" class="hidden" onchange="loadPdfFile(this)">
                            </label>
                            <textarea id="pdf-text-input" rows="6" placeholder="Atau tempelkan teks materi di sini..." class="w-full p-4 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
                            <button id="pdf-btn" onclick="summarizePdfText()" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow-sm smooth-trans disabled:opacity-60">Rangkum Dokumen</button>
                            <div id="pdf-summary-output" class="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 hidden animate-fade-in"></div>
                        </div>
                        ${pdfHistoryHtml()}
                    </div>
                </div>`;

    setTimeout(gzFitHistory, 80);
}


function pdfHistoryHtml() {
    const list = appState.pdfSummaries.slice().reverse();

    if (!list.length)
        return '';

    return `<div id="pdf-history" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><div class="flex items-center justify-between mb-3"><h2 class="font-bold text-slate-900">Riwayat Ringkasan</h2><span class="text-xs text-slate-500">${list.length} dokumen</span></div>${list.map(s => `<div class="p-4 mb-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"><div class="flex items-start justify-between gap-2"><p class="font-semibold text-slate-800 break-words min-w-0">${esc(s.title)} <span class="font-normal text-slate-400">· ${esc(s.date)}</span></p><button onclick="deletePdfSummary('${s.id}')" class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg smooth-trans" title="Hapus riwayat" aria-label="Hapus riwayat"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div><p class="text-slate-600 mt-1">${mdLite(cleanSummary(s.summary))}</p>${sumDiagBtn(s.id)}${fitHtml(s.id)}</div>`).join('')}</div>`;
}
