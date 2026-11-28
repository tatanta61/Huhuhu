/* Navbar adaptif: bila ruang tidak cukup, kecilkan bertahap (ikon saja -> sembunyikan menu tengah ->
   sembunyikan tulisan logo) sehingga tidak ada elemen yang bertumpuk atau tertutup. */
(function () {
    var hd = null, row = null, nav = null, raf = 0;
    var STAGES = ['gz-compact', 'gz-nonav', 'gz-noword'];

    function over() {
        var rr = row.getBoundingClientRect(), cs = getComputedStyle(row);
        var right = rr.right - parseFloat(cs.paddingRight) + 1, left = rr.left + parseFloat(cs.paddingLeft) - 1;
        var kids = [].filter.call(row.children, function (k) { return k.getBoundingClientRect().width > 0; });
        if (!kids.length) return false;
        var f = kids[0].getBoundingClientRect(), l = kids[kids.length - 1].getBoundingClientRect();
        if (l.right > right || f.left < left) return true;
        if (kids.length > 1 && f.right > kids[kids.length - 1].getBoundingClientRect().left + 1) return true;
        if (nav && getComputedStyle(nav).display !== 'none' && nav.scrollWidth > nav.clientWidth + 1) return true;
        return false;
    }

    function fit() {
        raf = 0;
        hd = document.querySelector('header.fixed');
        if (!hd) return;
        row = hd.firstElementChild; nav = hd.querySelector('nav');
        if (!row) return;
        STAGES.forEach(function (c) { hd.classList.remove(c); });
        for (var i = 0; i < STAGES.length && over(); i++) hd.classList.add(STAGES[i]);
    }

    function schedule() { if (!raf) raf = requestAnimationFrame(fit); }

    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    window.addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);

    var h = document.querySelector('header.fixed');
    if (h) {
        if (window.ResizeObserver) new ResizeObserver(schedule).observe(h);
        if (window.MutationObserver) new MutationObserver(schedule).observe(h, { childList: true, subtree: true, characterData: true });
    }
    [100, 600, 1500, 3500].forEach(function (t) { setTimeout(schedule, t); });
    schedule();
})();
