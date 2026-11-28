/* =====================================================================
   12. HALAMAN LANYARD (halaman terpisah: 3 lanyard jatuh dari atas, bisa ditarik lepas)
   ===================================================================== */
/* =====================================================================
   UTILITAS BARU: animasi loading Gealdo, tombol dokumen -> latihan
   ===================================================================== */
/* Lambang Gealdo untuk animasi loading (id unik per pemakaian agar tidak bentrok) */

const GZ_LOADER_SVG = `<svg viewBox="150 140 1000 820" aria-hidden="true"> <defs> <linearGradient id="gA@K@" gradientUnits="userSpaceOnUse" x1="300" y1="470" x2="900" y2="330"> <stop offset="0" stop-color="#0a49e4"/> <stop offset=".45" stop-color="#1b78ff"/> <stop offset="1" stop-color="#3dc8ff"/> </linearGradient> <linearGradient id="gAs@K@" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="450" y2="0"> <stop offset="0" stop-color="#0a38c8"/> <stop offset="1" stop-color="#0c58f2"/> </linearGradient> <linearGradient id="gAf@K@" gradientUnits="userSpaceOnUse" x1="640" y1="200" x2="820" y2="380"> <stop offset="0" stop-color="#4fd2ff" stop-opacity=".0"/> <stop offset="1" stop-color="#9ae8ff" stop-opacity=".75"/> </linearGradient> <linearGradient id="gB@K@" gradientUnits="userSpaceOnUse" x1="560" y1="500" x2="980" y2="880"> <stop offset="0" stop-color="#2cbcff"/> <stop offset=".3" stop-color="#1773ff"/> <stop offset=".7" stop-color="#0a3bd6"/> <stop offset="1" stop-color="#0d57f0"/> </linearGradient> <linearGradient id="gBt@K@" gradientUnits="userSpaceOnUse" x1="560" y1="540" x2="995" y2="540"> <stop offset="0" stop-color="#3cc6ff"/> <stop offset="1" stop-color="#1a78ff"/> </linearGradient> <linearGradient id="gS1@K@" gradientUnits="userSpaceOnUse" x1="480" y1="765" x2="480" y2="630"> <stop offset="0" stop-color="#46d0ff"/> <stop offset=".5" stop-color="#1e82ff"/> <stop offset="1" stop-color="#0a3fd6"/> </linearGradient> <linearGradient id="gS2@K@" gradientUnits="userSpaceOnUse" x1="1125" y1="300" x2="990" y2="340"> <stop offset="0" stop-color="#52dcff"/> <stop offset=".5" stop-color="#1c7dff"/> <stop offset="1" stop-color="#0b3cd8"/> </linearGradient> <linearGradient id="gShine@K@" x1="0" y1="0" x2="1" y2="0"> <stop offset="0" stop-color="#fff" stop-opacity="0"/> <stop offset=".5" stop-color="#fff" stop-opacity=".8"/> <stop offset="1" stop-color="#fff" stop-opacity="0"/> </linearGradient> <!-- shapes --> <path id="pA@K@" d="M632,168 L910,318 L775,388 L632,312 L450,412 L450,698 L330,630 Q300,612 300,585 L300,430 Q300,375 352,326 Z"/> <path id="pB@K@" d="M680,483 L995,483 L995,665 Q995,692 968,712 L632,930 L350,770 L532,730 L632,782 L820,672 L820,592 L560,592 Z"/> <path id="pS1@K@" d="M285,545 C215,590 165,650 180,700 C200,755 330,760 470,728 C600,698 700,650 768,607 C690,632 590,664 470,690 C380,708 280,725 240,692 C215,668 235,600 285,545 Z"/> <path id="pS2@K@" d="M820,247 C900,228 1020,222 1080,250 C1135,278 1135,330 1100,375 C1060,425 1000,455 925,470 C985,432 1030,392 1042,340 C1052,290 1010,262 960,250 C910,242 860,242 820,247 Z"/> <clipPath id="clipAll@K@"> <use href="#pA@K@"/><use href="#pB@K@"/><use href="#pS1@K@"/><use href="#pS2@K@"/> </clipPath> <clipPath id="clipSw@K@"> <use href="#pS1@K@"/><use href="#pS2@K@"/> </clipPath> </defs> <!-- faint blueprint of the whole mark --> <!-- G, lower-right piece --> <g class="fb"> <use href="#pB@K@" fill="url(#gB@K@)"/> <path d="M680,483 L995,483 L820,592 L560,592 Z" fill="url(#gBt@K@)"/> </g> <!-- G, upper-left piece --> <g class="fa"> <use href="#pA@K@" fill="url(#gA@K@)"/> <path d="M300,430 L450,412 L450,698 L330,630 Q300,612 300,585 Z" fill="url(#gAs@K@)" opacity=".92"/> <path d="M305,600 C305,520 380,455 450,432 L450,472 C392,500 345,560 325,612 Z" fill="#2a86ff" opacity=".55"/> <path d="M640,235 L870,322 L775,388 L632,312 Z" fill="url(#gAf@K@)"/> </g> <!-- orbit swooshes --> <use href="#pS1@K@" fill="url(#gS1@K@)"/> <use href="#pS2@K@" fill="url(#gS2@K@)"/> <!-- drawn outlines --> <use class="tr" href="#pA@K@"/> <use class="tr" href="#pB@K@"/> <use class="tr" href="#pS1@K@"/> <use class="tr" href="#pS2@K@"/> <!-- light running along the orbits --> <g clip-path="url(#clipSw@K@)"> <path class="run r1" pathLength="1" stroke-width="30" d="M262,562 C190,622 150,690 215,722 C300,752 450,714 560,682 C660,652 735,626 795,596"/> <path class="run r2" pathLength="1" stroke-width="26" d="M800,250 C910,222 1030,232 1085,280 C1120,315 1085,400 915,476"/> </g> <!-- shine across the whole mark --> <g clip-path="url(#clipAll@K@)"> <rect class="shine" x="-200" y="100" width="150" height="900" fill="url(#gShine@K@)"/> </g> <!-- sparkles --> <g transform="translate(1088,266) scale(26)"><path class="sp s1" d="M0,-1 Q.08,-.08 1,0 Q.08,.08 0,1 Q-.08,.08 -1,0 Q-.08,-.08 0,-1Z"/></g> <g transform="translate(212,704) scale(22)"><path class="sp s2" d="M0,-1 Q.08,-.08 1,0 Q.08,.08 0,1 Q-.08,.08 -1,0 Q-.08,-.08 0,-1Z"/></g> <g transform="translate(900,318) scale(18)"><path class="sp s3" d="M0,-1 Q.08,-.08 1,0 Q.08,.08 0,1 Q-.08,.08 -1,0 Q-.08,-.08 0,-1Z"/></g> </svg>`;

