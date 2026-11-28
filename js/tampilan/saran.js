/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderFeedback(container) {
    const form = authUser ? `
                <div class="flex items-center gap-2 mb-1">${avatarHtml(authUser.name, authUser.photo)}<span class="text-sm font-semibold text-slate-800">${esc(authUser.name)}</span></div>
                <select id="fb-cat" class="w-full sm:w-64 px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">${FB_CATS.map(c => `<option>${c}</option>`).join('')}</select>
                <textarea id="fb-text" rows="4" maxlength="500" placeholder="Tulis saran atau kritikmu untuk GEALDO..." class="w-full p-4 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" oninput="document.getElementById('fb-count').innerText=this.value.length"></textarea>
                <div class="flex items-center justify-between"><span class="text-xs text-slate-400"><span id="fb-count">0</span>/500</span>
                    <button id="fb-btn" onclick="submitFeedback()" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-sm smooth-trans hover-lift disabled:opacity-60 inline-flex items-center gap-2"><i data-lucide="send" class="w-4 h-4"></i>Kirim Masukan</button></div>
                <div id="fb-result"></div>` : `
                <div class="text-center py-4"><p class="text-sm text-slate-600 mb-3">Masuk dengan Google untuk mengirim saran dan menilai masukan pengguna lain.</p>
                <button onclick="doSignIn()" class="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl smooth-trans hover-lift">Masuk dengan Google</button>
                ${FB_CONFIGURED ? '' : '<p class="mt-3 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">Mode percobaan: data hanya tersimpan di browser ini.</p>'}</div>`;

    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-3xl mx-auto space-y-6">
                        <div>
                            <span class="text-xs font-semibold px-2.5 py-1 bg-white text-blue-700 rounded-full border border-blue-200">Suara Pengguna</span>
                            <h1 class="text-2xl md:text-3xl font-bold text-slate-900 mt-2">Saran & Kritik</h1>
                            <p class="text-sm text-slate-600 mt-1">Masukanmu diperiksa terlebih dahulu. Hanya yang sopan dan relevan yang ditampilkan, lalu pengguna lain menilai apakah masukan itu berguna.</p>
                        </div>
                        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">${form}</div>
                        <div class="flex items-center justify-between flex-wrap gap-2">
                            <h2 class="font-bold text-slate-900">Masukan Pengguna</h2>
                            <div class="flex gap-1.5 text-xs" id="fb-sort"></div>
                        </div>
                        <div id="fb-list" class="space-y-3"><p class="text-center text-sm text-slate-400">Memuat...</p></div>
                    </div>
                </div>`;

    let unsub = null, dead = false;

    (async () => {
        try {
            const be = await Backend.get();

            if (dead)
                return;

            unsub = be.subFeedback(list => {
                fbData = list;
                paintFeedback();
            }, err => toast('Gagal memuat masukan: ' + (err.code || err.message), 'error', 6000));
        }
        catch (e) {
            toast('Masukan tidak dapat dimuat.', 'error');
        }
    })();

    viewCleanup = () => {
        dead = true;

        if (typeof unsub === 'function')
            unsub();
    };
}
