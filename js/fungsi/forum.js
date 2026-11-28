/* =====================================================================
   8. FORUM CHAT  (login Google + Firebase)
   ===================================================================== */

let chatReplyTo = null, chatImageData = null, chatMsgs = [];

function avatarHtml(name, photo, size = 'w-8 h-8') {
    if (photo)
        return `<img src="${esc(photo)}" referrerpolicy="no-referrer" alt="" class="${size} rounded-full object-cover border border-slate-200 flex-shrink-0">`;

    const colors = ['#2F5BA3', '#2F5BA3', '#059669', '#d97706', '#244884', '#0891b2'];

    const c = colors[(String(name || '?').charCodeAt(0) || 0) % colors.length];

    return `<div class="${size} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style="background:${c}">${esc((name || '?').charAt(0).toUpperCase())}</div>`;
}

function loginGate(title, subtitle) {
    const demo = !FB_CONFIGURED;

    return `
                <div class="max-w-md w-full mx-auto bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center card-3d animate-pop-in">
                    <div class="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4"><i data-lucide="lock-keyhole" class="w-7 h-7"></i></div>
                    <h2 class="text-xl font-bold text-slate-900">${title}</h2>
                    <p class="text-sm text-slate-600 mt-2 mb-6">${subtitle}</p>
                    <button onclick="doSignIn()" class="w-full py-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 shadow-sm smooth-trans hover-lift flex items-center justify-center space-x-3">
                        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#2F5BA3" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                        <span>Masuk dengan Google</span>
                    </button>
                    ${demo ? `<p class="mt-4 text-[11px] leading-relaxed text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">Mode percobaan: Firebase belum dikonfigurasi, jadi login ini hanya lokal di browser ini. Isi <code>FIREBASE_CONFIG</code> di bagian atas skrip untuk login Google & data online sungguhan.</p>` : ''}
                </div>`;
}


function gzcGrow(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function gzcScrollState() {
    const box = document.getElementById('chat-messages-list'), b = document.getElementById('gzc-down');

    if (box && b)
        b.classList.toggle('show', box.scrollHeight - box.scrollTop - box.clientHeight > 160);
}

function gzcToBottom() {
    const box = document.getElementById('chat-messages-list');

    if (box)
        box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
}


function gzcDay(t) {
    const d = new Date(t), n = new Date(), y = new Date(Date.now() - 864e5);

    if (d.toDateString() === n.toDateString())
        return 'Hari ini';

    if (d.toDateString() === y.toDateString())
        return 'Kemarin';

    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function renderChatMessages() {
    const box = document.getElementById('chat-messages-list');

    if (!box)
        return;

    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 140;

    let html = '', prevDay = '';

    chatMsgs.forEach((m, i) => {
        const day = new Date(m.createdAt || Date.now()).toDateString();

        if (day !== prevDay) {
            html += `<div class="gzc-day"><span>${gzcDay(m.createdAt || Date.now())}</span></div>`;
            prevDay = day;
        }

        const p = chatMsgs[i - 1], n = chatMsgs[i + 1];
        const same = (a, b) => a && b && a.type !== 'system' && b.type !== 'system' && a.uid === b.uid && new Date(a.createdAt).toDateString() === new Date(b.createdAt).toDateString() && Math.abs(b.createdAt - a.createdAt) < 5 * 60000;

        html += msgHtml(Object.assign({}, m, { _first: !same(p, m), _last: !same(m, n) }));
    });

    box.innerHTML = html || '<p class="gzc-empty">Belum ada pesan. Jadilah yang pertama menyapa!</p>';

    if (near || !box.dataset.init) {
        box.scrollTop = box.scrollHeight;
        box.dataset.init = '1';
    }

    icons();
    gzcScrollState();
}

function renderComposeExtras() {
    const el = document.getElementById('chat-compose-extras');

    if (!el)
        return;

    let h = '';

    if (chatReplyTo)
        h += `<div class="gzc-strip"><span><b>Membalas ${esc(chatReplyTo.name)}</b>${esc(chatReplyTo.text)}</span><button onclick="chatReplyTo=null;renderComposeExtras()" aria-label="Batal balas"><i data-lucide="x" class="w-4 h-4"></i></button></div>`;

    if (chatImageData)
        h += `<div class="gzc-strip"><img src="${chatImageData}" alt="Pratinjau"><span><b>Gambar siap dikirim</b></span><button onclick="chatImageData=null;renderComposeExtras()" aria-label="Hapus gambar"><i data-lucide="x" class="w-4 h-4"></i></button></div>`;

    el.innerHTML = h;
    icons();
}

function startReply(id) {
    const m = chatMsgs.find(x => x.id === id);

    if (!m)
        return;

    chatReplyTo = {
        id,
        name: m.name,
        text: (m.text || (m.image ? '[Gambar]' : '')).slice(0, 80)
    };

    renderComposeExtras();
    const i = document.getElementById('chat-input');

    if (i)
        i.focus();
}

function compressImage(file, max = 800, q = 0.72) {
    return new Promise((res, rej) => {
        const fr = new FileReader();

        fr.onerror = rej;

        fr.onload = () => {
            const img = new Image();

            img.onerror = rej;

            img.onload = () => {
                const k = Math.min(1, max / Math.max(img.width, img.height));

                const c = document.createElement('canvas');
                c.width = Math.round(img.width * k);
                c.height = Math.round(img.height * k);

                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);

                res(c.toDataURL('image/jpeg', q));
            };

            img.src = fr.result;
        };

        fr.readAsDataURL(file);
    });
}

async function pickChatImage(input) {
    const f = input.files && input.files[0];
    input.value = '';

    if (!f)
        return;

    if (!f.type.startsWith('image/'))
        return toast('File harus berupa gambar.', 'warn');

    try {
        const data = await compressImage(f);

        if (data.length > 700000)
            return toast('Gambar terlalu besar, pilih gambar yang lebih kecil.', 'warn');

        chatImageData = data;
        renderComposeExtras();
    }
    catch (e) {
        toast('Gagal membaca gambar.', 'error');
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');

    if (!input || !authUser)
        return;

    const text = input.value.trim();

    if (!text && !chatImageData)
        return;

    const payload = {
        type: 'msg',
        uid: authUser.uid,
        name: authUser.name,
        photo: authUser.photo || '',
        text,
        image: chatImageData || null,
        replyTo: chatReplyTo || null,
        reactions: {}
    };

    input.value = '';
    gzcGrow(input);
    chatReplyTo = null;
    chatImageData = null;
    renderComposeExtras();

    try {
        const be = await Backend.get();
        await be.send(payload);
        markStudy();
    }
    catch (e) {
        toast('Pesan gagal dikirim: ' + (e.code || e.message), 'error');
    }
}

async function deleteMsg(id) {
    confirmModal('Hapus Pesan', 'Pesan ini akan dihapus untuk semua orang.', async () => {
        try {
            const be = await Backend.get();
            await be.remove(id);
        }
        catch (e) {
            toast('Gagal menghapus: ' + (e.code || e.message), 'error');
        }
    });
}

async function reactMsg(id, key) {
    if (!authUser)
        return;

    const m = chatMsgs.find(x => x.id === id);

    if (!m)
        return;

    const on = !((m.reactions && m.reactions[key]) || []).includes(authUser.uid);

    try {
        const be = await Backend.get();
        await be.react(id, key, authUser.uid, on);
    }
    catch (e) {
        toast('Gagal memberi reaksi: ' + (e.code || e.message), 'error');
    }
}