let gzLoaderN = 0;

function gzLoaderLogo() {
    return '<span class="gz-load-logo">' + GZ_LOADER_SVG.replace(/@K@/g, 'L' + (++gzLoaderN)) + '</span>';
}

function thinkHtml(label) {
    return `<div class="gz-load" role="status" aria-live="polite">${gzLoaderLogo()}<div style="min-width:170px"><div class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">${esc(label)} <span class="bdot"></span><span class="bdot"></span><span class="bdot"></span></div><div class="mt-2 space-y-1.5"><div class="shimmer-line" style="width:100%"></div><div class="shimmer-line" style="width:72%"></div></div></div></div>`;
}

function docButtons(id, summaryText) {
    const d = appState.pdfSummaries.find(x => x.id === id);

    const n = extractPoints(d ? d.summary : summaryText).length;

    const qs = d && d.quiz && d.quiz.questions && d.quiz.questions.length ? d.quiz.questions : null;

    const btn = 'px-3 py-1.5 text-xs font-semibold rounded-lg smooth-trans hover-lift inline-flex items-center gap-1.5';

    if (!qs)
        return `<div class="flex flex-wrap items-center gap-2 mt-3"><button onclick="docToQuiz('${id}')" class="${btn} text-white bg-blue-600 hover:bg-blue-700"><i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>Jadikan Latihan Soal</button><span class="text-[11px] text-slate-500">${n} soal, satu untuk setiap poin ringkasan</span></div>`;

    const done = qs.filter(x => x.answered !== null).length, right = qs.filter(x => x.answered !== null && x.options[x.answered] === x.correct).length;

    const status = done === qs.length ? `Skor ${right}/${qs.length}` : `${done}/${qs.length} terjawab`;

    return `<div class="flex flex-wrap items-center gap-2 mt-3"><button onclick="docToQuiz('${id}')" class="${btn} text-white bg-blue-600 hover:bg-blue-700"><i data-lucide="file-question" class="w-3.5 h-3.5"></i>Buka Soal</button><button onclick="confirmDocRegen('${id}')" class="${btn} text-slate-700 bg-white border border-slate-300 hover:bg-slate-50"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>Buat Ulang</button><span class="text-[11px] font-semibold text-slate-500">${qs.length} soal · ${status}</span></div>`;
}

