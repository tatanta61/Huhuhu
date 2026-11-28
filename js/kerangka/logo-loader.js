/* Intro loading + animasi brand di navbar */
(function () {
    var reduced = false;

    var ov = document.getElementById('gi');

    var navIcon = document.getElementById('gn-icon');

    var navWord = document.getElementById('gn-word');

    var begun = false, beginCbs = [];

    function begin() {
        if (begun)
            return;

        begun = true;

        if (navIcon && !reduced)
            navIcon.classList.add('play');

        if (navWord && !reduced)
            navWord.classList.add('play');

        beginCbs.forEach(function (f) {
            f();
        });
    }

    window.__gealdoBrandOnBegin = function (f) {
        if (begun)
            f();
        else
            beginCbs.push(f);
    };
    /* partikel intro */

    var box = document.getElementById('gi-particles');

    if (box && !reduced)
        for (var i = 0; i < 14; i++) {
            var p = document.createElement('i'), s = 2 + Math.random() * 3.5;

            p.style.left = (Math.random() * 100) + '%';
            p.style.width = p.style.height = s + 'px';

            p.style.setProperty('--t', (7 + Math.random() * 7).toFixed(1) + 's');

            p.style.setProperty('--d', (Math.random() * 10).toFixed(1) + 's');

            box.appendChild(p);
        }

    if (!ov) {
        begin();
        return;
    }

    var t0 = performance.now(), MIN = reduced ? 900 : 3600, MAX = 7000, loaded = document.readyState === 'complete', done = false;

    document.documentElement.style.overflow = 'hidden';

    window.addEventListener('load', function () {
        loaded = true;
    });

    function finish() {
        if (done)
            return;

        done = true;

        ov.classList.add('out');

        document.documentElement.style.overflow = '';

        begin();

        setTimeout(function () {
            if (ov.parentNode)
                ov.parentNode.removeChild(ov);
        }, 900);
    }

    (function check() {
        var el = performance.now() - t0;

        if (el >= MAX || (loaded && el >= MIN))
            finish();
        else
            setTimeout(check, 100);
    })();
})();
/* Nama brand: spiral yang berubah menjadi bintang (kanvas) */

