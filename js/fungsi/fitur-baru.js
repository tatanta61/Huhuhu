/* GEALDO · Fitur baru: Misi Harian & Streak, Peta Penguasaan, Prediksi Skor TKA, Ulangan Berjarak, Duel Soal */
(function () {
  if (window.GZX) return;
  var D = document, W = window;

  /* ================= util ================= */
  function H(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dayNum(ts) { var d = ts ? new Date(ts) : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function hash(s) { s = String(s); var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function seeded(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function T(s) { return typeof texToText === 'function' ? texToText(s) : String(s == null ? '' : s); }
  function ic(n, c) { return '<i data-lucide="' + n + '" class="' + (c || 'w-4 h-4') + '"></i>'; }
  function refreshIcons() { try { if (typeof icons === 'function') icons(); } catch (e) { } }
  var saveT = 0;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(function () { try { saveState(); } catch (e) { } }, 900); }
  function say(m, t, ms) { try { toast(m, t || 'info', ms || 4500); } catch (e) { } }

  /* ================= penyimpanan (ikut tersinkron lewat appState.stats) ================= */
  function G() {
    var s = appState.stats;
    if (!s.gz || typeof s.gz !== 'object') s.gz = {};
    var g = s.gz;
    g.days = g.days || []; g.xp = g.xp || 0; g.best = g.best || 0; g.m = g.m || { d: 0, l: [] };
    g.srs = g.srs || {}; g.srsDone = g.srsDone || {}; g.fc = g.fc || {};
    g.duel = g.duel || { w: 0, l: 0, d: 0, h: [] }; g.duel.h = g.duel.h || [];
    g.badges = g.badges || []; g.n = g.n || { ans: 0, fc: 0, rev: 0, duel: 0, ms: 0 };
    return g;
  }

  /* ================= streak ================= */
  function touchDay() { var g = G(), t = dayNum(); if (g.days[g.days.length - 1] !== t) { g.days.push(t); if (g.days.length > 120) g.days = g.days.slice(-120); } }
  function streak() {
    var g = G(), set = {}, t = dayNum(), c, n = 0;
    g.days.forEach(function (x) { set[x] = 1; });
    c = set[t] ? t : t - 1;
    while (set[c]) { n++; c--; }
    if (n > g.best) g.best = n;
    return { n: n, today: !!set[t], best: g.best };
  }
  function level() { var xp = G().xp, l = Math.floor(Math.sqrt(xp / 40)) + 1, a = 40 * (l - 1) * (l - 1), b = 40 * l * l; return { l: l, xp: xp, a: a, b: b, pct: Math.round((xp - a) / (b - a) * 100) }; }
  function addXp(n) { G().xp += n; }

  /* ================= misi harian ================= */
  var MK = {
    ans: function (m) { return 'Jawab ' + m.t + ' soal'; },
    ok: function (m) { return 'Raih ' + m.t + ' jawaban benar'; },
    topic: function (m) { return 'Jawab ' + m.t + ' soal topik ' + m.topic; },
    fc: function (m) { return 'Latih ' + m.t + ' kartu flashcard'; },
    rev: function (m) { return 'Selesaikan ' + m.t + ' soal ulangan berjarak'; },
    duel: function (m) { return 'Ikut ' + m.t + ' duel soal'; }
  };
  function weakTopic() {
    var a = appState.stats.accuracyByTopic || {}, best = null, bp = 9;
    (typeof mathTopics !== 'undefined' ? mathTopics : []).forEach(function (t) { var x = a[t] || { c: 0, t: 0 }, p = (x.c + 1.5) / (x.t + 3) - x.t * 0.0001; if (p < bp) { bp = p; best = t; } });
    return best || 'Bilangan Real';
  }
  function ensureMissions() {
    var g = G(), t = dayNum();
    if (g.m.d === t && g.m.l.length) return g.m;
    var r = seeded(t * 7919 + 13), pool = ['ok', 'topic', 'fc', 'duel'];
    if (dueCount() > 0) pool.push('rev', 'rev');
    var picks = [], p = pool.slice();
    while (picks.length < 2 && p.length) { var i = Math.floor(r() * p.length), k = p[i]; picks.push(k); p = p.filter(function (x) { return x !== k; }); }
    var list = [{ k: 'ans', t: 10, x: 20 }];
    picks.forEach(function (k) {
      var m = { k: k, x: 30 };
      if (k === 'ok') m.t = 7;
      if (k === 'topic') { m.t = 5; m.topic = weakTopic(); m.x = 35; }
      if (k === 'fc') { m.t = 10; m.x = 25; }
      if (k === 'rev') { m.t = Math.min(5, Math.max(2, dueCount())); m.x = 35; }
      if (k === 'duel') { m.t = 1; m.x = 40; }
      list.push(m);
    });
    list.forEach(function (m, i) { m.id = t + '-' + i; m.p = 0; m.done = false; });
    g.m = { d: t, l: list };
    return g.m;
  }
  function advance(match, n) {
    var g = G(), ms = ensureMissions(), any = false;
    ms.l.forEach(function (m) {
      if (m.done || !match(m)) return;
      m.p = Math.min(m.t, m.p + (n || 1)); any = true;
      if (m.p >= m.t) { m.done = true; g.xp += m.x; g.n.ms = (g.n.ms || 0) + 1; say('Misi selesai: ' + MK[m.k](m) + ' (+' + m.x + ' XP)', 'info', 5000); }
    });
    if (any) { checkBadges(); saveSoon(); }
  }
  function onAnswer(topic, ok) {
    var g = G(); g.n.ans++; touchDay();
    advance(function (m) { return m.k === 'ans' || (m.k === 'ok' && ok) || (m.k === 'topic' && m.topic === topic); });
    checkBadges();
  }
  function onFlash() { var g = G(); g.n.fc++; touchDay(); advance(function (m) { return m.k === 'fc'; }); checkBadges(); }
  function onReview() { var g = G(); g.n.rev++; touchDay(); advance(function (m) { return m.k === 'rev'; }); checkBadges(); }
  function onDuelDone() { var g = G(); g.n.duel++; touchDay(); advance(function (m) { return m.k === 'duel'; }); checkBadges(); }

  /* ================= lencana ================= */
  var BADGES = [
    { id: 's3', t: 'Streak 3 hari', d: 'Belajar 3 hari berturut-turut', f: function () { return streak().best >= 3; } },
    { id: 's7', t: 'Streak 7 hari', d: 'Belajar 7 hari berturut-turut', f: function () { return streak().best >= 7; } },
    { id: 's14', t: 'Streak 14 hari', d: 'Belajar 14 hari berturut-turut', f: function () { return streak().best >= 14; } },
    { id: 'a100', t: '100 soal', d: 'Menjawab 100 soal', f: function () { return appState.stats.totalAnswered >= 100; } },
    { id: 'm1', t: 'Misi pertama', d: 'Menyelesaikan satu misi harian', f: function () { return G().n.ms >= 1; } },
    { id: 'f50', t: '50 kartu', d: 'Melatih 50 flashcard', f: function () { return G().n.fc >= 50; } },
    { id: 'r10', t: 'Ulangan rajin', d: 'Mengulang 10 soal berjarak', f: function () { return G().n.rev >= 10; } },
    { id: 'd1', t: 'Menang duel', d: 'Memenangkan satu duel soal', f: function () { return G().duel.w >= 1; } }
  ];
  function checkBadges() {
    var g = G();
    BADGES.forEach(function (b) { if (g.badges.indexOf(b.id) < 0 && b.f()) { g.badges.push(b.id); say('Lencana baru: ' + b.t, 'info', 5500); } });
  }

  /* ================= ulangan berjarak: data ================= */
  var IV = [1, 3, 7, 14];
  function mkey(m) { return hash((m.question || '') + '|' + (m.correctAnswer || '')); }
  function srsSync() {
    var g = G(), now = dayNum(), ch = false, list = appState.mistakes || [], first = !g.srsInit;
    var start = first ? Math.max(0, list.length - 30) : 0;
    for (var i = start; i < list.length; i++) {
      var m = list[i];
      if (!m || !m.question || m.noImg) continue;
      var ts = m.ts || 0;
      if (!first && (!ts || ts <= (g.srsAt || 0))) continue;
      var k = mkey(m), due = ts ? dayNum(ts) + 1 : now;
      g.srs[k] = { b: 0, d: due, q: m.question, a: m.correctAnswer, o: m.options, t: m.topic, e: m.explanation, i: m.img };
      delete g.srsDone[k];
      if (ts > (g.srsAt || 0)) g.srsAt = ts;
      ch = true;
    }
    if (first) {
      g.srsInit = 1; ch = true;
      var mx = 0; list.forEach(function (m) { if (m && m.ts > mx) mx = m.ts; });
      if (mx > (g.srsAt || 0)) g.srsAt = mx;
    }
    var keys = Object.keys(g.srs);
    if (keys.length > 60) { keys.sort(function (a, b) { return g.srs[a].d - g.srs[b].d; }); keys.slice(0, keys.length - 60).forEach(function (k) { delete g.srs[k]; }); ch = true; }
    if (ch) saveSoon();
  }
  function dueList() {
    srsSync();
    var g = G(), t = dayNum();
    return Object.keys(g.srs).filter(function (k) { return g.srs[k].d <= t; }).sort(function (a, b) { return g.srs[a].d - g.srs[b].d || g.srs[a].b - g.srs[b].b; });
  }
  function dueCount() { try { return dueList().length; } catch (e) { return 0; } }
  function upcoming() {
    var g = G(), t = dayNum(), out = { tomorrow: 0, week: 0, total: Object.keys(g.srs).length };
    Object.keys(g.srs).forEach(function (k) { var d = g.srs[k].d - t; if (d === 1) out.tomorrow++; if (d >= 1 && d <= 7) out.week++; });
    return out;
  }

  /* ================= peta penguasaan ================= */
  var DEP = {
    'Bilangan Real': [],
    'Bentuk Aljabar': ['Bilangan Real'],
    'Pengukuran': ['Bilangan Real'],
    'Data': ['Bilangan Real'],
    'Persamaan dan Pertidaksamaan Linear': ['Bentuk Aljabar'],
    'Objek Geometri': ['Pengukuran'],
    'Peluang': ['Data'],
    'Fungsi': ['Persamaan dan Pertidaksamaan Linear'],
    'Transformasi Geometri': ['Objek Geometri'],
    'Barisan dan Deret': ['Fungsi']
  };
  function topicsList() { return typeof mathTopics !== 'undefined' ? mathTopics : Object.keys(DEP); }
  function depth(t, memo) { memo = memo || {}; if (memo[t] != null) return memo[t]; var p = DEP[t] || []; memo[t] = p.length ? 1 + Math.max.apply(null, p.map(function (x) { return depth(x, memo); })) : 0; return memo[t]; }
  function mastery(t, S) {
    var a = ((S || appState.stats).accuracyByTopic || {})[t];
    if (!a || !a.t) return { n: 0, pct: null, lv: 'new' };
    var pct = Math.round(a.c / a.t * 100);
    return { n: a.t, pct: pct, lv: a.t < 3 ? 'few' : pct >= 70 ? 'good' : pct >= 40 ? 'mid' : 'low' };
  }
  function dependents(t) { var out = []; topicsList().forEach(function (x) { if ((DEP[x] || []).indexOf(t) > -1) { if (out.indexOf(x) < 0) out.push(x); dependents(x).forEach(function (y) { if (out.indexOf(y) < 0) out.push(y); }); } }); return out; }
  function rootCause(S) {
    var cand = topicsList().filter(function (t) { var m = mastery(t, S); return m.n >= 3 && m.pct < 60; });
    if (!cand.length) return null;
    cand.sort(function (a, b) { return depth(a) - depth(b) || mastery(a, S).pct - mastery(b, S).pct; });
    var t = cand[0];
    return { t: t, deps: dependents(t).filter(function (x) { var m = mastery(x, S); return m.n >= 3 && m.pct < 70; }) };
  }
  var LVC = {
    low: { f: '#fee2e2', s: '#dc2626', tx: '#991b1b', l: 'Perlu diperkuat' },
    mid: { f: '#fef3c7', s: '#d97706', tx: '#92400e', l: 'Cukup' },
    good: { f: '#d1fae5', s: '#059669', tx: '#065f46', l: 'Kuat' },
    few: { f: '#EAF1FC', s: '#244884', tx: '#1B2A4A', l: 'Data sedikit' },
    new: { f: '#f4f5f6', s: '#9da4af', tx: '#4f5661', l: 'Belum dicoba' }
  };
  function wrapName(s, n) {
    var w = String(s).split(' '), out = [], cur = '';
    w.forEach(function (x) { if (cur && (cur + ' ' + x).length > n) { out.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; });
    if (cur) out.push(cur);
    return out.slice(0, 3);
  }
  function mapSvg(S, ro) {
    var tops = topicsList(), cols = {}, NW = 156, NH = 66, GX = 46, GY = 20, PAD = 14, maxD = 0, root = rootCause(S);
    tops.forEach(function (t) { var d = depth(t); (cols[d] = cols[d] || []).push(t); if (d > maxD) maxD = d; });
    var maxRows = Math.max.apply(null, Object.keys(cols).map(function (k) { return cols[k].length; }));
    var Wd = PAD * 2 + (maxD + 1) * NW + maxD * GX, Ht = PAD * 2 + 16 + maxRows * NH + (maxRows - 1) * GY, pos = {};
    Object.keys(cols).forEach(function (k) {
      var list = cols[k], tot = list.length * NH + (list.length - 1) * GY, y0 = PAD + 16 + (Ht - PAD * 2 - 16 - tot) / 2;
      list.forEach(function (t, i) { pos[t] = { x: PAD + (+k) * (NW + GX), y: y0 + i * (NH + GY) }; });
    });
    var svg = '';
    tops.forEach(function (t) {
      (DEP[t] || []).forEach(function (p) {
        var a = pos[p], b = pos[t], x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = (x1 + x2) / 2;
        svg += '<path d="M' + x1 + ' ' + y1 + ' C ' + mx + ' ' + y1 + ', ' + mx + ' ' + y2 + ', ' + x2 + ' ' + y2 + '" fill="none" stroke="#9da4af" stroke-width="1.6" stroke-dasharray="4 4"/>';
      });
    });
    tops.forEach(function (t) {
      var m = mastery(t, S), c = LVC[m.lv], p = pos[t], nm = wrapName(t, 21), isRoot = root && root.t === t;
      var lines = nm.map(function (l, i) { return '<text x="' + (p.x + NW / 2) + '" y="' + (p.y + 17 + i * 13) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + c.tx + '">' + H(l) + '</text>'; }).join('');
      var sub = m.pct == null ? 'Belum dicoba' : m.pct + '% · ' + m.n + ' soal';
      svg += (ro ? '<g role="img" aria-label="' + H(t + ': ' + (m.pct == null ? 'belum dicoba' : m.pct + ' persen')) + '">' : '<g class="gzx-node" role="button" tabindex="0" data-topic="' + H(t) + '" aria-label="' + H(t + ': ' + (m.pct == null ? 'belum dicoba' : m.pct + ' persen') + '. Buka latihan topik ini') + '" style="cursor:pointer">') +
        '<rect x="' + p.x + '" y="' + p.y + '" width="' + NW + '" height="' + NH + '" rx="12" fill="' + c.f + '" stroke="' + (isRoot ? '#2F5BA3' : c.s) + '" stroke-width="' + (isRoot ? 3.2 : 1.6) + '"/>' + lines +
        '<text x="' + (p.x + NW / 2) + '" y="' + (p.y + NH - 9) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="' + c.tx + '">' + H(sub) + '</text>' +
        (isRoot ? '<rect x="' + (p.x + NW / 2 - 44) + '" y="' + (p.y - 9) + '" width="88" height="17" rx="8.5" fill="#2F5BA3"/><text x="' + (p.x + NW / 2) + '" y="' + (p.y + 3) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">MULAI DI SINI</text>' : '') +
        '</g>';
    });
    return '<svg viewBox="0 0 ' + Wd + ' ' + Ht + '" width="' + Wd + '" height="' + Ht + '" role="img" aria-label="Peta penguasaan materi Matematika" style="display:block;min-width:' + Math.min(Wd, 760) + 'px;max-width:100%;height:auto" font-family="Inter,Arial,sans-serif">' + svg + '</svg>';
  }
  function mapHtml() {
    var root = rootCause(), tops = topicsList(), tried = tops.filter(function (t) { return mastery(t).n > 0; }).length, msg;
    if (!tried) msg = 'Kerjakan latihan atau tes dulu. Setelah ada datanya, peta ini menandai topik mana yang harus dikuatkan lebih dulu.';
    else if (root) msg = '<b>' + H(root.t) + '</b> adalah akar masalahmu: topik ini ada di bawah dan masih lemah' + (root.deps.length ? ', sehingga ' + root.deps.slice(0, 3).map(H).join(', ') + ' ikut terseret.' : '.') + ' Perkuat ini dulu.';
    else msg = 'Belum ada topik yang lemah. Lanjutkan topik yang belum dicoba dan jaga lewat ulangan berjarak.';
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><div class="flex flex-wrap items-start justify-between gap-3 mb-3"><div><h2 class="font-bold text-slate-900 flex items-center gap-2">' + ic('network', 'w-5 h-5 text-blue-600') + 'Peta Penguasaan Materi</h2>' +
      '<p class="text-xs text-slate-500 mt-1">Garis putus-putus menunjukkan urutan belajar yang disarankan. Klik topik untuk berlatih.</p></div>' +
      '<div class="flex flex-wrap gap-2 text-[11px] font-semibold">' + ['good', 'mid', 'low', 'new'].map(function (k) { return '<span class="inline-flex items-center gap-1.5"><span style="width:10px;height:10px;border-radius:3px;background:' + LVC[k].f + ';border:1.5px solid ' + LVC[k].s + '"></span>' + LVC[k].l + '</span>'; }).join('') + '</div></div>' +
      '<div class="gzx-map" style="overflow-x:auto;padding-top:4px">' + mapSvg() + '</div>' +
      '<p class="mt-3 text-sm text-slate-700 rounded-xl p-3 bg-violet-50 border border-violet-200">' + msg + '</p></div>';
  }

  /* ================= prediksi skor ================= */
  function predict(S, thScores) {
    var tops = topicsList(), n = tops.length, tot = 0, vs = 0, arr = [];
    S = S || appState.stats;
    tops.forEach(function (t) { var a = (S.accuracyByTopic || {})[t] || { c: 0, t: 0 }, p = (a.c + 1.5) / (a.t + 3); arr.push({ t: t, p: p, n: a.t }); tot += p; vs += p * (1 - p) / (a.t + 4); });
    var est = 100 * tot / n, sd = 100 * Math.sqrt(vs) / n, half = Math.max(4, Math.min(25, Math.round(1.28 * sd)));
    var gains = arr.filter(function (x) { return x.p < 0.75; }).map(function (x) { return { t: x.t, g: Math.round((0.75 - x.p) / n * 100) }; }).sort(function (a, b) { return b.g - a.g; }).slice(0, 2);
    var th = thScores || (appState.testHistory || []).filter(function (h) { return (h.subject || 'Matematika') === 'Matematika'; }).slice(-6).map(function (h) { return h.score; });
    return { est: Math.round(est), lo: Math.max(0, Math.round(est - half)), hi: Math.min(100, Math.round(est + half)), gains: gains, total: S.totalAnswered || 0, trend: th };
  }
  function spark(v) {
    if (v.length < 2) return '';
    var w = 120, h = 34, mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), r = (mx - mn) || 1;
    var pts = v.map(function (x, i) { return (i * (w - 8) / (v.length - 1) + 4).toFixed(1) + ',' + (h - 5 - (x - mn) / r * (h - 10)).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="#2F5BA3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function predictHtml() {
    var p = predict(), body;
    if (p.total < 10) {
      body = '<p class="text-sm text-slate-600">Perkiraan skor muncul setelah kamu menjawab minimal 10 soal. Saat ini baru <b>' + p.total + '</b> soal.</p>' +
        '<div class="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-blue-500 rounded-full" style="width:' + Math.round(p.total / 10 * 100) + '%"></div></div>' +
        '<button type="button" onclick="router.navigate(\'practice\')" class="mt-4 px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200">Mulai Latihan</button>';
    } else {
      var delta = p.trend.length >= 2 ? p.trend[p.trend.length - 1] - p.trend[p.trend.length - 2] : null;
      body = '<div class="flex items-end gap-4 flex-wrap"><div><p class="text-5xl font-extrabold text-slate-900 leading-none">' + p.est + '</p><p class="text-xs text-slate-500 mt-1">kisaran ' + p.lo + ' sampai ' + p.hi + '</p></div>' + (p.trend.length >= 2 ? '<div class="pb-1">' + spark(p.trend) + '<p class="text-[11px] text-slate-500">' + (delta === 0 ? 'Skor tes terakhir sama dengan sebelumnya' : 'Tes terakhir ' + (delta > 0 ? 'naik ' : 'turun ') + Math.abs(delta) + ' poin') + '</p></div>' : '') + '</div>' +
        (p.gains.length ? '<ul class="mt-4 space-y-2">' + p.gains.map(function (g) { return '<li class="text-sm text-slate-700 flex gap-2">' + ic('trending-up', 'w-4 h-4 text-emerald-600 mt-0.5 shrink-0') + '<span>Jika <b>' + H(g.t) + '</b> naik ke 75%, perkiraan skormu bertambah sekitar <b>' + g.g + ' poin</b>.</span></li>'; }).join('') + '</ul>' : '<p class="mt-4 text-sm text-emerald-700">Semua topik sudah di atas 75%. Pertahankan lewat ulangan berjarak.</p>') +
        '<p class="mt-3 text-[11px] text-slate-500">' + (p.total < 40 ? 'Datamu masih sedikit, jadi kisarannya lebar. ' : '') + 'Ini perkiraan dari latihanmu, bukan nilai TKA resmi.</p>';
    }
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><h2 class="font-bold text-slate-900 mb-3 flex items-center gap-2">' + ic('target', 'w-5 h-5 text-blue-600') + 'Perkiraan Skor TKA</h2>' + body + '</div>';
  }

  /* ================= kartu misi + streak ================= */
  function missionGo(k, topic) {
    if (k === 'rev') return 'GZX.go(\'review\')';
    if (k === 'duel') return 'GZX.go(\'duel\')';
    if (k === 'fc') return 'gzGame(\'flash\')';
    if (k === 'topic') return 'router.navigate(\'quiz\',{kind:\'topic\',subject:\'Matematika\',topic:' + JSON.stringify(topic).replace(/"/g, '&quot;') + '})';
    return 'router.navigate(\'practice\')';
  }
  function missionsHtml() {
    var ms = ensureMissions(), st = streak(), lv = level(), g = G();
    var rows = ms.l.map(function (m) {
      var pct = Math.round(m.p / m.t * 100);
      return '<li class="p-3 rounded-xl border ' + (m.done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50') + '"><div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="text-sm font-semibold ' + (m.done ? 'text-emerald-800' : 'text-slate-800') + '">' + H(MK[m.k](m)) + '</p>' +
        '<p class="text-[11px] text-slate-500 mt-0.5">' + m.p + ' dari ' + m.t + ' · +' + m.x + ' XP</p></div>' +
        (m.done ? '<span class="text-emerald-600 shrink-0" aria-label="Selesai">' + ic('check-circle-2', 'w-5 h-5') + '</span>' : '<button type="button" onclick="' + missionGo(m.k, m.topic) + '" class="shrink-0 text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1">Mulai</button>') + '</div>' +
        '<div class="mt-2 h-1.5 bg-white rounded-full overflow-hidden border border-slate-200"><div class="h-full rounded-full ' + (m.done ? 'bg-emerald-500' : 'bg-blue-500') + '" style="width:' + pct + '%"></div></div></li>';
    }).join('');
    var badges = BADGES.map(function (b) { var on = g.badges.indexOf(b.id) > -1; return '<span title="' + H(b.d) + '" class="text-[11px] font-semibold px-2 py-1 rounded-full border ' + (on ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-200') + '">' + H(b.t) + '</span>'; }).join('');
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><div class="flex items-center justify-between gap-3 mb-3"><h2 class="font-bold text-slate-900 flex items-center gap-2">' + ic('flag', 'w-5 h-5 text-blue-600') + 'Misi Hari Ini</h2>' +
      '<span class="inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1 rounded-full ' + (st.n ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'bg-slate-100 text-slate-500 border border-slate-200') + '" title="Rekor terbaikmu ' + st.best + ' hari">' + ic('flame', 'w-4 h-4') + st.n + ' hari</span></div>' +
      (st.n && !st.today ? '<p class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">Kerjakan satu soal hari ini agar streak ' + st.n + ' harimu tidak putus.</p>' : '') +
      '<ul class="space-y-2">' + rows + '</ul>' +
      '<div class="mt-4"><div class="flex justify-between text-xs mb-1"><span class="font-semibold text-slate-700">Level ' + lv.l + '</span><span class="text-slate-500">' + lv.xp + ' / ' + lv.b + ' XP</span></div><div class="h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-violet-500 rounded-full" style="width:' + lv.pct + '%"></div></div></div>' +
      '<div class="mt-4 flex flex-wrap gap-1.5">' + badges + '</div></div>';
  }

  /* ================= ulangan berjarak: sesi ulang ================= */
  var RV = null;
  function blockedByTest() {
    if (typeof testActive !== 'undefined' && testActive) { try { alertModal('Tes Sedang Berjalan', 'Fitur ini dikunci selama tes diagnostik berlangsung agar hasilmu murni. Selesaikan tes dulu.'); } catch (e) { } return true; }
    return false;
  }
  function startReview() {
    if (blockedByTest()) return;
    RV = { q: dueList().slice(0, 20), i: 0, ok: 0, bad: 0, picked: null, shown: false, graded: false };
    RV.total = RV.q.length;
    router.navigate('review');
  }
  function gradeSrs(key, ok) {
    var g = G(), it = g.srs[key];
    if (!it) return;
    if (ok) {
      var nb = it.b + 1;
      if (nb >= IV.length) { delete g.srs[key]; g.srsDone[key] = 1; }
      else { it.b = nb; it.d = dayNum() + IV[nb]; }
      addXp(2);
    } else { it.b = 0; it.d = dayNum() + 1; }
    onReview();
    saveSoon();
  }
  function pageWrap(inner) { return '<div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in" data-nolang><div class="max-w-2xl w-full mx-auto space-y-5">' + inner + '</div></div>'; }
  function backBtn(to, label) { return '<button type="button" onclick="router.navigate(\'' + to + '\')" class="text-xs font-semibold text-slate-600 hover:text-blue-700 inline-flex items-center gap-1.5">' + ic('arrow-left', 'w-3.5 h-3.5') + H(label) + '</button>'; }
  function renderReview(root) {
    if (!RV) { RV = { q: dueList().slice(0, 20), i: 0, ok: 0, bad: 0, picked: null, shown: false, graded: false }; RV.total = RV.q.length; }
    var g = G(), up = upcoming(), r = RV, html = '';
    html += backBtn('practice', 'Kembali ke Latihan');
    if (!r.total) {
      html += '<div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center"><div class="w-12 h-12 mx-auto rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">' + ic('check-circle-2', 'w-6 h-6') + '</div>' +
        '<h1 class="text-xl font-bold text-slate-900">Tidak ada soal yang perlu diulang hari ini</h1>' +
        '<p class="text-sm text-slate-600 mt-2">' + (up.total ? up.total + ' soal sudah terjadwal' + (up.tomorrow ? ', ' + up.tomorrow + ' di antaranya muncul besok.' : '.') : 'Soal yang kamu jawab salah akan otomatis muncul lagi di hari ke-1, 3, 7, dan 14.') + '</p>' +
        '<button type="button" onclick="router.navigate(\'practice\')" class="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">Latihan Soal</button></div>';
    } else if (r.i >= r.q.length) {
      var pct = Math.round(r.ok / r.total * 100), up2 = upcoming();
      html += '<div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center"><p class="text-5xl font-extrabold text-slate-900">' + r.ok + '<span class="text-2xl text-slate-400"> / ' + r.total + '</span></p>' +
        '<h1 class="text-xl font-bold text-slate-900 mt-2">' + (pct >= 80 ? 'Ingatanmu kuat' : pct >= 50 ? 'Sudah lumayan, terus diulang' : 'Tidak apa-apa, soal ini muncul lagi besok') + '</h1>' +
        '<p class="text-sm text-slate-600 mt-2">Soal yang benar dijadwalkan lebih jarang. Soal yang salah kembali ke jadwal besok.' + (up2.tomorrow ? ' Besok ada ' + up2.tomorrow + ' soal.' : '') + '</p>' +
        '<div class="mt-5 flex flex-wrap gap-3 justify-center">' + (dueCount() ? '<button type="button" onclick="GZX.go(\'review\')" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">Ulang Lagi (' + dueCount() + ' tersisa)</button>' : '') +
        '<button type="button" onclick="router.navigate(\'dashboard\')" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl border border-slate-300">Ke Dasbor</button></div></div>';
    } else {
      var key = r.q[r.i], it = g.srs[key];
      if (!it) { r.i++; renderReview(root); return; }
      var mc = Array.isArray(it.o) && it.o.length >= 2;
      html += '<div class="flex items-center justify-between gap-3"><h1 class="text-xl font-bold text-slate-900">Ulangan Berjarak</h1><span class="text-xs font-semibold text-slate-500">Soal ' + (r.i + 1) + ' dari ' + r.total + '</span></div>' +
        '<div class="h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-blue-500 rounded-full" style="width:' + Math.round(r.i / r.total * 100) + '%"></div></div>' +
        '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><p class="text-xs font-semibold text-blue-700">' + H(it.t || '') + ' · kotak ' + (it.b + 1) + ' dari ' + IV.length + '</p>' +
        '<p class="text-base font-medium text-slate-900 mt-2 leading-relaxed" style="white-space:pre-line">' + H(T(it.q)) + '</p>' + (it.i ? '<div class="gz-fig mt-3" id="gzx-fig"></div>' : '');
      if (mc) {
        html += '<div class="mt-4 space-y-2">' + it.o.map(function (o, idx) {
          var st = '';
          if (r.graded) st = o === it.a ? ' border-emerald-500 bg-emerald-50 text-emerald-900' : (idx === r.picked ? ' border-red-400 bg-red-50 text-red-900' : ' border-slate-200 text-slate-500');
          else st = ' border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-800';
          return '<button type="button" ' + (r.graded ? 'disabled' : 'onclick="GZX.rv(\'pick\',' + idx + ')"') + ' class="w-full text-left px-4 py-3 rounded-xl border text-sm font-medium' + st + '">' + H(T(o)) + '</button>';
        }).join('') + '</div>';
      } else if (!r.shown) {
        html += '<p class="mt-4 text-sm text-slate-600">Coba ingat jawabannya dulu, lalu cek.</p><button type="button" onclick="GZX.rv(\'show\')" class="mt-3 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">Tampilkan Jawaban</button>';
      } else {
        html += '<div class="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200"><p class="text-xs font-semibold text-emerald-800">Jawaban benar</p><p class="text-sm font-semibold text-emerald-900 mt-1">' + H(T(it.a)) + '</p></div>' +
          (r.graded ? '' : '<p class="mt-3 text-sm text-slate-700">Apakah kamu tadi ingat jawabannya?</p><div class="mt-2 flex gap-3"><button type="button" onclick="GZX.rv(\'self\',1)" class="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl">Aku ingat</button><button type="button" onclick="GZX.rv(\'self\',0)" class="flex-1 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold rounded-xl border border-red-200">Belum ingat</button></div>');
      }
      if (r.graded) {
        html += (it.e ? '<p class="mt-4 text-sm text-slate-700 rounded-xl p-3" style="background:#F4E8BC"><b>Pembahasan:</b> ' + H(T(it.e)) + '</p>' : '') +
          '<button type="button" onclick="GZX.rv(\'next\')" class="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">' + (r.i + 1 >= r.total ? 'Lihat Hasil' : 'Lanjut') + '</button>';
      }
      html += '</div>';
    }
    root.innerHTML = pageWrap(html);
    var fig = D.getElementById('gzx-fig');
    if (fig && RV && RV.q[RV.i] && W.gzAttach) { try { var cur = G().srs[RV.q[RV.i]]; W.gzAttach(fig, cur.i, cur.e); } catch (e) { } }
    refreshIcons();
  }
  function reviewAction(a, arg) {
    var r = RV; if (!r || r.i >= r.q.length) return;
    var key = r.q[r.i], it = G().srs[key]; if (!it) return;
    if (a === 'pick' && !r.graded) {
      var ok = it.o[arg] === it.a; r.picked = arg; r.graded = true; r.shown = true;
      if (ok) r.ok++; else r.bad++;
      gradeSrs(key, ok);
    } else if (a === 'show') { r.shown = true; }
    else if (a === 'self' && !r.graded) { var ok2 = !!arg; r.graded = true; if (ok2) r.ok++; else r.bad++; gradeSrs(key, ok2); }
    else if (a === 'next') { r.i++; r.picked = null; r.shown = false; r.graded = false; }
    var root = D.getElementById('app-root'); if (root && router.current === 'review') { var y = W.scrollY; renderReview(root); W.scrollTo(0, y); }
  }

  /* ================= kartu dasbor / latihan ================= */
  function reviewCardHtml() {
    var n = dueCount(), up = upcoming();
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col"><h2 class="font-bold text-slate-900 flex items-center gap-2">' + ic('repeat', 'w-5 h-5 text-blue-600') + 'Ulangan Berjarak</h2>' +
      (n ? '<p class="mt-3 text-3xl font-extrabold text-slate-900">' + n + ' <span class="text-base font-semibold text-slate-500">soal jatuh tempo</span></p><p class="text-xs text-slate-500 mt-1">Soal yang pernah salah muncul lagi di hari ke-1, 3, 7, dan 14 supaya tidak mudah lupa.</p>' +
        '<button type="button" onclick="GZX.go(\'review\')" class="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl self-start">Mulai Ulangan</button>'
        : '<p class="mt-3 text-sm text-slate-600">Tidak ada soal yang perlu diulang hari ini.</p><p class="text-xs text-slate-500 mt-1">' + (up.total ? up.total + ' soal terjadwal' + (up.tomorrow ? ', ' + up.tomorrow + ' muncul besok.' : '.') : 'Soal yang kamu jawab salah otomatis dijadwalkan untuk diulang di hari ke-1, 3, 7, dan 14.') + '</p>') + '</div>';
  }
  function duelCardHtml() {
    var d = G().duel, on = typeof onlineCount === 'function' ? onlineCount() : null;
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col"><h2 class="font-bold text-slate-900 flex items-center gap-2">' + ic('swords', 'w-5 h-5 text-blue-600') + 'Duel Soal</h2>' +
      '<p class="mt-3 text-sm text-slate-600">Tantang teman yang sedang online. Soal sama, 60 detik, skor tertinggi menang.</p>' +
      '<p class="mt-2 text-xs text-slate-500"><span class="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></span><span data-gzx-online>' + (authUser ? (on == null ? 'Memuat daftar online...' : on + ' teman online') : 'Masuk dengan Google untuk melihat teman online') + '</span> · Rekor ' + d.w + ' menang, ' + d.l + ' kalah, ' + d.d + ' seri</p>' +
      '<button type="button" onclick="GZX.go(\'duel\')" class="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl self-start">Cari Lawan</button></div>';
  }
  function injectDash(c) {
    var host = c.querySelector('.max-w-7xl') || c;
    var old = D.getElementById('gzx-dash'); if (old) old.remove();
    var sec = D.createElement('section'); sec.id = 'gzx-dash'; sec.className = 'space-y-6'; sec.setAttribute('aria-label', 'Fitur belajar tambahan');
    sec.innerHTML = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' + missionsHtml() + predictHtml() + '</div>' + mapHtml() + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' + reviewCardHtml() + duelCardHtml() + '</div>';
    host.appendChild(sec);
    refreshIcons();
    if (W.GZXD) W.GZXD.watch();
  }
  function fixNav() {
    setTimeout(function () { D.querySelectorAll('[data-nav]').forEach(function (b) { if (b.dataset.nav === 'practice') b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }, 0);
  }

  /* ================= kait ke fungsi lama ================= */
  var _ra = W.recordAnswer;
  W.recordAnswer = function (t, c) { try { onAnswer(t, c); } catch (e) { console.warn('gzx onAnswer', e); } return _ra.apply(this, arguments); };
  var _ms = W.markStudy;
  W.markStudy = function () { try { touchDay(); } catch (e) { } return _ms.apply(this, arguments); };

  var _rd = W.renderDashboard;
  W.renderDashboard = function (c) { _rd.apply(this, arguments); try { injectDash(c); } catch (e) { console.warn('gzx dash', e); } };

  var _rp = W.renderPractice;
  W.renderPractice = function (c) {
    _rp.apply(this, arguments);
    try {
      var box = c.querySelector('.max-w-4xl');
      if (box) {
        var s = D.createElement('div'); s.className = 'mt-8 pt-6 border-t border-slate-200';
        s.innerHTML = '<h2 class="font-bold text-slate-900 mb-1">Sesi Lanjutan</h2><p class="text-xs text-slate-500 mb-3">Ulangi soal yang pernah salah, atau adu cepat dengan teman yang sedang online.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' + reviewCardHtml() + duelCardHtml() + '</div>';
        box.appendChild(s); refreshIcons();
        if (W.GZXD) W.GZXD.watch();
      }
    } catch (e) { console.warn('gzx practice', e); }
  };

  var _re = W.renderExtra;
  W.renderExtra = function (root) {
    if (router.current === 'review') { renderReview(root); fixNav(); return true; }
    if (router.current === 'duel') { if (W.GZXD) W.GZXD.page(root); fixNav(); return true; }
    return _re ? _re(root) : false;
  };

  D.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.gzx-node');
    if (n && n.dataset.topic) router.navigate('quiz', { kind: 'topic', subject: 'Matematika', topic: n.dataset.topic });
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var n = e.target.closest && e.target.closest('.gzx-node');
    if (n && n.dataset.topic) { e.preventDefault(); router.navigate('quiz', { kind: 'topic', subject: 'Matematika', topic: n.dataset.topic }); }
  });

  W.GZX = {
    go: function (v) { if (blockedByTest()) return; if (v === 'review') startReview(); else router.navigate(v); },
    rv: reviewAction,
    onFlash: onFlash,
    store: G,
    day: dayNum,
    dueCount: dueCount,
    streak: streak,
    H: H, T: T, ic: ic, say: say, hash: hash, seeded: seeded, blocked: blockedByTest, level: level, addXp: addXp,
    onDuelDone: onDuelDone, checkBadges: checkBadges, saveSoon: saveSoon, refreshIcons: refreshIcons
  };

  /* ================= DUEL SOAL ================= */
  var ONLINE_MS = 100000, DUR = 60, COUNT = 3, NQ = 30;
  var P = { list: [], unsub: null, subbing: false, loaded: false, serr: '', werr: '', last: '', lastAt: 0, retryAt: 0 };
  var Q = { list: [], unsub: null, subbing: false, uid: null, err: '', retryAt: 0, seen: {} };
  var ARENA = null, WAIT = null, INV = null;
  var RULES_TXT = "match /presence/{uid} {\n  allow read: if request.auth != null;\n  allow write: if request.auth != null && request.auth.uid == uid;\n}\nmatch /duels/{id} {\n  allow read: if request.auth != null;\n  allow create: if request.auth != null && request.auth.uid in request.resource.data.players;\n  allow update, delete: if request.auth != null && request.auth.uid in resource.data.players;\n}";

  function me() { return authUser && authUser.uid; }
  function myNick() { var n = (W.gzAccountNick && W.gzAccountNick()) || (appState.user && appState.user.nickname) || (authUser && authUser.name) || 'Siswa'; return String(n).slice(0, 30); }
  function inTest() { return typeof testActive !== 'undefined' && !!testActive; }
  function myStatus() { if (ARENA || WAIT) return 'duel'; if (inTest()) return 'diagnostic'; return 'online'; }
  function isOnline(r) { return r && r.uid !== me() && r.status !== 'offline' && Date.now() - (r.ts || 0) < ONLINE_MS; }
  function onlineCount() { return P.loaded ? P.list.filter(isOnline).length : null; }
  function errCode(e) { return (e && (e.code || e.message)) || 'error'; }
  function permErr() { return /permission|insufficient/i.test(P.serr + ' ' + P.werr + ' ' + Q.err); }

  function beat(st) {
    if (!authUser) return;
    P.last = st; P.lastAt = Date.now();
    Backend.get().then(function (be) { return be.setPresence(authUser.uid, { nick: myNick(), status: st }); })
      .then(function () { if (P.werr) { P.werr = ''; refreshUI(); } })
      .catch(function (e) { P.werr = errCode(e); refreshUI(); });
  }
  function startPresence() {
    P.subbing = true;
    Backend.get().then(function (be) {
      if (!authUser) { P.subbing = false; return; }
      P.unsub = be.subPresence(function (rows) { P.list = rows || []; P.loaded = true; P.serr = ''; refreshUI(); }, function (e) {
        P.serr = errCode(e); P.unsub = null; P.subbing = false; P.retryAt = Date.now() + 30000; refreshUI();
      });
      P.subbing = false;
    }).catch(function (e) { P.serr = errCode(e); P.subbing = false; P.retryAt = Date.now() + 30000; });
  }
  function stopPresence() { if (P.unsub) { try { P.unsub(); } catch (e) { } } P.unsub = null; P.loaded = false; }
  function ensureDuels() {
    if (!authUser) return;
    if (Q.unsub && Q.uid === me()) return;
    if (Q.subbing || Date.now() < Q.retryAt) return;
    if (Q.unsub) { try { Q.unsub(); } catch (e) { } Q.unsub = null; }
    Q.uid = me(); Q.subbing = true;
    Backend.get().then(function (be) {
      Q.unsub = be.subDuels(Q.uid, onDuels, function (e) { Q.err = errCode(e); Q.unsub = null; Q.subbing = false; Q.retryAt = Date.now() + 30000; refreshUI(); });
      Q.subbing = false;
    }).catch(function (e) { Q.err = errCode(e); Q.subbing = false; Q.retryAt = Date.now() + 30000; });
  }
  function tick() {
    if (!authUser) { if (P.unsub) stopPresence(); return; }
    ensureDuels();
    var st = myStatus();
    if (st !== P.last || Date.now() - P.lastAt > 25000) beat(st);
    var need = ['duel', 'dashboard', 'practice'].indexOf(router.current) > -1;
    if (need && !P.unsub && !P.subbing && Date.now() >= P.retryAt) startPresence();
    if (!need && P.unsub && !ARENA) stopPresence();
    var now = Date.now();
    if (WAIT && now - WAIT.t > 45000) cancelWait('Tidak ada respons dari ' + WAIT.nick + '.');
    if (INV && now - INV.t > 40000) hideInvite();
  }
  setInterval(tick, 2500);
  W.addEventListener('pagehide', function () { try { if (authUser) Backend.get().then(function (be) { be.dropPresence(authUser.uid); }); } catch (e) { } });

  /* ---------- operasi dokumen duel ---------- */
  function upd(id, patch) { return Backend.get().then(function (be) { return be.updateDuel(id, patch); }); }
  function del(id) { return Backend.get().then(function (be) { return be.deleteDuel(id); }).catch(function () { }); }

  function buildQs(n) {
    var bank = (typeof getBank === 'function' ? getBank() : []).filter(function (q) {
      return q.subject === 'Matematika' && q.type !== 'double_choice' && !q.image && Array.isArray(q.options) && q.options.length >= 2 && typeof q.correct === 'string' && String(q.question).length < 420;
    });
    return shuffle(bank).slice(0, n).map(function (q) { return { q: q.question, o: q.options.slice(), c: q.correct, t: q.topic, e: String(q.explanation || '').slice(0, 220) }; });
  }

  /* ---------- tantangan keluar ---------- */
  function challenge(uid, nick) {
    if (inTest()) { GZX.blocked(); return; }
    if (!authUser) { try { doSignIn(); } catch (e) { } return; }
    if (ARENA || WAIT) return;
    var row = P.list.filter(function (r) { return r.uid === uid; })[0];
    if (!row || row.status !== 'online' || !isOnline(row)) { say(nick + ' tidak bisa ditantang saat ini.', 'warn'); return; }
    var qs = buildQs(NQ);
    if (qs.length < 10) { say('Bank soal belum siap. Coba lagi sebentar.', 'warn'); return; }
    var d = { players: [me(), uid], fromUid: me(), fromNick: myNick(), toUid: uid, toNick: nick, status: 'pending', qs: qs, s: {} };
    WAIT = { id: null, nick: nick, t: Date.now() };
    showWait();
    Backend.get().then(function (be) { return be.createDuel(d); }).then(function (id) {
      if (!WAIT) { del(id); return; }
      WAIT.id = id; beat('duel');
    }).catch(function (e) {
      WAIT = null; hideWait(); P.werr = errCode(e); refreshUI();
      say('Gagal mengirim tantangan (' + errCode(e) + ').', 'warn', 7000);
    });
  }
  function showWait() {
    hideWait();
    var el = D.createElement('div'); el.id = 'gzx-wait'; el.className = 'gzx-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Menunggu lawan');
    el.innerHTML = '<div class="gzx-card" style="text-align:center"><div class="gzx-spin" aria-hidden="true"></div><h2 style="font-size:18px;font-weight:800;margin:14px 0 4px">Menunggu ' + H(WAIT.nick) + '</h2><p style="font-size:13px;color:#4f5661">Tantangan duel sudah dikirim. Lawanmu punya waktu 45 detik untuk menerima.</p>' +
      '<button type="button" id="gzx-wait-x" class="gzx-btn gh" style="margin-top:16px">Batalkan</button></div>';
    D.body.appendChild(el);
    el.querySelector('#gzx-wait-x').addEventListener('click', function () { cancelWait('Tantangan dibatalkan.'); });
  }
  function hideWait() { var e = D.getElementById('gzx-wait'); if (e) e.remove(); }
  function cancelWait(msg) {
    var w = WAIT; WAIT = null; hideWait();
    if (w && w.id) { upd(w.id, { status: 'cancelled' }).then(function () { return del(w.id); }).catch(function () { }); }
    if (msg) say(msg, 'info');
    beat(myStatus());
  }

  /* ---------- tantangan masuk ---------- */
  function showInvite(d) {
    if (INV && INV.id === d.id) return;
    if (inTest() || ARENA || WAIT || INV) {
      var k = d.id + ':busy';
      if (!Q.seen[k]) { Q.seen[k] = 1; upd(d.id, { status: 'busy', busy: inTest() ? 'diagnostic' : 'duel' }).catch(function () { }); }
      return;
    }
    INV = { id: d.id, t: Date.now(), from: d.fromNick || 'Teman' };
    var el = D.createElement('div'); el.id = 'gzx-inv'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Tantangan duel');
    el.innerHTML = '<p style="font-size:11px;font-weight:800;letter-spacing:.06em;color:#2F5BA3;text-transform:uppercase">Tantangan duel</p><p style="font-size:15px;font-weight:700;margin:4px 0 2px"><b>' + H(INV.from) + '</b> menantangmu</p><p style="font-size:12.5px;color:#4f5661">Soal Matematika yang sama, 60 detik. Skor tertinggi menang.</p>' +
      '<div class="gzx-bar"><b></b></div><div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="gzx-inv-no" class="gzx-btn gh" style="flex:1">Tolak</button><button type="button" id="gzx-inv-ok" class="gzx-btn pri" style="flex:1">Terima</button></div>';
    D.body.appendChild(el);
    var id = d.id;
    el.querySelector('#gzx-inv-ok').addEventListener('click', function () { hideInvite(); if (inTest()) return; upd(id, { status: 'running', startedAt: Date.now() }).catch(function (e) { say('Gagal menerima tantangan (' + errCode(e) + ').', 'warn', 6000); }); });
    el.querySelector('#gzx-inv-no').addEventListener('click', function () { hideInvite(); upd(id, { status: 'declined' }).catch(function () { }); });
    refreshIcons();
  }
  function hideInvite() { INV = null; var e = D.getElementById('gzx-inv'); if (e) e.remove(); }

  function onDuels(rows) {
    Q.list = rows || []; Q.err = '';
    var my = me(); if (!my) return;
    var now = Date.now();
    Q.list.forEach(function (d) {
      var age = now - (d.createdAt || 0);
      if (d.fromUid === my && age > 300000 && !(ARENA && ARENA.id === d.id)) { del(d.id); return; }
      if (d.status === 'pending' && d.toUid === my) { if (age < 45000) showInvite(d); }
      else if (d.status === 'running' && (d.players || []).indexOf(my) > -1) {
        if (!ARENA && !(d.s && d.s[my] && d.s[my].fin) && age < 600000) enterArena(d);
      }
      if (d.fromUid === my && WAIT && WAIT.id === d.id && ['declined', 'busy', 'cancelled'].indexOf(d.status) > -1) {
        var nick = WAIT.nick; WAIT = null; hideWait();
        say(d.status === 'declined' ? nick + ' menolak tantangan.' : d.status === 'busy' ? nick + ' sedang ' + (d.busy === 'diagnostic' ? 'mengerjakan tes diagnostik.' : 'duel dengan orang lain.') : 'Tantangan dibatalkan.', 'info', 5500);
        del(d.id); beat(myStatus());
      }
      if (ARENA && ARENA.id === d.id) arenaSync(d);
    });
    if (INV && !Q.list.some(function (d) { return d.id === INV.id && d.status === 'pending'; })) hideInvite();
    refreshUI();
  }

  /* ---------- arena ---------- */
  function enterArena(d) {
    hideInvite(); hideWait(); WAIT = null;
    var my = me(), opp = d.fromUid === my ? { uid: d.toUid, nick: d.toNick || 'Lawan' } : { uid: d.fromUid, nick: d.fromNick || 'Lawan' };
    ARENA = { id: d.id, creator: d.fromUid === my, opp: opp, qs: d.qs || [], i: 0, c: 0, n: 0, phase: 'count', cnt: COUNT, left: DUR, t0: 0, fin: false, finAt: 0, oc: 0, on: 0, ofin: false, lock: false, mark: null, res: null };
    if (!ARENA.qs.length) { say('Soal duel tidak ditemukan.', 'warn'); ARENA = null; return; }
    var el = D.createElement('div'); el.id = 'gzx-arena'; el.className = 'gzx-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Duel soal');
    D.body.appendChild(el);
    D.documentElement.style.overflow = 'hidden';
    D.addEventListener('keydown', arenaKey, true);
    beat('duel');
    paintArena();
    ARENA.cd = setInterval(function () {
      if (!ARENA) return;
      ARENA.cnt--;
      if (ARENA.cnt <= 0) { clearInterval(ARENA.cd); ARENA.phase = 'run'; ARENA.t0 = Date.now(); ARENA.timer = setInterval(tickArena, 200); }
      paintArena();
    }, 1000);
  }
  function arenaKey(e) {
    if (!ARENA || ARENA.phase !== 'run') return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4) { e.preventDefault(); arenaAnswer(n - 1); }
  }
  function tickArena() {
    if (!ARENA || ARENA.phase !== 'run') return;
    ARENA.left = Math.max(0, DUR - (Date.now() - ARENA.t0) / 1000);
    var t = D.getElementById('gzx-t'), b = D.getElementById('gzx-tb');
    if (t) t.textContent = Math.ceil(ARENA.left);
    if (b) b.style.width = (ARENA.left / DUR * 100) + '%';
    if (ARENA.left <= 0) finishArena();
  }
  function pushScore(fin) {
    if (!ARENA) return;
    var patch = {}; patch['s.' + me()] = { c: ARENA.c, n: ARENA.n, fin: !!fin };
    upd(ARENA.id, patch).catch(function (e) { P.werr = errCode(e); });
  }
  function arenaAnswer(idx) {
    var A = ARENA; if (!A || A.phase !== 'run' || A.lock) return;
    var q = A.qs[A.i]; if (!q || idx >= q.o.length) return;
    var ok = q.o[idx] === q.c;
    A.n++; if (ok) A.c++;
    A.lock = true; A.mark = { pick: idx, ok: ok };
    try { W.recordAnswer(q.t, ok); } catch (e) { }
    pushScore(false);
    paintArena();
    setTimeout(function () {
      if (!ARENA || ARENA !== A) return;
      A.i++; A.lock = false; A.mark = null;
      if (A.i >= A.qs.length) finishArena(); else paintArena();
    }, ok ? 320 : 650);
  }
  function finishArena() {
    var A = ARENA; if (!A || A.fin) return;
    A.fin = true; A.finAt = Date.now(); A.phase = 'wait';
    clearInterval(A.timer); clearInterval(A.cd);
    pushScore(true);
    A.w = setInterval(checkResult, 1000);
    paintArena();
  }
  function arenaSync(d) {
    var A = ARENA, o = d.s && d.s[A.opp.uid];
    if (o) { A.oc = o.c || 0; A.on = o.n || 0; A.ofin = !!o.fin; }
    var live = D.getElementById('gzx-opp'); if (live) live.textContent = A.oc;
    checkResult();
  }
  function checkResult() {
    var A = ARENA; if (!A || A.phase !== 'wait' || A.res) return;
    A.rp = (A.rp || 0) + 1;
    if (A.rp % 3 === 0) pushScore(true); /* kirim ulang skor akhir bila ada tulisan yang hilang */
    if (A.ofin || Date.now() - A.finAt > 15000) showResult();
  }
  function showResult() {
    var A = ARENA; if (!A || A.res) return;
    clearInterval(A.w);
    var mw = A.n - A.c, ow = A.on - A.oc, r = A.c > A.oc ? 'w' : A.c < A.oc ? 'l' : mw < ow ? 'w' : mw > ow ? 'l' : 'd';
    A.res = r; A.phase = 'result';
    var g = G(); g.duel[r === 'w' ? 'w' : r === 'l' ? 'l' : 'd']++;
    g.duel.h.unshift({ o: A.opp.nick, m: A.c, t: A.oc, r: r, at: Date.now() }); g.duel.h = g.duel.h.slice(0, 8);
    var xp = r === 'w' ? 30 : r === 'd' ? 15 : 10; A.xp = xp; addXp(xp);
    try { onDuelDone(); } catch (e) { }
    GZX.saveSoon();
    if (A.creator) setTimeout(function () { del(A.id); }, 8000);
    paintArena();
  }
  function closeArena(again) {
    var A = ARENA; if (!A) return;
    clearInterval(A.cd); clearInterval(A.timer); clearInterval(A.w);
    var e = D.getElementById('gzx-arena'); if (e) e.remove();
    D.documentElement.style.overflow = '';
    D.removeEventListener('keydown', arenaKey, true);
    ARENA = null; beat(myStatus());
    if (again && router.current !== 'duel') router.navigate('duel'); else if (router.current === 'duel') refreshUI(true);
  }
  function paintArena() {
    var A = ARENA, el = D.getElementById('gzx-arena'); if (!A || !el) return;
    var head = '<div class="gzx-hd"><div><p class="gzx-ey">Duel Soal</p><p class="gzx-vs">Kamu vs ' + H(A.opp.nick) + '</p></div>';
    var body = '';
    if (A.phase === 'count') {
      head += '</div>';
      body = '<div style="text-align:center;padding:36px 0"><p style="font-size:13px;color:#4f5661;font-weight:600">Bersiap, soal sama untuk kalian berdua</p><p style="font-size:84px;font-weight:900;line-height:1;margin:10px 0;color:#2F5BA3" aria-live="assertive">' + Math.max(1, A.cnt) + '</p><p style="font-size:12px;color:#6c7483">Pilih jawaban dengan klik atau tombol 1 sampai 4</p></div>';
    } else if (A.phase === 'run') {
      head += '<div class="gzx-tm"><b id="gzx-t">' + Math.ceil(A.left) + '</b><span>detik</span></div></div><div class="gzx-bar2"><b id="gzx-tb" style="width:' + (A.left / DUR * 100) + '%"></b></div>';
      var q = A.qs[A.i];
      body = '<div class="gzx-sc"><span>Kamu <b>' + A.c + '</b> benar</span><span>' + H(A.opp.nick) + ' <b id="gzx-opp">' + A.oc + '</b></span></div>' +
        '<p class="gzx-q">' + H(T(q.q)) + '</p><div class="gzx-opts">' + q.o.map(function (o, i) {
          var cls = 'gzx-o';
          if (A.mark) { if (o === q.c) cls += ' ok'; else if (i === A.mark.pick) cls += ' no'; }
          return '<button type="button" class="' + cls + '" ' + (A.lock ? 'disabled' : 'onclick="GZXD.ans(' + i + ')"') + '><kbd>' + (i + 1) + '</kbd><span>' + H(T(o)) + '</span></button>';
        }).join('') + '</div>';
    } else if (A.phase === 'wait') {
      head += '</div>';
      body = '<div style="text-align:center;padding:30px 0"><div class="gzx-spin" aria-hidden="true"></div><p style="font-size:16px;font-weight:800;margin-top:14px">Waktu habis. Skormu ' + A.c + ' benar.</p><p style="font-size:13px;color:#4f5661;margin-top:4px">Menunggu ' + H(A.opp.nick) + ' menyelesaikan soalnya...</p></div>';
    } else {
      head += '</div>';
      var r = A.res;
      body = '<div style="text-align:center;padding:18px 0 6px"><p style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:' + (r === 'w' ? '#059669' : r === 'l' ? '#dc2626' : '#d97706') + '">' + (r === 'w' ? 'Kamu menang' : r === 'l' ? 'Kamu kalah' : 'Seri') + '</p>' +
        '<div style="display:flex;justify-content:center;align-items:center;gap:18px;margin:14px 0"><div><p style="font-size:44px;font-weight:900;line-height:1">' + A.c + '</p><p style="font-size:12px;color:#6c7483">Kamu</p></div><p style="font-size:20px;color:#9da4af;font-weight:700">lawan</p><div><p style="font-size:44px;font-weight:900;line-height:1">' + A.oc + '</p><p style="font-size:12px;color:#6c7483">' + H(A.opp.nick) + '</p></div></div>' +
        '<p style="font-size:13px;color:#4f5661">Skor adalah jumlah jawaban benar. Jika sama, yang lebih sedikit salah menang. ' + (A.ofin ? '' : 'Lawan belum selesai saat hasil ini dihitung. ') + '+' + A.xp + ' XP</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;margin-top:18px"><button type="button" class="gzx-btn gh" onclick="GZXD.close(false)">Selesai</button><button type="button" class="gzx-btn pri" onclick="GZXD.close(true)">Cari Lawan Lagi</button></div></div>';
    }
    el.innerHTML = '<div class="gzx-card">' + head + body + '</div>';
  }

  /* ---------- halaman Duel ---------- */
  function rowsHtml() {
    var rows = P.list.filter(isOnline).sort(function (a, b) { var o = { online: 0, duel: 1, diagnostic: 2 }; return (o[a.status] || 0) - (o[b.status] || 0) || String(a.nick).localeCompare(String(b.nick)); });
    if (!P.loaded && !P.serr) return '<p class="text-sm text-slate-500 py-6 text-center">Memuat daftar teman online...</p>';
    if (!rows.length) return '<div class="py-8 text-center"><p class="text-sm font-semibold text-slate-700">Belum ada teman yang online</p><p class="text-xs text-slate-500 mt-1">Ajak temanmu membuka GEALDO dan masuk dengan akunnya. Daftar ini diperbarui otomatis.</p></div>';
    return '<ul class="divide-y divide-slate-100">' + rows.map(function (r) {
      var st = r.status === 'diagnostic' ? { dot: 'bg-amber-500', tx: 'Sedang mengerjakan tes diagnostik', note: 'Tes diagnostik tidak boleh terganggu, jadi dia belum bisa ditantang.' } : r.status === 'duel' ? { dot: 'bg-blue-500', tx: 'Sedang duel', note: '' } : { dot: 'bg-emerald-500', tx: 'Online', note: '' };
      var can = r.status === 'online' && !ARENA && !WAIT;
      return '<li class="flex items-center gap-3 py-3"><span class="w-10 h-10 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center shrink-0">' + H(String(r.nick || '?').charAt(0).toUpperCase()) + '</span>' +
        '<div class="min-w-0 flex-1"><p class="text-sm font-semibold text-slate-900 truncate">' + H(r.nick || 'Siswa') + '</p><p class="text-xs text-slate-600 flex items-center gap-1.5"><span class="inline-block w-2 h-2 rounded-full ' + st.dot + '"></span>' + st.tx + '</p>' + (st.note ? '<p class="text-[11px] text-amber-700 mt-0.5">' + st.note + '</p>' : '') + '</div>' +
        (can ? '<button type="button" onclick="GZXD.challenge(\'' + H(r.uid) + '\',\'' + H(String(r.nick || 'Siswa').replace(/'/g, '')) + '\')" class="shrink-0 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Tantang</button>' : '<span class="shrink-0 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-slate-50 border border-slate-200 rounded-xl">Tidak tersedia</span>') + '</li>';
    }).join('') + '</ul>';
  }
  function errHtml() {
    if (!(P.serr || P.werr || Q.err)) return '';
    if (permErr()) return '<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900"><p class="font-bold">Aturan Firestore untuk duel belum dipasang</p><p class="mt-1 text-xs">Server menolak akses ke koleksi <b>presence</b> dan <b>duels</b>. Buka Firebase Console, Firestore Database, tab Rules, tempel dua blok berikut di dalam <code>match /databases/{db}/documents</code>, lalu Publish.</p>' +
      '<pre class="mt-2 p-3 rounded-lg bg-white border border-amber-200 text-[11px] overflow-x-auto select-all">' + H(RULES_TXT) + '</pre><button type="button" onclick="GZXD.copyRules()" class="mt-2 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-100">Salin aturan</button></div>';
    return '<div class="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800">Daftar online belum bisa dimuat (' + H(P.serr || P.werr || Q.err) + '). Dicoba lagi otomatis.</div>';
  }
  function histHtml() {
    var h = G().duel.h; if (!h.length) return '';
    return '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><h2 class="font-bold text-slate-900 mb-3">Duel Terakhir</h2><ul class="space-y-2">' + h.map(function (x) {
      return '<li class="flex items-center justify-between text-sm"><span class="text-slate-700">vs <b>' + H(x.o) + '</b></span><span class="font-semibold ' + (x.r === 'w' ? 'text-emerald-600' : x.r === 'l' ? 'text-red-600' : 'text-amber-600') + '">' + x.m + ' : ' + x.t + ' · ' + (x.r === 'w' ? 'Menang' : x.r === 'l' ? 'Kalah' : 'Seri') + '</span></li>';
    }).join('') + '</ul></div>';
  }
  function renderDuelPage(root) {
    var d = G().duel, lv = level();
    var inner = backBtn('practice', 'Kembali ke Latihan') +
      '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">' + ic('swords', 'w-6 h-6 text-blue-600') + 'Duel Soal</h1>' +
      '<p class="text-sm text-slate-600 mt-1">Tantang teman yang sedang online. Kalian mengerjakan soal Matematika yang sama selama 60 detik, dan jawaban benar terbanyak menang.</p>' +
      '<div class="mt-4 grid grid-cols-4 gap-3 text-center"><div class="p-3 rounded-xl bg-emerald-50"><p class="text-2xl font-extrabold text-emerald-700">' + d.w + '</p><p class="text-[11px] text-emerald-800 font-semibold">Menang</p></div><div class="p-3 rounded-xl bg-red-50"><p class="text-2xl font-extrabold text-red-700">' + d.l + '</p><p class="text-[11px] text-red-800 font-semibold">Kalah</p></div><div class="p-3 rounded-xl bg-amber-50"><p class="text-2xl font-extrabold text-amber-700">' + d.d + '</p><p class="text-[11px] text-amber-800 font-semibold">Seri</p></div><div class="p-3 rounded-xl bg-violet-50"><p class="text-2xl font-extrabold text-violet-700">' + lv.l + '</p><p class="text-[11px] text-violet-800 font-semibold">Level</p></div></div></div>';
    if (!authUser) {
      inner += '<div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center"><h2 class="font-bold text-slate-900">Masuk dulu untuk bermain duel</h2><p class="text-sm text-slate-600 mt-1">Duel butuh akun Google supaya temanmu tahu siapa yang menantang.</p><button type="button" onclick="doSignIn()" class="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl">Masuk dengan Google</button></div>';
    } else {
      inner += '<div id="gzx-err">' + errHtml() + '</div><div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><div class="flex items-center justify-between gap-3 mb-1"><h2 class="font-bold text-slate-900">Teman Online</h2><span class="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5"><span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span><span data-gzx-online>' + (onlineCount() == null ? '...' : onlineCount() + ' online') + '</span></span></div>' +
        '<p class="text-xs text-slate-500 mb-2">Kamu tampil sebagai <b>' + H(myNick()) + '</b>' + (inTest() ? ' (sedang tes)' : '') + '. Teman yang sedang mengerjakan tes diagnostik ditandai dan belum bisa ditantang.</p><div id="gzx-list">' + rowsHtml() + '</div></div>';
    }
    inner += histHtml();
    root.innerHTML = pageWrap(inner);
    refreshIcons();
    tick();
  }
  function refreshUI(full) {
    D.querySelectorAll('[data-gzx-online]').forEach(function (e) { var n = onlineCount(); e.textContent = authUser ? (n == null ? 'Memuat daftar online...' : n + ' teman online') : 'Masuk dengan Google untuk melihat teman online'; });
    if (router.current !== 'duel') return;
    if (full) { var r = D.getElementById('app-root'); if (r) renderDuelPage(r); return; }
    var l = D.getElementById('gzx-list'), e = D.getElementById('gzx-err');
    if (l) l.innerHTML = rowsHtml();
    if (e) e.innerHTML = errHtml();
  }

  /* ---------- gaya ---------- */
  var st = D.createElement('style'); st.id = 'gzx-style';
  st.textContent = '.gzx-ov{position:fixed;inset:0;z-index:2147480100;background:rgba(26,28,31,.72);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Inter,system-ui,sans-serif}' +
    '.gzx-ov *{box-sizing:border-box}.gzx-card{width:min(100%,640px);max-height:96vh;overflow:auto;background:#fff;color:#1a1c1f;border-radius:20px;padding:18px 20px 22px;box-shadow:0 30px 80px rgba(26,28,31,.5)}' +
    '.gzx-hd{display:flex;align-items:center;justify-content:space-between;gap:10px}.gzx-ey{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#2F5BA3}.gzx-vs{font-size:16px;font-weight:800}' +
    '.gzx-tm{display:flex;align-items:baseline;gap:5px}.gzx-tm b{font-size:34px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}.gzx-tm span{font-size:12px;color:#6c7483;font-weight:600}' +
    '.gzx-bar2{height:8px;background:#e7e8eb;border-radius:99px;overflow:hidden;margin:10px 0 12px}.gzx-bar2 b{display:block;height:100%;background:#2F5BA3;border-radius:99px;transition:width .2s linear}' +
    '.gzx-sc{display:flex;justify-content:space-between;font-size:13px;color:#4f5661;font-weight:600;margin-bottom:10px}.gzx-sc b{color:#1a1c1f;font-size:15px}' +
    '.gzx-q{font-size:16px;font-weight:600;line-height:1.55;white-space:pre-line;margin:0 0 12px}.gzx-opts{display:grid;gap:8px}' +
    '.gzx-o{display:flex;align-items:center;gap:10px;text-align:left;width:100%;padding:11px 13px;border:1.5px solid #d2d5da;border-radius:12px;background:#fff;color:#1a1c1f;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.gzx-o:hover:not(:disabled){border-color:#2F5BA3;background:#EAF1FC}.gzx-o kbd{flex:none;width:22px;height:22px;border-radius:6px;background:#f4f5f6;color:#4f5661;font:700 11px Inter,sans-serif;display:flex;align-items:center;justify-content:center}' +
    '.gzx-o.ok{border-color:#059669;background:#d1fae5;color:#064e3b}.gzx-o.no{border-color:#dc2626;background:#fee2e2;color:#7f1d1d}.gzx-o:disabled{cursor:default}' +
    '.gzx-btn{border:0;border-radius:12px;padding:10px 18px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}.gzx-btn.pri{background:#2F5BA3;color:#fff}.gzx-btn.gh{background:#f4f5f6;color:#3d424b}' +
    '.gzx-spin{width:36px;height:36px;margin:0 auto;border:4px solid #D5E3F8;border-top-color:#2F5BA3;border-radius:50%;animation:gzxspin .8s linear infinite}@keyframes gzxspin{to{transform:rotate(360deg)}}' +
    '#gzx-inv{position:fixed;right:16px;bottom:16px;z-index:2147480200;width:min(92vw,340px);background:#fff;color:#1a1c1f;border:1px solid #d2d5da;border-radius:16px;box-shadow:0 18px 50px rgba(26,28,31,.35);padding:14px 16px;font-family:Inter,system-ui,sans-serif;animation:gzxin .25s ease-out}' +
    '@keyframes gzxin{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}.gzx-bar{height:4px;background:#e7e8eb;border-radius:99px;overflow:hidden;margin-top:10px}.gzx-bar b{display:block;height:100%;width:100%;background:#2F5BA3;animation:gzxbar 40s linear forwards}@keyframes gzxbar{to{width:0}}' +
    '@media (prefers-reduced-motion:reduce){.gzx-spin,#gzx-inv,.gzx-bar b{animation:none}.gzx-bar2 b{transition:none}}' +
    'html[data-theme="sketsa"] .gzx-card,html[data-theme="sketsa"] #gzx-inv{background:#FFFBEA;border:2px dashed #4c535e}html[data-theme="sketsa"] .gzx-btn.pri,html[data-theme="sketsa"] .gzx-bar2 b,html[data-theme="sketsa"] .gzx-bar b{background:#272a2f}';
  D.head.appendChild(st);

  W.GZXD = {
    watch: function () { if (authUser) tick(); },
    page: renderDuelPage,
    challenge: challenge,
    ans: arenaAnswer,
    close: closeArena,
    copyRules: function () { try { navigator.clipboard.writeText(RULES_TXT).then(function () { say('Aturan disalin.', 'info', 2500); }); } catch (e) { say('Salin manual dari kotak di atas.', 'warn'); } },
    _state: function () { return { P: P, Q: Q, ARENA: ARENA, WAIT: WAIT, INV: INV }; }
  };

  /* ================= ADMIN: detail progres siswa ================= */
  var AD = { ov: null, last: null, u: null, A: null, P: null };
  function fmtD(ms) { return ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'; }
  function levelOf(xp) { var l = Math.floor(Math.sqrt((xp || 0) / 40)) + 1; return l; }

  function analyze(P) {
    var S = (P && P.stats) || {}, M = (P && P.mistakes) || [], GZ = S.gz || {};
    var TH = ((P && P.testHistory) || []).filter(function (h) { return !h.subject || h.subject === 'Matematika'; });
    var tops = topicsList(), total = S.totalAnswered || 0, correct = S.correctCount || 0, tdy = dayNum();
    var rows = tops.map(function (t) { var m = mastery(t, S); return { t: t, n: m.n, pct: m.pct, lv: m.lv, d: depth(t) }; });
    var root = rootCause(S);
    var mc = {}, rq = {};
    M.forEach(function (m) {
      if (!m) return;
      var tp = m.topic || 'Lainnya'; mc[tp] = (mc[tp] || 0) + 1;
      var k = String(m.question || '').slice(0, 140);
      if (k) { rq[k] = rq[k] || { q: k, n: 0, t: tp, a: m.correctAnswer }; rq[k].n++; }
    });
    var mist = Object.keys(mc).map(function (k) { return { t: k, n: mc[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var rep = Object.keys(rq).map(function (k) { return rq[k]; }).filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
    var tests = TH.map(function (h) { var ts = parseInt(String(h.id || '').replace('test_', ''), 10); return { ts: isNaN(ts) ? 0 : ts, date: h.date || '', score: +h.score || 0, ok: h.correctCount, tot: h.total }; });
    var days = (GZ.days || []).slice(), set = {}; days.forEach(function (x) { set[x] = 1; });
    var act14 = []; for (var i = 13; i >= 0; i--) act14.push({ d: tdy - i, on: !!set[tdy - i] });
    var cur = 0, c = set[tdy] ? tdy : tdy - 1; while (set[c]) { cur++; c--; }
    var srsK = Object.keys(GZ.srs || {}), fcv = Object.keys(GZ.fc || {}).map(function (k) { return GZ.fc[k]; });
    return {
      S: S, rows: rows, root: root, mist: mist, rep: rep, tests: tests, act14: act14, hasDays: days.length > 0,
      a7: act14.slice(-7).filter(function (x) { return x.on; }).length, a30: days.filter(function (x) { return x > tdy - 30; }).length,
      cur: cur, best: Math.max(GZ.best || 0, cur), srs: { n: srsK.length, due: srsK.filter(function (k) { return GZ.srs[k].d <= tdy; }).length },
      fc: { n: fcv.length, strong: fcv.filter(function (e) { return e.b >= 3; }).length }, duel: GZ.duel || { w: 0, l: 0, d: 0 },
      badges: (GZ.badges || []).length, xp: GZ.xp || 0, total: total, correct: correct, acc: total ? Math.round(correct / total * 100) : null,
      pred: predict(S, tests.slice(-6).map(function (t) { return t.score; })), last: (P && P.lastStudyAt) || 0, nMist: M.length
    };
  }
  function advice(A) {
    var o = [];
    if (A.total < 10) o.push('Data belajar masih sedikit (' + A.total + ' soal). Dorong siswa mengerjakan tes diagnostik agar peta penguasaannya terisi.');
    if (A.root) o.push('Beri remedial pada ' + A.root.t + ' lebih dulu (akurasi ' + mastery(A.root.t, A.S).pct + '%)' + (A.root.deps.length ? ', karena ' + A.root.deps.slice(0, 3).join(', ') + ' bergantung padanya.' : '.'));
    else if (A.total >= 10) o.push('Belum ada topik yang jelas lemah. Beri tantangan lebih tinggi atau soal HOTS.');
    if (A.mist[0] && A.mist[0].n >= 3) o.push('Kesalahan terbanyak ada di ' + A.mist[0].t + ' (' + A.mist[0].n + ' soal salah tersimpan). Bahas pembahasan soal-soal itu bersama siswa.');
    if (A.rep.length) o.push(A.rep.length + ' soal salah berulang kali. Ini tanda miskonsepsi, jadi jelaskan ulang konsepnya, bukan hanya menambah latihan.');
    var t = A.tests;
    if (t.length >= 2) { var d = t[t.length - 1].score - t[t.length - 2].score; if (d <= -10) o.push('Skor tes terakhir turun ' + Math.abs(d) + ' poin dibanding tes sebelumnya. Cek apakah siswa kesulitan materi atau kurang waktu.'); else if (d >= 10) o.push('Skor tes naik ' + d + ' poin. Pertahankan cara belajarnya.'); }
    if (A.hasDays && A.total >= 10 && A.a7 <= 1) o.push('Aktif belajar hanya ' + A.a7 + ' hari dalam seminggu terakhir. Ajak belajar rutin, misalnya lewat misi harian.');
    if (A.srs.due >= 5) o.push(A.srs.due + ' soal ulangan berjarak belum dikerjakan, jadi retensi materi lama berisiko turun.');
    if (!o.length) o.push('Tidak ada temuan yang perlu ditindaklanjuti saat ini.');
    return o;
  }

  function aTrack(r) {
    var c = LVC[r.lv], pct = r.pct == null ? 0 : r.pct;
    return '<div class="gzx-a-bar"><div class="gzx-a-bl"><span>' + H(r.t) + '</span><b style="color:' + c.tx + '">' + (r.pct == null ? 'belum dicoba' : r.pct + '%') + '</b></div><div class="gzx-a-track" role="img" aria-label="' + H(r.t + ': ' + (r.pct == null ? 'belum dicoba' : r.pct + ' persen')) + '"><i style="width:' + pct + '%;background:' + c.s + '"></i></div><small>' + (r.n ? r.n + ' soal · ' + c.l : c.l) + '</small></div>';
  }
  function testChart(tests) {
    var v = tests.slice(-10);
    if (!v.length) return '<p class="gzx-a-muted">Belum ada tes yang diselesaikan.</p>';
    var W0 = 560, H0 = 176, L = 34, R = 14, Tp = 16, B = 30, w = W0 - L - R, h = H0 - Tp - B;
    function X(i) { return L + (v.length === 1 ? w / 2 : i * w / (v.length - 1)); }
    function Y(val) { return Tp + h - Math.max(0, Math.min(100, val)) / 100 * h; }
    var g = '';
    [0, 50, 70, 100].forEach(function (y) { g += '<line x1="' + L + '" x2="' + (W0 - R) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="' + (y === 70 ? '#6ee7b7' : '#e7e8eb') + '"' + (y === 70 ? ' stroke-dasharray="5 4"' : '') + '/><text x="' + (L - 6) + '" y="' + (Y(y) + 4) + '" text-anchor="end" font-size="10" fill="#6c7483">' + y + '</text>'; });
    if (v.length > 1) g += '<polyline points="' + v.map(function (t, i) { return X(i) + ',' + Y(t.score); }).join(' ') + '" fill="none" stroke="#2F5BA3" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    v.forEach(function (t, i) {
      var lbl = t.ts ? new Date(t.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : String(t.date || '').slice(0, 6);
      g += '<circle cx="' + X(i) + '" cy="' + Y(t.score) + '" r="4.5" fill="#2F5BA3"/><text x="' + X(i) + '" y="' + (Y(t.score) - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1a1c1f">' + t.score + '</text><text x="' + X(i) + '" y="' + (H0 - 9) + '" text-anchor="middle" font-size="10" fill="#6c7483">' + H(lbl) + '</text>';
    });
    return '<div style="overflow-x:auto"><svg viewBox="0 0 ' + W0 + ' ' + H0 + '" width="' + W0 + '" height="' + H0 + '" style="display:block;min-width:420px;max-width:100%;height:auto" role="img" aria-label="Grafik skor tes dari ' + v.length + ' tes terakhir" font-family="Inter,Arial,sans-serif">' + g + '</svg></div><p class="gzx-a-muted" style="margin-top:4px">Garis hijau putus-putus menandai skor 70.</p>';
  }
  function kpi(l, v, sub) { return '<div class="gzx-a-kpi"><p>' + H(l) + '</p><b>' + v + '</b>' + (sub ? '<small>' + H(sub) + '</small>' : '') + '</div>'; }
  function sec(t, inner, note) { return '<section class="gzx-a-sec"><h3>' + H(t) + '</h3>' + (note ? '<p class="gzx-a-muted">' + H(note) + '</p>' : '') + inner + '</section>'; }

  function adminBodyHtml(A, upd) {
    var pr = A.pred, hasPred = A.total >= 10;
    var h = '<div class="gzx-a-kpis">' + kpi('Soal dijawab', A.total) + kpi('Akurasi', A.acc == null ? '-' : A.acc + '%') + kpi('Tes diselesaikan', A.tests.length) +
      kpi('Perkiraan skor TKA', hasPred ? pr.est : '-', hasPred ? 'kisaran ' + pr.lo + ' sampai ' + pr.hi : 'butuh 10 soal') +
      kpi('Streak', A.hasDays ? A.cur + ' hari' : '-', A.hasDays ? 'terbaik ' + A.best + ' hari' : 'belum ada data') + kpi('Level', levelOf(A.xp), A.xp + ' XP') + '</div>';
    var adv = advice(A);
    var weakNames = A.rows.filter(function (r) { return r.n >= 3 && r.pct < 60; }).sort(function (a, b) { return a.d - b.d || a.pct - b.pct; });
    h += '<section class="gzx-a-sec gzx-a-diag"><h3>Diagnosis learning gap</h3>' +
      (A.root ? '<p class="gzx-a-root"><b>Akar masalah: ' + H(A.root.t) + '</b> (akurasi ' + mastery(A.root.t, A.S).pct + '%).' + (A.root.deps.length ? ' Topik yang ikut terseret: ' + A.root.deps.map(H).join(', ') + '.' : '') + '</p>' : '<p class="gzx-a-muted">' + (A.total < 10 ? 'Data belum cukup untuk menentukan akar masalah.' : 'Tidak ada topik yang jelas lemah saat ini.') + '</p>') +
      (weakNames.length ? '<p class="gzx-a-muted" style="margin-top:6px">Topik sulit dipahami (akurasi di bawah 60%, minimal 3 soal): ' + weakNames.map(function (r) { return H(r.t) + ' (' + r.pct + '%)'; }).join(', ') + '.</p>' : '') +
      '<p class="gzx-a-lbl">Saran tindak lanjut (otomatis)</p><ul>' + adv.map(function (a) { return '<li>' + H(a) + '</li>'; }).join('') + '</ul></section>';
    var sorted = A.rows.slice().sort(function (a, b) { if (a.pct == null && b.pct == null) return a.d - b.d; if (a.pct == null) return 1; if (b.pct == null) return -1; return a.pct - b.pct; });
    h += sec('Akurasi per topik', '<div class="gzx-a-bars">' + sorted.map(aTrack).join('') + '</div>', 'Diurutkan dari yang paling lemah.');
    h += sec('Peta penguasaan', '<div style="overflow-x:auto">' + mapSvg(A.S, true) + '</div>', 'Garis putus-putus menunjukkan urutan belajar yang disarankan. Bingkai ungu menandai akar masalah.');
    h += sec('Skor tes', testChart(A.tests) + (A.tests.length ? '<table class="gzx-a-tb"><thead><tr><th>Tanggal</th><th>Skor</th><th>Benar</th></tr></thead><tbody>' + A.tests.slice(-6).reverse().map(function (t) { return '<tr><td>' + H(t.ts ? new Date(t.ts).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : t.date) + '</td><td><b>' + t.score + '</b></td><td>' + (t.ok != null ? t.ok + ' dari ' + t.tot : '-') + '</td></tr>'; }).join('') + '</tbody></table>' : ''));
    var mx = A.mist.length ? A.mist[0].n : 1;
    h += sec('Topik paling sering salah', A.mist.length ? '<div class="gzx-a-bars">' + A.mist.slice(0, 6).map(function (m) { return '<div class="gzx-a-bar"><div class="gzx-a-bl"><span>' + H(m.t) + '</span><b>' + m.n + ' soal</b></div><div class="gzx-a-track"><i style="width:' + Math.round(m.n / mx * 100) + '%;background:#dc2626"></i></div></div>'; }).join('') + '</div>' : '<p class="gzx-a-muted">Belum ada soal salah yang tersimpan.</p>', 'Dihitung dari ' + A.nMist + ' soal salah yang tersimpan.');
    if (A.rep.length) h += sec('Soal yang salah berulang kali', '<ul class="gzx-a-list">' + A.rep.map(function (r) { return '<li><b>' + r.n + 'x</b> ' + H(String(r.q).replace(/\s+/g, ' ')) + '<small>' + H(r.t || '') + (r.a ? ' · jawaban benar: ' + H(String(r.a).slice(0, 60)) : '') + '</small></li>'; }).join('') + '</ul>', 'Salah berulang biasanya tanda miskonsepsi.');
    h += sec('Aktivitas 14 hari terakhir', A.hasDays ? '<div class="gzx-a-act">' + A.act14.map(function (x) { var dt = new Date(x.d * 86400000).toLocaleDateString('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'short' }); return '<span class="' + (x.on ? 'on' : '') + '" title="' + H(dt + (x.on ? ': belajar' : ': tidak belajar')) + '"></span>'; }).join('') + '</div><p class="gzx-a-muted" style="margin-top:6px">Aktif ' + A.a7 + ' dari 7 hari terakhir dan ' + A.a30 + ' dari 30 hari terakhir. Terakhir belajar: ' + fmtD(A.last) + '.</p>' : '<p class="gzx-a-muted">Belum ada catatan aktivitas harian (fitur ini baru, terisi setelah siswa belajar lagi). Terakhir belajar: ' + fmtD(A.last) + '.</p>');
    h += sec('Retensi dan latihan lain', '<div class="gzx-a-kpis" style="margin-top:6px">' + kpi('Ulangan berjarak', A.srs.n, A.srs.due + ' jatuh tempo') + kpi('Flashcard kuat', A.fc.strong, 'dari ' + A.fc.n + ' kartu') + kpi('Duel', A.duel.w + ' - ' + A.duel.l + ' - ' + A.duel.d, 'menang, kalah, seri') + kpi('Lencana', A.badges, 'dari 8') + '</div>');
    h += '<p class="gzx-a-muted" style="margin-top:14px">Data dari sinkron akun terakhir: ' + fmtD(upd) + '. Perkiraan skor adalah estimasi dari latihan, bukan nilai resmi.</p>';
    return h;
  }
  function adminHead(u) {
    var nm = u.nickname || (u.email || '').split('@')[0] || u.name || 'Siswa';
    var ph = /^https:\/\//.test(u.photo || '') ? '<img src="' + H(u.photo) + '" alt="" class="gzx-a-av" referrerpolicy="no-referrer">' : '<span class="gzx-a-av">' + H(String(nm).charAt(0).toUpperCase()) + '</span>';
    return ph + '<div class="gzx-a-who"><h2>' + H(nm) + '</h2><p>' + H(u.name || '') + (u.email ? ' · ' + H(u.email) : '') + '</p><p>' + (u.shortId ? 'ID akun ' + H(u.shortId) + ' · ' : '') + 'Login terakhir ' + H(fmtD(u.lastLogin)) + ' · ' + (u.pts || 0) + ' poin</p></div>';
  }
  function adminOpen(u) {
    adminClose();
    var el = D.createElement('div'); el.id = 'gzx-adm-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Progres belajar ' + (u.nickname || u.name || 'siswa'));
    AD.ov = el; AD.last = D.activeElement; AD.u = u; AD.A = null;
    el.innerHTML = '<div class="gzx-a-panel" tabindex="-1"><div class="gzx-a-top">' + adminHead(u) + '<button type="button" class="gzx-a-x" data-gzx-ax="1" aria-label="Tutup">&times;</button></div><div id="gzx-a-body"><p class="gzx-a-muted" role="status">Memuat data belajar...</p></div></div>';
    D.body.appendChild(el); D.documentElement.style.overflow = 'hidden';
    el.addEventListener('mousedown', function (e) { if (e.target === el) adminClose(); });
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-gzx-ax]')) { adminClose(); return; }
      var c = e.target.closest('[data-gzx-act]'); if (c) adminAct(c.dataset.gzxAct);
    });
    D.addEventListener('keydown', adminKey, true);
    el.querySelector('.gzx-a-panel').focus();
    Backend.get().then(function (be) { if (!be.getUserProgress) throw new Error('Mode ini belum bisa membaca data siswa.'); return be.getUserProgress(u.id); })
      .then(function (r) { if (AD.ov !== el) return; adminRender(r); })
      .catch(function (e) { if (AD.ov !== el) return; adminErr(e); });
  }
  function adminSet(html) { var b = D.getElementById('gzx-a-body'); if (b) b.innerHTML = html; }
  function adminRender(r) {
    if (!r || !r.data) { adminSet('<p class="gzx-a-empty"><b>Belum ada data belajar.</b><br>Siswa ini belum menyimpan progres ke server. Biasanya karena belum login lagi setelah sinkron akun aktif, atau memang belum belajar.</p>'); return; }
    var A = analyze(r.data); AD.A = A; AD.P = r.data;
    adminSet(adminBodyHtml(A, r.updatedAt) + '<div class="gzx-a-foot"><button type="button" class="gzx-a-btn" data-gzx-act="csv">Unduh CSV</button><button type="button" class="gzx-a-btn" data-gzx-act="copy">Salin ringkasan</button><button type="button" class="gzx-a-btn pri" data-gzx-ax="1">Tutup</button></div>');
  }
  function adminErr(e) {
    var code = (e && (e.code || e.message)) || 'error';
    if (/permission|insufficient/i.test(code)) {
      adminSet('<div class="gzx-a-empty"><b>Server menolak akses ke data belajar siswa.</b><p style="margin-top:6px">Ubah aturan baca koleksi <code>progress</code> di Firebase Console, tab Rules, supaya admin boleh membaca. Contoh (sesuaikan nama fungsi admin di aturanmu):</p><pre>match /progress/{uid} {\n  allow read: if request.auth != null &amp;&amp; (request.auth.uid == uid || isAdmin());\n  allow write: if request.auth != null &amp;&amp; request.auth.uid == uid;\n}</pre></div>');
    } else adminSet('<p class="gzx-a-empty"><b>Data belajar gagal dimuat.</b><br>' + H(code) + '</p>');
  }
  function adminClose() {
    if (!AD.ov) return;
    AD.ov.remove(); AD.ov = null; D.documentElement.style.overflow = '';
    D.removeEventListener('keydown', adminKey, true);
    if (AD.last && AD.last.focus) { try { AD.last.focus(); } catch (e) { } }
  }
  function adminKey(e) { if (e.key === 'Escape' && AD.ov) { e.stopPropagation(); adminClose(); } }
  function adminText() {
    var A = AD.A, u = AD.u; if (!A) return '';
    var L = ['Laporan belajar: ' + (u.nickname || u.name || '-') + (u.shortId ? ' (' + u.shortId + ')' : ''),
      'Soal dijawab: ' + A.total + ' | Akurasi: ' + (A.acc == null ? '-' : A.acc + '%') + ' | Tes selesai: ' + A.tests.length,
      'Perkiraan skor TKA: ' + (A.total >= 10 ? A.pred.est + ' (kisaran ' + A.pred.lo + ' sampai ' + A.pred.hi + ')' : 'belum cukup data'),
      'Akar masalah: ' + (A.root ? A.root.t + ' (' + mastery(A.root.t, A.S).pct + '%)' : '-'),
      'Topik lemah: ' + (A.rows.filter(function (r) { return r.n >= 3 && r.pct < 60; }).map(function (r) { return r.t + ' ' + r.pct + '%'; }).join(', ') || '-'),
      'Saran:'].concat(advice(A).map(function (a) { return '- ' + a; }));
    return L.join('\n');
  }
  function adminAct(a) {
    if (a === 'copy') { try { navigator.clipboard.writeText(adminText()).then(function () { say('Ringkasan disalin.', 'info', 2500); }); } catch (e) { say('Gagal menyalin.', 'warn'); } }
    else if (a === 'csv' && AD.A) {
      var A = AD.A, mc = {}; A.mist.forEach(function (m) { mc[m.t] = m.n; });
      var rows = [['Topik', 'Soal dijawab', 'Akurasi (%)', 'Tingkat', 'Soal salah tersimpan']].concat(A.rows.map(function (r) { return [r.t, r.n, r.pct == null ? '' : r.pct, LVC[r.lv].l, mc[r.t] || 0]; }));
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), l = D.createElement('a');
      l.href = url; l.download = 'progres-' + String((AD.u.nickname || AD.u.id || 'siswa')).replace(/[^\w.-]+/g, '_') + '.csv'; D.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }
  }
  W.GZX.adminOpen = adminOpen;
  W.GZX.analyze = analyze;

  var ast = D.createElement('style'); ast.id = 'gzx-admin-style';
  ast.textContent = '#gzx-adm-ov{position:fixed;inset:0;z-index:2147480000;background:rgba(26,28,31,.6);display:flex;align-items:flex-start;justify-content:center;padding:18px 10px;overflow-y:auto;font-family:Inter,system-ui,sans-serif}' +
    '#gzx-adm-ov *{box-sizing:border-box}.gzx-a-panel{width:min(100%,860px);background:#fafafb;color:#1a1c1f;border-radius:20px;box-shadow:0 30px 80px rgba(26,28,31,.45);padding:18px 18px 22px;outline:0}' +
    '.gzx-a-top{display:flex;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid #e7e8eb;margin-bottom:14px}.gzx-a-av{width:52px;height:52px;border-radius:50%;background:#D5E3F8;color:#244884;font-weight:800;font-size:20px;display:flex;align-items:center;justify-content:center;flex:none;object-fit:cover}' +
    '.gzx-a-who{min-width:0;flex:1}.gzx-a-who h2{font-size:18px;font-weight:800;margin:0}.gzx-a-who p{font-size:12px;color:#4f5661;margin:2px 0 0;overflow-wrap:anywhere}.gzx-a-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid #d2d5da;background:#fff;font-size:24px;line-height:1;cursor:pointer;color:#3d424b}' +
    '.gzx-a-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px}.gzx-a-kpi{background:#fff;border:1px solid #e7e8eb;border-radius:14px;padding:10px 12px;min-width:0}.gzx-a-kpi p{font-size:11px;color:#6c7483;margin:0;font-weight:600}.gzx-a-kpi b{display:block;font-size:22px;font-weight:800;margin-top:2px}.gzx-a-kpi small{font-size:11px;color:#6c7483}' +
    '.gzx-a-sec{background:#fff;border:1px solid #e7e8eb;border-radius:16px;padding:14px 16px;margin-top:12px}.gzx-a-sec h3{font-size:14px;font-weight:800;margin:0 0 6px}.gzx-a-muted{font-size:12px;color:#6c7483;margin:0}' +
    '.gzx-a-diag{background:#EAF1FC;border-color:#D5E3F8}.gzx-a-root{font-size:14px;margin:0;color:#1B2A4A}.gzx-a-lbl{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#244884;margin:12px 0 4px}.gzx-a-diag ul{margin:0;padding-left:18px;font-size:13px;line-height:1.6}' +
    '.gzx-a-bars{display:grid;gap:9px;margin-top:8px}.gzx-a-bl{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:600}.gzx-a-bl span{min-width:0;overflow-wrap:anywhere}.gzx-a-track{height:9px;background:#e7e8eb;border-radius:99px;overflow:hidden;margin:4px 0 2px}.gzx-a-track i{display:block;height:100%;border-radius:99px}.gzx-a-bar small{font-size:11px;color:#6c7483}' +
    '.gzx-a-tb{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px}.gzx-a-tb th,.gzx-a-tb td{text-align:left;padding:6px 8px;border-bottom:1px solid #f4f5f6}.gzx-a-tb th{color:#6c7483;font-weight:700;font-size:11px}' +
    '.gzx-a-list{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:8px;font-size:13px}.gzx-a-list li{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:8px 10px;white-space:pre-line}.gzx-a-list small{display:block;color:#6c7483;font-size:11px;margin-top:2px}' +
    '.gzx-a-act{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.gzx-a-act span{width:24px;height:24px;border-radius:6px;background:#e7e8eb}.gzx-a-act span.on{background:#2F5BA3}' +
    '.gzx-a-empty{background:#fff;border:1px dashed #d2d5da;border-radius:14px;padding:18px;font-size:13px;color:#3d424b}.gzx-a-empty pre{background:#f4f5f6;border-radius:8px;padding:10px;font-size:11.5px;overflow-x:auto;margin:8px 0 0}' +
    '.gzx-a-foot{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:14px}.gzx-a-btn{min-height:40px;padding:0 16px;border-radius:12px;border:1px solid #d2d5da;background:#fff;color:#282b31;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}.gzx-a-btn.pri{background:#2F5BA3;color:#fff;border-color:#2F5BA3}' +
    '.gz-ucard[data-act="uview"]{cursor:pointer;transition:box-shadow .15s,border-color .15s}.gz-ucard[data-act="uview"]:hover{border-color:#4E7FC4;box-shadow:0 4px 14px rgba(47,91,163,.12)}' +
    'html[data-theme="sketsa"] .gzx-a-panel{background:#FFFBEA;border:2px dashed #4c535e}';
  D.head.appendChild(ast);

})();
