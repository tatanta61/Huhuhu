/* =====================================================================
   GEALDO · Animasi bervariasi (pasangan css/animasi-variasi.css)
   - Tiap JENIS elemen punya "kumpulan gerak" sendiri (judul, kartu, tombol, ikon, chip,
     baris, bilah, kolom isian). Gerak diambil dari kartu kocok, jadi elemen yang
     bersebelahan TIDAK PERNAH sama.
   - Muncul saat masuk layar (IntersectionObserver) dengan jeda bertahap.
   - Hanya pada ~3 detik pertama setelah pindah halaman: render ulang di halaman yang
     sama tidak membuat elemen berkedip.
   - Menu atas masuk satu per satu setelah intro selesai.
   - Ikon yang sudah tampil diberi gerak diam berbeda-beda (melayang, bernapas, goyang...).
   - Klik logo: seluruh animasi logo diputar ulang.
   Patuh prefers-reduced-motion. Paksa tetap menyala: tambah ?gerak=penuh di alamat,
   atau jalankan gzGerak('penuh') di konsol (gzGerak('auto') untuk kembali).
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, H = D.documentElement;

    /* ---- pengaturan gerak ---- */
    var pref = ''; try { pref = localStorage.getItem('gz_gerak') || ''; } catch (e) { }
    if (/[?&]gerak=penuh/.test(location.search)) pref = 'penuh';
    W.gzGerak = function (m) { try { m === 'penuh' ? localStorage.setItem('gz_gerak', 'penuh') : localStorage.removeItem('gz_gerak'); } catch (e) { } location.reload(); };
    var minta = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (pref === 'penuh') H.classList.add('gzv-penuh');
    var diam = minta && pref !== 'penuh';
    var lite = H.classList.contains('gz-lite');

    /* ---- logo: klik = putar ulang semua animasi logo (kecuali diam) ---- */
    var logoT = 0;
    function putarLogo() {
        if (diam || Date.now() - logoT < 3500) return; logoT = Date.now();
        var ic = D.getElementById('gn-icon'), wd = D.getElementById('gn-word');
        [ic, wd].forEach(function (n) { if (n) { n.classList.remove('play'); } });
        void H.offsetWidth;
        [ic, wd].forEach(function (n) { if (n) n.classList.add('play'); });
        if (ic) { ic.classList.add('gzv-klik'); setTimeout(function () { ic.classList.remove('gzv-klik'); }, 950); }
    }
    D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#gn-icon, #gn-word')) putarLogo(); }, true);

    if (diam || !('IntersectionObserver' in W)) return;

    /* ---- kumpulan gerak per jenis elemen ---- */
    var NOBLUR = lite ? { blurup: 1, zoomblur: 1 } : {};
    function pool(a) { return a.filter(function (n) { return !NOBLUR[n]; }); }
    var SETS = [
        { k: 'judul', sel: '#app-root h1, #app-root h2, #app-root h3', pool: pool(['clip', 'blurup', 'skew', 'risescale']), cap: 16, t: .85 },
        { k: 'kartu', sel: '#app-root .card-3d, #app-root .bg-white.rounded-2xl, #app-root .bg-white.rounded-3xl, #app-root .gz-ucard', pool: pool(['slide-l', 'zoom', 'flip-x', 'slide-r', 'drop', 'flip-y', 'tilt', 'swing']), cap: 26, t: .8, tahap: true },
        { k: 'tombol', sel: '#app-root button', pool: pool(['pop', 'bounce', 'spinpop', 'stretch']), cap: 14, t: .7, saring: function (el) { return !el.closest('#ai-msgs, #chat-messages-list, #lanyard-stage, #fb-list, #lb-list, [role="listbox"], [role="radiogroup"], .gz-dq-cell, #test-timer'); } },
        { k: 'chip', sel: '#app-root span.rounded-full, #app-root .badge', pool: pool(['chip-pop', 'chip-drop', 'chip-swing']), cap: 14, t: .6, saring: function (el) { return (el.textContent || '').length < 26; } },
        { k: 'ikon', sel: '#app-root svg.lucide, #app-root img', pool: pool(['spin', 'roll', 'wobble', 'zoomblur']), cap: 16, t: .8, idle: true, saring: function (el) { return !el.closest('button, #ai-msgs, #chat-messages-list'); } },
        { k: 'baris', sel: '#app-root li, #app-root tbody tr', pool: ['row-l', 'row-r'], cap: 18, t: .6, selang: true, saring: function (el) { return !el.closest('#ai-msgs, #chat-messages-list, #fb-list, #lb-list'); } },
        { k: 'bilah', sel: '#app-root .h-full.rounded-full', pool: ['bar'], cap: 10, t: 1 },
        { k: 'isian', sel: '#app-root input:not([type=hidden]):not([type=checkbox]):not([type=radio]), #app-root textarea, #app-root select', pool: ['field-a', 'field-b'], cap: 8, t: .6 }
    ];

    var root = null, view = null, viewT = 0, seen = new WeakSet(), io = null, siap = !D.getElementById('gi'), tunda = [], total = 0, idleN = 0;

    function kocok(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function ambil(S) {
        if (S.pool.length < 2) return S.pool[0];
        if (!S.deck || S.pos >= S.deck.length) { var last = S.deck && S.deck[S.deck.length - 1]; S.deck = kocok(S.pool); if (S.deck[0] === last) { S.deck.push(S.deck.shift()); } S.pos = 0; }
        return S.deck[S.pos++];
    }
    function resetKartu() { SETS.forEach(function (S) { S.deck = null; S.pos = 0; S.n = 0; }); total = 0; idleN = 0; }

    function selesai(el) {
        el.classList.remove('gzv-go'); el.removeAttribute('data-gzv'); el.style.removeProperty('--gzv-d'); el.style.removeProperty('--gzv-t');
    }
    function tampil(el, d) {
        var nama = el.getAttribute('data-gzv'); if (!nama) { el.classList.remove('gzv-pre'); return; }
        el.style.setProperty('--gzv-d', Math.round(d) + 'ms');
        el.classList.remove('gzv-pre'); el.classList.add('gzv-go');
        var fin = function (ev) { if (ev && (ev.target !== el || String(ev.animationName).indexOf('gzv-') !== 0)) return; el.removeEventListener('animationend', fin); selesai(el); if (el.__gzvIdle) jadikanDiam(el); };
        el.addEventListener('animationend', fin);
        setTimeout(function () { if (el.classList.contains('gzv-go')) fin(); }, d + 2600);
    }
    function jadikanDiam(el) {
        if (lite || idleN >= 10 || String(el.tagName).toLowerCase() !== 'svg') return; idleN++;
        var T = ['float', 'breathe', 'sway', 'blink', 'tilt'];
        el.style.setProperty('--gzv-it', (3.4 + Math.random() * 3.6).toFixed(1) + 's');
        el.style.setProperty('--gzv-id', (-Math.random() * 4).toFixed(1) + 's');
        el.setAttribute('data-gzv-idle', T[(Math.random() * T.length) | 0]);
    }

    function amati(entries) {
        var vis = entries.filter(function (e) { return e.isIntersecting; }).sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left; });
        vis.forEach(function (e, i) {
            io.unobserve(e.target);
            if (!siap) { tunda.push(e.target); return; }
            tampil(e.target, Math.min(i * 60, 420));
        });
    }

    function pindai() {
        if (!root) return;
        var v = (W.router && router.current) || 'landing', now = performance.now();
        if (v !== view) { view = v; viewT = now; resetKartu(); }
        if (now - viewT > 3000 || total > 90) return;
        SETS.forEach(function (S) {
            var els = root.querySelectorAll(S.sel);
            for (var i = 0; i < els.length; i++) {
                var el = els[i];
                if (seen.has(el) || (S.n || 0) >= S.cap || total > 90) continue;
                seen.add(el);
                if (S.saring && !S.saring(el)) continue;
                var nama = S.selang ? S.pool[(S.n || 0) % 2] : ambil(S);
                S.n = (S.n || 0) + 1; total++;
                el.setAttribute('data-gzv', nama); el.classList.add('gzv-pre');
                if (S.t) el.style.setProperty('--gzv-t', S.t + 's');
                if (S.idle) el.__gzvIdle = true;
                io.observe(el);
            }
        });
    }

    var antre = false;
    function jadwal() { if (antre) return; antre = true; requestAnimationFrame(function () { antre = false; try { pindai(); } catch (e) { } }); }

    /* ---- menu atas: masuk satu per satu setelah intro, tiap tombol beda ---- */
    function menuAtas() {
        var els = [].slice.call(D.querySelectorAll('header nav button, header #gz-nav-right > *, header .flex.items-center.space-x-2 > button'));
        var P = kocok(pool(['drop', 'zoom', 'swing', 'pop', 'flip-x', 'bounce', 'spinpop', 'stretch']));
        els.forEach(function (el, i) { if (seen.has(el)) return; seen.add(el); el.setAttribute('data-gzv', P[i % P.length]); el.style.setProperty('--gzv-t', '.7s'); el.classList.add('gzv-pre'); });
        return els.filter(function (el) { return el.classList.contains('gzv-pre'); });
    }
    var menuEls = [];

    function mulai() {
        root = D.getElementById('app-root'); if (!root) return;
        io = new IntersectionObserver(amati, { threshold: .08, rootMargin: '0px 0px -5% 0px' });
        new MutationObserver(jadwal).observe(root, { childList: true, subtree: true });
        menuEls = menuAtas();
        if (siap) setelahIntro();
        jadwal();
        /* pengaman: bila IntersectionObserver tidak bereaksi, jangan biarkan ada elemen tersembunyi selamanya */
        setTimeout(function () { var h = D.querySelectorAll('header .gzv-pre'); for (var i = 0; i < h.length; i++) { if (siap) tampil(h[i], 0); } }, 9000);
    }

    function setelahIntro() {
        siap = true;
        menuEls.forEach(function (el, i) { tampil(el, 120 + i * 90); });
        menuEls = [];
        var q = tunda.splice(0); q.forEach(function (el, i) { tampil(el, Math.min(i * 60, 420)); });
    }

    if (typeof W.__gealdoBrandOnBegin === 'function') W.__gealdoBrandOnBegin(setelahIntro); else siap = true;
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(mulai, 0); }); else mulai();
})();
