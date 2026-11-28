/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderChat(container) {
    if (!authUser) {
        container.innerHTML = `<div class="flex-1 flex items-center justify-center py-12 px-4 bg-slate-50">${loginGate('Masuk untuk Bergabung ke Forum', 'Forum diskusi GEALDO hanya untuk pengguna yang sudah login dengan akun Google.')}</div>`;

        return;
    }

    chatReplyTo = null;
    chatImageData = null;
    chatMsgs = [];

    container.innerHTML = `
                <div class="flex-1 py-4 px-3 sm:px-6 flex flex-col animate-fade-in">
                    <div class="gzc">
                        <div class="gzc-head">
                            <div class="min-w-0">
                                <h2>Forum Diskusi</h2>
                                <p>Tanya soal, bagikan cara, dan belajar bareng ${FB_CONFIGURED ? '' : '· <span class="gzc-demo">mode demo</span>'}</p>
                            </div>
                            <div class="gzc-me">${avatarHtml(authUser.name, authUser.photo, 'w-8 h-8')}<span>${esc(authUser.name)}</span></div>
                        </div>
                        <div class="gzc-wrap">
                            <div id="chat-messages-list" class="gzc-list"><p class="gzc-empty">Memuat pesan...</p></div>
                            <button type="button" id="gzc-down" class="gzc-down" onclick="gzcToBottom()" aria-label="Ke pesan terbaru"><i data-lucide="arrow-down" class="w-4 h-4"></i></button>
                        </div>
                        <div id="chat-compose-extras"></div>
                        <div class="gzc-bar">
                            <label class="gzc-ic" title="Kirim gambar"><i data-lucide="image-plus" class="w-5 h-5"></i><input type="file" accept="image/*" class="hidden" onchange="pickChatImage(this)"></label>
                            <textarea id="chat-input" rows="1" maxlength="1000" placeholder="Tulis pesan diskusi..." oninput="gzcGrow(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChatMessage()}"></textarea>
                            <button type="button" onclick="sendChatMessage()" class="gzc-send" aria-label="Kirim"><i data-lucide="send" class="w-4 h-4"></i></button>
                        </div>
                    </div>
                </div>`;

    const _l = document.getElementById('chat-messages-list');
    _l.addEventListener('scroll', gzcScrollState);
    _l.addEventListener('click', e => {
        const w = e.target.closest('.msg-wrap');
        if (w && !e.target.closest('button, img, a'))
            w.classList.toggle('gzc-open');
    });

    let unsub = null, dead = false;

    (async () => {
        try {
            const be = await Backend.get();

            await be.ensureJoined(authUser);

            if (dead)
                return;

            unsub = be.subMessages(list => {
                chatMsgs = list;
                renderChatMessages();
            }, err => toast('Gagal memuat forum: ' + (err.code || err.message), 'error', 6000));
        }
        catch (e) {
            toast('Forum tidak dapat dimuat: ' + (e.code || e.message), 'error', 6000);
        }
    })();

    viewCleanup = () => {
        dead = true;

        if (typeof unsub === 'function')
            unsub();
    };
}


function msgHtml(m) {
    if (m.type === 'system')
        return `<div class="gzc-sys"><span>${esc(m.text)}</span></div>`;

    const mine = authUser && m.uid === authUser.uid;

    const time = new Date(m.createdAt || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const first = m._first !== false, last = m._last !== false;

    const pills = Object.entries(REACTIONS).map(([k, e]) => {
        const arr = (m.reactions && m.reactions[k]) || [];

        if (!arr.length)
            return '';

        const me = authUser && arr.includes(authUser.uid);

        return `<button onclick="reactMsg('${safeId(m.id)}','${k}')" class="gzc-pill ${me ? 'on' : ''}">${e}<b>${arr.length}</b></button>`;
    }).join('');

    const picker = Object.entries(REACTIONS).map(([k, e]) => `<button onclick="reactMsg('${safeId(m.id)}','${k}')" class="gzc-act">${e}</button>`).join('');

    return `
                <div class="msg-wrap gzc-row ${mine ? 'me' : ''} ${first ? 'first' : ''} ${last ? 'last' : ''}" id="msg-${safeId(m.id)}">
                    <div class="gzc-av">${mine || !last ? '' : avatarHtml(m.name, m.photo, 'w-8 h-8')}</div>
                    <div class="gzc-col">
                        ${first && !mine ? `<span class="gzc-name">${esc(m.name)}</span>` : ''}
                        <div class="gzc-bub ${mine ? 'bubble-me' : 'bubble-other'}">
                            ${m.replyTo ? `<div class="gzc-quote"><b>${esc(m.replyTo.name)}</b><span>${esc(m.replyTo.text)}</span></div>` : ''}
                            ${m.image ? `<img src="${safeImg(m.image)}" alt="Gambar kiriman" class="gzc-img" onclick="window.open(this.src)">` : ''}
                            ${m.text ? `<div class="gzc-txt">${esc(m.text)}</div>` : ''}
                            <span class="gzc-time">${time}</span>
                        </div>
                        ${pills ? `<div class="gzc-pills">${pills}</div>` : ''}
                        <div class="react-row gzc-tools">${picker}
                            <button onclick="startReply('${safeId(m.id)}')" class="gzc-act" title="Balas"><i data-lucide="reply" class="w-3.5 h-3.5"></i></button>
                            ${mine ? `<button onclick="deleteMsg('${safeId(m.id)}')" class="gzc-act del" title="Hapus"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>` : ''}
                        </div>
                    </div>
                </div>`;
}