/* =====================================================================
   KELAYAKAN SOAL: AI menilai apakah ringkasan cocok dijadikan soal latihan.
   Tombol "Jadikan Latihan Soal" hanya muncul bila cocok.
   ===================================================================== */

const fitBusy = new Set(), fitFail = new Set();

function localFit(summary) {
    const pts = extractPoints(summary), joined = pts.join(' ');

    if (pts.length < 3)
        return { ok: false, reason: 'Poin ringkasan kurang dari 3, belum cukup untuk dijadikan soal.' };

    const avg = joined.split(/\s+/).length / pts.length;

    if (avg < 5)
        return { ok: false, reason: 'Poin ringkasan terlalu pendek untuk diuji.' };

    const letters = (joined.match(/[a-zà-ÿ]/gi) || []).length, digits = (joined.match(/\d/g) || []).length;

    if (digits / Math.max(1, letters + digits) > 0.3)
        return { ok: false, reason: 'Isinya didominasi angka latihan, bukan konsep yang bisa diuji.' };

    const adm = pts.filter(x => /(hak cipta|kata pengantar|prakata|isbn|penerbit|penulis|daftar isi|diunduh pada)/i.test(x)).length;

    if (adm >= 2)
        return { ok: false, reason: 'Ringkasan banyak berisi bagian administratif buku, bukan materi pelajaran.' };

    return { ok: true, reason: 'Poin ringkasan cukup banyak dan jelas.' };
}

async function nexrayFit(summary) {
    const raw = await nexrayAsk('Nilai rangkuman materi pelajaran berikut. Layak dijadikan soal latihan hanya jika poinnya berisi konsep, fakta, atau aturan yang jelas, benar, tidak saling bertentangan, dan nyambung satu sama lain. Tidak layak jika isinya acak, janggal, berulang, tidak masuk akal, atau hanya administratif. Balas HANYA JSON: {"cocok":true,"alasan":"satu kalimat maksimal 20 kata dalam Bahasa Indonesia"}\n\nRINGKASAN:\n' + String(summary).slice(0, 2200));

    const a = raw.indexOf('{'), b = raw.lastIndexOf('}');

    if (a < 0 || b <= a)
        return null;

    let j;

    try {
        j = JSON.parse(raw.slice(a, b + 1));
    }
    catch (e) {
        return null;
    }

    const v = j.cocok !== undefined ? j.cocok : j.suitable;

    if (v === undefined)
        return null;

    const ok = v === true || /^(ya|true|cocok|layak)$/i.test(String(v));

    return { ok, reason: String(j.alasan || j.reason || '').replace(/\s+/g, ' ').trim().slice(0, 220) || (ok ? 'Isi ringkasan jelas dan bisa diuji.' : 'Isi ringkasan kurang jelas untuk dijadikan soal.') };
}

