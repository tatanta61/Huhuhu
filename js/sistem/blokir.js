/* =====================================================================
   GEALDO · Blokir akun + tombol "Kabari admin".
   GZB.lapor(alasan, rincian)  -> blokir pengguna ini (dipanggil perlindungan.js)
   GZB.tampilkan(bukaPesan)    -> tampilkan layar blokir
   Data: blocked/<uid>, blocked_devices/<perangkat>, support_messages (lihat backend-sistem.js).
   Pemeriksaan ulang tiap login; admin membuka blokir dari Admin > Blokir.
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, LK = 'gz_blk';
    var S = { rec: null, el: null, unsubB: null, unsubM: null, msgs: [], chat: false, last: 0, started: false, firstSnap: true, uid: '' };
    var esc = function (s) { return GZS.esc(s); };

    function localGet() { try { return JSON.parse(localStorage.getItem(LK) || 'null'); } catch (e) { return null; } }
    function localSet(r) { try { r ? localStorage.setItem(LK, JSON.stringify(r)) : localStorage.removeItem(LK); } catch (e) { } }

    function lock(on) {
        var r = D.getElementById('app-root'), h = D.querySelector('header'), ft = D.querySelector('footer');
        [r, h, ft].forEach(function (n) { if (n) { try { n.inert = on; } catch (e) { } if (on) n.setAttribute('aria-hidden', 'true'); else n.removeAttribute('aria-hidden'); } });
        D.documentElement.classList.toggle('gz-blokir-aktif', on);
    }

    function view() {
        var r = S.rec; if (!r) return;
        if (!S.el || !D.body.contains(S.el)) { S.el = D.createElement('div'); S.el.id = 'gz-blk'; S.el.setAttribute('role', 'alertdialog'); S.el.setAttribute('aria-modal', 'true'); S.el.setAttribute('aria-labelledby', 'gz-blk-t'); D.body.appendChild(S.el); bind(); }
        var w = GZS.who(), masuk = !!w.uid;
        var info = [['Username', r.username || w.username || '-'], ['ID akun', r.shortId || w.shortId || '-']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('');
        var chat = '';
        if (S.chat) {
            chat = '<div class="gzb-chat"><div class="gzb-msgs" id="gzb-msgs">' + (S.msgs.length ? S.msgs.map(function (m) {
                return '<div class="gzb-m ' + (m.from === 'admin' ? 'adm' : 'me') + '"><span>' + esc(m.text) + '</span><em>' + (m.from === 'admin' ? 'Admin · ' : '') + GZS.fmt(m.createdAt) + '</em></div>';
            }).join('') : '<p class="gzb-kosong">Tulis pesan untuk admin. Jelaskan apa yang terjadi.</p>') + '</div>' +
                '<div class="gzb-form"><textarea id="gzb-tx" maxlength="500" rows="2" placeholder="Tulis pesan ke admin..." aria-label="Pesan ke admin"></textarea><button type="button" data-gzb="kirim" id="gzb-kirim">Kirim</button></div></div>';
        }
        var aksi = !masuk ? '<button type="button" class="gzb-pri" data-gzb="masuk">Masuk dengan Google untuk mengabari admin</button>'
            : '<button type="button" class="gzb-pri" data-gzb="chat">' + (S.chat ? 'Sembunyikan pesan' : 'Kabari admin / minta buka blokir') + '</button>';
        var keep = S.el.querySelector('#gzb-tx'), draft = keep ? keep.value : '', focus = keep && D.activeElement === keep;
        S.el.innerHTML = '<div class="gzb-card"><div class="gzb-ic" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg></div>' +
            '<h2 id="gzb-t" class="gzb-t">Akunmu diblokir</h2><p class="gzb-d">' + esc(r.pesan || 'Sistem mendeteksi tindakan yang tidak diizinkan (' + (r.alasan === 'screenshot' ? 'pengambilan tangkapan layar' : 'membuka alat pengembang') + '). Akses dikunci sampai admin membukanya.') + '</p>' +
            '<dl class="gzb-i">' + info + '</dl>' + aksi + chat +
            '<p class="gzb-n">Halaman ini terbuka otomatis begitu admin membuka blokirmu.</p></div>';
        var tx = S.el.querySelector('#gzb-tx'); if (tx) { tx.value = draft; if (focus) tx.focus(); }
        var ms = S.el.querySelector('#gzb-msgs'); if (ms) ms.scrollTop = ms.scrollHeight;
    }

    function bind() {
        S.el.addEventListener('click', function (e) {
            var b = e.target.closest('[data-gzb]'); if (!b) return;
            var a = b.getAttribute('data-gzb');
            if (a === 'masuk') { W.doSignIn && doSignIn(); }
            else if (a === 'chat') { S.chat = !S.chat; view(); if (S.chat) { sub(); GZN && GZN.ajak('Aktifkan notifikasi agar tahu saat admin membalas.'); } }
            else if (a === 'kirim') kirim();
        });
        S.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'gzb-tx') { e.preventDefault(); kirim(); } });
    }

    function kirim() {
        var tx = D.getElementById('gzb-tx'); if (!tx) return;
        var t = tx.value.trim(); if (!t) return;
        if (Date.now() - S.last < 3000) { toast('Tunggu sebentar sebelum mengirim lagi.', 'warn'); return; }
        var w = GZS.who(); if (!w.uid) { toast('Masuk dulu untuk mengirim pesan.', 'warn'); return; }
        S.last = Date.now(); tx.disabled = true;
        GZS.api().then(function (a) { return a.sendSupport({ uid: w.uid, from: 'user', text: t.slice(0, 500), username: w.username, name: w.name, shortId: w.shortId }); })
            .then(function () { tx.value = ''; toast('Pesan terkirim ke admin.', 'success'); })
            .catch(function (e) { toast('Pesan gagal terkirim: ' + (e.code || e.message), 'error'); })
            .then(function () { tx.disabled = false; tx.focus(); });
    }

    function sub() {
        var w = GZS.who(); if (!w.uid || S.unsubM) return;
        S.firstSnap = true;
        GZS.api().then(function (a) {
            S.unsubM = a.subSupportMine(w.uid, function (list) {
                var baru = list.filter(function (m) { return m.from === 'admin' && !m.pending; });
                if (!S.firstSnap) baru.forEach(function (m) { if (!S.msgs.some(function (x) { return x.id === m.id; })) GZN.push({ id: 'adm-' + m.id, judul: 'Balasan admin', isi: m.text.slice(0, 120), aksi: { tipe: 'blokir-pesan' } }); });
                S.firstSnap = false; S.msgs = list; if (S.rec) view();
            });
        });
    }

    function tampilkan(bukaPesan) {
        if (!S.rec) return;
        if (bukaPesan) S.chat = true;
        lock(true); view(); if (S.chat) sub();
    }

    function sembunyi() {
        if (S.el) { S.el.remove(); S.el = null; }
        lock(false);
    }

    function dibuka() {
        localSet(null); S.rec = null; sembunyi();
        if (S.unsubB) { try { S.unsubB(); } catch (e) { } S.unsubB = null; }
        if (S.unsubM) { try { S.unsubM(); } catch (e) { } S.unsubM = null; }
        GZN.push({ id: 'unb-' + Date.now(), judul: 'Blokir dibuka', isi: 'Admin sudah membuka blokirmu. Memuat ulang...', diam: false });
        setTimeout(function () { location.reload(); }, 1400);
    }

    /* pantau dokumen blokir milik akun ini: bila hilang = admin membukanya */
    function watch(uid) {
        if (S.unsubB || !uid) return;
        GZS.api().then(function (a) {
            var first = true;
            S.unsubB = a.subBlock(uid, function (r) {
                if (r) { S.rec = Object.assign({}, S.rec || {}, r, { synced: true }); if (first) { tampilkan(); } else view(); }
                else if (S.rec && (!first || S.rec.synced)) dibuka(); /* tercatat di server lalu hilang = admin membukanya */
                else if (S.rec) simpan(S.rec); /* belum tertulis di server: tulis dari catatan lokal */
                first = false;
            });
        });
    }

    function simpan(rec) {
        var w = GZS.who(); if (!w.uid) return Promise.resolve();
        var r = Object.assign({}, rec, { uid: w.uid, username: rec.username || w.username, name: w.name, email: w.email, shortId: w.shortId, dev: GZS.devId() });
        return GZS.ip().then(function (ip) { r.ip = ip || rec.ip || ''; return GZS.api(); }).then(function (a) { return a.putBlock(r); })
            .then(function () { r.synced = true; S.rec = r; localSet(r); }).catch(function (e) { console.warn('putBlock', e); });
    }

    function lapor(alasan, rincian) {
        if (S.rec) return;
        var w = GZS.who();
        S.rec = { alasan: alasan, rincian: String(rincian || '').slice(0, 200), username: w.username, ua: String(navigator.userAgent || '').slice(0, 180), waktu: Date.now(), dev: GZS.devId() };
        localSet(S.rec);
        tampilkan();
        GZS.ip().then(function (ip) { S.rec.ip = ip; localSet(S.rec); });
        if (w.uid) { simpan(S.rec).then(function () { watch(w.uid); }); }
    }

    /* tiap login: cek blokir akun, blokir perangkat, dan catatan lokal yang belum terkirim */
    function cek(u) {
        if (!u || !u.uid) return;
        S.uid = u.uid;
        GZS.api().then(function (a) {
            return Promise.all([a.getBlock(u.uid).catch(function () { return null; }), a.getDevBlock(GZS.devId()).catch(function () { return null; })]);
        }).then(function (r) {
            var loc = localGet();
            if (r[0]) { S.rec = Object.assign({}, r[0], { synced: true }); localSet(S.rec); watch(u.uid); tampilkan(); }
            else if (loc && loc.synced) { localSet(null); if (S.rec) dibuka(); } /* admin sudah membuka blokir saat pengguna offline */
            else if (loc && !(W.gzIsAdmin && gzIsAdmin(u))) { S.rec = loc; simpan(loc).then(function () { watch(u.uid); }); tampilkan(); }
            else if (r[1] && !(W.gzIsAdmin && gzIsAdmin(u))) { lapor('perangkat', 'Perangkat ini sebelumnya diblokir'); }
            else if (loc) localSet(null);
        });
    }

    W.GZB = { lapor: lapor, tampilkan: tampilkan, aktif: function () { return !!S.rec; } };

    /* layar blokir langsung muncul bila perangkat ini sudah tercatat, tanpa menunggu login */
    var loc0 = localGet();
    if (loc0) { S.rec = loc0; var go = function () { tampilkan(); }; D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', go) : go(); }

    Backend.get().then(function (be) { if (be.onAuth) be.onAuth(function (u) { W.GZB_AUTH = true; cek(u); }); });
    /* pagar: bila layar dihapus lewat inspeksi, pasang lagi */
    setInterval(function () { if (S.rec && (!S.el || !D.body.contains(S.el))) { S.el = null; tampilkan(); } }, 1500);
})();
