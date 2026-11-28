/* =====================================================================
   GEALDO · Kelancaran. Muat SETELAH utilitas.js dan router.js.
   1) icons() digabung: puluhan panggilan beruntun = satu pemindaian ikon
   2) perpindahan halaman: fade masuk singkat (transform/opacity saja)
   3) mode ringan otomatis di perangkat lemah (tanpa blur, animasi dikurangi)
   4) animasi dijeda saat tab di latar belakang
   5) menyingkirkan penundaan ketuk 300 ms dan scroll listener berat
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document, H = D.documentElement;

    /* ---- 1. icons() gabungan (tepi depan langsung jalan, sisanya digabung) ---- */
    var asli = W.icons, last = 0, antre = false;
    if (typeof asli === 'function') W.icons = function () {
        var n = performance.now();
        if (n - last > 80) { last = n; return asli(); }
        if (antre) return; antre = true;
        setTimeout(function () { antre = false; last = performance.now(); asli(); }, 80);
    };

    /* ---- 2. transisi halaman: render tetap sinkron, hanya ditambah fade masuk 160 ms ---- */
    var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof router === 'object' && !reduce) {
        var nav = router.navigate;
        router.navigate = function () {
            var r = nav.apply(this, arguments), root = D.getElementById('app-root');
            if (root && root.firstChild) { root.classList.remove('gz-enter'); void root.offsetWidth; root.classList.add('gz-enter'); }
            return r;
        };
    }

    /* ---- 3. mode ringan ---- */
    var pref = ''; try { pref = localStorage.getItem('gz_perf') || ''; } catch (e) { }
    if (/[?&]lite=1/.test(location.search)) pref = 'lite';
    var lemah = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
    if (pref === 'lite' || (pref !== 'full' && lemah)) H.classList.add('gz-lite');
    W.gzPerf = function (m) { try { m ? localStorage.setItem('gz_perf', m) : localStorage.removeItem('gz_perf'); } catch (e) { } location.reload(); };

    /* ---- 4. jeda animasi di latar belakang ---- */
    D.addEventListener('visibilitychange', function () { H.classList.toggle('gz-bg', D.hidden); });

    /* ---- 5. pendengar sentuh/gulir pasif untuk skrol mulus ---- */
    try {
        var ori = EventTarget.prototype.addEventListener;
        EventTarget.prototype.addEventListener = function (t, f, o) {
            if ((t === 'touchstart' || t === 'touchmove' || t === 'wheel' || t === 'mousewheel') && (o === undefined || o === false || o === null)) o = { passive: true };
            return ori.call(this, t, f, o);
        };
    } catch (e) { }
})();
