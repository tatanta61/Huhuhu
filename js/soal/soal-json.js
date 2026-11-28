/* GOGO · Bank soal JSON
   Membaca data/soal.json lalu memasukkannya ke bank soal (Materi, Latihan, Tes).
   Format satu soal:
   {
     "id": "s001",                       // bebas, unik
     "tipe": "aljabar",                  // aljabar / geometri / bilangan / fungsi / peluang / dll (atau nama topik lengkap)
     "soal": "Teks soal",
     "gambar": "/gambar/soal1.png",      // opsional: https://... atau /jalur/gambar
     "pilihan": ["teks A", {"teks":"B"}, {"gambar":"/gambar/b.png"}, "teks D"],   // teks ATAU gambar per pilihan
     "jawaban": "A",                     // huruf A-E atau teks persis pilihan
     "pembahasan": "satu langkah per baris",
     "mapel": "matematika | bahasa-indonesia",          // opsional, bawaan matematika
     "jenis": "pilihan_ganda | benar_salah | pilihan_ganda_kompleks",   // opsional; kompleks: "jawaban": ["A","C"]
     "hots": true,                                        // opsional
     "media_pembahasan": {"jenis":"gambar|svg|video","sumber":"https://... atau kode <svg>"}   // opsional
   }
*/
(function () {
    var TIPE = [
        ['bilangan', 'Bilangan Real'], ['persamaan', 'Persamaan dan Pertidaksamaan Linear'], ['pertidaksamaan', 'Persamaan dan Pertidaksamaan Linear'],
        ['linear', 'Persamaan dan Pertidaksamaan Linear'], ['aljabar', 'Bentuk Aljabar'], ['fungsi', 'Fungsi'], ['barisan', 'Barisan dan Deret'],
        ['deret', 'Barisan dan Deret'], ['transformasi', 'Transformasi Geometri'], ['geometri', 'Objek Geometri'], ['bangun', 'Objek Geometri'],
        ['pengukuran', 'Pengukuran'], ['statistik', 'Data'], ['data', 'Data'], ['peluang', 'Peluang']
    ];
    var BALIK = { 'Bilangan Real': 'bilangan', 'Persamaan dan Pertidaksamaan Linear': 'persamaan', 'Bentuk Aljabar': 'aljabar', 'Fungsi': 'fungsi', 'Barisan dan Deret': 'barisan', 'Objek Geometri': 'geometri', 'Pengukuran': 'pengukuran', 'Transformasi Geometri': 'transformasi', 'Data': 'data', 'Peluang': 'peluang' };
    function topikDari(tipe) {
        var s = String(tipe || '').trim(), l = s.toLowerCase();
        if (typeof mathTopics !== 'undefined' && mathTopics.indexOf(s) >= 0) return s;
        for (var i = 0; i < TIPE.length; i++) if (l.indexOf(TIPE[i][0]) >= 0) return TIPE[i][1];
        return s;
    }
    function svgKeData(t) {
        t = String(t || '').trim();
        if (!/^(<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(t)) return '';
        t = t.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/<\?xml[\s\S]*?\?>/i, '');
        if (!/xmlns\s*=/.test(t.slice(0, 400))) t = t.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(t).replace(/'/g, '%27');
    }
    function mediaKeInternal(m) {
        if (!m) return '';
        if (typeof m === 'string') m = { jenis: /^\s*<svg/i.test(m) ? 'svg' : (/\.(mp4|webm)(\?|$)|youtu/i.test(m) ? 'video' : 'gambar'), sumber: m };
        var j = String(m.jenis || '').toLowerCase(), s = String(m.sumber || '').trim();
        if (!s) return '';
        if (j === 'svg') return /^<|^\s*<\?xml/i.test(s) ? svgKeData(s) : s;
        if (j === 'video') return 'video:' + s;
        return s;
    }
    /* JSON (format guru) -> bentuk internal bank soal */
    window.gzLegacyFromJson = function (arr) {
        var out = [];
        (Array.isArray(arr) ? arr : []).forEach(function (c, i) {
            var pil = (c.pilihan || []).map(function (p) {
                if (p && typeof p === 'object') return p.gambar ? '[img]' + String(p.gambar).trim() : String(p.teks == null ? '' : p.teks).trim();
                return String(p == null ? '' : p).trim();
            }).filter(Boolean);
            var cari = function (v) { v = String(v == null ? '' : v).trim(); var k = v.length === 1 ? 'ABCDE'.indexOf(v.toUpperCase()) : -1; return k >= 0 && k < pil.length ? pil[k] : (pil.indexOf(v) >= 0 ? v : (pil.indexOf('[img]' + v) >= 0 ? '[img]' + v : null)); };
            var benar = Array.isArray(c.jawaban) ? c.jawaban.map(cari) : cari(c.jawaban);
            if (Array.isArray(benar) && (!benar.length || benar.indexOf(null) >= 0)) benar = null;
            if (!c.soal || pil.length < 2 || !benar) { console.warn('soal.json #' + (i + 1) + ' dilewati: cek soal, pilihan, dan jawaban.'); return; }
            var mp = String(c.mapel || 'matematika').toLowerCase(), jn = String(c.jenis || '').toLowerCase();
            out.push({ id: c.id != null ? String(c.id) : String(i + 1), subject: /indo/.test(mp) ? 'Bahasa Indonesia' : 'Matematika', type: jn === 'benar_salah' ? 'true_false' : (jn === 'pilihan_ganda_kompleks' ? 'double_choice' : 'multiple_choice'), hots: !!c.hots, difficulty: String(c.tingkat || c.difficulty || (c.hots ? 'HOTS' : 'Standar')), topic: topikDari(c.tipe), question: String(c.soal), image: String(c.gambar || '').trim(), options: pil, correct: benar, explanation: String(c.pembahasan || ''), explainImage: mediaKeInternal(c.media_pembahasan) });
        });
        return out;
    };
    /* bentuk internal -> JSON (untuk unduh dari halaman admin) */
    window.gzJsonFromLegacy = function (list) {
        return { versi: 1, soal: (list || []).map(function (q, i) {
            var pil = (q.options || []).map(function (o) { return /^\[img\]/.test(o) ? { gambar: o.slice(5) } : { teks: o }; });
            var k = (q.options || []).indexOf(q.correct), kj = Array.isArray(q.correct) ? q.correct.map(function (v) { return 'ABCDE'[(q.options || []).indexOf(v)]; }) : null, x = String(q.explainImage || ''), m;
            if (x) m = /^video:/.test(x) ? { jenis: 'video', sumber: x.slice(6) } : (/^data:image\/svg\+xml/.test(x) ? { jenis: 'svg', sumber: (function () { try { return decodeURIComponent(x.slice(x.indexOf(',') + 1)); } catch (e) { return x; } })() } : { jenis: 'gambar', sumber: x });
            var o = { id: q.id || ('s' + (i + 1)), tipe: BALIK[q.topic] || q.topic, soal: q.question, gambar: q.image || '', pilihan: pil, jawaban: kj || (k >= 0 ? 'ABCDE'[k] : q.correct), pembahasan: q.explanation || '' };
            if (q.subject === 'Bahasa Indonesia') o.mapel = 'bahasa-indonesia';
            if (q.type === 'true_false') o.jenis = 'benar_salah'; else if (q.type === 'double_choice') o.jenis = 'pilihan_ganda_kompleks';
            if (q.hots) o.hots = true;
            if (m) o.media_pembahasan = m;
            return o;
        }) };
    };
    window.gzDownloadJson = function (list) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(window.gzJsonFromLegacy(list), null, 2)], { type: 'application/json' }));
        a.download = 'soal.json'; a.click();
    };

    /* pilihan berbentuk gambar: teks "[img]alamat" diganti <img> di layar */
    function ubahGambarPilihan(root) {
        var els = root.querySelectorAll ? root.querySelectorAll('*') : [];
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.childElementCount || !el.firstChild || el.firstChild.nodeType !== 3) continue;
            var tx = el.textContent.trim();
            if (tx.indexOf('[img]') !== 0) continue;
            var u = window.safeUrl ? window.safeUrl(tx.slice(5)) : '';
            el.textContent = '';
            if (u) { var im = document.createElement('img'); im.src = u; im.alt = 'Pilihan jawaban bergambar'; im.style.cssText = 'max-width:100%;max-height:120px;border-radius:6px;display:block'; el.appendChild(im); }
        }
    }
    var jadwal = false;
    function pantau() {
        new MutationObserver(function () {
            if (jadwal) return; jadwal = true;
            requestAnimationFrame(function () { jadwal = false; ubahGambarPilihan(document.body); });
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* video pembahasan (file .mp4/.webm atau YouTube) */
    function norm(t) { t = typeof texToText === 'function' ? texToText(String(t || '')) : String(t || ''); return t.replace(/\s+/g, ' ').trim(); }
    var asli = window.gzExplainVisual;
    window.gzExplainVisual = function (parent, question, expl) {
        var u = window.GZ_EXV && window.GZ_EXV[norm(question)];
        if (u && u.indexOf('video:') === 0) {
            if (!parent || parent.querySelector('.gz-exv')) return;
            var w = document.createElement('div'); w.className = 'gz-exv mt-3'; parent.appendChild(w);
            var v = u.slice(6), yt = v.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/);
            w.innerHTML = '<p class="text-xs font-semibold text-slate-600 mb-1">Video pembahasan</p>' + (yt
                ? '<iframe class="w-full rounded-lg border border-slate-200" style="aspect-ratio:16/9" src="https://www.youtube-nocookie.com/embed/' + yt[1] + '" title="Video pembahasan" allowfullscreen loading="lazy"></iframe>'
                : '<video class="w-full rounded-lg border border-slate-200 bg-black" controls preload="metadata" src="' + v.replace(/"/g, '') + '"></video>');
            return;
        }
        return asli && asli.apply(this, arguments);
    };

    function ambil(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
    function muat() {
        pantau();
        if (location.protocol === 'file:') { console.info('Soal JSON tidak dimuat dari file://. Jalankan lewat server (Termux: bash jalankan.sh).'); return; }
        var dasar = window.GZ_DATA_DIR || 'data/';
        ambil(dasar + 'daftar.json').catch(function () { return { file: ['soal.json'], ganti_generator: false }; }).then(function (df) {
            return Promise.all((df.file || []).map(function (f) { return ambil(dasar + f).then(function (d) { return window.gzLegacyFromJson(d.soal || d); }).catch(function (e) { console.info('Lewati ' + f + ': ' + e.message); return []; }); })).then(function (hasil) {
                var semua = [].concat.apply([], hasil);
                if (df.ganti_generator && semua.length > 100) { window.GZ_JSON_AKTIF = true; if (window.gzResetBank) window.gzResetBank(); }
                if (window.gzAddQuestions) window.gzAddQuestions(semua, 'j');
                console.info('Soal JSON: ' + semua.length + ' soal dimuat' + (window.GZ_JSON_AKTIF ? ' (generator dimatikan).' : '.'));
            });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', muat); else muat();
})();