(function () {
    var W = 1000, H = 420, CX = 500, CY = 215, N = 360, CYCLE = 9, START = 0.3;

    var wrap = document.getElementById('gn-word'), cv = document.getElementById('gn-fx');

    if (!wrap || !cv)
        return;

    var ctx = cv.getContext('2d');

    var reduce = false;

    var turns = 2.25, endA = -42 * Math.PI / 180, a0 = endA - turns * 2 * Math.PI;

    var rx0 = 470, rx1 = 390, ry0 = 190, ry1 = 150;

    var S = [], i;

    for (i = 0; i < N; i++) {
        var t = i / (N - 1), a = a0 + t * turns * 2 * Math.PI;

        S.push([CX + (rx0 + (rx1 - rx0) * t) * Math.cos(a), CY + (ry0 + (ry1 - ry0) * t) * Math.sin(a)]);
    }

    var SX = 792, SY = 104, R = 36, INNER = 0.42, V = [];

    for (i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + i * Math.PI / 5, rad = (i % 2 === 0) ? 1 : INNER;

        V.push([Math.cos(ang) * rad, Math.sin(ang) * rad]);
    }

    var cum = [0], total = 0;

    for (i = 0; i < 10; i++) {
        var p = V[i], q = V[(i + 1) % 10];
        total += Math.hypot(q[0] - p[0], q[1] - p[1]);
        cum.push(total);
    }

    var Q = [];

    for (i = 0; i < N; i++) {
        var d = i / (N - 1) * total, k = 0;

        while (k < 9 && cum[k + 1] < d)
            k++;

        var f = (d - cum[k]) / (cum[k + 1] - cum[k]), p0 = V[k], p1 = V[(k + 1) % 10];

        Q.push([SX + R * (p0[0] + (p1[0] - p0[0]) * f), SY + R * (p0[1] + (p1[1] - p0[1]) * f)]);
    }

    function eIO(x) {
        return -(Math.cos(Math.PI * x) - 1) / 2;
    }

    function eIO3(x) {
        return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function eOut(x) {
        return 1 - Math.pow(1 - x, 3);
    }

    function clamp01(x) {
        return x < 0 ? 0 : x > 1 ? 1 : x;
    }

    function lerp(a, b, f) {
        return a + (b - a) * f;
    }

    function pointAt(pts, idx) {
        var i0 = Math.min(Math.floor(idx), pts.length - 2), f = idx - i0;
        return [lerp(pts[i0][0], pts[i0 + 1][0], f), lerp(pts[i0][1], pts[i0 + 1][1], f)];
    }
    /* garis dipertebal agar tetap terlihat pada ukuran navbar */

    var LW = 2.4;

    function polyline(pts, endIdx, width, color) {
        var n = Math.floor(endIdx);
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);

        for (var j = 1; j <= n; j++)
            ctx.lineTo(pts[j][0], pts[j][1]);

        if (endIdx > n && n < pts.length - 1) {
            var h = pointAt(pts, endIdx);
            ctx.lineTo(h[0], h[1]);
        }

        ctx.lineWidth = width * LW / 1.6;
        ctx.strokeStyle = color;
        ctx.stroke();
    }

    function trail(pts, endIdx, weight) {
        if (weight <= 0)
            return;

        var tailN = Math.round(N * 0.28), s = Math.max(0, Math.floor(endIdx - tailN)), head = pointAt(pts, endIdx), last = Math.floor(endIdx);

        for (var j = s; j <= last; j++) {
            var f = clamp01((j - (endIdx - tailN)) / tailN);
            f = Math.pow(f, 1.4);

            var al = f * weight;

            if (al < 0.01)
                continue;

            var r = Math.round(lerp(40, 150, f)), g = Math.round(lerp(120, 235, f)), a1 = pts[j], a2 = (j < last) ? pts[j + 1] : head;

            ctx.beginPath();
            ctx.moveTo(a1[0], a1[1]);
            ctx.lineTo(a2[0], a2[1]);

            var w = (1 + 5.5 * f) * 1.5;

            ctx.lineWidth = w * 3.2;
            ctx.strokeStyle = 'rgba(' + r + ',' + g + ',255,' + (al * 0.14) + ')';
            ctx.stroke();

            ctx.lineWidth = w;
            ctx.strokeStyle = 'rgba(' + r + ',' + g + ',255,' + al + ')';
            ctx.stroke();
        }
    }

    function head(pt, alpha, rad) {
        if (alpha <= 0)
            return;

        var g = ctx.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], rad * 3);

        g.addColorStop(0, 'rgba(255,255,255,' + alpha + ')');
        g.addColorStop(0.25, 'rgba(160,236,255,' + (alpha * 0.9) + ')');
        g.addColorStop(1, 'rgba(40,140,255,0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], rad * 3, 0, Math.PI * 2);
        ctx.fill();
    }

    function starPath() {
        ctx.beginPath();

        for (var j = 0; j < 10; j++) {
            if (j === 0)
                ctx.moveTo(V[j][0], V[j][1]);
            else
                ctx.lineTo(V[j][0], V[j][1]);
        }

        ctx.closePath();
    }

    function starShape(scale, rot, alpha, glow) {
        if (alpha <= 0 || scale <= 0)
            return;

        ctx.save();
        ctx.translate(SX, SY);
        ctx.rotate(rot);
        ctx.scale(R * scale, R * scale);

        ctx.globalAlpha = alpha;
        ctx.shadowColor = 'rgba(80,200,255,' + glow + ')';
        ctx.shadowBlur = 22;

        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);

        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.3, '#aef0ff');
        g.addColorStop(0.65, '#2d8fff');
        g.addColorStop(1, '#0a45e6');

        ctx.fillStyle = g;
        starPath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineJoin = 'round';

        ctx.lineWidth = 2.2 / (R * scale);
        ctx.strokeStyle = '#bff3ff';
        ctx.stroke();
        ctx.restore();
    }

    function flare(len, alpha) {
        if (alpha <= 0)
            return;

        var dirs = [[1, 0, len], [0, 1, len], [0.7071, 0.7071, len * 0.5], [0.7071, -0.7071, len * 0.5]];

        ctx.save();
        ctx.lineCap = 'round';

        for (var j = 0; j < dirs.length; j++) {
            var dx = dirs[j][0] * dirs[j][2], dy = dirs[j][1] * dirs[j][2];

            var g = ctx.createLinearGradient(SX - dx, SY - dy, SX + dx, SY + dy);

            g.addColorStop(0, 'rgba(255,255,255,0)');
            g.addColorStop(0.5, 'rgba(255,255,255,' + (0.85 * alpha) + ')');
            g.addColorStop(1, 'rgba(255,255,255,0)');

            ctx.strokeStyle = g;
            ctx.lineWidth = (j < 2 ? 2 : 1.4) * 1.6;

            ctx.beginPath();
            ctx.moveTo(SX - dx, SY - dy);
            ctx.lineTo(SX + dx, SY + dy);
            ctx.stroke();
        }

        ctx.restore();
    }

    function ring(h) {
        if (h < 0 || h > 0.8)
            return;

        var x = h / 0.8;
        ctx.beginPath();
        ctx.arc(SX, SY, 10 + 90 * eOut(x), 0, Math.PI * 2);

        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(110,215,255,' + (0.6 * (1 - x)) + ')';
        ctx.stroke();
    }

    function frame(u) {
        ctx.clearRect(0, 0, W, H);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        var pts, m, x;

        if (u < 2.8) {
            x = u / 2.8;
            var idx = eIO(x) * (N - 1);

            polyline(S, idx, 1.6, 'rgba(74,168,255,0.30)');
            trail(S, idx, 1);
            head(pointAt(S, idx), 1, 9);
        }
        else if (u < 3.8) {
            m = eIO3((u - 2.8) / 1.0);
            pts = [];

            for (i = 0; i < N; i++)
                pts.push([lerp(S[i][0], Q[i][0], m), lerp(S[i][1], Q[i][1], m)]);

            polyline(pts, N - 1, 1.6 + 1.4 * m, 'rgba(120,220,255,' + (0.3 + 0.6 * m) + ')');

            trail(pts, N - 1, 1 - m);
            head(pts[N - 1], 1 - m, 9);

            var fa = clamp01((m - 0.55) / 0.45);
            starShape(1, 0, fa, 0.5 * fa);
        }
        else if (u < 8.5) {
            var h = u - 3.8, sc = 1 + 0.12 * Math.exp(-h * 5) * Math.cos(h * 14) + 0.05 * Math.sin(h * 2.4);

            var rot = 6 * Math.PI / 180 * Math.sin(h * 0.9), al = 1, glow = 0.55 + 0.25 * Math.sin(h * 2.4), fl = 0.75 + 0.25 * Math.sin(h * 2.4 + 1);

            if (u > 7.8) {
                var kk = clamp01((u - 7.8) / 0.7);
                sc *= 1 - kk * kk;
                rot += kk * 72 * Math.PI / 180;
                al = 1 - kk;
                fl *= 1 - kk;
            }

            ring(h);
            flare(R * 2.4 * sc * (0.85 + 0.15 * fl), fl * al);
            starShape(sc, rot, al, glow * al);
        }
    }

    function staticFrame() {
        ctx.clearRect(0, 0, W, H);
        flare(R * 2.2, 0.8);
        starShape(1, 0, 1, 0.5);
    }

    function size() {
        var r = wrap.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);

        cv.width = Math.max(1, Math.round(r.width * dpr));
        cv.height = Math.max(1, Math.round(r.height * dpr));

        ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);

        if (reduce)
            staticFrame();
    }

    if (window.ResizeObserver)
        new ResizeObserver(size).observe(wrap);

    window.addEventListener('resize', size);
    size();

    var t0 = null;

    function tick(now) {
        if (t0 !== null) {
            var el = (now - t0) / 1000 - START;

            if (el >= 0)
                frame(el % CYCLE);
            else
                ctx.clearRect(0, 0, W, H);
        }

        requestAnimationFrame(tick);
    }

    if (!reduce) {
        requestAnimationFrame(tick);

        (window.__gealdoBrandOnBegin || function (f) {
            f();
        })(function () {
            t0 = performance.now();
        });
    }
})();
    
