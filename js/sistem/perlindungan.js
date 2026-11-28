/* =====================================================================
   GEALDO · Perlindungan v2: alat pengembang (F12 dll.), cetak, dan tangkapan layar.
   Pelanggar langsung diblokir (GZB.lapor) dan tercatat di Admin > Blokir.
   Admin otomatis dikecualikan.

   Perbedaan dari v1:
   - Berlaku juga di localhost/192.168.x (dulu otomatis MATI di sana, itu sebabnya
     F12 terasa tidak diblokir saat uji lokal). Untuk bekerja di lokal tanpa terblokir:
     buka  gogo.html?proteksi=off   (hanya berlaku di localhost/file, tidak di domain asli).
   - Deteksi DevTools berlapis: pintasan, getter konsol (console.log, bukan debug yang
     disembunyikan Chrome), waktu `debugger`, dan selisih ukuran jendela (DevTools menempel).
   - Pencetakan / simpan PDF disembunyikan.

   CATATAN JUJUR: browser tidak bisa benar-benar mencegah orang melihat kode yang
   dikirim ke perangkatnya (view-source, curl, matikan JavaScript, buka data/*.json
   langsung). Ini hanya menyulitkan pengguna awam. Pengamanan sungguhan untuk
   data/kunci jawaban ada di server (firestore.rules / Cloud Functions).
   ===================================================================== */
