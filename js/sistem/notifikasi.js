/* =====================================================================
   GEALDO · Notifikasi. Lonceng di header + notifikasi browser.
   GZN.push({ id, judul, isi, jenis, aksi }) · GZN.minta() · GZN.baca()
   Saat tab terbuka di latar/tersembunyi: notifikasi sistem browser.
   Saat tab sedang dilihat: toast di dalam halaman.
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, KEY = 'gz_notif_v1', MAX = 30;
    var list = [], open = false, bell, panel, badge;
    function load() { try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { list = []; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch (e) { } }
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var ago = function (t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? 'baru saja' : s < 3600 ? Math.floor(s / 60) + ' mnt lalu' : s < 86400 ? Math.floor(s / 3600) + ' jam lalu' : new Date(t).toLocaleDateString('id-ID'); };
    var unread = function () { return list.filter(function (x) { return !x.dibaca; }).length; };
    var SUPPORTED = 'Notification' in W;

    function native(judul, isi, tag, aksi) {
        if (!SUPPORTED || Notification.permission !== 'granted') return false;
        var opt = { body: isi, tag: tag || undefined, data: { aksi: aksi || null }, renotify: !!tag };
        var viaSw = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration() : null;
        (viaSw || Promise.resolve(null)).then(function (reg) {
            if (reg && reg.showNotification) return reg.showNotification(judul, opt);
            var n = new Notification(judul, opt);
            n.onclick = function () { W.focus(); run(aksi); n.close(); };
        }).catch(function () { });
        return true;
    }

    function run(aksi) {
        if (!aksi) return;
        try {
            if (aksi.tipe === 'admin-pesan') { router.navigate('admin'); setTimeout(function () { W.GZAX && GZAX.buka('pesan', aksi.uid); }, 350); }
            else if (aksi.tipe === 'blokir-pesan') { W.GZB && GZB.tampilkan(true); }
            else if (aksi.tipe === 'admin-blokir') { router.navigate('admin'); setTimeout(function () { W.GZAX && GZAX.buka('blokir'); }, 350); }
            else if (aksi.tipe === 'muat-ulang') { W.GZU && GZU.tampilkan(true); }
        } catch (e) { }
    }

    function push(n) {
        if (!n || !n.id) return;
        if (list.some(function (x) { return x.id === n.id; })) return;
        list.unshift({ id: n.id, judul: n.judul || '', isi: n.isi || '', jenis: n.jenis || 'info', aksi: n.aksi || null, t: Date.now(), dibaca: false });
        list = list.slice(0, MAX); save(); render();
        var terlihat = D.visibilityState === 'visible' && D.hasFocus();
        if (n.diam) return;
        if (!terlihat && native(n.judul, n.isi, n.id, n.aksi)) return;
        if (typeof toast === 'function') toast((n.judul ? n.judul + ': ' : '') + n.isi, n.jenis === 'bahaya' ? 'warn' : 'info', 6000);
    }

    function minta() {
        if (!SUPPORTED) { toast('Browser ini tidak mendukung notifikasi.', 'warn'); return Promise.resolve('unsupported'); }
        return Notification.requestPermission().then(function (p) {
            render();
            if (p === 'granted') { toast('Notifikasi browser aktif.', 'success'); native('GEALDO', 'Notifikasi sudah aktif.', 'uji'); }
            else if (p === 'denied') toast('Notifikasi diblokir. Izinkan lewat ikon gembok di address bar.', 'warn', 7000);
            return p;
        });
    }

    function baca() { list.forEach(function (x) { x.dibaca = true; }); save(); render(); }

    function render() {
        if (!bell) return;
        var n = unread();
        badge.textContent = n > 9 ? '9+' : String(n);
        badge.style.display = n ? 'flex' : 'none';
        bell.setAttribute('aria-label', n ? 'Notifikasi, ' + n + ' belum dibaca' : 'Notifikasi');
        if (!open) return;
        var perm = SUPPORTED ? Notification.permission : 'unsupported';
        var ajak = perm === 'default' ? '<button type="button" class="gzn-izin" data-gzn="izin">Aktifkan notifikasi browser</button>'
            : perm === 'denied' ? '<p class="gzn-info">Notifikasi browser diblokir. Izinkan lewat ikon gembok di address bar.</p>'
            : perm === 'unsupported' ? '<p class="gzn-info">Browser ini tidak mendukung notifikasi sistem.</p>' : '';
        panel.innerHTML = '<div class="gzn-head"><b>Notifikasi</b><button type="button" data-gzn="baca">Tandai dibaca</button></div>' + ajak +
            '<div class="gzn-list">' + (list.length ? list.map(function (x, i) {
                return '<button type="button" class="gzn-it' + (x.dibaca ? '' : ' baru') + '" data-gzn="buka" data-i="' + i + '"><span class="gzn-dot"></span><span class="gzn-tx"><b>' + esc(x.judul) + '</b><span>' + esc(x.isi) + '</span><em>' + ago(x.t) + '</em></span></button>';
            }).join('') : '<p class="gzn-kosong">Belum ada notifikasi.</p>') + '</div>';
    }

    function toggle(f) {
        open = typeof f === 'boolean' ? f : !open;
        panel.hidden = !open; bell.setAttribute('aria-expanded', String(open));
        if (open) { render(); setTimeout(baca, 1200); }
    }

    function mount() {
        var cl = D.querySelector('header .justify-self-end');
        if (!cl || D.getElementById('gzn-bell')) return;
        bell = D.createElement('button');
        bell.id = 'gzn-bell'; bell.type = 'button'; bell.title = 'Notifikasi'; bell.setAttribute('aria-haspopup', 'true'); bell.setAttribute('aria-expanded', 'false');
        bell.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="gzn-badge" style="display:none">0</span>';
        badge = bell.querySelector('.gzn-badge');
        cl.insertBefore(bell, cl.firstElementChild);
        panel = D.createElement('div'); panel.id = 'gzn-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Notifikasi');
        D.body.appendChild(panel);
        bell.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
        D.addEventListener('click', function (e) { if (open && !panel.contains(e.target) && !bell.contains(e.target)) toggle(false); });
        D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) toggle(false); });
        panel.addEventListener('click', function (e) {
            var b = e.target.closest('[data-gzn]'); if (!b) return;
            var a = b.getAttribute('data-gzn');
            if (a === 'izin') minta(); else if (a === 'baca') baca();
            else if (a === 'buka') { var it = list[Number(b.getAttribute('data-i'))]; toggle(false); it && run(it.aksi); }
        });
        render();
    }

    /* klik notifikasi sistem (dari service worker) membuka halaman terkait */
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.tipe === 'klik-notif') run(e.data.aksi); });

    /* ajakan sekali per sesi untuk admin dan pengguna terblokir (izin harus lewat klik) */
    var diajak = false;
    function ajak(alasan) {
        if (diajak || !SUPPORTED || Notification.permission !== 'default') return;
        try { if (sessionStorage.getItem('gz_ajak')) return; sessionStorage.setItem('gz_ajak', '1'); } catch (e) { }
        diajak = true;
        var b = D.createElement('div'); b.className = 'gzn-ajak';
        b.innerHTML = '<span>' + esc(alasan) + '</span><button type="button">Aktifkan</button><button type="button" class="x" aria-label="Tutup">×</button>';
        b.children[1].onclick = function () { minta(); b.remove(); };
        b.children[2].onclick = function () { b.remove(); };
        D.body.appendChild(b); setTimeout(function () { b.remove(); }, 20000);
    }

    load();
    W.GZN = { push: push, minta: minta, baca: baca, ajak: ajak, daftar: function () { return list.slice(); } };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
})();
