/* GEALDO · Jelajah Interaktif
   Mode 1 "Jelajah Sendiri": arahkan kursor (atau sentuh) elemen apa pun, muncul keterangan fungsinya + suara.
   Mode 2 "Tur Otomatis": beberapa kursor agent menyusun elemen halaman satu per satu sambil menjelaskan, lalu pindah ke halaman berikutnya.
   Aman: klik dinonaktifkan selama mode aktif, tidak ada data yang dikirim, tidak memulai tes. */
(function () {
  if (window.GealdoJelajah) return;

  var D = document, W = window;
  var LS_VOICE = 'gealdo_jl_voice', LS_DONE = 'gealdo_jl_done';
  var reduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var S = { on: false, mode: 'hover', voice: true, paused: false, skip: false, token: 0, tourId: 0, i: 0, startView: null, startParams: null };
  var UI = null, cur = { el: null }, seen = new WeakSet(), P = { view: '', blocks: [], dirty: true, at: 0 };
  var mouse = { x: 0, y: 0 };
  var agents = [], Q = [], curBlock = null, speechT = 0, hoverRaf = 0, lastEv = null, frameId = 0, lastT = 0, lastTick = 0;

  /* ---------- util ---------- */
  function el(tag, cls, parent) { var e = D.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function txt(e) { return ((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function cut(s, n) {
    s = (s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    var c = s.slice(0, n), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf(', '), c.lastIndexOf(' '));
    return c.slice(0, i > n * .5 ? i : n).replace(/[,\s.;:]+$/, '') + '…';
  }
  function cls(e) { return (e && typeof e.className === 'string') ? e.className : ''; }
  function view() { return (typeof router !== 'undefined' && router.current) || ''; }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function alive(tok) { return S.on && tok === S.token; }
  function tick(ms, tok, honorSkip) {
    return new Promise(function (res) {
      var acc = 0, last = null;
      (function f(ts) {
        if (tok !== S.token || !S.on) return res(false);
        if (honorSkip && S.skip) return res(false);
        if (last === null) last = ts;
        if (!S.paused) acc += ts - last;
        last = ts;
        if (acc >= ms) return res(true);
        requestAnimationFrame(f);
      })(performance.now());
    });
  }
  var ease = {
    io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    back: function (t) { var c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  S.voice = lsGet(LS_VOICE, '1') !== '0';
  function doneList() { try { return JSON.parse(lsGet(LS_DONE, '[]')) || []; } catch (e) { return []; } }
  function markDone(v) { var l = doneList(); if (l.indexOf(v) < 0) { l.push(v); lsSet(LS_DONE, JSON.stringify(l)); } }

  /* ---------- suara: sintesis ucapan + efek bunyi ---------- */
  var TTS = { ok: !!(W.speechSynthesis && W.SpeechSynthesisUtterance), voice: null };
  function pickVoice() {
    if (!TTS.ok) return;
    var vs = W.speechSynthesis.getVoices() || [];
    TTS.voice = null;
    for (var i = 0; i < vs.length; i++) if (/^id([-_]|$)/i.test(vs[i].lang)) { TTS.voice = vs[i]; break; }
    if (!TTS.voice) for (var j = 0; j < vs.length; j++) if (/indones/i.test(vs[j].name)) { TTS.voice = vs[j]; break; }
  }
  if (TTS.ok) { pickVoice(); try { W.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { W.speechSynthesis.onvoiceschanged = pickVoice; } }

  function stopSpeech() { clearTimeout(speechT); if (TTS.ok) { try { W.speechSynthesis.cancel(); } catch (e) { } } }
  function speak(text) {
    text = (text || '').replace(/…/g, '').replace(/\s+/g, ' ').trim();
    if (!S.voice || !TTS.ok || !text) return Promise.resolve(false);
    return new Promise(function (res) {
      var done = false, tm;
      function fin(v) { if (done) return; done = true; clearTimeout(tm); res(v); }
      try {
        W.speechSynthesis.cancel();
        var u = new W.SpeechSynthesisUtterance(text);
        u.lang = 'id-ID'; u.rate = 1.03; u.pitch = 1; u.volume = 1;
        if (TTS.voice) u.voice = TTS.voice;
        u.onend = function () { fin(true); };
        u.onerror = function () { fin(false); };
        tm = setTimeout(function () { fin(false); }, Math.max(3500, text.length * 120) + 1500);
        setTimeout(function () { if (!done) try { W.speechSynthesis.speak(u); } catch (e) { fin(false); } }, 40);
      } catch (e) { fin(false); }
    });
  }
  var AC = null;
  function ac() {
    try {
      if (!AC) { var C = W.AudioContext || W.webkitAudioContext; if (!C) return null; AC = new C(); }
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tone(f, d, type, vol, delay, to) {
    var a = ac(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || .05, t0 + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .02);
  }
  var SFX = {
    tick: function () { tone(880, .05, 'sine', .025); },
    pop: function () { tone(480, .09, 'triangle', .05, 0, 900); },
    drop: function () { tone(320, .13, 'sine', .06, 0, 170); },
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .18, 'triangle', .05, i * .09); }); }
  };
  var lastSfx = 0;
  function sfx(n) { if (!S.voice) return; var t = Date.now(); if (n === 'tick' && t - lastSfx < 90) return; lastSfx = t; try { SFX[n](); } catch (e) { } }

  /* ---------- kamus keterangan fungsi ---------- */
  var BYNAV = {
    landing: ['Menu', 'Beranda', 'Kembali ke halaman beranda GEALDO.'],
    dashboard: ['Menu', 'Dashboard', 'Menampilkan ringkasan belajarmu: jumlah soal, akurasi rata-rata, sesi selesai, dan catatan kesalahan.'],
    modules: ['Menu', 'Materi', 'Membuka daftar materi Matematika SMP yang disusun sesuai kisi-kisi TKA.'],
    practice: ['Menu', 'Latihan', 'Membuka pusat latihan: latihan per topik, pengulangan berjarak, dan simulasi TKA penuh.'],
    chat: ['Menu', 'Forum', 'Ruang diskusi untuk bertanya dan belajar bareng teman. Perlu masuk dengan Google.'],
    pdfsummarizer: ['Menu', 'Perangkum PDF', 'Unggah PDF atau tempel teks materi, lalu GEALDO merangkumnya dan bisa mengubahnya menjadi diagram.'],
    leaderboard: ['Menu', 'Papan Skor', 'Melihat peringkat siswa berprestasi dan memberi like untuk menyemangati mereka.'],
    feedback: ['Menu', 'Saran dan Kritik', 'Mengirim saran atau laporan masalah, dan memberi suara pada masukan pengguna lain.'],
    settings: ['Menu', 'Pengaturan', 'Mengatur profil, notifikasi, tema, bahasa, suara, dan data belajarmu.'],
    developers: ['Menu', 'Tim Developer', 'Mengenal tim di balik GEALDO.'],
    about: ['Menu', 'Tentang', 'Penjelasan singkat tentang GEALDO dan fitur-fiturnya.'],
    admin: ['Menu', 'Admin', 'Halaman khusus admin untuk mengelola pengguna dan soal.']
  };
  var BYID = {
    'gz-login-btn': ['Tombol', 'Masuk dengan Google', 'Masuk memakai akun Google agar username, foto, dan data belajarmu tersimpan dan sama di semua perangkat.'],
    'gz7-top': ['Tombol', 'Kembali ke atas', 'Menggulir halaman langsung ke bagian paling atas.'],
    'gz-ag-launch': ['Tombol', 'Tur Agent', 'Kursor agent bergerak sendiri dan memandu seluruh fitur GEALDO.'],
    'practice-subject': ['Pilihan', 'Mata pelajaran latihan', 'Memilih mata pelajaran yang akan dilatih. Saat ini Matematika yang tersedia; Bahasa Indonesia segera hadir.'],
    'pdf-text-input': ['Kolom teks', 'Tempel teks materi', 'Tempelkan teks materi di sini bila tidak punya berkas PDF. Teks inilah yang akan diringkas.'],
    'pdf-btn': ['Tombol', 'Rangkum Dokumen', 'Merangkum berkas atau teks yang kamu isi menjadi poin-poin inti.'],
    'pdf-file-label': ['Unggah berkas', 'Pilih file PDF atau TXT', 'Memilih berkas materi dari perangkatmu untuk diringkas.'],
    'pdf-history': ['Bagian', 'Riwayat ringkasan', 'Daftar ringkasan yang pernah kamu buat.'],
    'pdf-summary-output': ['Bagian', 'Hasil rangkuman', 'Tempat hasil rangkuman muncul, beserta tombol untuk mengubahnya menjadi diagram.'],
    'chat-input': ['Kolom isian', 'Tulis pesan', 'Ketik pertanyaan atau jawabanmu untuk dikirim ke forum.'],
    'chat-messages-list': ['Bagian', 'Daftar pesan', 'Percakapan forum tampil di sini. Arahkan ke sebuah pesan untuk memberi reaksi.'],
    'fb-text': ['Kolom teks', 'Isi masukan', 'Tulis saran, kritik, atau laporan masalahmu di sini.'],
    'fb-cat': ['Pilihan', 'Kategori masukan', 'Memilih jenis masukan sebelum dikirim.'],
    'fb-btn': ['Tombol', 'Kirim masukan', 'Mengirim masukanmu ke tim GEALDO.'],
    'fb-sort': ['Bagian', 'Urutan masukan', 'Mengatur urutan daftar masukan: terbaru atau paling berguna.'],
    'fb-list': ['Bagian', 'Daftar masukan', 'Masukan dari pengguna lain. Kamu bisa memberi suara pada yang berguna.'],
    'fb-count': ['Bagian', 'Jumlah masukan', 'Menunjukkan banyaknya masukan yang tampil.'],
    'onboard-nickname': ['Kolom isian', 'Nama panggilan', 'Ketik nama panggilanmu. Nama ini tampil di dashboard dan papan skor.'],
    'onboard-subject': ['Pilihan', 'Mata pelajaran utama', 'Memilih mata pelajaran yang ingin kamu latih lebih dulu.'],
    'lb-podium': ['Bagian', 'Podium juara', 'Tiga siswa dengan skor tertinggi ditampilkan di podium.'],
    'lb-list': ['Bagian', 'Daftar peringkat', 'Peringkat lengkap siswa, urut dari skor tertinggi. Kamu bisa memberi like.'],
    'st-rem': ['Saklar', 'Pengingat belajar', 'Menyalakan atau mematikan pengingat saat kamu lama tidak berlatih.'],
    'st-int': ['Pilihan', 'Jarak pengingat', 'Memilih selang waktu pengingat, dari 15 sampai 120 menit.'],
    'st-perm': ['Tombol', 'Izinkan notifikasi browser', 'Meminta izin agar pengingat bisa muncul sebagai notifikasi di perangkatmu.'],
    'st-snd': ['Saklar', 'Efek suara', 'Menyalakan atau mematikan bunyi saat menjawab soal.'],
    'st-exp': ['Tombol', 'Unduh data belajar', 'Mengunduh seluruh data belajarmu sebagai berkas JSON.'],
    'st-rst': ['Tombol', 'Atur ulang data belajar', 'Menghapus statistik, riwayat tes, dan catatan kesalahan. Ada konfirmasi sebelum benar-benar dihapus.'],
    'st-out': ['Tombol', 'Keluar dari akun', 'Keluar dari akun Google. Datamu tetap aman dan kembali saat kamu masuk lagi.'],
    'st-login': ['Tombol', 'Masuk dengan Google', 'Masuk agar username, foto, dan data belajarmu tersimpan di akun.'],
    'st-nick': ['Kolom isian', 'Username', 'Nama unik 3 sampai 24 karakter: huruf, angka, titik, garis bawah, atau strip.'],
    'st-sub': ['Pilihan', 'Mata pelajaran utama', 'Memilih mata pelajaran utama untuk profilmu.'],
    'st-file': ['Unggah berkas', 'Unggah foto', 'Memilih foto profil dari perangkatmu.'],
    'st-gph': ['Tombol', 'Pakai foto Google', 'Memakai foto dari akun Google sebagai foto profil.'],
    'st-xph': ['Tombol', 'Hapus foto', 'Menghapus foto profil.'],
    'st-save': ['Tombol', 'Simpan profil', 'Menyimpan username, foto, dan mata pelajaran utamamu.'],
    'st-admin': ['Tombol', 'Buka halaman Admin', 'Membuka halaman pengelolaan pengguna dan soal.'],
    'st-prev': ['Gambar', 'Pratinjau foto profil', 'Foto profil yang akan tampil di papan skor dan forum.'],
    'les-go': ['Tombol', 'Mulai tes uji coba materi', 'Memulai tes singkat untuk menguji pemahamanmu pada materi ini.'],
    'les-more': ['Tombol', 'Tampilkan contoh lain', 'Menampilkan contoh soal tambahan beserta pembahasannya.'],
    'gz-formula': ['Bagian lipat', 'Kartu rumus cepat', 'Ringkasan rumus penting materi ini. Klik untuk membuka atau menutup.'],
    'modal-ok': ['Tombol', 'Mengerti', 'Menutup atau menyetujui pesan yang sedang tampil.'],
    'modal-cancel': ['Tombol', 'Batal', 'Menutup pesan tanpa melakukan apa pun.'],
    'btn-next': ['Tombol', 'Soal berikutnya', 'Pindah ke soal berikutnya.'],
    'btn-prev': ['Tombol', 'Soal sebelumnya', 'Kembali ke soal sebelumnya.'],
    'btn-skip': ['Tombol', 'Lewati soal', 'Melewati soal ini untuk dikerjakan nanti.'],
    'answer-options-container': ['Bagian', 'Pilihan jawaban', 'Pilih salah satu jawaban yang menurutmu benar.'],
    'question-text-box': ['Bagian', 'Teks soal', 'Soal yang sedang dikerjakan.'],
    'q-counter': ['Bagian', 'Nomor soal', 'Menunjukkan nomor soal yang sedang dikerjakan.'],
    'q-topic-badge': ['Bagian', 'Topik soal', 'Menunjukkan topik dari soal ini.'],
    'test-timer': ['Bagian', 'Pengatur waktu', 'Sisa waktu tes. Saat habis, tes otomatis selesai.']
  };
  var BYHEAD = {
    'profil': 'Bagian profil: username, foto, dan mata pelajaran utama.',
    'notifikasi': 'Bagian pengingat belajar dan izin notifikasi.',
    'tema': 'Memilih tampilan GEALDO: Awan atau Sketsa.',
    'bahasa': 'Mengganti bahasa antarmuka antara Indonesia dan English.',
    'suara': 'Bagian pengaturan bunyi saat menjawab soal.',
    'data': 'Mengunduh atau mengatur ulang data belajarmu.',
    'keluar akun': 'Keluar dari akun Google di perangkat ini.',
    'admin': 'Bagian khusus admin.',
    'jelajah interaktif': 'Fitur yang sedang kamu pakai: keterangan fungsi tiap elemen, lengkap dengan suara.',
    'pengaturan': 'Halaman untuk mengatur GEALDO sesuai kebutuhanmu.',
    'papan skor tka': 'Peringkat siswa berprestasi. Kamu bisa memberi like.',
    'perangkum pdf': 'Alat untuk merangkum materi dari PDF atau teks.',
    'saran & kritik': 'Tempat mengirim masukan untuk GEALDO.',
    'masukan pengguna': 'Daftar masukan dari pengguna lain.',
    'mode latihan soal': 'Pusat latihan soal TKA.',
    'materi pembelajaran tka smp': 'Daftar materi sesuai kisi-kisi TKA SMP.',
    'matematika': 'Kelompok materi Matematika.',
    'keunggulan gealdo': 'Tiga keunggulan utama GEALDO.',
    'grafik akurasi': 'Grafik perkembangan akurasi jawabanmu.',
    'ringkasan hasil': 'Ringkasan hasil latihan dan tes terakhirmu.',
    'mulai perjalanan belajarmu': 'Formulir singkat sebelum memulai tes diagnostik.',
    'tim di balik gealdo': 'Perkenalan para pembuat GEALDO.',
    'latih kemampuanmu di gealdo': 'Judul utama beranda. Dari sini kamu memulai latihan.',
    'kesalahan yang sering terjadi': 'Daftar kesalahan umum pada materi ini agar kamu bisa menghindarinya.',
    'konsep inti': 'Inti konsep materi yang perlu dipahami.',
    'contoh soal & pembahasan': 'Contoh soal lengkap dengan pembahasan langkah demi langkah.'
  };
  var BYTEXT = {
    'latih kemampuanmu': ['Tombol', 'Latih Kemampuanmu', 'Memulai pendaftaran singkat berisi nama panggilan dan mata pelajaran, lalu tes diagnostik.'],
    'rangkum dokumen': ['Tombol', 'Rangkum Dokumen', 'Merangkum berkas atau teks yang kamu isi menjadi poin-poin inti.'],
    'lihat materi': ['Tombol', 'Lihat Materi', 'Membuka daftar materi pembelajaran.'],
    'tentang web ini': ['Bagian lipat', 'Tentang Web Ini', 'Klik untuk membuka info Tentang, Privasi, dan Developer.'],
    'tentang': ['Tombol', 'Tentang', 'Membuka penjelasan singkat tentang GEALDO.'],
    'privasi': ['Tombol', 'Privasi', 'Menampilkan kebijakan privasi: bagaimana datamu disimpan.'],
    'info': ['Tautan', 'Info', 'Membuka saluran informasi GEALDO di tab baru.'],
    'tentang developer': ['Tombol', 'Tentang Developer', 'Memunculkan ucapan terima kasih dari para developer.'],
    'indonesia': ['Tombol', 'Bahasa Indonesia', 'Mengganti bahasa antarmuka ke Bahasa Indonesia.'],
    'english': ['Tombol', 'English', 'Mengganti bahasa antarmuka ke bahasa Inggris.'],
    'tutup notifikasi': ['Tombol', 'Tutup notifikasi', 'Menutup pesan notifikasi di bagian atas layar.'],
    'kembali ke daftar materi': ['Tombol', 'Kembali ke Daftar Materi', 'Kembali ke halaman daftar materi.'],
    'lewati ke konten': ['Tautan', 'Lewati ke konten', 'Tautan aksesibilitas: langsung lompat ke isi halaman bagi pengguna keyboard dan pembaca layar.']
  };
  var BYCLICK = [
    [/toggleNavDrawer/, function () { return ['Tombol', 'Menu Fitur', 'Membuka bilah samping berisi seluruh fitur GEALDO.']; }],
    [/router\.navigate\('landing'\)/, function () { return ['Logo', 'Logo GEALDO', 'Klik logo untuk kembali ke beranda dari halaman mana pun.']; }],
    [/router\.navigate\('onboarding'\)/, function () { return ['Tombol', 'Latih Kemampuanmu', 'Memulai pendaftaran singkat berisi nama panggilan dan mata pelajaran, lalu tes diagnostik.']; }],
    [/openTopicInAi\('([^']*)',\s*'([^']*)'/, function (m) { return ['Tombol', 'Buka Materi dan Contoh Soal', 'Membuka penjelasan konsep, contoh soal dengan pembahasan, lalu tes uji coba untuk topik ' + m[2] + '.']; }],
    [/gzGame\('flash'\)/, function () { return ['Tombol', 'Flashcard', 'Game kartu balik untuk menghafal rumus. Pilih topik, balik kartu, lalu tandai hafal atau belum.']; }],
    [/gzGame\('rumus'\)/, function () { return ['Tombol', 'Susun Rumus', 'Game menyusun potongan rumus ke urutan yang benar. Ada petunjuk, poin, dan streak.']; }],
    [/gzSumDiagram/, function () { return ['Tombol', 'Ubah menjadi Diagram', 'Mengubah hasil rangkuman menjadi diagram konsep bercabang yang bisa diunduh sebagai gambar.']; }],
    [/startPracticeSession/, function () { return ['Tombol', 'Mulai Latihan Sekarang', 'Memulai sesi latihan sesuai mata pelajaran yang dipilih.']; }],
    [/kind:\s*'spaced'/, function () { return ['Tombol', 'Pengulangan berjarak', 'Mengulang soal yang pernah salah pada hari ke-1, 3, dan 7 supaya ingatan lebih kuat.']; }],
    [/kind:\s*'simulation'/, function () { return ['Tombol', 'Simulasi TKA penuh', 'Latihan berisi semua topik dengan komposisi tetap, seperti tes sungguhan.']; }],
    [/kind:\s*'mistakes'/, function () { return ['Tombol', 'Ulangi soal yang salah', 'Mengerjakan ulang soal-soal yang sebelumnya kamu jawab salah.']; }],
    [/router\.navigate\('test'/, function () { return ['Tombol', 'Mulai Tes Diagnostik', 'Memulai tes 70 menit untuk memetakan topik yang sudah dan belum kamu kuasai.']; }],
    [/router\.navigate\('practice'\)/, function () { return ['Tombol', 'Latihan Mandiri', 'Membuka halaman latihan soal.']; }],
    [/openResultsPanel/, function () { return ['Tombol', 'Lihat Hasil Hari Ini', 'Membuka panel hasil latihan dan tes yang kamu kerjakan hari ini.']; }],
    [/setFbSort\('new'\)/, function () { return ['Tombol', 'Terbaru', 'Mengurutkan masukan dari yang paling baru.']; }],
    [/setFbSort\('top'\)/, function () { return ['Tombol', 'Paling Berguna', 'Mengurutkan masukan dari suara terbanyak.']; }],
    [/doSignIn/, function () { return ['Tombol', 'Masuk dengan Google', 'Masuk memakai akun Google agar progres, username, dan fitur komunitas aktif.']; }],
    [/alertModal\('Kebijakan Privasi'/, function () { return ['Tombol', 'Privasi', 'Menampilkan kebijakan privasi: bagaimana datamu disimpan.']; }],
    [/router\.navigate\('about'\)/, function () { return ['Tombol', 'Tentang', 'Membuka penjelasan singkat tentang GEALDO.']; }],
    [/triggerThanksEasterEgg/, function () { return ['Tombol', 'Tentang Developer', 'Memunculkan ucapan terima kasih dari para developer.']; }],
    [/summarizePdfText/, function () { return ['Tombol', 'Buat Ringkasan', 'Membuat ringkasan dari berkas atau teks yang kamu isi.']; }],
    [/router\.navigate\('modules'\)/, function () { return ['Tombol', 'Lihat Materi', 'Membuka daftar materi pembelajaran.']; }]
  ];
  var PAGES = [
    { v: 'landing', n: 'Beranda', intro: 'Ini beranda GEALDO. Dari sini kamu memulai latihan atau membuka materi.' },
    { v: 'modules', n: 'Materi', intro: 'Halaman materi. Ada game Flashcard dan Susun Rumus, lalu sepuluh topik Matematika SMP.' },
    { v: 'lesson', n: 'Detail Materi', p: { subject: 'Matematika', topic: 'Bilangan Real' }, intro: 'Ini halaman satu materi: penjelasan dari nol, konsep inti, contoh, dan latihan.' },
    { v: 'practice', n: 'Latihan', intro: 'Pusat latihan soal, ditambah game Flashcard dan Susun Rumus.' },
    { v: 'leaderboard', n: 'Papan Skor', intro: 'Papan skor. Siswa berprestasi diperingkat di sini.' },
    { v: 'pdfsummarizer', n: 'Perangkum PDF', intro: 'Perangkum PDF. Unggah materi, rangkum, lalu ubah jadi diagram.' },
    { v: 'chat', n: 'Forum', intro: 'Forum diskusi untuk bertanya dan belajar bareng teman.' },
    { v: 'feedback', n: 'Saran', intro: 'Halaman saran dan kritik. Masukanmu membantu GEALDO jadi lebih baik.' },
    { v: 'dashboard', n: 'Dashboard', intro: 'Dashboard. Semua perkembangan belajarmu terangkum di sini.' },
    { v: 'settings', n: 'Pengaturan', intro: 'Pengaturan. Atur profil, notifikasi, tema, bahasa, suara, dan data belajar.' },
    { v: 'developers', n: 'Developer', intro: 'Halaman tim developer di balik GEALDO.' },
    { v: 'about', n: 'Tentang', intro: 'Penjelasan singkat tentang GEALDO dan fitur-fiturnya.' },
    { v: 'onboarding', n: 'Mulai', intro: 'Halaman pendaftaran singkat sebelum tes diagnostik.' }
  ];

  /* ---------- menerangkan sebuah elemen ---------- */
  var CARD_RE = /\b(card-3d|rounded-2xl|rounded-xl|rounded-3xl)\b/;
  function isCardClass(e) {
    if (!e || !/^(DIV|SECTION|ARTICLE|LI|DETAILS|ASIDE)$/.test(e.tagName)) return false;
    var c = cls(e);
    return /\bcard-3d\b/.test(c) || (CARD_RE.test(c) && /\b(border|shadow|bg-white)/.test(c));
  }
  function headingOf(e) { var h = e.querySelector('h1,h2,h3,h4,summary,strong,b'); return h ? txt(h) : ''; }
  function labelOf(e) {
    var lb = e.closest && e.closest('label');
    if (!lb && e.id) lb = D.querySelector('label[for="' + e.id + '"]');
    if (!lb) { var p = e.parentElement; if (p) { var pl = p.querySelector('label'); if (pl && !pl.contains(e)) lb = pl; } }
    if (!lb) {
      var prev = e.previousElementSibling;
      if (prev && prev.tagName === 'LABEL') lb = prev;
    }
    if (!lb) return '';
    var sp = lb.querySelector('span');
    return cut(txt(sp || lb), 60);
  }
  function twoLine(e) {
    /* tombol/kartu dengan dua baris teks: baris pertama = judul, baris kedua = keterangan */
    var kids = [];
    $$('span,p,b,strong,h3,h4,div', e).forEach(function (k) {
      if (k.children.length === 0 || (k.children.length === 1 && k.firstElementChild.tagName === 'I')) {
        var t = txt(k); if (t && kids.indexOf(t) < 0) kids.push(t);
      }
    });
    return kids;
  }
  function mk(a, extra) { return { kind: a[0], title: cut(a[1], 64), desc: cut(a[2] + (extra ? ' ' + extra : ''), 230) }; }

  function explainCard(e) {
    var head = headingOf(e), ps = $$('p', e).map(txt).filter(Boolean), kids = twoLine(e);
    var title = head || (kids[0] || '');
    var desc = ps[0] || (kids.length > 1 ? kids.filter(function (k) { return k !== title; }).slice(0, 2).join('. ') : '');
    var hk = head && BYHEAD[head.toLowerCase()];
    if (hk) desc = hk;
    var btn = e.querySelector('button,a[href]');
    var extra = '';
    if (btn) {
      var bi = explainLeaf(btn);
      if (bi && bi.title && bi.title.toLowerCase() !== title.toLowerCase()) extra = 'Tombolnya: ' + bi.title + '. ' + bi.desc;
    }
    if (!title && !desc) return null;
    if (!desc) desc = 'Bagian ini berisi ' + cut(txt(e), 100) + '.';
    return { kind: 'Kartu', title: cut(title || 'Kartu', 64), desc: cut(desc + (extra ? ' ' + extra : ''), 260), card: true };
  }

  function explainLeaf(e) {
    var id = e.id, nav = e.getAttribute && e.getAttribute('data-nav'), oc = (e.getAttribute && e.getAttribute('onclick')) || '', t = txt(e), tl = t.toLowerCase(), tag = e.tagName, r;
    if (id && BYID[id]) return mk(BYID[id]);
    if (nav && BYNAV[nav]) return mk(BYNAV[nav]);
    var al = (e.getAttribute && e.getAttribute('aria-label')) || '';
    if (/^gealdo, ke beranda/i.test(al)) return mk(['Logo', 'Logo GEALDO', 'Klik logo untuk kembali ke beranda dari halaman mana pun.']);
    if (e.hasAttribute && e.hasAttribute('data-lang')) return mk(BYTEXT[tl] || ['Tombol', t, 'Mengganti bahasa antarmuka.']);
    for (var i = 0; i < BYCLICK.length; i++) { r = oc.match(BYCLICK[i][0]); if (r) return mk(BYCLICK[i][1](r)); }
    if (BYTEXT[tl]) return mk(BYTEXT[tl]);
    if (/^H[1-6]$/.test(tag)) {
      var hd = BYHEAD[tl];
      return { kind: tag === 'H1' ? 'Judul halaman' : 'Judul bagian', title: cut(t, 64), desc: hd || (tag === 'H1' ? 'Judul utama halaman ini. Semua bagian di bawahnya berkaitan dengan topik ini.' : 'Judul bagian. Isinya ada tepat di bawah judul ini.') };
    }
    if (tag === 'SUMMARY') return { kind: 'Bagian lipat', title: cut(t, 64), desc: 'Klik untuk membuka atau menutup isinya.' };
    if (tag === 'DETAILS') { var sm = e.querySelector('summary'); return { kind: 'Bagian lipat', title: cut(txt(sm) || t, 64), desc: 'Bagian yang bisa dibuka dan ditutup untuk melihat isinya.' }; }
    if (tag === 'INPUT') {
      var ty = (e.type || 'text').toLowerCase(), lb = labelOf(e) || e.placeholder || al;
      if (ty === 'checkbox' || ty === 'radio') {
        var lab = e.closest('label'), sps = lab ? $$('span', lab).map(txt).filter(function (x) { return x; }) : [];
        return { kind: 'Saklar', title: cut(sps[0] || lb || 'Pilihan', 64), desc: cut((sps[1] ? sps[1] + ' ' : '') + 'Klik untuk menyalakan atau mematikan. Saat ini ' + (e.checked ? 'aktif.' : 'nonaktif.'), 230) };
      }
      if (ty === 'file') return { kind: 'Unggah berkas', title: cut(lb || 'Pilih berkas', 64), desc: 'Membuka jendela pemilih berkas dari perangkatmu.' };
      return { kind: 'Kolom isian', title: cut(lb || 'Kolom isian', 64), desc: 'Ketik di sini' + (e.placeholder ? ': ' + cut(e.placeholder, 90) : '.') };
    }
    if (tag === 'TEXTAREA') return { kind: 'Kolom teks', title: cut(labelOf(e) || e.placeholder || 'Kolom teks', 64), desc: 'Tempat menulis teks yang lebih panjang.' };
    if (tag === 'SELECT') {
      var opts = $$('option', e).map(txt).filter(Boolean);
      return { kind: 'Pilihan', title: cut(labelOf(e) || 'Daftar pilihan', 64), desc: cut('Klik untuk memilih. Terpilih sekarang: ' + (e.options[e.selectedIndex] ? txt(e.options[e.selectedIndex]) : '-') + (opts.length > 1 ? '. Pilihan lain: ' + opts.filter(function (o, k) { return k !== e.selectedIndex; }).slice(0, 4).join(', ') : ''), 230) };
    }
    if (tag === 'LABEL') {
      var inp = e.querySelector('input,select,textarea');
      if (inp) return explainLeaf(inp);
    }
    if (tag === 'CANVAS' || tag === 'IMG' || tag === 'SVG') {
      return { kind: 'Gambar', title: cut(al || e.alt || 'Gambar', 64), desc: al || e.alt ? 'Elemen visual: ' + cut(al || e.alt, 100) + '.' : 'Elemen visual pelengkap tampilan.' };
    }
    if (tag === 'A') {
      var hr = e.getAttribute('href') || '';
      return { kind: 'Tautan', title: cut(t || al || 'Tautan', 64), desc: /^https?:/i.test(hr) ? 'Membuka tautan di tab baru.' : 'Tautan ke bagian lain.' };
    }
    if (tag === 'BUTTON' || e.getAttribute('role') === 'button' || oc) {
      var kids = twoLine(e), ti = e.getAttribute('title') || '';
      var title = kids[0] || t || al || ti || 'Tombol';
      var desc = kids.length > 1 ? kids.slice(1, 3).join('. ') : (ti && ti !== title ? ti : (al && al !== title ? al : ''));
      if (!desc) desc = 'Klik untuk menjalankan aksi “' + cut(title, 40) + '”.';
      return { kind: 'Tombol', title: cut(title, 64), desc: cut(desc, 230) };
    }
    return null;
  }

  function explain(e) {
    if (!e) return null;
    var r = null;
    try {
      if (isCardClass(e) && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL)$/.test(e.tagName) && !e.id) r = explainCard(e);
      if (!r) r = explainLeaf(e);
      if (!r && isCardClass(e)) r = explainCard(e);
      if (!r) {
        var t = txt(e);
        if (/^(HEADER)$/.test(e.tagName)) r = { kind: 'Bagian', title: 'Bilah atas', desc: 'Berisi logo, menu fitur, navigasi utama, tombol masuk, dan pengaturan.' };
        else if (/^(FOOTER|NAV)$/.test(e.tagName)) r = { kind: 'Bagian', title: e.tagName === 'NAV' ? 'Navigasi' : 'Kaki halaman', desc: 'Tautan tambahan dan informasi tentang GEALDO.' };
        else if (e.id && BYID[e.id]) r = mk(BYID[e.id]);
        else if (/^(SECTION|ASIDE|MAIN|ARTICLE|DIV|P|LI|SPAN)$/.test(e.tagName) && t) {
          var hd = headingOf(e);
          r = { kind: hd ? 'Bagian' : 'Teks', title: cut(hd || t, 56), desc: hd ? (BYHEAD[hd.toLowerCase()] || cut(txt(e).replace(hd, '').trim() || 'Bagian halaman ini.', 190)) : 'Keterangan atau isi halaman ini.' };
        }
      }
    } catch (err) { r = null; }
    if (!r) return null;
    r.key = r.kind + '|' + r.title;
    return r;
  }

  /* ---------- menemukan elemen yang layak diterangkan ---------- */
  var LEAF_SEL = 'button,a[href],a[onclick],input:not([type=hidden]),select,textarea,summary,canvas,h1,h2,h3,[data-nav],[onclick],[role=button],[role=link]';
  function isUI(e) { return !!(UI && UI.root && UI.root.contains(e)) || !!(e.closest && e.closest('#gz-ag,#gz-jl-card .gz-jl-skip')); }
  function okEl(e) {
    if (!e || e.nodeType !== 1 || isUI(e)) return false;
    if (e.closest('#toast-root,#custom-modal,#gz-ag,#nav-drawer,#gz-grace-banner')) return false;
    if (/\bsr-only\b/.test(cls(e)) || e.getAttribute('aria-hidden') === 'true') return false;
    var r = e.getBoundingClientRect();
    if (r.width < 14 || r.height < 14) return false;
    var cs = W.getComputedStyle(e);
    return !(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05);
  }
  function isLeaf(e) {
    if (e.matches(LEAF_SEL)) return !(e.tagName === 'INPUT' && cls(e).indexOf('sr-only') > -1);
    if (e.tagName === 'LABEL' && e.querySelector('input[type=checkbox],input[type=radio]')) return true;
    return false;
  }
  function smallCard(e) {
    if (!isCardClass(e)) return false;
    var r = e.getBoundingClientRect();
    if (r.height > W.innerHeight * .55 || txt(e).length > 700) return false;
    if (e.querySelectorAll('button,a[href],input,select,textarea').length > 2) return false;
    var nested = $$('div,section,article', e).some(function (x) { return isCardClass(x) && x.getBoundingClientRect().height > 30; });
    return !nested;
  }
  function collect(root, opt) {
    opt = opt || {};
    var out = [];
    (function walk(n) {
      for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
        if (!okEl(c)) continue;
        if (opt.noFooter && isFooter(c)) continue;
        if (isLeaf(c)) { out.push(c); continue; }
        if (smallCard(c)) { out.push(c); continue; }
        walk(c);
      }
    })(root);
    return out;
  }
  function isFooter(e) {
    var d = e.closest('details');
    if (d && /tentang web ini/i.test(txt(d.querySelector('summary')))) return true;
    return !!e.closest('footer');
  }
  function qualifies(e) {
    if (isLeaf(e)) return true;
    if (isCardClass(e)) { var r = e.getBoundingClientRect(); return r.width >= 60 && r.height >= 30 && txt(e).length > 0; }
    return /^(HEADER|FOOTER|NAV|SECTION|DETAILS|ASIDE)$/.test(e.tagName) && txt(e).length > 0;
  }
  function findTarget(n) {
    var e = n && n.nodeType === 1 ? n : (n && n.parentElement), depth = 0, firstText = null;
    while (e && e !== D.body && e !== D.documentElement && depth < 9) {
      if (isUI(e)) return null;
      if (e.id === 'app-root' || e.id === 'nav-drawer') break;
      if (qualifies(e)) return e;
      if (!firstText && /^(P|LI|SPAN|DIV|TD|TH|B|STRONG|EM|I)$/.test(e.tagName) && txt(e).length > 18 && e.children.length < 4) firstText = e;
      e = e.parentElement; depth++;
    }
    return firstText;
  }

  /* ---------- UI ---------- */
  var IC = {
    cursor: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3l6.6 17.6 2.6-7.4 7.4-2.6L4 3z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5v14l9-7-9-7zm10 0h2.5v14H16z"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5v14l8-7-8-7zm8 0v14l8-7-8-7z"/></svg>',
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var ARROW = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 3l7.2 19.2 2.9-8.1 8.1-2.9L3 3z"/></svg>';
  var AG_DEF = [{ n: 'Nova', c: '#2F5BA3' }, { n: 'Pixel', c: '#2F5BA3' }, { n: 'Bolt', c: '#f59e0b' }, { n: 'Mira', c: '#10b981' }];

  function build() {
    if (UI) return;
    var root = el('div'); root.id = 'gz-jl'; root.className = 'hover';
    root.setAttribute('aria-live', 'polite');
    var shield = el('div', 'jl-shield', root);
    var ring = el('div', 'jl-ring', root);
    var tip = el('div', 'jl-tip', root);
    tip.innerHTML = '<span class="k"><i></i><span class="kk"></span></span><div class="t"></div><div class="d"></div>';
    var panel = el('div', 'jl-panel', root);
    panel.innerHTML =
      '<div class="jl-top"><span class="jl-badge">' + IC.compass + 'Jelajah</span>' +
      '<span class="jl-seg"><button type="button" data-m="hover">Jelajah Sendiri</button><button type="button" data-m="tour">Tur Agent</button></span><span class="jl-sp"></span>' +
      '<button type="button" class="jl-btn" data-a="voice" title="Suara dan efek bunyi"></button>' +
      '<button type="button" class="jl-btn tour" data-a="pause" title="Jeda / lanjut (Spasi)"></button>' +
      '<button type="button" class="jl-btn tour" data-a="skip" title="Elemen berikutnya (panah kanan)"></button>' +
      '<button type="button" class="jl-btn tour" data-a="nextpage" title="Halaman berikutnya"></button>' +
      '<button type="button" class="jl-btn" data-a="min" title="Ciutkan / lebarkan panel"></button>' +
      '<button type="button" class="jl-btn x" data-a="exit" title="Keluar (Esc)"></button></div>' +
      '<div class="jl-title"></div><div class="jl-text"></div><div class="jl-bar"><b></b></div><div class="jl-chips"></div>';
    D.body.appendChild(root);
    UI = {
      root: root, shield: shield, ring: ring, tip: tip, panel: panel,
      kk: tip.querySelector('.kk'), tt: tip.querySelector('.t'), td: tip.querySelector('.d'),
      title: panel.querySelector('.jl-title'), text: panel.querySelector('.jl-text'), bar: panel.querySelector('.jl-bar b'), chips: panel.querySelector('.jl-chips')
    };
    panel.querySelector('[data-a=voice]').innerHTML = IC.on;
    panel.querySelector('[data-a=pause]').innerHTML = IC.pause;
    panel.querySelector('[data-a=skip]').innerHTML = IC.next;
    panel.querySelector('[data-a=nextpage]').innerHTML = IC.page;
    panel.querySelector('[data-a=exit]').innerHTML = IC.x;
    panel.querySelector('[data-a=min]').innerHTML = IC.min;
    UI.chips.innerHTML = PAGES.map(function (p, i) { return '<button type="button" class="jl-chip" data-i="' + i + '">' + p.n + '</button>'; }).join('');
    panel.addEventListener('click', onPanel);
    shield.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    shield.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    syncVoiceBtn();
    syncChips();
  }
  function syncVoiceBtn() {
    if (!UI) return;
    var b = UI.panel.querySelector('[data-a=voice]');
    b.innerHTML = S.voice ? IC.on : IC.off;
    b.classList.toggle('off', !S.voice);
    var sw = D.getElementById('gz-jl-snd'); if (sw) sw.checked = S.voice;
  }
  function syncChips() {
    if (!UI) return;
    var dl = doneList();
    $$('.jl-chip', UI.chips).forEach(function (c) {
      var i = +c.dataset.i, p = PAGES[i];
      c.classList.toggle('ok', dl.indexOf(p.v) > -1);
      c.classList.toggle('now', S.mode === 'tour' ? i === S.i : p.v === view());
    });
  }
  function setPanel(title, text, pct) {
    if (!UI) return;
    if (title != null) UI.title.textContent = title;
    if (text != null) UI.text.textContent = text;
    if (pct != null) UI.bar.style.width = clamp(pct, 0, 100) + '%';
  }
  function onPanel(e) {
    var b = e.target.closest('button'); if (!b) return;
    sfx('tick');
    if (b.dataset.m) return setMode(b.dataset.m);
    if (b.classList.contains('jl-chip')) return gotoPage(+b.dataset.i);
    var a = b.dataset.a;
    if (a === 'exit') stop();
    else if (a === 'min') UI.panel.classList.toggle('min');
    else if (a === 'voice') setVoice(!S.voice);
    else if (a === 'pause') togglePause();
    else if (a === 'skip') { S.skip = true; stopSpeech(); }
    else if (a === 'nextpage') { if (S.mode === 'tour') startTour(S.i + 1); }
  }
  function setVoice(v) {
    S.voice = !!v; lsSet(LS_VOICE, v ? '1' : '0');
    if (!v) stopSpeech();
    syncVoiceBtn();
  }
  function togglePause() {
    S.paused = !S.paused;
    if (UI) UI.panel.querySelector('[data-a=pause]').innerHTML = S.paused ? IC.play : IC.pause;
    if (TTS.ok) { try { S.paused ? W.speechSynthesis.pause() : W.speechSynthesis.resume(); } catch (e) { } }
  }

  /* ---------- cincin sorot + kartu keterangan ---------- */
  function placeTip(px, py) {
    if (!UI || !cur.el) return;
    var r = cur.el.getBoundingClientRect(), tw = UI.tip.offsetWidth || 320, th = UI.tip.offsetHeight || 90;
    var vw = W.innerWidth, vh = W.innerHeight, lim = UI.panel.getBoundingClientRect().top - 8, top0 = 72;
    var cx = px != null ? px : r.left + r.width / 2;
    var x = clamp(cx - tw / 2, 10, vw - tw - 10), y;
    if (r.bottom + 12 + th <= lim) y = r.bottom + 12;
    else if (r.top - th - 12 >= top0) y = r.top - th - 12;
    else { var cy = py != null ? py : r.top + r.height / 2; y = cy + 20 + th <= lim ? cy + 20 : cy - th - 20; }
    y = clamp(y, 8, Math.max(8, lim - th));
    UI.tip.style.left = x + 'px'; UI.tip.style.top = y + 'px';
  }
  function markSeen(t) {
    if (!t) return;
    seen.add(t); t.classList.add('gz-jl-seen');
    var small = isCardClass(t) && t.getBoundingClientRect().height < W.innerHeight * .5;
    P.blocks.forEach(function (b) { if (b === t || b.contains(t) || (small && t.contains(b))) { seen.add(b); b.classList.add('gz-jl-seen'); } });
  }
  function showTarget(t, info, px, py) {
    cur.el = t;
    UI.kk.textContent = info.kind; UI.tt.textContent = info.title; UI.td.textContent = info.desc;
    UI.tip.classList.add('show'); UI.ring.classList.add('show');
    placeTip(px, py);
  }
  function hideTarget() {
    cur.el = null; clearTimeout(speechT);
    if (UI) { UI.tip.classList.remove('show'); UI.ring.classList.remove('show'); }
  }
  function syncRing() {
    if (!UI || !cur.el) return;
    if (!cur.el.isConnected) { hideTarget(); return; }
    var r = cur.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > W.innerHeight) { UI.ring.style.opacity = 0; return; }
    UI.ring.style.opacity = '';
    UI.ring.style.transform = 'translate(' + (r.left - 4) + 'px,' + (r.top - 4) + 'px)';
    UI.ring.style.width = (r.width + 8) + 'px'; UI.ring.style.height = (r.height + 8) + 'px';
  }

  /* ---------- progres per halaman ---------- */
  function refreshBlocks() {
    var root = D.getElementById('app-root'); if (!root) return;
    P.view = view(); P.dirty = false; P.at = Date.now();
    P.blocks = collect(root, { noFooter: false });
    updateProgress();
  }
  function updateProgress() {
    if (!UI || S.mode !== 'hover') return;
    var total = P.blocks.length, n = P.blocks.filter(function (b) { return seen.has(b); }).length;
    var pg = null; PAGES.forEach(function (p) { if (p.v === P.view) pg = p; });
    var dl = doneList();
    if (pg && total && n >= Math.ceil(total * .75) && dl.indexOf(pg.v) < 0) { markDone(pg.v); sfx('done'); }
    dl = doneList();
    var tot = dl.length;
    setPanel('Jelajah Sendiri' + (pg ? ' · ' + pg.n : ''),
      'Arahkan kursor (atau sentuh) elemen apa saja untuk mendengar fungsinya. Klik dinonaktifkan sementara. Halaman ini: ' + n + ' dari ' + total + ' elemen. Halaman tuntas: ' + tot + ' dari ' + PAGES.length + '.',
      total ? n / total * 100 : 0);
    syncChips();
  }

  /* ---------- mode hover ---------- */
  function showFor(t, x, y, immediate) {
    var info = explain(t);
    if (!info) { hideTarget(); return; }
    showTarget(t, info, x, y);
    markSeen(t); sfx('tick');
    clearTimeout(speechT);
    var text = info.title + '. ' + info.desc;
    speechT = setTimeout(function () { if (S.on && S.mode === 'hover' && cur.el === t) speak(text); }, immediate ? 0 : 380);
    updateProgress();
  }
  function onMove(e) {
    if (!S.on) return;
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (S.mode !== 'hover') return;
    lastEv = e;
    if (!hoverRaf) hoverRaf = requestAnimationFrame(doHover);
  }
  function doHover() {
    hoverRaf = 0;
    if (!S.on || S.mode !== 'hover' || !lastEv) return;
    var n = D.elementFromPoint(lastEv.clientX, lastEv.clientY);
    if (!n || (UI && UI.root.contains(n))) return;
    if (P.dirty || view() !== P.view) refreshBlocks();
    var t = findTarget(n);
    if (!t) { if (cur.el) { hideTarget(); stopSpeech(); } return; }
    if (t === cur.el) { placeTip(lastEv.clientX, lastEv.clientY); return; }
    showFor(t, lastEv.clientX, lastEv.clientY, false);
  }
  function onDown(e) {
    if (!S.on || S.mode !== 'hover' || e.pointerType === 'mouse') return;
    if (UI.root.contains(e.target)) return;
    var t = findTarget(e.target);
    if (t) showFor(t, e.clientX, e.clientY, true);
  }
  function onFocus(e) {
    if (!S.on || S.mode !== 'hover' || UI.root.contains(e.target)) return;
    var t = findTarget(e.target);
    if (t) showFor(t, null, null, false);
  }
  function onClickBlock(e) {
    if (!S.on || (UI && UI.root.contains(e.target))) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (S.mode === 'hover') { var t = findTarget(e.target); if (t) showFor(t, e.clientX, e.clientY, true); }
  }
  function onKey(e) {
    if (!S.on) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); return; }
    if (UI && UI.root.contains(e.target)) return;
    if (S.mode === 'tour') {
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); togglePause(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); S.skip = true; stopSpeech(); }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); }
  }

  /* ---------- kursor agent (gaya guhu: banyak kursor, bekerja paralel) ---------- */
  function makeAgents() {
    if (agents.length) return;
    agents = AG_DEF.map(function (d, i) {
      var a = el('div', 'jl-ag', UI.root);
      a.style.setProperty('--c', d.c);
      a.innerHTML = ARROW + '<div class="chip"></div>';
      var g = el('div', 'jl-guide', UI.root); g.style.setProperty('--c', d.c);
      var o = { i: i, name: d.n, color: d.c, el: a, g: g, chip: a.querySelector('.chip'), x: scrollX + innerWidth + 40, y: scrollY + innerHeight * .5 + i * 30, mode: 'follow', tw: null, carry: null, wake: null, k: 0, rate: 3.2 + i * .9, gd: null };
      a.classList.add('show');
      agentSay(o, '');
      return o;
    });
  }
  function agentSay(a, t) { a.chip.innerHTML = '<b>' + a.name + '</b>' + (t ? ' · ' + t : ''); }
  function click(a) {
    a.el.classList.remove('press'); void a.el.offsetWidth; a.el.classList.add('press');
    setTimeout(function () { a.el.classList.remove('press'); }, 300);
    var r = el('div', 'jl-rip', UI.root); r.style.setProperty('--c', a.color);
    r.style.left = (a.x - scrollX) + 'px'; r.style.top = (a.y - scrollY) + 'px';
    setTimeout(function () { r.remove(); }, 650);
  }
  function moveTo(a, x, y, ms, fn) {
    return new Promise(function (res) {
      if (a.tw) a.tw.res();
      a.tw = { x0: a.x, y0: a.y, x1: x, y1: y, t: 0, ms: Math.max(80, reduce ? ms * .4 : ms), fn: fn || ease.io, res: res };
    });
  }
  function abortTweens() {
    agents.forEach(function (a) {
      if (a.tw) { var r = a.tw.res; a.tw = null; r(); }
      a.carry = null; a.gd = null; a.g.classList.remove('show');
    });
  }
  function parkPoint(a, r) {
    var pts = [[r.left - 8, r.top - 8], [r.right + 2, r.top - 8], [r.right + 2, r.bottom + 2], [r.left - 8, r.bottom + 2]];
    var p = pts[a.i % 4];
    return [clamp(p[0], 6, W.innerWidth - 30), clamp(p[1], 70, W.innerHeight - 40)];
  }
  function frame(now) {
    if (!S.on) { frameId = 0; return; }
    var dt = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
    var sx = W.scrollX, sy = W.scrollY;
    agents.forEach(function (a) {
      if (a.tw) {
        if (!S.paused) a.tw.t += dt * 1000;
        var p = Math.min(1, a.tw.t / a.tw.ms), k = a.tw.fn(p);
        a.x = a.tw.x0 + (a.tw.x1 - a.tw.x0) * k; a.y = a.tw.y0 + (a.tw.y1 - a.tw.y0) * k; a.k = k;
        if (p >= 1) { var r = a.tw.res; a.tw = null; r(); }
      } else if (!S.paused) {
        var tx = a.x, ty = a.y;
        if (a.mode === 'follow') {
          var ang = now / 1000 * .6 + a.i * (Math.PI * 2 / agents.length), rad = 46 + (a.i % 2) * 22;
          tx = mouse.x + sx + Math.cos(ang) * rad; ty = mouse.y + sy + Math.sin(ang) * rad;
        } else if (a.mode === 'park' && cur.el && cur.el.isConnected) {
          var pp = parkPoint(a, cur.el.getBoundingClientRect()); tx = pp[0] + sx; ty = pp[1] + sy;
        }
        var f = 1 - Math.exp(-dt * a.rate);
        a.x += (tx - a.x) * f; a.y += (ty - a.y) * f;
      }
      if (a.carry && !a.carry.dead) {
        var c = a.carry;
        c.el.style.translate = (a.x - c.gx) + 'px ' + (a.y - c.gy) + 'px';
        c.el.style.rotate = (c.rot * (1 - a.k)) + 'deg';
      }
      if (a.gd) {
        a.g.style.transform = 'translate(' + (a.gd.x - sx) + 'px,' + (a.gd.y - sy) + 'px)';
      }
      a.el.style.transform = 'translate(' + (a.x - sx) + 'px,' + (a.y - sy) + 'px)';
    });
    syncRing();
    if (S.mode === 'hover' && P.dirty && Date.now() - P.at > 500) refreshBlocks();
    frameId = requestAnimationFrame(frame);
  }

  /* ---------- tur otomatis: sebar → agent menyusun → menjelaskan ---------- */
  var tourBlocks = [], chromeSeen = false;
  function docRect(e) { var r = e.getBoundingClientRect(); return { x: r.left + W.scrollX, y: r.top + W.scrollY, w: r.width, h: r.height }; }
  function makeBlock(e, arrange, label) {
    var r = docRect(e), info = explain(e) || { kind: 'Elemen', title: label || 'Elemen', desc: 'Bagian dari halaman ini.' };
    var b = { el: e, arrange: arrange, info: info, state: 'pending', x: r.x, y: r.y, w: r.w, h: r.h, dx: 0, dy: 0, rot: 0, saved: null, dead: false, label: info.title };
    b.gx = r.x + Math.min(r.w / 2, 150); b.gy = r.y + Math.min(r.h / 2, 60);
    return b;
  }
  function sampleGroups(list) {
    /* kartu serupa (satu induk, satu kelas) dibatasi 3; sisanya disebut di akhir */
    var groups = [], out = [];
    list.forEach(function (e) {
      if (!isCardClass(e)) { out.push({ e: e }); return; }
      var key = e.parentElement, g = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].p === key && groups[i].c === cls(e)) { g = groups[i]; break; }
      if (!g) { g = { p: key, c: cls(e), n: 0 }; groups.push(g); }
      g.n++;
      if (g.n <= 3) out.push({ e: e, g: g });
    });
    return out.map(function (o) { if (o.g && o.g.n > 3) { o.more = o.g.n - 3; } return o; });
  }
  function scatter(b) {
    var e = b.el, big = b.w > W.innerWidth * .6 || b.h > W.innerHeight * .45, sp = Math.min(280, W.innerWidth * .25);
    b.dx = big ? rnd(-50, 50) : (Math.random() < .5 ? -1 : 1) * rnd(80, sp);
    b.dy = big ? rnd(30, 80) * (Math.random() < .5 ? -1 : 1) : rnd(-140, 140);
    if (b.chrome) b.dy = rnd(90, 230);
    b.dx = clamp(b.gx + b.dx, 30, W.innerWidth - 30) - b.gx;
    b.dy = Math.max(b.gy + b.dy, 90) - b.gy;
    b.rot = big ? rnd(-1.5, 1.5) : rnd(-9, 9);
    b.saved = { t: e.style.translate, r: e.style.rotate, o: e.style.opacity, tr: e.style.transition };
    e.style.transition = 'none';
    e.style.translate = b.dx + 'px ' + b.dy + 'px';
    e.style.rotate = b.rot + 'deg';
    e.style.opacity = '0';
    b.p = new Promise(function (res) { b.res = res; });
  }
  function restore(b) {
    var e = b.el;
    if (!e || !b.saved) { if (b.res) b.res(); return; }
    e.style.transition = 'none'; e.style.translate = '0 0'; e.style.rotate = '0deg'; e.style.opacity = '1';
    var s = b.saved; b.saved = null;
    requestAnimationFrame(function () { e.style.translate = s.t; e.style.rotate = s.r; e.style.opacity = s.o; e.style.transition = s.tr; });
    if (b.res) b.res();
  }
  function cleanupPage() {
    Q.length = 0;
    abortTweens();
    tourBlocks.forEach(function (b) { b.dead = true; restore(b); });
    tourBlocks = [];
    hideTarget();
    wakeAll();
  }
  function wakeAll() { agents.forEach(function (a) { if (a.wake) a.wake(); }); }
  function inView(b) { var t = b.y - W.scrollY; return t < W.innerHeight * .92 && t + b.h > 60; }
  function scanQueue() {
    var add = false;
    tourBlocks.forEach(function (b) {
      if (b.arrange && b.state === 'pending' && inView(b)) {
        b.state = 'queued'; b.el.style.transition = 'opacity .3s'; b.el.style.opacity = '.45'; Q.push(b); add = true;
      }
    });
    if (add) { Q.sort(function (p, q) { return tourBlocks.indexOf(p) - tourBlocks.indexOf(q); }); wakeAll(); }
  }
  function prioritize(b) {
    if (!b.arrange) return;
    if (b.state === 'pending') { b.state = 'queued'; b.el.style.transition = 'opacity .3s'; b.el.style.opacity = '.45'; Q.unshift(b); wakeAll(); }
    else if (b.state === 'queued') { var i = Q.indexOf(b); if (i > 0) { Q.splice(i, 1); Q.unshift(b); } }
  }
  async function doItem(a, b, tok) {
    if (!alive(tok) || b.dead || !b.el.isConnected) { if (b.res) b.res(); b.state = 'placed'; return; }
    b.state = 'moving';
    agentSay(a, 'menyusun ' + cut(b.label, 28));
    var sx = b.gx + b.dx, sy = b.gy + b.dy, dist = Math.hypot(sx - a.x, sy - a.y);
    await moveTo(a, sx, sy, clamp(230 + dist * .25, 240, 520));
    if (!alive(tok) || b.dead) return;
    click(a); sfx('pop');
    a.gd = { x: b.x, y: b.y };
    a.g.style.width = b.w + 'px'; a.g.style.height = b.h + 'px'; a.g.classList.add('show');
    b.el.style.transition = 'opacity .2s'; b.el.style.opacity = '1';
    a.carry = b;
    await moveTo(a, b.gx, b.gy, clamp(380 + Math.hypot(b.dx, b.dy) * .25, 420, 720), ease.back);
    a.carry = null; a.gd = null; a.g.classList.remove('show');
    if (!alive(tok) || b.dead) return;
    restore(b); b.state = 'placed'; click(a); sfx('drop');
    agentSay(a, '');
  }
  async function worker(a, tok) {
    while (alive(tok)) {
      if (!Q.length) {
        a.mode = curBlock ? 'park' : 'follow';
        if (curBlock) agentSay(a, 'meninjau');
        await new Promise(function (r) { a.wake = r; });
        a.wake = null; continue;
      }
      var b = Q.shift(); a.mode = 'work';
      try { await doItem(a, b, tok); } catch (err) { try { console.warn('[Jelajah]', err); } catch (e2) { } }
    }
  }
  async function ensureVisible(b, tok) {
    if (b.chrome) return;
    if (!UI) return;
    var panelH = UI.panel.offsetHeight, vTop = W.scrollY + 90, vBot = W.scrollY + W.innerHeight - panelH - 24;
    if (b.y >= vTop && b.y + Math.min(b.h, 200) <= vBot) return;
    var docH = D.documentElement.scrollHeight;
    var target = clamp(b.y - (W.innerHeight - panelH) * .3, 0, Math.max(0, docH - W.innerHeight));
    W.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    var t0 = Date.now();
    while (alive(tok) && Math.abs(W.scrollY - target) > 3 && Date.now() - t0 < 1100) await tick(60, tok, false);
  }
  async function waitPlaced(b, tok) {
    while (alive(tok) && b.state !== 'placed' && !S.skip) await tick(60, tok, false);
    if (alive(tok) && b.state !== 'placed') { b.dead = true; restore(b); b.state = 'placed'; }
  }
  async function dwell(text, tok, minMs) {
    var done = false;
    var sp = speak(text).then(function (v) { done = true; return v; });
    var floor = tick(minMs != null ? minMs : 1200 + text.length * 26, tok, true);
    await floor;
    while (alive(tok) && !done && !S.skip && S.voice) await tick(80, tok, false);
    if (S.skip) stopSpeech();
    return sp;
  }
  async function narrate(b, tok, extra) {
    if (!UI) return;
    curBlock = b;
    var info = b.info, e = b.el;
    cur.el = e;
    showTarget(e, info, null, null);
    markSeen(e); sfx('tick');
    wakeAll(); agents.forEach(function (a) { if (a.mode !== 'work') { a.mode = 'park'; agentSay(a, 'meninjau'); } });
    await dwell(info.title + '. ' + info.desc + (extra ? ' ' + extra : ''), tok);
    if (UI) { UI.tip.classList.remove('show'); UI.ring.classList.remove('show'); }
  }
  async function waitRender(tok) {
    var t0 = Date.now();
    while (alive(tok) && Date.now() - t0 < 1800) {
      var r = D.getElementById('app-root');
      if (r && r.querySelector('h1,h2,h3,button')) break;
      await tick(80, tok, false);
    }
    await tick(650, tok, false);
  }
  async function openDrawer(open, tok) {
    var dr = D.getElementById('nav-drawer');
    if (!dr || typeof toggleNavDrawer !== 'function') return false;
    var isOpen = dr.classList.contains('pointer-events-auto');
    if (isOpen !== open) { toggleNavDrawer(); await tick(480, tok, false); }
    return true;
  }
  async function drawerVisit(tok) {
    if (!(await openDrawer(true, tok))) return;
    var items = $$('#drawer-content [data-nav]').filter(function (i) { var r = i.getBoundingClientRect(); return r.width > 10 && r.height > 10; }).slice(0, 12);
    var names = items.map(function (i) { return txt(i); }).filter(Boolean);
    S.skip = false;
    if (!UI) return;
    UI.title.textContent = 'Menu Fitur';
    var sp = speak('Menu Fitur menyimpan semua fitur.');
    for (var i = 0; i < items.length && alive(tok) && !S.skip; i++) {
      var it = items[i], inf = explain(it);
      if (!inf) continue;
      if (!UI) return;
      var b = { el: it, info: inf, arrange: false };
      curBlock = b; cur.el = it; showTarget(it, inf, null, null); markSeen(it); sfx('tick');
      agents.forEach(function (a) { a.mode = 'park'; agentSay(a, 'meninjau'); });
      await tick(550, tok, true);
    }
    S.skip = false; stopSpeech();
    if (!UI) return;
    UI.tip.classList.remove('show'); UI.ring.classList.remove('show'); cur.el = null; curBlock = null;
    await openDrawer(false, tok);
  }

  async function runPage(idx, tok) {
    var pg = PAGES[idx]; S.i = idx; syncChips();
    cleanupPage(); S.skip = false;
    setPanel('Halaman ' + (idx + 1) + ' dari ' + PAGES.length + ' · ' + pg.n, 'Membuka halaman…', idx / PAGES.length * 100);
    if (view() !== pg.v || pg.p) { try { router.navigate(pg.v, pg.p || null); } catch (e) { } }
    W.scrollTo(0, 0);
    await waitRender(tok); if (!alive(tok)) return false;
    var root = D.getElementById('app-root');
    var first = idx === 0 && !chromeSeen;
    var list = [];
    if (first) {
      var hd = D.querySelector('header');
      if (hd) collect(hd).forEach(function (e) { list.push({ e: e, chrome: true }); });
    }
    sampleGroups(collect(root, { noFooter: idx !== 0 })).forEach(function (o) { list.push(o); });
    if (list.length > 24) list = list.slice(0, 24);
    tourBlocks = list.map(function (o) { var b = makeBlock(o.e, true); b.chrome = !!o.chrome; b.more = o.more || 0; return b; });
    tourBlocks.forEach(scatter);
    makeAgents(); agents.forEach(function (a) { a.mode = 'work'; });
    agents.forEach(function (a) { worker(a, tok); });
    scanQueue();
    setPanel(null, 'Kursor agent menyusun elemen halaman, lalu menjelaskan fungsinya satu per satu.');
    curBlock = null;
    await dwell(pg.intro, tok, 900);
    if (!alive(tok)) return false;
    /* pilih 2-3 elemen inti saja untuk dijelaskan; sisanya tetap disusun agent tanpa narasi */
    var pool = tourBlocks.filter(function (b) { return !b.chrome && !/^Judul/.test(b.info.kind); });
    if (!pool.length) pool = tourBlocks.filter(function (b) { return !b.chrome; });
    var nCore = Math.min(3, pool.length);
    for (var ci = 0; ci < nCore; ci++) pool[Math.floor((ci + .5) * pool.length / nCore)].core = true;
    var chromeDone = false;
    for (var bi = 0; bi < tourBlocks.length; bi++) {
      if (!alive(tok)) return false;
      var b = tourBlocks[bi];
      if (!b.el.isConnected) continue;
      S.skip = false;
      await ensureVisible(b, tok); if (!alive(tok)) return false;
      prioritize(b); scanQueue();
      await waitPlaced(b, tok); if (!alive(tok)) return false;
      setPanel(null, 'Elemen ' + (bi + 1) + ' dari ' + tourBlocks.length, (idx + (bi + 1) / tourBlocks.length) / PAGES.length * 100);
      if (b.chrome) {
        var nextChrome = tourBlocks[bi + 1] && tourBlocks[bi + 1].chrome;
        if (!nextChrome && !chromeDone) {
          chromeDone = true; chromeSeen = true;
          var hd2 = D.querySelector('header');
          if (hd2 && UI) {
            curBlock = { el: hd2 }; cur.el = hd2;
            showTarget(hd2, { kind: 'Bagian', title: 'Bilah atas', desc: 'Berisi logo, Menu Fitur, navigasi utama, tombol masuk, dan pengaturan.' }, null, null);
            await dwell('Bilah atas. Berisi logo, Menu Fitur, navigasi utama, tombol masuk, dan pengaturan.', tok);
            if (UI) { UI.tip.classList.remove('show'); UI.ring.classList.remove('show'); }
          }
          await drawerVisit(tok); if (!alive(tok)) return false;
        }
        continue;
      }
      if (!b.core) { await tick(150, tok, true); continue; }
      S.skip = false;
      await narrate(b, tok, b.more ? 'Ada ' + b.more + ' kartu serupa lainnya.' : '');
    }
    if (first && !chromeSeen) { chromeSeen = true; await drawerVisit(tok); }
    cleanupPage();
    if (!alive(tok)) return false;
    markDone(pg.v); syncChips(); sfx('done');
    await tick(500, tok, false);
    return true;
  }
  async function startTour(from) {
    if (!S.on) return;
    var id = ++S.tourId; var tok = ++S.token;
    stopSpeech(); S.mode = 'tour'; S.paused = false; S.skip = false;
    UI.root.classList.remove('hover'); UI.root.classList.add('tour'); segSync();
    UI.panel.querySelector('[data-a=pause]').innerHTML = IC.pause;
    hideTarget(); cleanupPage(); chromeSeen = from > 0 ? true : false;
    for (var i = from || 0; i < PAGES.length; i++) {
      var t = ++S.token;
      var ok = await runPage(i, t);
      if (id !== S.tourId || !S.on) return;
      if (!ok) return;
    }
    if (id !== S.tourId || !S.on) return;
    S.token++;
    cleanupPage(); curBlock = null;
    agents.forEach(function (a) { a.mode = 'follow'; agentSay(a, ''); });
    setPanel('Tur selesai', 'Semua halaman sudah dijelajahi. Kamu bisa lanjut menjelajah sendiri atau keluar dengan tombol silang.', 100);
    sfx('done');
    await speak('Tur selesai. Semua halaman GEALDO sudah dijelajahi.');
  }

  /* ---------- kontrol utama ---------- */
  function setMode(m) {
    if (!S.on) return;
    if (m === 'tour') { startTour(0); return; }
    S.tourId++; S.token++; stopSpeech(); cleanupPage(); curBlock = null;
    S.mode = 'hover'; S.paused = false;
    UI.root.classList.remove('tour'); UI.root.classList.add('hover');
    agents.forEach(function (a) { a.mode = 'follow'; agentSay(a, ''); });
    Q.length = 0; refreshBlocks();
    $$('.seg button', UI.panel).forEach(function () { });
    segSync();
  }
  function segSync() { if (UI) $$('.jl-seg button', UI.panel).forEach(function (b) { b.classList.toggle('on', b.dataset.m === S.mode); }); }
  function gotoPage(i) {
    var p = PAGES[i]; if (!p) return;
    if (S.mode === 'tour') { startTour(i); return; }
    if (typeof testActive !== 'undefined' && testActive) return;
    try { router.navigate(p.v, p.p || null); } catch (e) { }
    hideTarget(); stopSpeech();
    setTimeout(function () { P.dirty = true; refreshBlocks(); }, 700);
  }
  function start(mode) {
    if (S.on) { setMode(mode || 'hover'); return; }
    if (typeof testActive !== 'undefined' && testActive) {
      if (typeof toast === 'function') toast('Mode Jelajah tidak bisa dijalankan saat tes berlangsung.', 'warn');
      return;
    }
    S.startView = view(); S.startParams = typeof router !== 'undefined' ? router.params : null;
    S.on = true; S.mode = 'hover'; S.paused = false; S.skip = false; S.token++;
    build(); makeAgents(); ac();
    D.documentElement.classList.add('gz-jl-on');
    mouse.x = W.innerWidth * .6; mouse.y = W.innerHeight * .4;
    D.addEventListener('pointermove', onMove, true);
    D.addEventListener('pointerdown', onDown, true);
    D.addEventListener('click', onClickBlock, true);
    D.addEventListener('auxclick', onClickBlock, true);
    D.addEventListener('keydown', onKey, true);
    D.addEventListener('focusin', onFocus, true);
    W.addEventListener('resize', onResize);
    lastT = 0; frameId = requestAnimationFrame(frame);
    segSync(); refreshBlocks();
    if (mode === 'tour') startTour(0);
    else sfx('pop');
  }
  function onResize() { P.dirty = true; }
  function stop() {
    if (!S.on) return;
    S.on = false; S.tourId++; S.token++;
    stopSpeech(); cleanupPage();
    D.removeEventListener('pointermove', onMove, true);
    D.removeEventListener('pointerdown', onDown, true);
    D.removeEventListener('click', onClickBlock, true);
    D.removeEventListener('auxclick', onClickBlock, true);
    D.removeEventListener('keydown', onKey, true);
    D.removeEventListener('focusin', onFocus, true);
    W.removeEventListener('resize', onResize);
    cancelAnimationFrame(frameId); frameId = 0;
    $$('.gz-jl-seen').forEach(function (e) { e.classList.remove('gz-jl-seen'); });
    D.documentElement.classList.remove('gz-jl-on');
    if (UI) { UI.root.remove(); UI = null; }
    agents = []; cur.el = null; curBlock = null; Q.length = 0; seen = new WeakSet(); P.blocks = [];
    var sv = S.startView, sp = S.startParams;
    if (sv && sv !== 'test' && sv !== 'quiz' && view() !== sv && typeof router !== 'undefined') { try { router.navigate(sv, sp); } catch (e) { } }
    W.scrollTo(0, 0);
  }

  /* ---------- tombol di halaman Pengaturan ---------- */
  function injectCard() {
    if (view() !== 'settings') return;
    var root = D.getElementById('app-root');
    if (!root || root.querySelector('#gz-jl-card')) return;
    var secs = $$('section', root), host = null;
    secs.forEach(function (s) { var h = s.querySelector('h2'); if (h && /^suara$/i.test(txt(h))) host = s; });
    if (!host) secs.forEach(function (s) { var h = s.querySelector('h2'); if (h && /^bahasa$/i.test(txt(h))) host = s; });
    var card = el('section'); card.id = 'gz-jl-card';
    card.className = 'bg-white rounded-2xl border border-slate-200 p-5';
    card.setAttribute('data-nolang', '');
    card.innerHTML =
      '<h2 class="font-bold text-slate-900 flex items-center gap-2 mb-3"><span style="display:inline-flex;width:16px;height:16px;color:#2F5BA3">' + IC.compass + '</span>Jelajah Interaktif</h2>' +
      '<p class="text-sm text-slate-600 mb-2">Arahkan kursor ke elemen mana pun dan muncul keterangan fungsinya, lengkap dengan suara. Atau biarkan kursor agent menyusun elemen dan menjelaskan seluruh halaman satu per satu.</p>' +
      '<label class="flex items-center justify-between gap-4 py-2 cursor-pointer"><span><span class="block text-sm font-semibold text-slate-800">Suara penjelasan</span><span class="block text-xs text-slate-500">Membacakan keterangan dan memainkan efek bunyi. Memakai suara bawaan perangkat.</span></span>' +
      '<input id="gz-jl-snd" type="checkbox" class="sr-only"' + (S.voice ? ' checked' : '') + '><span class="gz4-sw" aria-hidden="true"></span></label>' +
      '<div class="flex flex-wrap gap-2 mt-3">' +
      '<button type="button" id="gz-jl-hover" class="gz-jl-go px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">' + IC.cursor + 'Jelajah Sendiri</button>' +
      '<button type="button" id="gz-jl-tour" class="gz-jl-go px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">' + IC.compass + 'Tur Agent</button></div>' +
      '<p class="text-xs text-slate-500 mt-2">Selama mode aktif, klik dinonaktifkan supaya aman. Tekan Esc atau tombol silang untuk keluar.</p>';
    if (host) host.insertAdjacentElement('afterend', card);
    else { var box = root.querySelector('.space-y-5') || root; box.appendChild(card); }
    card.querySelector('#gz-jl-snd').addEventListener('change', function () { setVoice(this.checked); });
    card.querySelector('#gz-jl-hover').addEventListener('click', function () { start('hover'); });
    card.querySelector('#gz-jl-tour').addEventListener('click', function () { start('tour'); });
  }
  function buildLauncher() {
    if (D.getElementById('gz-ag-launch')) return;
    var b = el('button'); b.id = 'gz-ag-launch'; b.type = 'button';
    b.setAttribute('aria-label', 'Jalankan Tur Agent GEALDO');
    b.title = 'Tur Agent: kursor agent menyusun elemen dan menjelaskan inti tiap halaman';
    b.innerHTML = IC.cursor + '<span>Tur Agent</span>';
    b.addEventListener('click', function () { start('tour'); });
    D.body.appendChild(b);
  }
  var moT = 0;
  function onMutate() {
    clearTimeout(moT);
    moT = setTimeout(function () { injectCard(); if (S.on) { P.dirty = true; P.at = Date.now() - 200; } }, 120);
  }
  function init() {
    var root = D.getElementById('app-root') || D.body;
    try { new MutationObserver(onMutate).observe(root, { childList: true, subtree: true }); } catch (e) { }
    injectCard();
    try { if (/[?&](agent|jelajah)=(1|tour)\b/.test(location.search)) setTimeout(function () { start(/agent=1|tour/.test(location.search) ? 'tour' : 'hover'); }, 1200); } catch (e) { }
  }
  W.GealdoJelajah = { start: start, stop: stop, state: S };
  W.GealdoAgent = { start: function () { start('tour'); }, stop: stop };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
