/* GEALDO · Game belajar: Flashcard dan Susun Rumus (masing-masing tombol sendiri) */
(function () {
  if (window.gzGame) return;
  var D = document, W = window;

  /* Bank rumus per topik. t = urutan token yang benar, sep = penyambung saat ditampilkan, x = catatan/contoh */
  var BANK = {
    'Bilangan Real': [
      { n: 'Persen dari suatu bilangan', t: ['p', '÷', '100', '×', 'n'], x: 'Contoh: 20% dari 50 = 20 ÷ 100 × 50 = 10.' },
      { n: 'Mengurangi bilangan negatif', t: ['a', '−', '(−b)', '=', 'a', '+', 'b'], x: 'Contoh: 5 − (−3) = 5 + 3 = 8.' },
      { n: 'Urutan operasi hitung', t: ['Kurung', 'Pangkat', 'Kali / Bagi', 'Tambah / Kurang'], sep: ' → ', x: 'Kerjakan dari kiri ke kanan pada tingkat yang sama.' },
      { n: 'Akar dari bilangan kuadrat', t: ['√', '(', 'a', '²', ')', '=', 'a'], x: 'Berlaku untuk a ≥ 0. Contoh: √(7²) = 7.' },
      { n: 'Perkalian pangkat bilangan pokok sama', t: ['aᵐ', '×', 'aⁿ', '=', 'aᵐ⁺ⁿ'], x: 'Pangkatnya dijumlahkan. Contoh: 2³ × 2² = 2⁵.' },
      { n: 'Pembagian pecahan', t: ['a/b', '÷', 'c/d', '=', 'a/b', '×', 'd/c'], x: 'Dibagi pecahan sama dengan dikali kebalikannya.' }
    ],
    'Persamaan dan Pertidaksamaan Linear': [
      { n: 'Penyelesaian ax + b = c', t: ['x', '=', '(', 'c', '−', 'b', ')', '÷', 'a'], x: 'Pindahkan b ke ruas kanan, lalu bagi dengan a.' },
      { n: 'Penyelesaian ax = b', t: ['x', '=', 'b', '÷', 'a'], x: 'Bagi kedua ruas dengan a (a ≠ 0).' },
      { n: 'Penyelesaian x − a = b', t: ['x', '=', 'b', '+', 'a'], x: 'Lawan dari mengurangi a adalah menambah a.' },
      { n: 'Aturan pertidaksamaan', t: ['Kali atau bagi bilangan negatif', 'tanda pertidaksamaan', 'berbalik'], sep: ' → ', x: 'Contoh: −2x < 6 menjadi x > −3.' }
    ],
    'Bentuk Aljabar': [
      { n: 'Sifat distributif', t: ['a', '(', 'b', '+', 'c', ')', '=', 'ab', '+', 'ac'], x: 'Kalikan a ke setiap suku di dalam kurung.' },
      { n: 'Perkalian dua suku', t: ['(x + a)(x + b)', '=', 'x²', '+', '(a + b)x', '+', 'ab'], x: 'Contoh: (x + 2)(x + 3) = x² + 5x + 6.' },
      { n: 'Kuadrat jumlah', t: ['(a + b)²', '=', 'a²', '+', '2ab', '+', 'b²'], x: 'Contoh: (x + 3)² = x² + 6x + 9.' },
      { n: 'Kuadrat selisih', t: ['(a − b)²', '=', 'a²', '−', '2ab', '+', 'b²'], x: 'Contoh: (x − 2)² = x² − 4x + 4.' },
      { n: 'Selisih dua kuadrat', t: ['a² − b²', '=', '(a + b)', '(a − b)'], x: 'Contoh: x² − 9 = (x + 3)(x − 3).' }
    ],
    'Fungsi': [
      { n: 'Fungsi linear', t: ['f(x)', '=', 'ax', '+', 'b'], x: 'a adalah kemiringan, b adalah nilai awal.' },
      { n: 'Nilai fungsi di x = k', t: ['f(k)', '=', 'a', '×', 'k', '+', 'b'], x: 'Ganti x dengan k lalu hitung.' },
      { n: 'Gradien dari dua titik', t: ['m', '=', '(y₂ − y₁)', '÷', '(x₂ − x₁)'], x: 'Selisih y dibagi selisih x.' },
      { n: 'Persamaan garis', t: ['y', '=', 'mx', '+', 'c'], x: 'm = gradien, c = titik potong sumbu Y.' }
    ],
    'Barisan dan Deret': [
      { n: 'Suku ke-n barisan aritmetika', t: ['Un', '=', 'a', '+', '(n − 1)', '×', 'b'], x: 'a = suku pertama, b = beda.' },
      { n: 'Jumlah n suku deret aritmetika', t: ['Sn', '=', 'n/2', '×', '(2a + (n − 1)b)'], x: 'Contoh: 1 + 2 + … + 10 = 55.' },
      { n: 'Suku ke-n barisan geometri', t: ['Un', '=', 'a', '×', 'rⁿ⁻¹'], x: 'r = rasio, a = suku pertama.' },
      { n: 'Beda barisan aritmetika', t: ['b', '=', 'U₂', '−', 'U₁'], x: 'Selisih dua suku berurutan.' },
      { n: 'Rasio barisan geometri', t: ['r', '=', 'U₂', '÷', 'U₁'], x: 'Hasil bagi dua suku berurutan.' }
    ],
    'Objek Geometri': [
      { n: 'Teorema Pythagoras', t: ['c²', '=', 'a²', '+', 'b²'], x: 'c adalah sisi miring segitiga siku-siku.' },
      { n: 'Jumlah sudut segitiga', t: ['∠A', '+', '∠B', '+', '∠C', '=', '180°'], x: 'Berlaku untuk semua segitiga.' },
      { n: 'Jumlah sudut segiempat', t: ['∠A', '+', '∠B', '+', '∠C', '+', '∠D', '=', '360°'], x: 'Berlaku untuk semua segiempat.' },
      { n: 'Sudut berpelurus', t: ['α', '+', 'β', '=', '180°'], x: 'Dua sudut yang membentuk garis lurus.' },
      { n: 'Sudut berpenyiku', t: ['α', '+', 'β', '=', '90°'], x: 'Dua sudut yang membentuk sudut siku-siku.' }
    ],
    'Pengukuran': [
      { n: 'Luas persegi panjang', t: ['L', '=', 'p', '×', 'l'], x: 'Panjang kali lebar.' },
      { n: 'Keliling persegi panjang', t: ['K', '=', '2', '×', '(p + l)'], x: 'Dua kali jumlah panjang dan lebar.' },
      { n: 'Luas lingkaran', t: ['L', '=', 'π', '×', 'r²'], x: 'Contoh r = 7 cm: L = 22/7 × 49 = 154 cm².' },
      { n: 'Keliling lingkaran', t: ['K', '=', '2', '×', 'π', '×', 'r'], x: 'Atau K = π × d.' },
      { n: 'Volume balok', t: ['V', '=', 'p', '×', 'l', '×', 't'], x: 'Panjang kali lebar kali tinggi.' },
      { n: 'Luas segitiga', t: ['L', '=', '½', '×', 'a', '×', 't'], x: 'a = alas, t = tinggi.' },
      { n: 'Volume tabung', t: ['V', '=', 'π', '×', 'r²', '×', 't'], x: 'Luas alas lingkaran kali tinggi.' }
    ],
    'Transformasi Geometri': [
      { n: 'Translasi (pergeseran)', t: ['(x, y)', '→', '(x + a, y + b)'], x: 'Geser a ke kanan dan b ke atas.' },
      { n: 'Refleksi terhadap sumbu Y', t: ['(x, y)', '→', '(−x, y)'], x: 'Nilai x berganti tanda.' },
      { n: 'Refleksi terhadap sumbu X', t: ['(x, y)', '→', '(x, −y)'], x: 'Nilai y berganti tanda.' },
      { n: 'Dilatasi pusat O faktor k', t: ['(x, y)', '→', '(kx, ky)'], x: 'Bangun diperbesar atau diperkecil sebesar k.' },
      { n: 'Rotasi 90° berlawanan arah jarum jam (pusat O)', t: ['(x, y)', '→', '(−y, x)'], x: 'Contoh: (2, 3) menjadi (−3, 2).' }
    ],
    'Data': [
      { n: 'Rata-rata (mean)', t: ['Rata-rata', '=', 'jumlah data', '÷', 'banyak data'], x: 'Contoh: 4, 6, 8 → 18 ÷ 3 = 6.' },
      { n: 'Jangkauan data', t: ['Jangkauan', '=', 'nilai terbesar', '−', 'nilai terkecil'], x: 'Contoh: 3 sampai 11 → 8.' },
      { n: 'Median', t: ['Median', '=', 'nilai tengah', 'data terurut'], x: 'Urutkan dulu, lalu ambil yang di tengah.' },
      { n: 'Modus', t: ['Modus', '=', 'data yang', 'paling sering', 'muncul'], x: 'Bisa lebih dari satu modus.' }
    ],
    'Peluang': [
      { n: 'Peluang kejadian A', t: ['P(A)', '=', 'n(A)', '÷', 'n(S)'], x: 'Contoh: peluang angka genap pada dadu = 3 ÷ 6.' },
      { n: 'Frekuensi harapan', t: ['Fh', '=', 'banyak percobaan', '×', 'P(A)'], x: 'Contoh: 60 lemparan dadu, mata 6: 60 × 1/6 = 10.' },
      { n: 'Peluang komplemen', t: ['P(A′)', '=', '1', '−', 'P(A)'], x: 'Peluang A tidak terjadi.' },
      { n: 'Peluang gabungan saling lepas', t: ['P(A ∪ B)', '=', 'P(A)', '+', 'P(B)'], x: 'Hanya untuk kejadian yang tidak bisa terjadi bersamaan.' }
    ]
  };
  var TOPICS = Object.keys(BANK);
  var LS_FC = 'gealdo_fc_done', LS_BEST = 'gealdo_rumus_best';

  function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsj(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function show(it) { return it.t.join(it.sep || ' '); }
  function pool(topic) {
    var out = [];
    (topic && BANK[topic] ? [topic] : TOPICS).forEach(function (tp) { BANK[tp].forEach(function (it) { out.push({ topic: tp, n: it.n, t: it.t, sep: it.sep, x: it.x, key: tp + '|' + it.n }); }); });
    return out;
  }

  var G = null, ov = null, lastFocus = null;

  function close() {
    if (!ov) return;
    ov.remove(); ov = null; G = null;
    D.documentElement.style.overflow = '';
    D.removeEventListener('keydown', onKey, true);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { } }
  }
  function onKey(e) {
    if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!G || (e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (G.kind === 'flash' && !G.end) {
      if (e.key === ' ' || e.key === 'Enter') { if (e.target.tagName === 'BUTTON' && e.target.dataset.a) return; e.preventDefault(); flip(); }
      else if (e.key === 'ArrowLeft' || e.key === '1') { e.preventDefault(); grade(0); }
      else if (e.key === 'ArrowDown' || e.key === '2') { e.preventDefault(); grade(1); }
      else if (e.key === 'ArrowRight' || e.key === '3') { e.preventDefault(); grade(2); }
    }
  }

  function open(kind, topic) {
    if (typeof testActive !== 'undefined' && testActive) { if (typeof toast === 'function') toast('Selesaikan tes yang sedang berlangsung dulu.', 'warn'); return; }
    if (ov) close();
    lastFocus = D.activeElement;
    ov = D.createElement('div'); ov.id = 'gz-gm';
    ov.innerHTML = '<div class="gm-box" tabindex="-1" role="dialog" aria-modal="true"><div class="gm-head"><div class="gm-title"></div><select class="gm-sel" aria-label="Pilih topik"></select><button type="button" class="gm-x" aria-label="Tutup">×</button></div><div class="gm-body"></div></div>';
    D.body.appendChild(ov);
    D.documentElement.style.overflow = 'hidden';
    var sel = ov.querySelector('.gm-sel');
    fillSel(sel, kind, topic);
    sel.setAttribute('aria-label', kind === 'flash' ? 'Pilih sumber kartu' : 'Pilih topik');
    sel.addEventListener('change', function () { startGame(kind, sel.value); });
    var sx = 0, sy = 0, sOn = 0, bx = ov.querySelector('.gm-box');
    bx.addEventListener('touchstart', function (e) { var c = e.target.closest && e.target.closest('.fc-card'); if (!c || !e.touches[0]) { sOn = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; sOn = 1; }, { passive: true });
    bx.addEventListener('touchend', function (e) {
      if (!sOn || !G || G.kind !== 'flash' || G.end) return;
      sOn = 0;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 60) { e.preventDefault(); grade(dx > 0 ? 2 : 0); }
    }, { passive: false });
    ov.querySelector('.gm-x').addEventListener('click', close);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.gm-box').addEventListener('click', onClick);
    D.addEventListener('keydown', onKey, true);
    ov.querySelector('.gm-title').textContent = kind === 'flash' ? 'Flashcard' : 'Susun Rumus';
    startGame(kind, sel.value);
    ov.querySelector('.gm-box').focus();
  }
  function body() { return ov && ov.querySelector('.gm-body'); }
  function done(n) { if (typeof markStudy === 'function') { try { markStudy(); if (typeof saveState === 'function') saveState(); } catch (e) { } } }

  function startGame(kind, topic) {
    if (kind === 'flash') startFlash(topic); else startRumus(topic);
  }

  /* ---------- FLASHCARD v2: ulangan berjarak, sumber ganda, geser kartu ---------- */
  var FIV = [0, 1, 3, 7, 14]; /* jeda hari menuju ulasan berikutnya menurut kotak 0 sampai 4 */
  function dayN() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function hsh(s) { s = String(s); var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function tt(s) { return typeof texToText === 'function' ? texToText(s) : String(s == null ? '' : s); }
  function fcStore() {
    if (typeof appState === 'undefined' || !appState.stats) return {};
    var s = appState.stats; if (!s.gz) s.gz = {}; if (!s.gz.fc) s.gz.fc = {};
    var st = s.gz.fc;
    if (!s.gz.fcMig) { s.gz.fcMig = 1; lsj(LS_FC, []).forEach(function (k) { if (!st[k]) st[k] = { b: 3, d: dayN() + 3, s: 1 }; }); }
    return st;
  }
  function fcSave() { try { if (window.GZX && GZX.saveSoon) GZX.saveSoon(); else if (typeof saveState === 'function') saveState(); } catch (e) { } }
  function docs() { return (typeof appState !== 'undefined' && appState.pdfSummaries) || []; }
  function formulaCards(topic) { return pool(topic).map(function (c) { c.kind = 'f'; c.lab = 'Tulis rumusnya'; c.front = c.n; c.back = show(c); return c; }); }
  function sumCards(d) {
    var pts = typeof extractPoints === 'function' ? extractPoints(d.summary) : [];
    return pts.map(function (p, i) {
      p = String(p).replace(/\s+/g, ' ').trim();
      var key = 'sum|' + d.id + '|' + i, topic = d.title || 'Ringkasan';
      var m = p.match(/^(.{3,60}?)\s+(?:adalah|yaitu|merupakan|ialah)\s+(.+)$/i);
      if (m && m[1].split(/\s+/).length <= 6) return { key: key, topic: topic, kind: 's', lab: 'Tanya jawab', front: 'Apa yang dimaksud dengan ' + m[1].replace(/[.]+$/, '') + '?', back: m[2].replace(/[.]+$/, ''), x: '' };
      var ws = (typeof contentWords === 'function' ? contentWords(p) : []).sort(function (a, b) { return b.length - a.length; });
      if (ws[0]) { var re = new RegExp(ws[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); return { key: key, topic: topic, kind: 's', lab: 'Lengkapi kalimat', front: p.replace(re, '_____'), back: ws[0], x: p }; }
      return { key: key, topic: topic, kind: 's', lab: 'Ingat poin ini', front: 'Ingat poin ini', back: p, x: '' };
    });
  }
  function mistCards() {
    var seen = {}, out = [];
    ((typeof appState !== 'undefined' && appState.mistakes) || []).slice(-60).reverse().forEach(function (m) {
      if (!m || !m.question || m.img || m.noImg) return;
      var key = 'mis|' + hsh(m.question + '|' + m.correctAnswer);
      if (seen[key]) return; seen[key] = 1;
      out.push({ key: key, topic: m.topic || 'Kesalahanku', kind: 'm', lab: 'Soal yang pernah salah', front: tt(m.question), back: tt(m.correctAnswer), x: m.explanation ? tt(m.explanation) : '' });
    });
    return out;
  }
  function allCards() { var all = formulaCards(''); all = all.concat(mistCards()); docs().forEach(function (d) { all = all.concat(sumCards(d)); }); return all; }
  function dueCards() { var st = fcStore(), t = dayN(); return allCards().filter(function (c) { return st[c.key] && st[c.key].d <= t; }); }
  function cardsFor(topic) {
    if (topic === '__due') return dueCards();
    if (topic === '__mist') return mistCards();
    if (topic && topic.indexOf('__sum:') === 0) { var d = docs().filter(function (x) { return x.id === topic.slice(6); })[0]; return d ? sumCards(d) : []; }
    return formulaCards(topic);
  }
  function fillSel(sel, kind, topic) {
    var h = '<option value="">Semua topik</option>';
    if (kind === 'flash') h += '<option value="__due">Jatuh tempo hari ini (' + dueCards().length + ')</option>';
    h += '<optgroup label="Topik rumus">' + TOPICS.map(function (t) { return '<option value="' + esc2(t) + '">' + esc2(t) + '</option>'; }).join('') + '</optgroup>';
    if (kind === 'flash') {
      var ds = docs().slice(-10).reverse();
      if (ds.length) h += '<optgroup label="Dari ringkasan PDF">' + ds.map(function (d) { return '<option value="__sum:' + esc2(d.id) + '">' + esc2(String(d.title || 'Ringkasan').slice(0, 42)) + '</option>'; }).join('') + '</optgroup>';
      h += '<option value="__mist">Dari kesalahanku (' + mistCards().length + ')</option>';
    }
    sel.innerHTML = h;
    var ok = topic && Array.prototype.some.call(sel.options, function (o) { return o.value === topic; });
    sel.value = ok ? topic : '';
  }
  function ordered(base, st, t) {
    var due = [], fresh = [];
    base.forEach(function (c) { var e = st[c.key]; if (!e) fresh.push(c); else if (e.d <= t) due.push(c); });
    due.sort(function (a, b) { return st[a.key].d - st[b.key].d; });
    return due.concat(shuffle(fresh));
  }
  function startFlash(topic, onlyList) {
    var st = fcStore(), t = dayN(), prev = G && G.kind === 'flash' ? G : null;
    var onlyDue = prev ? prev.onlyDue : true, rev = prev ? prev.rev : false;
    var base = onlyList || cardsFor(topic), deck;
    if (onlyList || topic === '__due') deck = shuffle(base);
    else if (onlyDue) deck = ordered(base, st, t);
    else deck = shuffle(base);
    G = { kind: 'flash', topic: topic || '', deck: deck, i: 0, flipped: false, yes: [], maybe: [], no: [], end: false, onlyDue: onlyDue, rev: rev, base: base, fixed: !!onlyList };
    paintFlash();
  }
  function uniq(list) { var s = {}; return list.filter(function (c) { if (s[c.key]) return false; s[c.key] = 1; return true; }); }
  function paintFlash() {
    var b = body(), g = G; if (!b) return;
    var st = fcStore(), t = dayN();
    if (!g.deck.length) {
      var strong = g.base.filter(function (c) { return st[c.key] && st[c.key].b >= 3; }).length;
      var nx = g.base.map(function (c) { return st[c.key] ? st[c.key].d - t : null; }).filter(function (x) { return x != null && x > 0; }).sort(function (a, b) { return a - b; })[0];
      var none = !g.base.length;
      b.innerHTML = '<div class="gm-end"><h3>' + (none ? 'Belum ada kartu di sini' : 'Semua kartu aman untuk hari ini') + '</h3><p>' +
        (none ? (g.topic === '__due' ? 'Belum ada kartu yang jatuh tempo. Latih kartu dulu, nanti kartunya muncul lagi sesuai jadwal.' : g.topic === '__mist' ? 'Belum ada soal yang pernah kamu jawab salah. Bagus!' : 'Sumber ini belum menghasilkan kartu.') :
          strong + ' dari ' + g.base.length + ' kartu sudah kuat.' + (nx ? ' Kartu berikutnya jatuh tempo ' + (nx <= 1 ? 'besok' : nx + ' hari lagi') + '.' : '')) + '</p>' +
        '<div class="gm-row">' + (none ? '' : '<button type="button" class="gm-btn pri" data-a="all">Ulangi semua kartu</button>') + '<button type="button" class="gm-btn gh" data-a="close">Tutup</button></div></div>';
      return;
    }
    if (g.i >= g.deck.length) {
      g.end = true;
      var yes = uniq(g.yes), ys = {}, y, tot = uniq(g.deck).length, soon = g.base.filter(function (c) { return st[c.key] && st[c.key].d <= t + 1; }).length, no;
      yes.forEach(function (c) { ys[c.key] = 1; });
      y = yes.length; no = uniq(g.no).filter(function (c) { return !ys[c.key]; });
      var pct = Math.round(y / Math.max(1, tot) * 100);
      b.innerHTML = '<div class="gm-end"><div class="big">' + y + '/' + tot + '</div><h3>' + (pct >= 80 ? 'Hebat!' : pct >= 50 ? 'Lumayan, terus ulangi' : 'Ayo ulangi lagi') + '</h3><p>' + y + ' hafal, ' + uniq(g.maybe).length + ' ragu, ' + no.length + ' lupa. ' + (soon ? soon + ' kartu muncul lagi paling lambat besok.' : 'Kartu yang sudah kuat muncul lagi dengan jeda makin panjang.') + '</p>' +
        '<div class="gm-row">' + (no.length ? '<button type="button" class="gm-btn no" data-a="retryno">Ulangi yang lupa (' + no.length + ')</button>' : '') +
        '<button type="button" class="gm-btn pri" data-a="again">Mulai lagi</button><button type="button" class="gm-btn gh" data-a="close">Tutup</button></div></div>';
      done();
      return;
    }
    var c = g.deck[g.i], e = st[c.key], rv = g.rev && c.kind === 'f';
    var strongN = g.base.filter(function (x) { return st[x.key] && st[x.key].b >= 3; }).length;
    var small = c.kind === 'f' ? '' : ' style="font-size:17px;line-height:1.5"';
    var opts = '';
    if (!g.fixed && g.topic !== '__due') opts += '<label class="gm-opt"><input type="checkbox" data-o="due"' + (g.onlyDue ? ' checked' : '') + '> Hanya yang jatuh tempo dan baru</label>';
    if (c.kind === 'f') opts += '<label class="gm-opt"><input type="checkbox" data-o="rev"' + (g.rev ? ' checked' : '') + '> Balik arah (rumus, lalu tebak namanya)</label>';
    b.innerHTML =
      '<div class="gm-meta"><span>Kartu ' + (g.i + 1) + ' dari ' + g.deck.length + ' · ' + esc2(c.topic) + (e ? ' · kotak ' + (e.b + 1) + ' dari 5' : ' · kartu baru') + '</span><span>Kuat: ' + strongN + ' dari ' + g.base.length + '</span></div>' +
      '<div class="gm-bar"><b style="width:' + (g.i / g.deck.length * 100) + '%"></b></div>' + opts +
      '<button type="button" class="fc-card' + (g.flipped ? ' flip' : '') + '" data-a="flip" aria-label="Balik kartu"><div class="fc-in">' +
      '<div class="fc-face fc-front"><small>' + esc2(rv ? 'Rumus ini namanya apa?' : c.lab) + '</small><h3' + small + '>' + esc2(rv ? c.back : c.front) + '</h3><span class="hint">Ketuk kartu untuk melihat jawaban</span></div>' +
      '<div class="fc-face fc-back"><small>Jawaban</small><div class="fm"' + small + '>' + esc2(rv ? c.front : c.back) + '</div>' + (c.x ? '<p>' + esc2(c.x) + '</p>' : '') + '</div></div></button>' +
      '<div class="gm-row"><button type="button" class="gm-btn no" data-a="g0">Lupa</button><button type="button" class="gm-btn mid" data-a="g1">Ragu</button><button type="button" class="gm-btn ok" data-a="g2">Hafal</button></div>' +
      '<p class="gm-hint2">Tombol 1, 2, 3 atau panah kiri, bawah, kanan. Di layar sentuh, geser kartu ke kanan untuk hafal dan ke kiri untuk lupa.</p>';
  }
  function flip() { if (!G || G.kind !== 'flash' || G.end) return; G.flipped = !G.flipped; var c = ov.querySelector('.fc-card'); if (c) c.classList.toggle('flip', G.flipped); }
  function grade(q) {
    if (!G || G.kind !== 'flash' || G.end || G.i >= G.deck.length) return;
    var st = fcStore(), c = G.deck[G.i], t = dayN(), e = st[c.key] || { b: 0, d: t, s: 0 };
    e.s = (e.s || 0) + 1;
    if (q === 2) { e.b = Math.min(4, (e.b || 0) + 1); e.d = t + FIV[e.b]; G.yes.push(c); }
    else if (q === 1) { e.d = t + 1; G.maybe.push(c); }
    else { e.b = 0; e.d = t; G.no.push(c); if ((c._rq || 0) < 2) { c._rq = (c._rq || 0) + 1; G.deck.push(c); } }
    st[c.key] = e;
    if (window.GZX && GZX.onFlash) { try { GZX.onFlash(); } catch (x) { } }
    fcSave();
    G.i++; G.flipped = false; paintFlash();
  }
  function mark(ok) { grade(ok ? 2 : 0); }

  /* ---------- SUSUN RUMUS ---------- */
  var ROUNDS = 8;
  function startRumus(topic) {
    var items = shuffle(pool(topic)).slice(0, ROUNDS);
    G = { kind: 'rumus', topic: topic || '', items: items, r: 0, score: 0, streak: 0, best: 0, right: 0, hints: 0, tries: 0, end: false, solved: false, tray: [], toks: [], fb: '', fbOk: null };
    nextRound(true);
  }
  function makeToks(it) {
    var toks = it.t.map(function (s, i) { return { id: i, s: s }; }), tries = 0, sh;
    do { sh = shuffle(toks); tries++; } while (tries < 12 && sh.map(function (x) { return x.s; }).join('\u0001') === it.t.join('\u0001'));
    return sh;
  }
  function nextRound(first) {
    if (!first) G.r++;
    if (G.r >= G.items.length) { G.end = true; paintRumus(); return; }
    var it = G.items[G.r];
    G.toks = makeToks(it); G.tray = []; G.solved = false; G.hintUsed = false; G.tried = false; G.fb = ''; G.fbOk = null; G.mark = null;
    paintRumus();
  }
  function trayStr() { return G.tray.map(function (id) { return tokById(id).s; }); }
  function tokById(id) { for (var i = 0; i < G.toks.length; i++) if (G.toks[i].id === id) return G.toks[i]; return null; }
  function paintRumus() {
    var b = body(), g = G; if (!b) return;
    if (g.end) {
      var best = lsj(LS_BEST, 0), nb = g.score > best;
      if (nb) lss(LS_BEST, g.score);
      b.innerHTML = '<div class="gm-end"><div class="big">' + g.score + ' poin</div><h3>' + (g.right >= g.items.length * .8 ? 'Mantap, rumusmu sudah kuat!' : 'Terus berlatih ya') + '</h3><p>' + g.right + ' dari ' + g.items.length + ' rumus benar di percobaan pertama · streak terbaik ' + g.best + (nb ? ' · rekor baru!' : ' · rekor tertinggi ' + best) + '</p>' +
        '<div class="gm-row"><button type="button" class="gm-btn pri" data-a="again">Main lagi</button><button type="button" class="gm-btn gh" data-a="close">Tutup</button></div></div>';
      done();
      return;
    }
    var it = g.items[g.r];
    var tray = g.tray.map(function (id, k) {
      var t = tokById(id), cl = 'tk in' + (g.mark ? (g.mark[k] ? ' right' : ' wrong') : '');
      return '<button type="button" class="' + cl + '" data-a="untok" data-id="' + id + '">' + esc2(t.s) + '</button>';
    }).join('');
    var pl = g.toks.map(function (t) {
      return '<button type="button" class="tk' + (g.tray.indexOf(t.id) > -1 ? ' used' : '') + '" data-a="tok" data-id="' + t.id + '"' + (g.solved ? ' disabled' : '') + '>' + esc2(t.s) + '</button>';
    }).join('');
    b.innerHTML =
      '<div class="gm-meta"><span>Soal ' + (g.r + 1) + ' dari ' + g.items.length + ' · ' + esc2(it.topic) + '</span><span>Poin ' + g.score + ' · Streak ' + g.streak + '</span></div>' +
      '<div class="gm-bar"><b style="width:' + (g.r / g.items.length * 100) + '%"></b></div>' +
      '<div class="sr-q">Susun potongan di bawah menjadi rumus yang benar:</div><div class="sr-name">' + esc2(it.n) + '</div>' +
      '<div class="sr-tray' + (g.solved ? ' good' : '') + '" aria-label="Susunan jawabanmu">' + (tray || '<span class="sr-empty">Ketuk potongan rumus di bawah untuk menaruhnya di sini</span>') + '</div>' +
      '<div class="sr-pool" aria-label="Potongan rumus">' + pl + '</div>' +
      '<div class="sr-fb ' + (g.fbOk === true ? 'ok' : g.fbOk === false ? 'no' : '') + '" role="status">' + esc2(g.fb) + '</div>' +
      '<div class="gm-row">' +
      (g.solved ? '<button type="button" class="gm-btn pri" data-a="next">' + (g.r + 1 >= g.items.length ? 'Lihat hasil' : 'Soal berikutnya') + '</button>' :
        '<button type="button" class="gm-btn pri" data-a="check"' + (g.tray.length ? '' : ' disabled') + '>Periksa</button><button type="button" class="gm-btn gh" data-a="hint">Petunjuk</button><button type="button" class="gm-btn gh" data-a="clear">Hapus semua</button><button type="button" class="gm-btn gh" data-a="skip">Lewati</button>') + '</div>';
  }
  function check() {
    var it = G.items[G.r], cur = trayStr(), ok = cur.length === it.t.length, mark = cur.map(function (s, k) { return s === it.t[k]; });
    ok = ok && mark.every(Boolean);
    if (ok) {
      G.solved = true; G.mark = null;
      var first = !G.tried, pts = first ? (G.hintUsed ? 5 : 10) : 3;
      G.score += pts; if (first && !G.hintUsed) { G.right++; G.streak++; G.best = Math.max(G.best, G.streak); }
      G.fb = 'Benar! ' + show(it) + (it.x ? ' · ' + it.x : '') + ' (+' + pts + ' poin)'; G.fbOk = true;
      paintRumus();
    } else {
      G.tried = true; G.streak = 0; G.mark = mark; G.fb = 'Belum tepat. Token merah salah tempat, coba susun lagi.'; G.fbOk = false;
      paintRumus();
      var tr = ov && ov.querySelector('.sr-tray'); if (tr) { tr.classList.add('bad'); setTimeout(function () { tr.classList.remove('bad'); }, 450); }
    }
  }
  function hint() {
    var it = G.items[G.r], cur = trayStr(), k = 0;
    while (k < cur.length && cur[k] === it.t[k]) k++;
    G.tray = G.tray.slice(0, k);
    var need = it.t[k]; if (need === undefined) return;
    var used = G.tray.slice();
    for (var i = 0; i < G.toks.length; i++) { var t = G.toks[i]; if (t.s === need && used.indexOf(t.id) < 0) { G.tray.push(t.id); break; } }
    G.hintUsed = true; G.hints++; G.mark = null; G.fb = 'Petunjuk: satu potongan dipasang untukmu.'; G.fbOk = null; paintRumus();
  }

  /* ---------- penangan klik ---------- */
  function onClick(e) {
    var t = e.target.closest('[data-a],[data-o]'); if (!t || !G) return;
    if (t.dataset.o === 'due') { G.onlyDue = t.checked; startFlash(G.topic); return; }
    if (t.dataset.o === 'rev') { G.rev = t.checked; paintFlash(); return; }
    var a = t.dataset.a;
    if (a === 'flip') flip();
    else if (a === 'g0') grade(0);
    else if (a === 'g1') grade(1);
    else if (a === 'g2') grade(2);
    else if (a === 'all') { G.onlyDue = false; startFlash(G.topic); }
    else if (a === 'again') startGame(G.kind, G.topic);
    else if (a === 'retryno') startFlash(G.topic, uniq(G.no));
    else if (a === 'close') close();
    else if (a === 'tok') { if (G.solved) return; var id = +t.dataset.id; if (G.tray.indexOf(id) < 0) { G.tray.push(id); G.mark = null; G.fb = ''; G.fbOk = null; paintRumus(); } }
    else if (a === 'untok') { if (G.solved) return; var id2 = +t.dataset.id, k = G.tray.indexOf(id2); if (k > -1) { G.tray.splice(k, 1); G.mark = null; G.fb = ''; G.fbOk = null; paintRumus(); } }
    else if (a === 'check') check();
    else if (a === 'hint') hint();
    else if (a === 'clear') { G.tray = []; G.mark = null; G.fb = ''; G.fbOk = null; paintRumus(); }
    else if (a === 'skip') { G.streak = 0; nextRound(); }
    else if (a === 'next') nextRound();
  }
  W.gzGame = function (kind, topic) { open(kind === 'rumus' ? 'rumus' : 'flash', topic); };
  W.gzGameClose = close;
  W.gzGameBank = BANK;
})();

/* GEALDO · Perangkum: hasil bersih tanpa tanda AI + tombol Ubah menjadi Diagram */
(function () {
  if (window.cleanSummary) return;
  var D = document, W = window;
  function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; var c = s.slice(0, n), i = c.lastIndexOf(' '); return (i > n * .5 ? c.slice(0, i) : c).replace(/[,;:\s.]+$/, '') + '…'; }

  var DROP = [
    /^(tentu|baik|oke|okay|halo|hai|siap)\b[^\n]{0,140}$/i,
    /^(berikut|ini)\b[^\n]{0,90}(ringkasan|rangkuman|poin)\b[^\n]*$/i,
    /^(semoga|catatan|note|disclaimer|perlu (diingat|dicatat)|sebagai (seorang )?(ai|asisten|model)|saya (adalah|seorang|hanya|tidak dapat|tidak bisa|akan)|jika (kamu|anda) (ingin|butuh|ada)|silakan|let me know|i hope)\b/i,
    /pertanyaan refleksi|refleksi:|\b(ai|a\.i\.|kecerdasan buatan|model bahasa|language model|chatbot|asisten belajar)\b/i,
    /^(ringkasan( materi)?|rangkuman|gambaran umum|poin(-poin)? (penting|utama)|kesimpulan|refleksi)\s*:?\s*$/i
  ];
  window.cleanSummary = function (raw) {
    var s = String(raw || '').replace(/\r/g, '').replace(/```[a-z]*\n?/gi, '').replace(/\*\*|__/g, '').replace(/`/g, '').replace(/^\s*>+\s?/gm, '');
    var lines = s.split('\n').map(function (l) {
      l = l.replace(/^\s*#{1,6}\s+/, '').replace(/^\s*[•*·▪–—]\s+/, '- ').replace(/^\s*\d+[.)]\s+/, '- ');
      l = l.replace(/^\s*(gambaran umum|ringkasan|poin penting|poin utama)\s*:\s*/i, '');
      return l.replace(/\s+$/, '');
    }).filter(function (l) {
      var t = l.replace(/^\s*-\s+/, '').trim();
      if (!t) return true;
      return !DROP.some(function (re) { return re.test(t); });
    });
    while (lines.length && /\?\s*$/.test(lines[lines.length - 1].trim())) lines.pop();
    var out = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return out;
  };

  window.sumDiagBtn = function (id) {
    return '<div class="gz-dg-act"><button type="button" class="gz-sum-btn" onclick="gzSumDiagram(\'' + id + '\', this)">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5 6 17M12 11.5 18 17"/></svg>Ubah menjadi Diagram</button></div><div class="gz-dg-box" hidden></div>';
  };

  /* ---- data diagram ---- */
  function normDiagram(d) {
    if (!d || typeof d !== 'object') return null;
    var br = (d.cabang || d.branches || []).map(function (b) {
      if (typeof b === 'string') return { label: cut(b, 110), kids: [] };
      var kids = (b.anak || b.kids || b.children || []).map(function (k) { return cut(String(k).replace(/\*\*|`/g, ''), 140); }).filter(Boolean).slice(0, 4);
      return { label: cut(String(b.label || b.judul || '').replace(/\*\*|`/g, ''), 110), kids: kids };
    }).filter(function (b) { return b.label; }).slice(0, 8);
    var title = cut(String(d.judul || d.title || '').replace(/\*\*|`/g, ''), 90);
    if (!br.length) return null;
    return { v: 2, title: title || 'Ringkasan', branches: br };
  }
  var STOP = /^(pada|untuk|di|yang|dan|dari|ke|oleh|menjadi|dengan|atau|serta|dalam|karena|sebagai|ini|itu|adalah|merupakan)$/i;
  function split2(p) {
    var w = String(p).replace(/[.]+$/, '').split(/\s+/), n = Math.min(5, w.length);
    while (n > 2 && STOP.test(w[n - 1])) n--;
    var label = w.slice(0, n).join(' ').replace(/[,;:]+$/, ''), rest = w.slice(n).join(' ');
    return { label: label, rest: rest };
  }
  function localDiagram(summary, title) {
    var pts = (typeof extractPoints === 'function' ? extractPoints(summary) : String(summary).split('\n').map(function (l) { return l.replace(/^\s*-\s*/, '').trim(); }).filter(function (l) { return l.length > 15; }));
    function cap(t) { t = String(t || '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
    var tt = title && !/(\.\.\.|…)$/.test(title) ? title : '';
    /* tiap poin tampil utuh; hanya kalimat berpola "X adalah Y" yang dibagi di batas "adalah/yaitu", tidak pernah di tengah frasa */
    var br = pts.slice(0, 8).map(function (p) {
      p = String(p).replace(/\s+/g, ' ').trim();
      var m = p.match(/^(.{4,60}?)\s+(?:adalah|yaitu|merupakan|ialah)\s+(.+)$/i);
      if (m && m[1].split(/\s+/).length <= 6) return { label: cut(cap(m[1]), 110), kids: [cut(m[2].replace(/[.]+$/, ''), 160)] };
      return { label: cut(cap(p.replace(/[.]+$/, '')), 170), kids: [] };
    });
    return { v: 2, title: cut(cap(tt || 'Ringkasan Materi'), 90), branches: br.length ? br : [{ label: cut(summary, 170), kids: [] }] };
  }
  function parseJson(txt) {
    var s = String(txt || '').replace(/```[a-z]*/gi, ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }

  /* ---- gambar SVG (pohon mendatar: judul → cabang → rincian) ---- */
  var PAL = [['#2F5BA3', '#D5E3F8'], ['#244884', '#EAF1FC'], ['#d97706', '#fef3c7'], ['#059669', '#d1fae5'], ['#2F5BA3', '#EAF1FC'], ['#0891b2', '#cffafe']];
  var _cx = null;
  function tw(t, fs, bold) {
    try {
      if (!_cx) _cx = D.createElement('canvas').getContext('2d');
      _cx.font = (bold ? '700 ' : '500 ') + fs + 'px Inter, Arial, sans-serif';
      return _cx.measureText(t).width * 1.05;
    } catch (e) { return String(t).length * fs * (bold ? .64 : .59); }
  }
  /* bungkus berdasarkan lebar piksel; semua kata tetap tampil, kotak yang menyesuaikan tinggi */
  function wrapPx(t, maxW, fs, bold) {
    var words = String(t).split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (x) {
      var test = cur ? cur + ' ' + x : x;
      if (cur && tw(test, fs, bold) > maxW) { lines.push(cur); cur = x; } else cur = test;
    });
    if (cur) lines.push(cur);
    var out = [];
    lines.forEach(function (l) {
      while (l.length > 4 && tw(l, fs, bold) > maxW) { var n = l.length; while (n > 3 && tw(l.slice(0, n), fs, bold) > maxW) n--; out.push(l.slice(0, n)); l = l.slice(n); }
      out.push(l);
    });
    return out;
  }
  function tbox(x, y, w, h, lines, fill, stroke, color, bold, fs) {
    var lh = fs + 4, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + fs * .34;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>' +
      lines.map(function (l, i) { return '<text x="' + (x + w / 2) + '" y="' + (y0 + i * lh) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (bold ? 700 : 500) + '" fill="' + color + '">' + esc2(l) + '</text>'; }).join('');
  }
  window.gzDiagramSvg = function (d) {
    var PAD = 18, rootW = 180, bW = 230, kW = 300, G1 = 70, G2 = 60, GAP = 14, KG = 10;
    var bX = PAD + rootW + G1, kX = bX + bW + G2, W0 = kX + kW + PAD;
    var groups = d.branches.map(function (b) {
      var bl = wrapPx(b.label, bW - 28, 13, true), bh = Math.max(44, bl.length * 17 + 20);
      var kids = b.kids.map(function (k) { var kl = wrapPx(k, kW - 28, 12, false); return { l: kl, h: Math.max(38, kl.length * 16 + 18) }; });
      var kt = kids.reduce(function (a, k) { return a + k.h; }, 0) + Math.max(0, kids.length - 1) * KG;
      return { bl: bl, bh: bh, kids: kids, kt: kt, gh: Math.max(bh, kt) };
    });
    var rl = wrapPx(d.title, rootW - 28, 14, true), rh = Math.max(70, rl.length * 18 + 28);
    var H = groups.reduce(function (a, g) { return a + g.gh; }, 0) + GAP * Math.max(0, groups.length - 1) + PAD * 2;
    if (rh + PAD * 2 > H) H = rh + PAD * 2;
    var rootY = H / 2, y = PAD + (H - PAD * 2 - (groups.reduce(function (a, g) { return a + g.gh; }, 0) + GAP * Math.max(0, groups.length - 1))) / 2, svg = '';
    groups.forEach(function (g, i) {
      var c = PAL[i % PAL.length], cy = y + g.gh / 2, ky0 = y + (g.gh - g.kt) / 2;
      svg += '<path d="M' + (PAD + rootW) + ' ' + rootY + ' C ' + (PAD + rootW + 40) + ' ' + rootY + ', ' + (bX - 40) + ' ' + cy + ', ' + bX + ' ' + cy + '" fill="none" stroke="' + c[0] + '" stroke-width="2.4" stroke-linecap="round"/>';
      svg += tbox(bX, cy - g.bh / 2, bW, g.bh, g.bl, c[1], c[0], '#1a1c1f', true, 13);
      g.kids.forEach(function (k) {
        var ky = ky0 + k.h / 2;
        svg += '<path d="M' + (bX + bW) + ' ' + cy + ' C ' + (bX + bW + 30) + ' ' + cy + ', ' + (kX - 30) + ' ' + ky + ', ' + kX + ' ' + ky + '" fill="none" stroke="' + c[0] + '" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>';
        svg += tbox(kX, ky - k.h / 2, kW, k.h, k.l, '#ffffff', c[0], '#282b31', false, 12);
        ky0 += k.h + KG;
      });
      y += g.gh + GAP;
    });
    svg += tbox(PAD, rootY - rh / 2, rootW, rh, rl, '#1a1c1f', '#1a1c1f', '#ffffff', true, 14);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W0 + ' ' + H + '" width="' + W0 + '" height="' + H + '" font-family="Inter,Arial,sans-serif"><rect width="100%" height="100%" fill="#ffffff"/>' + svg + '</svg>';
  };

  function downloadPng(svgStr, name) {
    var m = svgStr.match(/viewBox="0 0 (\d+) (\d+)"/), w = +m[1], h = +m[2], sc = 2;
    var img = new Image();
    img.onload = function () {
      var cv = D.createElement('canvas'); cv.width = w * sc; cv.height = h * sc;
      var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob(function (bl) {
        var a = D.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; D.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      }, 'image/png');
    };
    img.onerror = function () { if (typeof toast === 'function') toast('Gagal membuat gambar.', 'error'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  }

  window.gzSumDiagram = async function (id, btn) {
    var wrapEl = btn && btn.closest('.gz-dg-act'), box = wrapEl && wrapEl.nextElementSibling;
    if (!box) return;
    if (box.getAttribute('data-ready') === '1') { box.hidden = !box.hidden; btn.lastChild.textContent = box.hidden ? 'Ubah menjadi Diagram' : 'Sembunyikan Diagram'; return; }
    var rec = (appState.pdfSummaries || []).filter(function (x) { return x.id === id; })[0];
    var summary = rec ? rec.summary : '';
    if (!summary) { var out = D.getElementById('pdf-summary-output'); summary = out ? out.innerText : ''; }
    summary = window.cleanSummary(summary);
    if (!summary) return toast('Ringkasan belum tersedia.', 'warn');
    btn.disabled = true; box.hidden = false; box.innerHTML = thinkHtml('Menyusun diagram');
    var data = rec && rec.diagram && rec.diagram.v === 2 ? normDiagram(rec.diagram) : null;
    if (!data) {
      try {
        var raw = await nexrayAsk('Ubah ringkasan berikut menjadi diagram konsep. Balas HANYA dengan JSON valid tanpa teks lain, bentuk: {"judul":"...","cabang":[{"label":"...","anak":["...","..."]}]}. Aturan: 3 sampai 6 cabang, tiap cabang 0 sampai 3 anak, setiap label dan anak harus frasa utuh yang selesai (jangan terpotong atau menggantung), label maksimal 7 kata, anak maksimal 15 kata, Bahasa Indonesia, tanpa simbol markdown, tanpa kalimat pembuka atau penutup.\n\nRINGKASAN:\n' + summary.slice(0, 2500));
        data = normDiagram(parseJson(raw));
      } catch (e) { data = null; }
      if (!data) data = localDiagram(summary, rec && rec.title);
      if (rec) { rec.diagram = data; try { saveState(); } catch (e) { } }
    }
    var svg = window.gzDiagramSvg(data);
    box.innerHTML = '<div class="gz-dg-scroll">' + svg + '</div><div class="gz-dg-act"><button type="button" class="gz-sum-btn gh" data-dl="1">Unduh gambar (PNG)</button></div>';
    box.querySelector('[data-dl]').addEventListener('click', function () { downloadPng(svg, 'diagram-' + String(data.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30) + '.png'); });
    box.setAttribute('data-ready', '1');
    btn.disabled = false; btn.lastChild.textContent = 'Sembunyikan Diagram';
  };
})();

/* tombol game (masing-masing sendiri) untuk halaman Latihan dan Materi */
(function () {
  var IC1 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M8 15h4"/></svg>';
  var IC2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M15 6h6M18 3v6M3 15h6M3 18h6"/></svg>';
  window.gzGamesBar = function () {
    return '<div class="gz-gamebar">' +
      '<button type="button" class="gz-gbtn" onclick="gzGame(\'flash\')"><span class="ic">' + IC1 + '</span><span><b>Flashcard</b><span class="d">Balik kartu dan hafalkan rumus tiap topik</span></span></button>' +
      '<button type="button" class="gz-gbtn rm" onclick="gzGame(\'rumus\')"><span class="ic">' + IC2 + '</span><span><b>Susun Rumus</b><span class="d">Susun potongan menjadi rumus yang benar</span></span></button></div>';
  };
})();

/* GEALDO · Perangkum dokumen panjang: buang kata pengantar/hak cipta/header berulang, rangkum per bagian, lalu gabungkan */
(function () {
  if (window.gzSumDoc) return;
  var JUNK = /(disclaimer|hak cipta|isbn|penelaah|penyelia|penyelaras|ilustrator|desainer|penerbit|kata pengantar|prakata|daftar isi|daftar pustaka|profil pelaku|nip \d|kementerian pendidikan|cetakan pertama|surel|kontributor|dilindungi undang|buku teks utama|pusat perbukuan|puji syukur|tim penulis|salam hormat|terima kasih kepada|pedoman penerapan|keputusan menteri|keputusan kepala|dokumen hidup|satuan pendidikan|kurikulum merdeka|badan standar|penulis menawarkan|tim penulis|bidang keahlian|riwayat pendidikan|riwayat pekerjaan|riwayat penelitian|judul buku dan tahun|institut pertanian|departemen matematika|masukan yang membangun|buku ini masih perlu)/gi;
  var MAX_CHUNKS = 9, CHUNK = 2800, RULES = 'Tanpa kalimat pembuka atau penutup, tanpa catatan atau pertanyaan, tanpa simbol markdown, dan jangan menyebut dirimu AI atau asisten.';

  function stripRepeats(text) {
    /* header/footer halaman yang berulang (mis. judul buku + ISBN di tiap halaman) dibuang */
    var w = text.split(/\s+/), N = 8, i, k, cnt = {};
    if (w.length < N * 12) return text;
    for (i = 0; i + N <= w.length; i++) { k = w.slice(i, i + N).join(' ').toLowerCase(); cnt[k] = (cnt[k] || 0) + 1; }
    var mark = new Array(w.length);
    for (i = 0; i + N <= w.length; i++) {
      k = w.slice(i, i + N).join(' ').toLowerCase();
      if (cnt[k] >= 5) for (var j = i; j < i + N; j++) mark[j] = true;
    }
    return w.filter(function (x, idx) { return !mark[idx]; }).join(' ');
  }
  function sentences(t) { return t.split(/(?<=[.!?])\s+/).filter(function (s) { return s.trim(); }); }
  function chunkify(t) {
    var out = [], cur = '';
    sentences(t).forEach(function (s) {
      if (cur.length + s.length > CHUNK && cur) { out.push(cur); cur = ''; }
      while (s.length > CHUNK * 1.4) { out.push(s.slice(0, CHUNK)); s = s.slice(CHUNK); }
      cur += (cur ? ' ' : '') + s;
    });
    if (cur) out.push(cur);
    return out;
  }
  function junkCount(c) { var m = c.match(JUNK); return m ? m.length : 0; }
  window.gzSumPrepare = function (text) {
    var t = String(text || '').replace(/(\.\s){3,}\.?/g, ' ').replace(/\s+/g, ' ').trim();
    var head = t.slice(0, 200);
    t = stripRepeats(t);
    /* buang blok administratif (kata pengantar, hak cipta, penerbit, dll.) per blok kecil, bukan per potongan besar */
    var blocks = [], cur = '';
    sentences(t).forEach(function (s) { cur += (cur ? ' ' : '') + s; if (cur.length >= 500) { blocks.push(cur); cur = ''; } });
    if (cur) blocks.push(cur);
    if (blocks.length > 2) {
      var good = blocks.filter(function (b) { return junkCount(b) < 1; });
      if (good.join(' ').length > 300) t = good.join(' ');
    }
    var chunks = chunkify(t);
    if (chunks.length > MAX_CHUNKS) {
      var pick = [];
      for (var i = 0; i < MAX_CHUNKS; i++) pick.push(chunks[Math.round(i * (chunks.length - 1) / (MAX_CHUNKS - 1))]);
      chunks = pick;
    }
    return { chunks: chunks, head: head };
  };

  function localTop(text, n) {
    var sents = sentences(text.replace(/\s+/g, ' ')).filter(function (s) { return s.length > 30; });
    if (!sents.length) return text.slice(0, 200).trim() ? '- ' + text.slice(0, 200).trim() : '';
    var freq = {};
    (text.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []).forEach(function (w) { freq[w] = (freq[w] || 0) + 1; });
    return sents.map(function (s, i) {
      return { s: s, i: i, sc: (s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []).reduce(function (a, w) { return a + (freq[w] || 0); }, 0) / Math.sqrt(s.length) };
    }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, n).sort(function (a, b) { return a.i - b.i; }).map(function (x) { return '- ' + x.s; }).join('\n');
  }
  window.gzSumLocal = function (text) {
    var p = window.gzSumPrepare(text), per = p.chunks.length > 4 ? 1 : 2;
    return p.chunks.map(function (c) { return localTop(c, per); }).filter(Boolean).slice(0, 10).join('\n');
  };

  function chunkPrompt(c) {
    return 'Rangkum teks berikut dalam Bahasa Indonesia menjadi 3 sampai 5 poin, satu poin per baris diawali "- ", tanpa pembuka dan tanpa markdown.\n\n' + c;
  }
  function finalPrompt(body, head, isNotes) {
    return 'Rangkum teks berikut dalam Bahasa Indonesia: baris pertama gambaran umum 1 sampai 2 kalimat, lalu ' + (isNotes ? '5 sampai 8' : '4 sampai 6') + ' poin, satu poin per baris diawali "- ", tanpa pembuka dan tanpa markdown.\n\n' + body;
  }

  window.gzSumDoc = async function (text, onProg) {
    var model = appState.settings.aiModel, p = window.gzSumPrepare(text), ch = p.chunks;
    if (!ch.length) return '';
    if (ch.length === 1) {
      onProg('Sedang merangkum dokumen');
      return cleanSummary(await nexrayAsk(finalPrompt(ch[0], '', false)));
    }
    var notes = [], ok = 0;
    for (var i = 0; i < ch.length; i += 3) {
      onProg('Membaca bagian ' + Math.min(i + 3, ch.length) + ' dari ' + ch.length);
      var part = await Promise.all(ch.slice(i, i + 3).map(function (c) {
        return nexrayAsk(chunkPrompt(c)).then(function (r) { ok++; return cleanSummary(r); }).catch(function () { return localTop(c, 3); });
      }));
      notes = notes.concat(part);
    }
    var joined = notes.filter(Boolean).join('\n');
    if (!ok) return cleanSummary(joined.split('\n').slice(0, 10).join('\n'));
    onProg('Menyusun rangkuman akhir');
    try {
      var r = cleanSummary(await nexrayAsk(finalPrompt(joined.slice(0, 3500), p.head, true)));
      if (r) return r;
    } catch (e) { }
    return cleanSummary(joined.split('\n').slice(0, 10).join('\n'));
  };
})();
