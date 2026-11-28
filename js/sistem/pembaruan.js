/* =====================================================================
   GEALDO · Pembaruan. Membandingkan version.json dengan versi yang terakhir
   dipakai perangkat ini. Pengguna lama yang masuk lagi melihat pop up
   "Gealdo telah update". Klik tombolnya: cache dibersihkan, file terbaru
   diunduh, halaman refresh otomatis.
   Cara merilis: ubah "version" di version.json (angka bebas, harus beda).
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, VK = 'gz_ver_seen', remote = null, el = null, sibuk = false, tampil = false, nanti = false;
    var esc = function (s) { return GZS.esc(s); };
    var local = /^(localhost|127\.|\[::1\])/.test(location.hostname);

    function seen() { try { return localStorage.getItem(VK) || ''; } catch (e) { return ''; } }
    function setSeen(v) { try { localStorage.setItem(VK, v); } catch (e) { } }
    function penggunaLama() {
        try {
            if (localStorage.getItem('tka_Gealdo_state_v4')) return true;
            for (var i = 0; i < localStorage.length; i++) if (/^gealdo_/.test(localStorage.key(i))) return true;
        } catch (e) { }
        return false;
    }
    function ambil() {
        return fetch('version.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return (remote = j && j.version ? j : null); }).catch(function () { return null; });
    }

    function daftarSw(v) {
        if (!('serviceWorker' in navigator) || (local && !/[?&]sw=1/.test(location.search))) return;
        navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(v)).catch(function () { });
    }

    function tutup() { if (el) { el.classList.remove('on'); var e = el; setTimeout(function () { e.remove(); }, 250); el = null; } tampil = false; }

    function tampilkan(paksa) {
        if (!remote || tampil) return; tampil = true;
        el = D.createElement('div'); el.id = 'gzu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'gzu-t');
        var cat = (remote.catatan || []).slice(0, 5).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
        el.innerHTML = '<div class="gzu-card"><div class="gzu-ic" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg></div>' +
            '<h2 id="gzu-t">' + esc(remote.judul || 'Gealdo telah update!') + '</h2><p>Silakan klik untuk memulai fitur dan tampilan baru.</p>' + (cat ? '<ul>' + cat + '</ul>' : '') +
            '<div class="gzu-bar" hidden><i></i></div><p class="gzu-st" hidden></p>' +
            '<div class="gzu-act"><button type="button" class="gzu-go" data-gzu="go">Mulai fitur &amp; tampilan baru</button>' + (remote.wajib ? '' : '<button type="button" class="gzu-later" data-gzu="nanti">Nanti</button>') + '</div></div>';
        D.body.appendChild(el); requestAnimationFrame(function () { el && el.classList.add('on'); });
        el.addEventListener('click', function (e) { var b = e.target.closest('[data-gzu]'); if (!b) return; if (b.getAttribute('data-gzu') === 'go') perbarui(); else { nanti = true; tutup(); } });
        var go = el.querySelector('.gzu-go'); go && go.focus();
    }

    /* unduh ulang semua file halaman ini (lewati cache HTTP), bersihkan CacheStorage, lalu muat ulang */
    function perbarui() {
        if (sibuk) return; sibuk = true;
        var bar = el.querySelector('.gzu-bar'), fill = bar.firstElementChild, st = el.querySelector('.gzu-st'), act = el.querySelector('.gzu-act');
        act.hidden = true; bar.hidden = false; st.hidden = false; st.textContent = 'Menyiapkan tampilan baru...';
        var urls = [].slice.call(D.querySelectorAll('script[src],link[rel="stylesheet"][href]')).map(function (n) { return n.src || n.href; })
            .filter(function (u) { return u.indexOf(location.origin) === 0; });
        urls.push(location.href.split('#')[0], new URL('data/daftar.json', location.href).href, new URL('version.json', location.href).href);
        (remote.segarkan || []).forEach(function (p) { urls.push(new URL(p, location.href).href); });
        urls = urls.filter(function (u, i) { return urls.indexOf(u) === i; });
        var n = 0, total = urls.length, idx = 0;
        var hapus = ('caches' in W) ? caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); }).catch(function () { }) : Promise.resolve();
        function kerja() {
            if (idx >= total) return Promise.resolve();
            var u = urls[idx++];
            return fetch(u, { cache: 'reload' }).catch(function () { }).then(function () { n++; fill.style.width = Math.round(n / total * 100) + '%'; return kerja(); });
        }
        hapus.then(function () { return Promise.all([kerja(), kerja(), kerja(), kerja(), kerja(), kerja()]); }).then(function () {
            st.textContent = 'Selesai. Memuat ulang...';
            setSeen(remote.version);
            var reg = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
            return reg.then(function (r) { return r ? r.unregister() : null; }).catch(function () { });
        }).then(function () { setTimeout(function () { location.reload(); }, 350); });
    }

    function periksa(awal) {
        return ambil().then(function (r) {
            if (!r) return;
            var s = seen();
            if (awal) {
                if (!s && !penggunaLama()) { setSeen(r.version); daftarSw(r.version); return; }   /* pengguna baru: tidak perlu pop up */
                if (s === r.version) { daftarSw(r.version); return; }
                /* pengguna lama + versi beda: tunggu loader selesai lalu tampilkan */
                setTimeout(function () { tampilkan(); GZN && GZN.push({ id: 'upd-' + r.version, judul: r.judul || 'Gealdo telah update!', isi: 'Klik untuk memulai fitur dan tampilan baru.', aksi: { tipe: 'muat-ulang' }, diam: true }); }, 1800);
            } else if (s !== r.version && s && !nanti) { tampilkan(); }
        });
    }

    W.GZU = { tampilkan: function () { tampil = false; remote ? tampilkan() : ambil().then(function () { tampilkan(); }); }, versi: function () { return seen(); } };

    var mulai = function () { periksa(true); };
    D.readyState === 'complete' ? mulai() : W.addEventListener('load', mulai);
    /* cek ulang saat tab kembali dibuka dan tiap 10 menit */
    D.addEventListener('visibilitychange', function () { if (!D.hidden && remote) periksa(false); });
    setInterval(function () { if (!D.hidden) periksa(false); }, 600000);
})();
