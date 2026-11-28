(function () {
    var KEY = 'gealdo_theme', FONT = 'gz-sketch-font';
    var IDS = ['gealdo-sketch', 'gealdo-sketch-over', 'gealdo-sketsa-saver'];
    function get() { try { return localStorage.getItem(KEY) === 'sketsa' ? 'sketsa' : 'awan'; } catch (e) { return 'awan'; } }
    function apply(th) {
        var on = th === 'sketsa';
        document.documentElement.setAttribute('data-theme', th);
        IDS.forEach(function (id) { var s = document.getElementById(id); if (s) s.media = on ? 'all' : 'not all'; });
        if (on && !document.getElementById(FONT)) {
            var l = document.createElement('link');
            l.id = FONT; l.rel = 'stylesheet';
            l.href = 'https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Gloria+Hallelujah&display=swap';
            document.head.appendChild(l);
        }
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute('content', on ? '#f0f1f2' : '#f2f3f4');
        document.querySelectorAll('[data-theme-pick]').forEach(function (b) {
            b.setAttribute('aria-checked', String(b.getAttribute('data-theme-pick') === th));
        });
    }
    window.gzSetTheme = function (th) {
        th = th === 'sketsa' ? 'sketsa' : 'awan';
        try { localStorage.setItem(KEY, th); } catch (e) { }
        apply(th);
        return th;
    };
    window.gzThemeHTML = function () {
        var cur = get();
        var opt = function (id, name, desc) {
            return '<button type="button" role="radio" class="gz-theme-opt" data-theme-pick="' + id + '" aria-checked="' + (cur === id) + '"><b>' + name + '</b><span>' + desc + '</span></button>';
        };
        return '<div class="gz-theme-grid" role="radiogroup" aria-label="Tema tampilan">' +
            opt('awan', 'Lembar', 'Tampilan bawaan: kertas milimeter, tinta hijau papan tulis, dan coretan pulpen merah.') +
            opt('sketsa', 'Cetak', 'Hitam putih seperti hasil cetak. Menjaga mata dan menghemat baterai: tanpa latar kotak, tanpa animasi hias.') +
            '</div>';
    };
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-theme-pick]');
        if (!b) return;
        var th = window.gzSetTheme(b.getAttribute('data-theme-pick'));
        if (window.toast) toast(th === 'sketsa' ? 'Tema Cetak aktif.' : 'Tema Lembar aktif.', 'success');
    });
    apply(get());
})();
