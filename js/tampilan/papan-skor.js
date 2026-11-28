/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderLeaderboard(container) {
    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-4xl mx-auto space-y-8">
                        <div class="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <h1 class="text-2xl md:text-3xl font-bold text-slate-900">Papan Skor TKA</h1>
                                <p class="text-sm text-slate-600 mt-1">Peringkat siswa berprestasi dalam persiapan GEALDO. Beri like untuk menyemangati temanmu!</p>
                            </div>
                            ${authUser ? `<span class="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-full px-3 py-1.5 flex items-center space-x-2">${avatarHtml(authUser.name, authUser.photo, 'w-5 h-5')}<span>${esc(authUser.name)}</span></span>` : `<button onclick="doSignIn()" class="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl smooth-trans hover-lift">Masuk dengan Google untuk ikut & memberi like</button>`}
                        </div>
                        <div id="lb-podium" class="grid grid-cols-1 md:grid-cols-3 gap-6"></div>
                        <div id="lb-list" class="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100"></div>
                        ${FB_CONFIGURED ? '' : '<p class="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">Mode percobaan: papan skor hanya menyimpan data di browser ini. Isi FIREBASE_CONFIG agar peserta dari perangkat lain muncul.</p>'}
                    </div>
                </div>`;

    let unsub = null, dead = false;

    (async () => {
        try {
            const be = await Backend.get();

            if (dead)
                return;

            unsub = be.subLeaderboard(list => paintLeaderboard(list), err => toast('Gagal memuat papan skor: ' + (err.code || err.message), 'error', 6000));
        }
        catch (e) {
            toast('Papan skor tidak dapat dimuat.', 'error');
        }
    })();

    viewCleanup = () => {
        dead = true;

        if (typeof unsub === 'function')
            unsub();
    };
}
