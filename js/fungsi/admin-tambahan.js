(function () {
    /* ===== 1. ID akun: coba lagi otomatis bila belum terbentuk ===== */
    var busy = false, tries = 0;
    setInterval(function () {
        try {
            if (busy || tries > 20 || typeof authUser === 'undefined' || !authUser || !/^(firebase|pocketbase)$/.test(window.GZ_MODE)) return;
            if (authUser.shortId || (window.GZ_SHORTID && window.GZ_SHORTID.uid === authUser.uid)) return;
            busy = true; tries++;
            var u = authUser;
            Backend.get().then(function (be) {
                if (!be.ensureShortId) return '';
                return be.ensureShortId(u, function (i) { return gzMakeId(u.email, i); }, function () { return be.loadIdConfig ? be.loadIdConfig(u.email).then(function (c) { gzApplyIdConfig(c, u.email); }) : null; });
            }).then(function (id) {
                if (!id) return;
                window.GZ_SHORTID = { uid: u.uid, id: id };
                if (authUser && authUser.uid === u.uid) authUser.shortId = id;
                if (router.current === 'settings' && window.renderView) renderView();
            }).catch(function (e) { console.warn('shortId-ulang', e); }).then(function () { busy = false; });
        } catch (e) { busy = false; }
    }, 5000);

    /* ===== 2. Pembahasan selalu punya teks, bukan hanya gambar/SVG ===== */
    function plain(t) { return typeof texToText === 'function' ? texToText(String(t || '')) : String(t || ''); }
    function fallbackHtml(correct, topic) {
        return '<div class="gz-ex"><div class="gz-exh">Pembahasan</div><div class="ans"><b class="no">✓</b><span>Jawaban yang benar: ' + esc(plain(correct)) + '.' + (topic ? ' Pelajari lagi materi ' + esc(topic) + ', lalu coba soal serupa.' : '') + '</span></div></div>';
    }
    function hasText(box) {
        if (box.querySelector('.gz-ex')) return true;
        var c = box.cloneNode(true);
        [].forEach.call(c.querySelectorAll('.gz-anim,.gz-exv'), function (n) { n.remove(); });
        return /Pembahasan/.test(c.textContent);
    }
    function put(box, html) {
        var d = document.createElement('div'); d.innerHTML = html;
        var node = d.firstChild, vis = box.querySelector('.gz-exv,.gz-anim');
        if (vis) box.insertBefore(node, vis); else box.appendChild(node);
    }
    function ensureQ(i) {
        var q = typeof quizRun !== 'undefined' && quizRun && quizRun.questions && quizRun.questions[i];
        if (!q || q.answered === null) return;
        var c = document.getElementById('qq-' + i), fb = c && c.querySelector('.animate-fade-in');
        if (!fb || hasText(fb)) return;
        put(fb, q.explanation && window.gzRich ? window.gzRich(q.explanation) : fallbackHtml(q.correct, q.topic));
    }
    var _pq = window.paintQuiz;
    if (_pq) window.paintQuiz = function () {
        var r = _pq.apply(this, arguments);
        if (typeof quizRun !== 'undefined' && quizRun && quizRun.questions) quizRun.questions.forEach(function (_, i) { ensureQ(i); });
        return r;
    };
    var _aq = window.answerQuizQ;
    if (_aq) window.answerQuizQ = function (i) { var r = _aq.apply(this, arguments); ensureQ(i); return r; };
    document.addEventListener('toggle', function (e) {
        var d = e.target;
        if (!d || d.tagName !== 'DETAILS' || !d.open || !d.closest('#results-overlay')) return;
        var box = d.querySelector(':scope > div'), qp = box && box.querySelector('p');
        if (!box || !qp || hasText(box)) return;
        var txt = qp.textContent;
        for (var i = appState.mistakes.length - 1; i >= 0; i--) {
            var x = appState.mistakes[i];
            if (plain(x.question) === txt) { put(box, x.explanation && window.gzRich ? window.gzRich(x.explanation) : fallbackHtml(x.correctAnswer, x.topic)); break; }
        }
    }, true);

    /* ===== 3. Klik foto profil (papan skor, forum, admin) untuk memperbesar ===== */
    var box = null;
    function closeLb() { if (box) { box.remove(); box = null; document.removeEventListener('keydown', onKey); } }
    function onKey(e) { if (e.key === 'Escape') closeLb(); }
    document.addEventListener('click', function (e) {
        var im = e.target;
        if (!im || im.tagName !== 'IMG' || !im.classList.contains('rounded-full')) return;
        if (im.closest('header,button,a,#gz-lb')) return;
        var src = im.getAttribute('src') || '';
        if (!/^(data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+|https:\/\/[^\s"'<>]+)$/.test(src)) return;
        src = src.replace(/=s\d+-c(?=$|\?)/, '=s512-c');
        var name = '', n = im.parentElement, k = 0;
        while (n && k < 4 && !name) { var t = n.querySelector('.gz-uname,p.font-semibold,.font-semibold'); if (t && !t.contains(im)) name = t.textContent.trim(); n = n.parentElement; k++; }
        closeLb();
        box = document.createElement('div'); box.id = 'gz-lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Foto profil');
        var big = document.createElement('img'); big.alt = name ? 'Foto profil ' + name : 'Foto profil'; big.referrerPolicy = 'no-referrer'; big.src = src;
        var cap = document.createElement('p'); cap.className = 'gz-lbn'; cap.textContent = name;
        var cl = document.createElement('button'); cl.type = 'button'; cl.textContent = 'Tutup';
        box.appendChild(big); if (name) box.appendChild(cap); box.appendChild(cl);
        box.addEventListener('click', function (ev) { if (ev.target === box || ev.target === cl) closeLb(); });
        document.body.appendChild(box); document.addEventListener('keydown', onKey); cl.focus();
    });

    /* ===== 4. Tombol Salin ID di halaman admin ===== */
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-act="copyid"]');
        if (!b) return;
        var v = b.getAttribute('data-v') || '';
        try { navigator.clipboard.writeText(v).then(function () { if (window.toast) toast('ID disalin', 'success'); }); } catch (x) { }
    });
})();
