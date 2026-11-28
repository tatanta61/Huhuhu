/* =====================================================================
   11. PAPAN SKOR (mulai dari nol, user lain bisa memberi like)
   ===================================================================== */


let lbData = [];

function paintLeaderboard(list) {
    lbData = list.slice().sort((a, b) => (b.score || 0) - (a.score || 0));

    const pod = document.getElementById('lb-podium'), lst = document.getElementById('lb-list');

    if (!pod || !lst)
        return;

    pod.innerHTML = [0, 1, 2].map(i => {
        const e = lbData[i];

        return `<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center card-3d animate-pop-in" style="animation-delay:${i * 0.08}s">
                    <div class="w-12 h-12 mx-auto rounded-full ${e ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'} flex items-center justify-center font-bold text-lg mb-3">#${i + 1}</div>
                    <h3 class="font-bold text-lg ${e ? 'text-slate-900' : 'text-slate-400'} truncate">${e ? esc(e.name) : 'Belum ada'}</h3>
                    <p class="text-2xl font-bold ${e ? 'text-blue-600' : 'text-slate-300'} mt-4">${e ? (e.score || 0) : 0} Poin</p>
                    ${e ? likeBtn(e) : ''}
                </div>`;
    }).join('');

    const rest = lbData.slice(3);

    lst.innerHTML = lbData.length ? (rest.length ? rest.map((e, i) => `
                <div class="p-4 flex items-center space-x-3">
                    <span class="w-8 text-center text-sm font-bold text-slate-400">#${i + 4}</span>
                    ${avatarHtml(e.name, e.photo, 'w-9 h-9')}
                    <div class="min-w-0 flex-1"><p class="text-sm font-semibold text-slate-900 truncate">${esc(e.name)}</p><p class="text-xs text-slate-500">${esc(e.subject || '-')}</p></div>
                    <p class="text-sm font-bold text-blue-600">${e.score || 0} Poin</p>${likeBtn(e)}
                </div>`).join('') : '<p class="p-6 text-center text-sm text-slate-500">Hanya ada tiga peserta teratas saat ini.</p>')
        : `<div class="p-10 text-center text-sm text-slate-500"><i data-lucide="trophy" class="w-8 h-8 mx-auto mb-2 text-slate-300"></i>Belum ada peserta. Masuk dengan Google lalu selesaikan latihan untuk menjadi yang pertama di papan skor.</div>`;

    icons();
}

function likeBtn(e) {
    const likes = e.likes || [], me = authUser && likes.includes(authUser.uid), self = authUser && e.uid === authUser.uid;

    return `<button onclick="likeUser('${safeId(e.uid || e.id)}')" ${self ? 'disabled' : ''} class="mt-3 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold smooth-trans ${me ? 'bg-rose-50 border-rose-300 text-rose-600' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'} ${self ? 'opacity-50 cursor-not-allowed' : ''}" title="${self ? 'Tidak bisa menyukai diri sendiri' : 'Beri like'}"><i data-lucide="heart" class="w-3.5 h-3.5" ${me ? 'fill="currentColor"' : ''}></i><span>${likes.length}</span></button>`;
}

async function likeUser(uid) {
    if (!authUser) {
        toast('Masuk dengan Google dulu untuk memberi like.', 'warn');
        return doSignIn();
    }

    if (uid === authUser.uid)
        return;

    const e = lbData.find(x => (x.uid || x.id) === uid);

    if (!e)
        return;

    const on = !(e.likes || []).includes(authUser.uid);

    try {
        const be = await Backend.get();
        await be.toggleLike(uid, authUser.uid, on);
    }
    catch (err) {
        toast('Gagal memberi like: ' + (err.code || err.message), 'error');
    }
}
