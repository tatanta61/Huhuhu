/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderQuiz(container) {
    const p = router.params;
    router.params = null;

    if (p && p.kind)
        startQuiz(p);

    if (!quizRun) {
        setTimeout(() => router.navigate('practice'), 0);
        return;
    }

    container.innerHTML = '<div id="quiz-root" class="flex-1 flex flex-col"></div>';

    paintQuiz();
}


function quizLoadingHtml(label) {
    const skel = '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5" aria-hidden="true"><div class="flex gap-3"><div class="q-skel" style="--h:36px;--w:36px;flex-shrink:0"></div><div class="flex-1 space-y-2.5"><div class="q-skel" style="--h:14px;--w:92%"></div><div class="q-skel" style="--h:14px;--w:64%"></div><div class="pt-2 space-y-2"><div class="q-skel" style="--h:42px"></div><div class="q-skel" style="--h:42px"></div><div class="q-skel" style="--h:42px"></div></div></div></div></div>';

    return `<div class="max-w-3xl w-full mx-auto space-y-5" role="status" aria-live="polite"><div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">${gzLoaderLogo()}<div><p class="font-bold text-slate-900">${esc(label || 'Menyusun soal')}</p><p class="text-xs text-slate-500 mt-0.5">Mohon tunggu, soal sedang disiapkan.</p></div></div>${skel}${skel}</div>`;
}


function quizHeadHtml() {
    const r = quizRun, total = r.questions.length, done = r.questions.filter(q => q.answered !== null).length, pct = total ? Math.round(done / total * 100) : 0;

    return `<button onclick="router.navigate('${r.back}')" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 smooth-trans"><i data-lucide="arrow-left" class="w-4 h-4"></i>${esc(r.backLabel)}</button>
                <div class="flex items-start justify-between gap-4 mt-3">
                    <div class="min-w-0"><span class="text-[11px] font-bold uppercase tracking-widest text-blue-700">Lembar Soal</span>
                        <h1 class="text-xl md:text-2xl font-bold text-slate-900 mt-1 break-words">${esc(r.title)}</h1>
                        <p class="text-sm text-slate-600 mt-1">${esc(r.sub)}</p></div>
                    <div class="text-right shrink-0"><p class="text-2xl font-extrabold text-slate-900 leading-none">${done}<span class="text-base font-semibold text-slate-400">/${total}</span></p><p class="text-[11px] text-slate-500 mt-1">terjawab</p></div>
                </div>
                <div class="mt-4 h-2 rounded-full overflow-hidden" style="background:rgba(235,215,154,.6)" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><div style="width:${pct}%;height:100%;background:#244884;border-radius:9999px;transition:width .4s cubic-bezier(.22,1,.36,1)"></div></div>`;
}


function qCardHtml(i) {
    const q = quizRun.questions[i], done = q.answered !== null, L = 'ABCDEFGH', ok = done && q.options[q.answered] === q.correct;

    const opts = q.options.map((o, oi) => {
        let cls = 'border-slate-300 bg-white hover:bg-blue-50 hover:border-blue-300', badge = 'bg-slate-100 text-slate-600', mark = '';

        if (done) {
            if (o === q.correct) {
                cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                badge = 'bg-emerald-600 text-white';
                mark = '<i data-lucide="check" class="w-4 h-4 text-emerald-600 ml-auto shrink-0 mt-1"></i>';
            }
            else if (oi === q.answered) {
                cls = 'border-red-400 bg-red-50 text-red-900';
                badge = 'bg-red-500 text-white';
                mark = '<i data-lucide="x" class="w-4 h-4 text-red-500 ml-auto shrink-0 mt-1"></i>';
            }
            else
                cls = 'border-slate-200 bg-slate-50 text-slate-500';
        }

        return `<button type="button" role="radio" aria-checked="${oi === q.answered}" ${done ? 'disabled' : ''} onclick="answerQuizQ(${i},${oi})" class="w-full text-left flex items-start gap-3 px-3.5 py-3 rounded-xl border text-sm smooth-trans ${cls}"><span class="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${badge}">${L[oi]}</span><span class="pt-0.5 min-w-0 break-words">${esc(o)}</span>${mark}</button>`;
    }).join('');

    const fb = done ? `<div class="mt-3 rounded-xl p-3 text-sm border animate-fade-in ${ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}"><p class="font-bold">${ok ? 'Jawabanmu benar.' : 'Jawabanmu belum tepat. Jawaban yang benar: ' + esc(q.correct)}</p>${q.explanation ? `<p class="mt-1 text-slate-700"><strong>Pembahasan:</strong> ${esc(q.explanation)}</p>` : ''}</div>` : '';

    return `<article id="qq-${i}" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div class="flex gap-3">
                    <span class="w-9 h-9 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center shrink-0">${i + 1}</span>
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-semibold uppercase tracking-wider text-blue-700">${esc(q.label || q.topic)}</p>
                        <p class="text-base font-medium text-slate-900 mt-1 leading-relaxed whitespace-pre-line break-words">${esc(q.question)}</p>
                        ${q.image ? `<img src="${safeUrl(q.image)}" onerror="this.style.display='none'" alt="Gambar soal" class="mt-3 max-w-full rounded-lg border border-slate-200 bg-white">` : ''}
                        <div class="mt-4 space-y-2" role="radiogroup" aria-label="Pilihan jawaban soal ${i + 1}">${opts}</div>
                        ${fb}
                    </div>
                </div>
            </article>`;
}


function quizResultHtml() {
    const r = quizRun, total = r.questions.length, right = r.questions.filter(q => q.options[q.answered] === q.correct).length, pct = Math.round(right / total * 100);

    const msg = pct >= 80 ? 'Hasil yang sangat baik.' : pct >= 50 ? 'Sudah cukup baik. Ulangi bagian yang masih salah.' : 'Pelajari kembali materinya, lalu coba lagi.';

    const again = r.kind === 'topic' ? `<button onclick="router.navigate('quiz',{kind:'topic',subject:'${esc(r.subject)}',topic:'${esc(r.topic)}'})" class="px-5 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 smooth-trans">Soal Baru</button>`
        : r.kind === 'mistakes' ? `<button onclick="router.navigate('quiz',{kind:'mistakes'})" class="px-5 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 smooth-trans">Soal Baru</button>` : '';

    return `<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center animate-pop-in">
                <p class="text-xs font-bold uppercase tracking-widest text-slate-500">Hasil</p>
                <p class="text-5xl font-extrabold mt-2" style="color:${qcol(pct)}">${right}<span class="text-2xl font-bold text-slate-400">/${total}</span></p>
                <p class="text-sm text-slate-600 mt-1">${pct}% benar · ${msg}</p>
                <div class="flex flex-wrap justify-center gap-3 mt-5">
                    <button onclick="resetQuiz()" class="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm smooth-trans hover-lift">Ulangi Soal</button>
                    ${again}
                    <button onclick="router.navigate('${r.back}')" class="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-300 smooth-trans">${esc(r.backLabel)}</button>
                </div></div>`;
}
