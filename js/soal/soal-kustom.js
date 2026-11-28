(function () {
    window.safeUrl = function (u) {
        u = String(u || '').trim();
        return (/^https:\/\/[^\s"'<>]+$/.test(u) || /^\/(?!\/)[^\s"'<>:]*$/.test(u) || /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(u) || /^data:image\/svg\+xml;utf8,[^\s"'<>]+$/.test(u) || /^video:https:\/\/[^\s"'<>]+$/.test(u)) && u.length < 600000 ? u : '';
    };
    var CUSTOM = [], ids = {};
    window.GZ_EXV = {};
    function exNorm(t) { t = typeof texToText === 'function' ? texToText(String(t || '')) : String(t || ''); return t.replace(/\s+/g, ' ').trim(); }
    /* gambar/SVG pembahasan dari admin: SVG beranimasi sendiri tampil apa adanya, SVG biasa diputar bertahap per baris pembahasan */
    window.gzExplainVisual = function (parent, question, expl) {
        var u = window.GZ_EXV && window.GZ_EXV[exNorm(question)];
        if (!u || !parent || parent.querySelector('.gz-exv')) return;
        var w = document.createElement('div'); w.className = 'gz-exv mt-3'; parent.appendChild(w);
        var isSvg = /^data:image\/svg\+xml/.test(u), own = false;
        if (isSvg) { try { own = /<animate|<set[\s>]|@keyframes|animation\s*:/i.test(decodeURIComponent(u.slice(u.indexOf(',') + 1))); } catch (e) { } }
        var steps = String(expl || '').split('\n').filter(function (l) { return l.trim(); }).length;
        if (isSvg && !own && steps >= 2 && window.gzAttach) { window.gzAttach(w, u, expl); if (w.querySelector('.gz-anim')) return; }
        w.innerHTML = '<p class="text-xs font-semibold text-slate-600 mb-1">Gambar pembahasan</p><img src="' + u + '" alt="Gambar pembahasan" class="max-w-full rounded-lg border border-slate-200 bg-white">';
    };
    function norm(c, label, id) {
        var o = (c.options || []).map(function (x) { return String(x).trim(); }).filter(Boolean), a = c.correct == null ? '' : c.correct, correct;
        var pick = function (v) { v = String(v).trim(); var ix = v.length === 1 ? 'ABCDE'.indexOf(v.toUpperCase()) : -1; return ix >= 0 && ix < o.length ? o[ix] : (o.indexOf(v) >= 0 ? v : null); };
        if (Array.isArray(a)) { correct = a.map(pick); if (correct.indexOf(null) >= 0 || !correct.length) correct = null; }
        else correct = pick(a);
        if (!c.question || o.length < 2 || !correct) { console.warn('Soal buatan ' + label + ' dilewati: cek question, options, dan correct.'); return null; }
        var subject = c.subject || 'Matematika';
        if (subject === 'Matematika' && typeof mathTopics !== 'undefined' && mathTopics.indexOf(c.topic) < 0) console.warn('Soal buatan ' + label + ': topik "' + c.topic + '" tidak dikenal.');
        if (c.image && !safeUrl(c.image)) console.warn('Soal buatan ' + label + ': link gambar ditolak (harus https:// atau /path).');
        var q = { type: c.type || 'multiple_choice', subject: subject, topic: c.topic, question: String(c.question), image: safeUrl(c.image) || null, options: o, correct: correct, explanation: String(c.explanation || ''), id: id };
        if (c.hots) q.hots = true;
        q.difficulty = String(c.difficulty || c.tingkat || (c.hots ? 'HOTS' : 'Standar'));
        return q;
    }
    (window.CUSTOM_QUESTIONS || []).forEach(function (c, i) { var q = norm(c, '#' + (i + 1), 'c' + (i + 1)); if (q) CUSTOM.push(q); });
    /* soal dari server (dibuat admin): menggantikan daftar lama */
    window.gzSetRemote = function (list) {
        CUSTOM = CUSTOM.filter(function (q) { return q.id.charAt(0) !== 'r'; });
        window.GZ_EXV = {};
        (list || []).forEach(function (c) { var q = norm(c, c.id, 'r' + String(c.id).replace(/[^A-Za-z0-9_-]/g, '')); if (q) { CUSTOM.push(q); if (safeUrl(c.explainImage)) window.GZ_EXV[exNorm(c.question)] = safeUrl(c.explainImage); } });
        if (typeof _bank !== 'undefined' && _bank) { _bank = _bank.filter(function (q) { return String(q.id).charAt(0) !== 'r'; }); ids = {}; }
    };
    /* soal dari data/soal.json (format guru): ditambahkan dengan awalan id 'j' */
    window.gzAddQuestions = function (list, prefix) {
        prefix = prefix || 'j';
        CUSTOM = CUSTOM.filter(function (q) { return q.id.charAt(0) !== prefix; });
        Object.keys(ids).forEach(function (k) { if (k.charAt(0) === prefix) delete ids[k]; });
        if (typeof _bank !== 'undefined' && _bank) _bank = _bank.filter(function (q) { return String(q.id).charAt(0) !== prefix; });
        (list || []).forEach(function (c, i) {
            var q = norm(c, prefix + (i + 1), prefix + String(c.id != null ? c.id : i + 1).replace(/[^A-Za-z0-9_-]/g, ''));
            if (q) { CUSTOM.push(q); if (safeUrl(c.explainImage)) window.GZ_EXV[exNorm(c.question)] = safeUrl(c.explainImage); }
        });
    };
    /* dipakai soal-json.js saat soal dimuat dari file JSON dan generator dimatikan */
    window.gzResetBank = function () { ids = {}; if (typeof _bank !== 'undefined') _bank = null; };
    var _gb = window.getBank;
    window.getBank = function () {
        var b = _gb.apply(this, arguments);
        CUSTOM.forEach(function (q) { if (!ids[q.id]) { ids[q.id] = 1; b.push(q); } });
        return b;
    };
    /* soal buatan diprioritaskan: sekitar 40% soal latihan topik diambil dari daftar ini */
    var _bq = window.bankQuiz;
    window.bankQuiz = function (subject, topic, n) {
        var r = _bq.apply(this, arguments);
        var pool = shuffle(CUSTOM.filter(function (q) { return q.subject === subject && (!topic || normTopic(q.topic) === normTopic(topic)); }));
        var k = Math.min(pool.length, Math.max(1, Math.ceil(n * 0.4)));
        if (!k || !r.length) return r;
        var mine = pool.slice(0, k).map(function (q) { return { topic: q.topic, label: q.topic, question: q.question, options: shuffle(q.options), correct: q.correct, explanation: q.explanation, image: q.image, answered: null }; });
        return shuffle(r.slice(0, Math.max(0, n - k)).concat(mine));
    };
})();
