/* GEALDO · Motion v2: burung hanya di hero, reveal sekali per halaman, progress bar */
(function () {
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    var BIRD = '<svg viewBox="0 0 64 32" fill="currentColor" aria-hidden="true"><path d="M32 18C26 8 14 4 2 8c10 1 17 5 22 12l8-2 8 2c5-7 12-11 22-12C50 4 38 8 32 18z"/></svg>';

    var lastView = null;

    function mountChrome() {
        if (document.getElementById('scroll-progress'))
            return;

        var bar = document.createElement('div');
        bar.id = 'scroll-progress';
        document.body.appendChild(bar);

        var skip = document.createElement('a');
        skip.className = 'skip-link';
        skip.href = 'javascript:void(0)';
        skip.onclick = function (e) {
            e.preventDefault();
            var r = document.getElementById('app-root');

            if (r)
                r.focus();
        };
        skip.textContent = 'Lewati ke konten';
        document.body.insertBefore(skip, document.body.firstChild);

        document.getElementById('app-root').setAttribute('tabindex', '-1');
    }

    function mountBirds() {
        var hero = document.querySelector('#app-root section:first-child');

        if (!hero || hero.querySelector('.hero-birds') || reduced)
            return;

        var box = document.createElement('div');
        box.className = 'hero-birds';
        box.setAttribute('aria-hidden', 'true');

        [[10, 44, 62, 2, .9], [18, 30, 74, 22, .75], [7, 24, 84, 40, .65], [24, 36, 68, 52, .7]].forEach(function (c) {
            var b = document.createElement('span');
            b.className = 'bird';

            b.style.cssText = '--top:' + c[0] + '%;--s:' + c[1] + 'px;--dur:' + c[2] + 's;--delay:-' + c[3] + 's;--bob:-' + Math.round(c[1] * .9) + 'px;--flap:' + (0.5 + c[4] * .3).toFixed(2) + 's;opacity:' + c[4];

            b.innerHTML = BIRD;
            box.appendChild(b);
        });

        hero.appendChild(box);
    }

    var ticking = false;

    function onScroll() {
        if (ticking)
            return;

        ticking = true;

        requestAnimationFrame(function () {
            ticking = false;

            var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? scrollY / h : 0;

            var bar = document.getElementById('scroll-progress');

            if (bar)
                bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';

            document.body.classList.toggle('scrolled', scrollY > 8);
        });
    }

    addEventListener('scroll', onScroll, { passive: true });
    /* Reveal: hanya saat pindah halaman; kelas dilepas setelah selesai */

    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting)
                return;

            var el = e.target;
            io.unobserve(el);
            el.classList.add('rv-in');

            setTimeout(function () {
                el.classList.remove('rv', 'rv-in');
                el.style.removeProperty('--d');
            }, 1300);
        });
    }, { threshold: .1, rootMargin: '0px 0px -5% 0px' }) : null;

    var SEL = '.card-3d, .bg-white.rounded-2xl, .bg-white.rounded-3xl';

    function reveal() {
        var root = document.getElementById('app-root');

        if (!root || reduced || !io)
            return;

        var n = 0;

        root.querySelectorAll(SEL).forEach(function (el) {
            if (el.closest('#ai-msgs, #chat-messages-list, #lanyard-stage, #fb-list, #lb-list, #test-timer') || el.closest('section:first-child'))
                return;

            el.classList.add('rv');
            el.style.setProperty('--d', Math.min(n++ * 60, 360) + 'ms');
            io.observe(el);
        });
    }

    function wrap() {
        if (typeof window.renderView !== 'function' || window.renderView.__sky)
            return;

        var orig = window.renderView;

        window.renderView = function () {
            var changed = router.current !== lastView;
            lastView = router.current;

            document.body.setAttribute('data-view', router.current);

            orig.apply(this, arguments);

            if (!changed)
                return; /* render ulang di halaman yang sama: tanpa animasi, tanpa kedip */

            var root = document.getElementById('app-root');

            if (root && !reduced) {
                root.classList.remove('view-in');
                void root.offsetWidth;
                root.classList.add('view-in');
            }

            if (router.current === 'landing')
                mountBirds();

            reveal();
            onScroll();
        };

        window.renderView.__sky = true;
    }

    function init() {
        mountChrome();
        wrap();

        lastView = (window.router && router.current) || 'landing';

        document.body.setAttribute('data-view', lastView);

        if (lastView === 'landing')
            mountBirds();

        reveal();
        onScroll();
    }

    if (document.readyState === 'loading')
        addEventListener('DOMContentLoaded', function () {
            setTimeout(init, 0);
        });
    else
        init();
})();
    
