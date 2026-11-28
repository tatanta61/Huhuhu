/* =====================================================================
   GEALDO · Admin: tab "Blokir" (daftar terblokir + buka blokir) dan
   "Pesan" (kotak masuk dari pengguna terblokir + balas).
   Dipasang ke admin.js lewat window.GZAX (html / muat / aksi).
   Notifikasi pesan baru dan blokir baru muncul untuk admin lewat GZN.
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, esc = GZS.esc, fmt = GZS.fmt;
    var X = { blocked: [], msgs: [], tab: '', uid: '', err: '', seen: {}, started: false };
    var SEEN = 'gz_admin_seen';
    try { X.seen = JSON.parse(localStorage.getItem(SEEN) || '{}'); } catch (e) { }
    var saveSeen = function () { try { localStorage.setItem(SEEN, JSON.stringify(X.seen)); } catch (e) { } };

    function threads() {
        var m = {};
        X.msgs.forEach(function (x) { (m[x.uid] = m[x.uid] || { uid: x.uid, list: [], nama: '', shortId: '' }).list.push(x); if (x.from === 'user') { m[x.uid].nama = x.username || x.name || m[x.uid].nama; m[x.uid].shortId = x.shortId || m[x.uid].shortId; } });
        return Object.keys(m).map(function (k) {
            var t = m[k]; t.list.sort(function (a, b) { return a.createdAt - b.createdAt; });
            var last = t.list[t.list.length - 1]; t.last = last; t.baru = t.list.filter(function (x) { return x.from === 'user' && x.createdAt > (X.seen[k] || 0); }).length;
            var b = X.blocked.filter(function (r) { return r.uid === k; })[0]; t.blok = b || null; if (b && !t.nama) t.nama = b.username || b.name;
            return t;
        }).sort(function (a, b) { return b.last.createdAt - a.last.createdAt; });
    }
    var jmlBaru = function () { return threads().reduce(function (a, t) { return a + t.baru; }, 0); };

    function blokirHtml() {
        if (X.err) return '<p class="p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">' + esc(X.err) + '</p>';
        var rows = X.blocked.slice().sort(function (a, b) { return (b.at || b.waktu || 0) - (a.at || a.waktu || 0); });
        return '<p class="text-xs text-slate-500">Akun yang terdeteksi membuka DevTools/F12 atau mengambil tangkapan layar. IP hanya catatan (blokir berdasarkan akun dan perangkat, bukan IP, supaya Wi-Fi sekolah tidak ikut terblokir).</p>' +
            (rows.length ? '<div class="gzax-grid">' + rows.map(function (r) {
                var t = threads().filter(function (x) { return x.uid === r.uid; })[0];
                return '<div class="gzax-card"><div class="gzax-top"><b>' + esc(r.username || r.name || '(tanpa nama)') + '</b><span class="gzax-tag ' + esc(r.alasan) + '">' + (r.alasan === 'screenshot' ? 'Screenshot' : r.alasan === 'perangkat' ? 'Perangkat' : 'DevTools') + '</span></div>' +
                    '<dl class="gzax-kv"><div><dt>ID akun</dt><dd>' + esc(r.shortId || '-') + '</dd></div><div><dt>IP</dt><dd>' + esc(r.ip || '-') + '</dd></div><div><dt>Email</dt><dd>' + esc(r.email || '-') + '</dd></div><div><dt>Waktu</dt><dd>' + fmt(r.at || r.waktu) + '</dd></div><div class="w"><dt>Rincian</dt><dd>' + esc(r.rincian || '-') + '</dd></div><div class="w"><dt>Perangkat</dt><dd class="gzax-ua">' + esc(r.ua || '-') + '</dd></div></dl>' +
                    '<div class="gzax-act"><button type="button" class="gz-abtn" data-gzax="buka" data-uid="' + esc(r.uid) + '">Buka blokir</button>' + (t ? '<button type="button" class="gz-abtn" data-gzax="lihat" data-uid="' + esc(r.uid) + '">Pesan' + (t.baru ? ' (' + t.baru + ' baru)' : '') + '</button>' : '') + '</div></div>';
            }).join('') + '</div>' : '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Tidak ada akun yang terblokir.</div>');
    }

    function pesanHtml() {
        var T = threads(), cur = T.filter(function (t) { return t.uid === X.uid; })[0];
        var daftar = T.length ? T.map(function (t) {
            return '<button type="button" class="gzax-th' + (t.uid === X.uid ? ' on' : '') + '" data-gzax="lihat" data-uid="' + esc(t.uid) + '"><span><b>' + esc(t.nama || t.shortId || t.uid.slice(0, 8)) + '</b>' + (t.blok ? '<i>terblokir</i>' : '') + '</span><em>' + esc((t.last.text || '').slice(0, 60)) + '</em>' + (t.baru ? '<u>' + t.baru + '</u>' : '') + '</button>';
        }).join('') : '<p class="gzax-kosong">Belum ada pesan dari pengguna.</p>';
        var isi = cur ? '<div class="gzax-head"><b>' + esc(cur.nama || cur.uid) + '</b><span>' + esc(cur.shortId || '') + '</span>' + (cur.blok ? '<button type="button" class="gz-abtn" data-gzax="buka" data-uid="' + esc(cur.uid) + '">Buka blokir</button>' : '<span class="gzax-ok">tidak terblokir</span>') + '</div>' +
            '<div class="gzax-msgs" id="gzax-msgs">' + cur.list.map(function (m) { return '<div class="gzb-m ' + (m.from === 'admin' ? 'me' : 'adm') + '"><span>' + esc(m.text) + '</span><em>' + (m.from === 'admin' ? 'Kamu · ' : '') + fmt(m.createdAt) + '</em></div>'; }).join('') + '</div>' +
            '<div class="gzb-form"><textarea id="gzax-tx" maxlength="500" rows="2" placeholder="Balas pesan..." aria-label="Balasan"></textarea><button type="button" data-gzax="balas" data-uid="' + esc(cur.uid) + '">Kirim</button></div>'
            : '<p class="gzax-kosong">Pilih percakapan di sebelah kiri.</p>';
        return '<div class="gzax-wrap' + (cur ? ' open' : '') + '"><div class="gzax-list">' + daftar + '</div><div class="gzax-view">' + (cur ? '<button type="button" class="gzax-back" data-gzax="tutup">‹ Kembali</button>' : '') + isi + '</div></div>';
    }

    function repaint() {
        if (router.current !== 'admin' || (X.tab !== 'blokir' && X.tab !== 'pesan')) { badge(); return; }
        var box = D.getElementById('gzax-body'); if (!box) return;
        var keep = D.getElementById('gzax-tx'), draft = keep ? keep.value : '', foc = keep && D.activeElement === keep;
        box.innerHTML = X.tab === 'blokir' ? blokirHtml() : pesanHtml();
        var tx = D.getElementById('gzax-tx'); if (tx) { tx.value = draft; if (foc) tx.focus(); }
        var m = D.getElementById('gzax-msgs'); if (m) m.scrollTop = m.scrollHeight;
        if (X.tab === 'pesan' && X.uid) tandai(X.uid);
        badge();
    }
    function tandai(uid) {
        var t = threads().filter(function (x) { return x.uid === uid; })[0]; if (!t) return;
        var mx = t.list.reduce(function (a, x) { return Math.max(a, x.createdAt || 0); }, 0);
        if ((X.seen[uid] || 0) < mx) { X.seen[uid] = mx; saveSeen(); }
    }
    function badge() {
        var n = jmlBaru(), b = D.querySelector('.gz-tab[data-id="pesan"]');
        if (b) { var old = b.querySelector('.gzax-n'); if (old) old.remove(); if (n) b.insertAdjacentHTML('beforeend', ' <span class="gzax-n">' + n + '</span>'); }
    }

    /* ---------- langganan data (hanya admin) ---------- */
    function mulai() {
        if (X.started) return; X.started = true;
        GZS.api().then(function (a) {
            var f1 = true, f2 = true;
            a.subBlocked(function (l) {
                if (!f1) l.forEach(function (r) { if (!X.blocked.some(function (x) { return x.uid === r.uid; })) GZN.push({ id: 'blk-' + r.uid + '-' + (r.at || r.waktu || 0), judul: 'Pengguna diblokir', isi: (r.username || r.name || r.uid.slice(0, 8)) + ' · ' + (r.alasan === 'screenshot' ? 'screenshot' : 'DevTools'), jenis: 'bahaya', aksi: { tipe: 'admin-blokir' } }); });
                f1 = false; X.blocked = l; X.err = ''; repaint();
            }, function (e) { X.err = 'Daftar blokir tidak bisa dibaca (' + (e && e.code || 'error') + '). Publikasikan firestore-tambahan.rules di Firebase Console.'; repaint(); });
            a.subSupportAll(function (l) {
                if (!f2) l.forEach(function (m) {
                    if (m.from === 'user' && !m.pending && !X.msgs.some(function (x) { return x.id === m.id; }))
                        GZN.push({ id: 'msg-' + m.id, judul: 'Pesan dari ' + (m.username || m.name || 'pengguna'), isi: m.text.slice(0, 120), aksi: { tipe: 'admin-pesan', uid: m.uid } });
                });
                f2 = false; X.msgs = l.filter(function (m) { return !m.pending || m.createdAt; }); repaint();
            }, function () { });
            GZN.ajak('Aktifkan notifikasi agar pesan dan blokir baru langsung muncul.');
        });
    }
    /* mulai begitu akun terbaca sebagai admin */
    (function tunggu(n) {
        try { if (W.GZ_ADMIN_READY && W.gzIsAdmin && gzIsAdmin()) return mulai(); } catch (e) { }
        if (n < 90) setTimeout(function () { tunggu(n + 1); }, 1000);
    })(0);
    Backend.get().then(function (be) { be.onAuth && be.onAuth(function (u) { if (u) (function t(n) { try { if (W.GZ_ADMIN_READY && gzIsAdmin()) return mulai(); } catch (e) { } if (n < 40) setTimeout(function () { t(n + 1); }, 1000); })(0); }); });

    /* ---------- aksi ---------- */
    D.addEventListener('click', function (e) {
        var b = e.target.closest('[data-gzax]'); if (!b || router.current !== 'admin') return;
        var a = b.getAttribute('data-gzax'), uid = b.getAttribute('data-uid');
        if (a === 'lihat') { X.tab = 'pesan'; X.uid = uid; switchTab('pesan'); }
        else if (a === 'tutup') { X.uid = ''; repaint(); }
        else if (a === 'buka') {
            confirmModal('Buka blokir?', 'Pengguna ini bisa memakai GEALDO lagi dan halamannya dimuat ulang otomatis.', function () {
                GZS.api().then(function (api) { return api.unblock(uid); }).then(function () { toast('Blokir dibuka.', 'success'); })
                    .catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
            });
        } else if (a === 'balas') {
            var tx = D.getElementById('gzax-tx'), t = tx && tx.value.trim(); if (!t) return;
            tx.disabled = true;
            GZS.api().then(function (api) { return api.sendSupport({ uid: uid, from: 'admin', text: t.slice(0, 500), adminName: (authUser && authUser.name) || 'Admin' }); })
                .then(function () { tx.value = ''; }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); })
                .then(function () { tx.disabled = false; tx.focus(); });
        }
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'gzax-tx') { e.preventDefault(); var b = D.querySelector('[data-gzax="balas"]'); b && b.click(); } });

    function switchTab(id) { var b = D.querySelector('.gz-tab[data-id="' + id + '"]'); if (b) b.click(); }

    /* ---------- kait untuk admin.js ---------- */
    W.GZAX = {
        tabs: [['blokir', 'Blokir'], ['pesan', 'Pesan']],
        html: function (tab) { X.tab = tab; setTimeout(function () { var m = D.getElementById('gzax-msgs'); if (m) m.scrollTop = m.scrollHeight; if (tab === 'pesan' && X.uid) tandai(X.uid); badge(); }, 0); return '<div id="gzax-body" class="space-y-3">' + (tab === 'blokir' ? blokirHtml() : pesanHtml()) + '</div>'; },
        buka: function (tab, uid) { X.uid = uid || X.uid; X.tab = tab; switchTab(tab); },
        baru: jmlBaru
    };
})();