(function () {
    'use strict';
    var W = window, D = document;
    var C = W.GZ_PROTEKSI = Object.assign({
        aktif: true,
        devtools: true,
        screenshot: true,
        bebaskanAdmin: true,
        bebaskanLocalhost: false,  /* true = mati di localhost (cara lama) */
        blokirKlikKanan: true,
        blokirCetak: true
    }, W.GZ_PROTEKSI || {});

    var local = /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname) || location.protocol === 'file:';
    if (local && /[?&]proteksi=off/.test(location.search)) return;
    if (!C.aktif || (C.bebaskanLocalhost && local)) return;
    var sentuh = ('ontouchstart' in W) || (navigator.maxTouchPoints > 0 && !W.matchMedia('(pointer:fine)').matches);
    var HINT = 'gz_adm_hint', done = false;

    function adminHint() { try { return localStorage.getItem(HINT) === '1'; } catch (e) { return false; } }
    /* tandai perangkat admin supaya tidak sempat terblokir sebelum status admin terbaca */
    setInterval(function () {
        try { if (W.GZ_ADMIN_READY && W.gzIsAdmin) { if (gzIsAdmin()) localStorage.setItem(HINT, '1'); else if (typeof authUser !== 'undefined' && authUser) localStorage.removeItem(HINT); } } catch (e) { }
    }, 3000);

    function bebas() {
        if (!C.bebaskanAdmin) return false;
        if (adminHint()) return true;
        try { return !!(W.gzIsAdmin && W.GZ_ADMIN_READY && gzIsAdmin()); } catch (e) { return false; }
    }

    /* tunggu status admin terbaca (maks ~7 dtk) sebelum menghukum; pengguna tanpa login tidak mungkin admin */
    function tegakkan(alasan, rincian) {
        if (done || (W.GZB && GZB.aktif())) return;
        var t0 = Date.now();
        (function tunggu() {
            var masuk = typeof authUser !== 'undefined' && authUser;
            var siap = !masuk ? !!W.GZB_AUTH : !!W.GZ_ADMIN_READY;
            if (bebas()) return;
            if (!siap && Date.now() - t0 < 7000) return setTimeout(tunggu, 250);
            if (done) return; done = true;
            try { W.GZB && GZB.lapor(alasan, rincian); } catch (e) { }
        })();
    }

    /* ---------- tombol pintasan ---------- */
    D.addEventListener('keydown', function (e) {
        var k = String(e.key || ''), K = k.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
        if (C.devtools) {
            var dt = k === 'F12' || (ctrl && e.shiftKey && 'ijc'.indexOf(K) >= 0 && K.length === 1) || (e.metaKey && e.altKey && 'ijcu'.indexOf(K) >= 0 && K.length === 1) || (ctrl && !e.shiftKey && !e.altKey && K === 'u');
            if (dt) { if (!bebas()) { e.preventDefault(); e.stopImmediatePropagation(); } return tegakkan('devtools', 'Pintasan ' + (k === 'F12' ? 'F12' : (e.metaKey ? 'Cmd' : 'Ctrl') + '+' + (e.shiftKey ? 'Shift+' : '') + k.toUpperCase())); }
        }
        if (C.screenshot) {
            var ss = k === 'PrintScreen' || (e.metaKey && e.shiftKey && (K === 's' || '345'.indexOf(k) >= 0 && k.length === 1)) || (e.shiftKey && e.getModifierState && e.getModifierState('OS') && K === 's');
            if (ss) { try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) { } return tegakkan('screenshot', 'Tombol tangkapan layar: ' + k); }
        }
        if (ctrl && !e.shiftKey && (K === 's' || (C.blokirCetak && K === 'p')) && !bebas()) e.preventDefault();
    }, true);
    D.addEventListener('keyup', function (e) {
        if (C.screenshot && e.key === 'PrintScreen') { try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) { } tegakkan('screenshot', 'Tombol PrintScreen'); }
    }, true);

    /* ---------- klik kanan (menu "Inspect") ---------- */
    if (C.blokirKlikKanan) D.addEventListener('contextmenu', function (e) {
        if (bebas()) return;
        var t = e.target; if (t && t.closest && t.closest('input,textarea,[contenteditable="true"]')) return;
        e.preventDefault();
    });

    /* ---------- cetak / simpan PDF: isi halaman disembunyikan ---------- */
    if (C.blokirCetak) {
        var stCetak = null;
        W.addEventListener('beforeprint', function () {
            if (bebas() || stCetak) return;
            stCetak = D.createElement('style');
            stCetak.textContent = '@media print{body *{visibility:hidden!important}body::after{content:"Pencetakan dinonaktifkan";visibility:visible;display:block;padding:40px;font:600 20px sans-serif}}';
            D.head.appendChild(stCetak);
        });
        W.addEventListener('afterprint', function () { if (stCetak) { stCetak.remove(); stCetak = null; } });
    }

    /* ---------- deteksi DevTools terbuka (komputer; tidak bergantung pada pintasan) ---------- */
    if (C.devtools && !sentuh) {
        var skor = 0, ukuran = 0, dprAwal = W.devicePixelRatio;

        /* 1) getter: DevTools membaca properti objek yang dicetak ke konsol (console.log, bukan .debug) */
        function lewatKonsol() {
            var kena = false, el = new Image(), re = /./;
            Object.defineProperty(el, 'id', { get: function () { kena = true; return ''; } });
            re.toString = function () { kena = true; return ''; };
            try { console.log('%c', el); console.log(re); console.clear(); } catch (e) { }
            return kena;
        }
        /* 2) waktu `debugger`: berhenti lama bila DevTools terbuka */
        function lewatDebugger() {
            var t = performance.now();
            (function () { debugger; })();
            return performance.now() - t > 250;
        }
        /* 3) DevTools menempel: tepat SATU dimensi jauh lebih besar (zoom membuat keduanya besar, jadi diabaikan) */
        function lewatUkuran() {
            if (Math.abs(W.devicePixelRatio - dprAwal) > 0.01) { dprAwal = W.devicePixelRatio; return false; }
            var dw = W.outerWidth - W.innerWidth, dh = W.outerHeight - W.innerHeight;
            if (!W.outerWidth || D.fullscreenElement) return false;
            return (dw > 220 && dh < 170) || (dh > 330 && dw < 70);
        }

        setInterval(function () {
            if (D.hidden || done || bebas()) return;
            var kuat = lewatKonsol(), debug = lewatDebugger();
            if (kuat || debug) { if (++skor >= 2) tegakkan('devtools', kuat ? 'Konsol DevTools terbuka' : 'DevTools menghentikan eksekusi'); }
            else skor = 0;
            if (lewatUkuran()) { if (++ukuran >= 3) tegakkan('devtools', 'DevTools terbuka (menempel di jendela)'); }
            else ukuran = 0;
        }, 1200);
    }
})();