function fitHtml(id) {
    const d = appState.pdfSummaries.find(x => x.id === id);

    if (!d)
        return '';

    if (!d.fit && fitFail.has(id))
        return `<div class="mt-3 text-[11px] text-slate-600" data-fit="${id}">Penilaian kelayakan soal belum bisa dilakukan. <button type="button" onclick="gzRetryFit('${id}')" class="font-semibold text-blue-600 hover:underline">Coba lagi</button></div>`;

    if (!d.fit)
        return `<div class="mt-3 text-[11px] text-slate-500" data-fit="${id}" role="status">Memeriksa apakah ringkasan ini cocok dijadikan soal...</div>`;

    if (d.fit.ok)
        return `<div class="mt-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900" data-fit="${id}"><p><strong>Cocok dijadikan soal.</strong> ${esc(d.fit.reason)}</p>${docButtons(id)}<button type="button" onclick="gzGame('flash','__sum:${id}')" class="mt-2 inline-flex items-center px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg">Jadikan Flashcard</button></div>`;

    return `<div class="mt-3 p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900" data-fit="${id}"><p><strong>Kurang cocok dijadikan soal.</strong> ${esc(d.fit.reason)}</p><p class="mt-1 text-amber-800">Coba rangkum ulang dengan teks yang lebih jelas atau lebih pendek.</p></div>`;
}

async function gzCheckFit(id) {
    const d = appState.pdfSummaries.find(x => x.id === id);

    if (!d || d.fit || fitBusy.has(id))
        return;

    fitBusy.add(id);

    let res = localFit(d.summary);

    /* penilaian lokal sudah menolak: tidak perlu tanya AI. Bila lolos, AI yang memutuskan; kalau AI gagal, tombol tidak dimunculkan */
    if (res.ok) {
        try {
            res = await nexrayFit(d.summary);
        }
        catch (e) {
            res = null;
        }
    }

    fitBusy.delete(id);

    const cur = appState.pdfSummaries.find(x => x.id === id);

    if (!cur)
        return;

    if (res)
        cur.fit = { ok: !!res.ok, reason: res.reason, v: 1 };
    else
        fitFail.add(id);

    saveState();

    document.querySelectorAll('[data-fit="' + id + '"]').forEach(el => { el.outerHTML = fitHtml(id); });
    icons();
}

function gzRetryFit(id) {
    fitFail.delete(id);
    document.querySelectorAll('[data-fit="' + id + '"]').forEach(el => { el.outerHTML = fitHtml(id); });
    gzCheckFit(id);
}

async function gzFitHistory() {
    for (const d of appState.pdfSummaries.slice().reverse()) {
        if (!document.getElementById('pdf-history'))
            return;

        if (!d.fit && !fitFail.has(d.id))
            await gzCheckFit(d.id);
    }
}

function docToQuiz(id, regen) {
    if (!appState.pdfSummaries.find(x => x.id === id))
        return toast('Dokumen tidak ditemukan.', 'error');

    router.navigate('quiz', { kind: 'doc', id, regen: !!regen });
}

function confirmDocRegen(id) {
    confirmModal('Buat Ulang Soal', 'Soal dan jawabanmu sebelumnya untuk dokumen ini akan diganti dengan soal baru. Lanjutkan?', () => docToQuiz(id, true));
}

function deletePdfSummary(id) {
    confirmModal('Hapus Riwayat', 'Ringkasan beserta soalnya akan dihapus dari riwayat.', () => {
        appState.pdfSummaries = appState.pdfSummaries.filter(x => x.id !== id);
        saveState();
        renderView();
    });
}
