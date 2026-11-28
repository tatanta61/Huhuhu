(function () {
    var $ = function (id) { return document.getElementById(id); };
    var DET = {
        'Bilangan Real': { g: 'Mengenali jenis bilangan real, membandingkan nilainya, dan menghitung sesuai urutan operasi.',
            p: ['Bilangan real adalah semua bilangan yang dapat ditempatkan pada garis bilangan, mencakup bilangan rasional dan irasional.', 'Bilangan rasional dapat ditulis sebagai pecahan dua bilangan bulat, misalnya 3/4, −2, dan 0,5. Bilangan irasional tidak dapat, desimalnya tak berakhir dan tak berulang, misalnya √2 dan π.'],
            k: [['Urutan operasi', 'Kurung → pangkat/akar → kali/bagi → tambah/kurang, dikerjakan dari kiri ke kanan.'], ['Pecahan', 'Samakan penyebut sebelum menjumlah atau mengurang: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.'], ['Membandingkan', 'Bilangan yang lebih kanan pada garis bilangan lebih besar, sehingga −1 > −3.']],
            c: [['Hitung 3 + 4 × (6 − 2)²', '(6 − 2)² = 16 → 4 × 16 = 64 → 3 + 64 = 67.'], ['Manakah yang irasional: 0,5; √9; √2?', '0,5 = 1/2 dan √9 = 3 itu rasional; √2 irasional.']],
            e: ['Menjumlah sebelum mengalikan.', 'Menyamakan penyebut tetapi lupa mengalikan pembilang.'] },
        'Persamaan dan Pertidaksamaan Linear': { g: 'Menyelesaikan persamaan dan pertidaksamaan linear satu variabel serta memeriksa kebenaran solusinya.',
            p: ['Persamaan linear memuat tanda sama dengan dan variabel berpangkat satu, contoh 2x + 3 = 11. Lakukan operasi yang sama pada kedua ruas: 2x = 8, sehingga x = 4.', 'Pertidaksamaan memakai <, >, ≤, atau ≥ dan diselesaikan serupa. Jika kedua ruas dikali atau dibagi bilangan negatif, arah tanda harus dibalik.'],
            k: [['Langkah umum', 'Pindahkan konstanta lebih dulu, lalu bagi dengan koefisien variabel.'], ['Tanda dibalik', '−2x < 6 → x > −3.'], ['Memeriksa', 'Substitusi hasil ke soal; kedua ruas harus sama. Untuk pertidaksamaan, uji satu nilai dari penyelesaian.']],
            c: [['3x − 5 = 16', '3x = 21 → x = 7. Cek: 3(7) − 5 = 16 ✓.'], ['−4x ≥ 12', 'Bagi −4 dan balik tanda: x ≤ −3.']],
            e: ['Lupa membalik tanda saat membagi bilangan negatif.', 'Memindah suku tanpa mengubah tandanya.'] },
        'Bentuk Aljabar': { g: 'Mengenali unsur bentuk aljabar, mengelompokkan suku sejenis, dan menyederhanakannya.',
            p: ['Bentuk aljabar memakai huruf untuk mewakili bilangan. Pada 3x + 2, x adalah variabel, 3 koefisien, dan 2 konstanta. Bagian yang dipisahkan tanda tambah atau kurang disebut suku.', 'Suku sejenis memiliki variabel dan pangkat yang sama, sehingga koefisiennya boleh dijumlahkan: 3x + 2x = 5x. Sebaliknya 3x + 2y tidak dapat digabung.'],
            k: [['Sifat distributif', 'a(b + c) = ab + ac.'], ['Perkalian dua kurung', '(x + a)(x + b) = x² + (a + b)x + ab.'], ['Substitusi', 'Ganti variabel dengan angka, kerjakan pangkat lebih dulu.']],
            c: [['Sederhanakan 4x + 3y − x + 5y', '(4x − x) + (3y + 5y) = 3x + 8y.'], ['(x + 2)(x + 5)', 'x² + (2 + 5)x + 10 = x² + 7x + 10.']],
            e: ['Menggabung x dengan x².', 'Lupa mengalikan semua suku di dalam kurung.'] },
        'Fungsi': { g: 'Memahami hubungan fungsi, menentukan nilai fungsi, serta mengenali domain dan hasil.',
            p: ['Fungsi adalah aturan yang memasangkan setiap anggota domain dengan tepat satu anggota himpunan keluaran. Ditulis f(x), dengan x sebagai masukan dan f(x) keluaran.', 'Jika f(x) = 2x + 1, maka f(3) = 2(3) + 1 = 7. Fungsi dapat disajikan dalam rumus, tabel, diagram panah, atau grafik.'],
            k: [['Nilai fungsi', 'Ganti x dengan nilai masukan.'], ['Mencari x', 'Jika f(x) = c, selesaikan persamaan f(x) = c.'], ['Syarat fungsi', 'Setiap anggota domain punya tepat satu panah; beberapa masukan boleh berbagi satu keluaran.']],
            c: [['f(x) = 3x − 2, hitung f(4)', '3(4) − 2 = 10.'], ['f(x) = 2x + 1 bernilai 9, x = ?', '2x + 1 = 9 → x = 4.']],
            e: ['Salah mengganti nilai negatif: f(−2) pada 3x ditulis 3 − 2, padahal 3(−2).', 'Mengira dua masukan tidak boleh punya keluaran sama.'] },
        'Barisan dan Deret': { g: 'Mengenali pola barisan, menentukan suku ke-n, dan menghitung jumlah suku.',
            p: ['Barisan adalah susunan bilangan berpola, tiap bilangan disebut suku. Pada barisan aritmetika selisih dua suku berurutan tetap, contoh 2, 5, 8, 11 dengan beda 3.', 'Deret adalah penjumlahan suku-suku suatu barisan.'],
            k: [['Suku ke-n', 'Un = a + (n − 1)b.'], ['Jumlah n suku', 'Sn = n/2 × (2a + (n − 1)b).'], ['Barisan geometri', 'Rasio tetap: Un = a × r^(n−1).']],
            c: [['Suku ke-10 dari 2, 5, 8, …', 'a = 2, b = 3 → U10 = 2 + 9 × 3 = 29.'], ['Jumlah 10 suku pertamanya', 'S10 = 10/2 × (4 + 27) = 155.']],
            e: ['Memakai n, bukan n − 1.', 'Tertukar antara beda dan suku kedua.'] },
        'Objek Geometri': { g: 'Mengenali sifat bangun datar dan bangun ruang serta memakai hubungan antarunsurnya.',
            p: ['Geometri mempelajari bentuk, ukuran, posisi, dan sifat ruang. Bangun datar berdimensi dua (segitiga, persegi, persegi panjang, lingkaran); bangun ruang berdimensi tiga (kubus, balok, prisma, limas, tabung, kerucut, bola).', 'Persegi memiliki empat sisi sama panjang dan empat sudut siku-siku. Kubus memiliki enam sisi persegi sama besar, 12 rusuk, dan 8 titik sudut.'],
            k: [['Sudut segitiga', 'Jumlah ketiga sudutnya 180°.'], ['Pythagoras', 'c² = a² + b² (c sisi miring); tripel 3-4-5 dan 5-12-13.'], ['Unsur balok', '6 sisi, 12 rusuk, 8 titik sudut.']],
            c: [['Sisi siku 6 dan 8, sisi miringnya?', '36 + 64 = 100 → c = 10.'], ['Dua sudut segitiga 50° dan 60°, sudut ketiga?', '180° − 110° = 70°.']],
            e: ['Menganggap sisi miring sisi terpendek.', 'Mencampur istilah sisi dan rusuk.'] },
        'Pengukuran': { g: 'Memilih satuan yang sesuai, mengubah satuan, dan menghitung keliling, luas, serta volume.',
            p: ['Pengukuran adalah membandingkan suatu besaran dengan satuan tertentu: panjang, massa, waktu, luas, dan volume. Satuan panjang metrik berurutan km, hm, dam, m, dm, cm, mm; turun satu tingkat dikali 10.', 'Keliling adalah panjang seluruh batas bangun, luas adalah besar daerah bangun datar, dan volume adalah ruang yang ditempati bangun ruang.'],
            k: [['Persegi panjang', 'L = p × l; K = 2(p + l).'], ['Lingkaran', 'L = πr²; K = 2πr (π = 22/7 atau 3,14).'], ['Balok', 'V = p × l × t. Pastikan satuan konsisten.']],
            c: [['Volume balok 10 × 5 × 4 cm', '10 × 5 × 4 = 200 cm³.'], ['Ubah 2,5 km ke meter', '2,5 × 1.000 = 2.500 m.']],
            e: ['Menulis satuan luas sebagai cm, bukan cm².', 'Lupa menyamakan satuan sebelum menghitung.'] },
        'Transformasi Geometri': { g: 'Mengenali translasi, refleksi, rotasi, dan dilatasi serta menentukan bayangan objek.',
            p: ['Transformasi geometri adalah perubahan posisi, arah, atau ukuran objek pada bidang. Translasi menggeser, refleksi mencerminkan, rotasi memutar terhadap pusat dan sudut tertentu, dilatasi memperbesar atau memperkecil dengan faktor skala.', 'Translasi, refleksi, dan rotasi mempertahankan bentuk serta ukuran. Dilatasi mempertahankan bentuk, tetapi ukurannya berubah sesuai faktor skala.'],
            k: [['Translasi (a, b)', '(x, y) → (x + a, y + b).'], ['Refleksi', 'Sumbu X: (x, −y); sumbu Y: (−x, y); garis y = x: (y, x).'], ['Rotasi dan dilatasi', 'Rotasi 180° pusat O: (−x, −y); dilatasi faktor k: (kx, ky).']],
            c: [['A(2, 3) ditranslasi (4, −1)', '(2 + 4, 3 − 1) = (6, 2).'], ['B(−3, 5) dicerminkan terhadap sumbu Y', '(3, 5).']],
            e: ['Salah memilih sumbu pada refleksi.', 'Mengira dilatasi tidak mengubah ukuran.'] },
        'Data': { g: 'Membaca dan menyajikan data, menentukan ukuran pemusatan, dan menarik kesimpulan.',
            p: ['Data adalah kumpulan informasi atau nilai hasil pengamatan, pencatatan, atau pengukuran. Data dapat disajikan dalam tabel, diagram batang, garis, atau lingkaran.', 'Saat membaca data, perhatikan judul, label, skala, satuan, dan sumber informasi.'],
            k: [['Mean', 'Jumlah seluruh nilai ÷ banyak data.'], ['Median', 'Nilai tengah setelah diurutkan; jika banyak data genap, rata-rata dua nilai tengah.'], ['Modus dan jangkauan', 'Modus = nilai paling sering muncul; jangkauan = terbesar − terkecil.']],
            c: [['Data 6, 7, 7, 8, 12: mean, median, modus', 'Mean = 40/5 = 8; median = 7; modus = 7.'], ['Median data 4, 6, 8, 10', '(6 + 8)/2 = 7.']],
            e: ['Mencari median tanpa mengurutkan data.', 'Membagi jumlah dengan banyak kelompok, bukan banyak data.'] },
        'Peluang': { g: 'Memahami peluang suatu kejadian dan menghitung peluang sederhana.',
            p: ['Peluang menyatakan kemungkinan terjadinya suatu kejadian. Untuk hasil yang berkesempatan sama, P(A) = banyak hasil yang mendukung A ÷ banyak seluruh hasil yang mungkin.', 'Nilai peluang berada antara 0 dan 1: 0 berarti mustahil, 1 berarti pasti. Peluang muncul angka genap pada dadu = 3/6 = 1/2.'],
            k: [['Ruang sampel', 'Dadu {1, 2, 3, 4, 5, 6}; koin {Angka, Gambar}.'], ['Frekuensi harapan', 'Fh = banyak percobaan × P(A).'], ['Kejadian berlawanan', 'P(bukan A) = 1 − P(A).']],
            c: [['Peluang mata dadu genap', '3/6 = 1/2.'], ['Koin dilempar 40 kali, harapan muncul Angka?', '40 × 1/2 = 20 kali.']],
            e: ['Menghasilkan peluang lebih dari 1 atau negatif.', 'Menganggap semua hasil sama mungkin padahal tidak.'] }
    };

    function detailHtml(t) {
        var D = DET[t];
        return '<div id="gz-detail" class="bg-white rounded-2xl p-6 space-y-5">' +
            '<div class="rounded-xl bg-blue-50 p-4 text-sm text-blue-900"><b>Tujuan belajar.</b> ' + esc(D.g) + '</div>' +
            (window.gzIntro ? window.gzIntro(t) : '') +
            '<section><h2 class="font-bold text-slate-900 mb-2">Penjelasan lanjutan</h2>' + D.p.map(function (x) { return '<p class="text-sm text-slate-700 leading-relaxed mb-2">' + esc(x) + '</p>'; }).join('') + '</section>' +
            '<section><h2 class="font-bold text-slate-900 mb-2">Konsep inti</h2><dl class="grid sm:grid-cols-3 gap-3">' + D.k.map(function (x) { return '<div class="rounded-xl border border-slate-200 p-3"><dt class="text-sm font-bold text-slate-900">' + esc(x[0]) + '</dt><dd class="text-sm text-slate-600 mt-1">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
            '<section><h2 class="font-bold text-slate-900 mb-2">Contoh cepat</h2>' + D.c.map(function (x) { return '<details class="rounded-xl border border-slate-200 p-3 mb-2"><summary class="cursor-pointer text-sm font-semibold text-slate-800">' + esc(x[0]) + '</summary><p class="text-sm text-emerald-700 mt-2">' + esc(x[1]) + '</p></details>'; }).join('') + '</section>' +
            '<section><h2 class="font-bold text-slate-900 mb-2">Kesalahan yang sering terjadi</h2><ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">' + D.e.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' + (window.gzOutro ? window.gzOutro(t) : '') + '</div>';
    }

    function shell(inner, top) {
        return '<div class="flex-1 bg-slate-50 animate-fade-in" data-nolang>' + (top || '') + '<div class="max-w-3xl w-full mx-auto py-8 px-4 space-y-5">' + inner + '</div></div>';
    }
    function sec(icon, title, body) {
        return '<section class="bg-white rounded-2xl border border-slate-200 p-5"><h2 class="font-bold text-slate-900 flex items-center gap-2 mb-3"><i data-lucide="' + icon + '" class="w-4 h-4 text-blue-600"></i>' + title + '</h2>' + body + '</section>';
    }
    function sw(id, label, desc, on) {
        return '<label class="flex items-center justify-between gap-4 py-2 cursor-pointer"><span><span class="block text-sm font-semibold text-slate-800">' + label + '</span><span class="block text-xs text-slate-500">' + desc + '</span></span><input id="' + id + '" type="checkbox" class="sr-only" ' + (on ? 'checked' : '') + '><span class="gz4-sw" aria-hidden="true"></span></label>';
    }

    function renderAbout(root) {
        var top = '<div class="sticky top-16 z-30 bg-white/95 backdrop-blur border-b border-slate-200"><div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3"><span class="text-sm font-semibold text-slate-700">Selamat datang di Gealdo</span><button id="gz4-go" class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg">Lanjut ke Gealdo</button></div></div>';
        var f = [['book-open', 'Materi', 'Sepuluh topik Matematika SMP: penjelasan, konsep inti, contoh, dan kesalahan umum.'], ['pen-tool', 'Latihan dan tes', 'Tes diagnostik 70 menit dan latihan per topik. Soal yang pernah salah diulang pada hari ke-1, 3, dan 7.'], ['layout-dashboard', 'Analisis belajar', 'Akurasi per topik dan rangkuman jawaban salah.'], ['file-text', 'Perangkum PDF', 'Unggah PDF, ringkas, lalu jadikan latihan soal.'], ['trophy', 'Papan skor dan forum', 'Masuk dengan Google untuk berdiskusi dan memberi like.']];
        root.innerHTML = shell('<div class="bg-white rounded-2xl border border-slate-200 p-6"><h1 class="text-2xl md:text-3xl font-bold text-slate-900">Persiapan TKA SMP yang menyesuaikan kamu</h1><p class="text-sm text-slate-600 mt-3 leading-relaxed">Gealdo membantu siswa SMP menyiapkan Tes Kemampuan Akademik. Saat ini materi yang tersedia adalah Matematika; Bahasa Indonesia sedang disiapkan. Data belajarmu disimpan di perangkat ini.</p></div>' +
            f.map(function (x) { return '<div class="bg-white rounded-2xl border border-slate-200 p-4 flex gap-3"><div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><i data-lucide="' + x[0] + '" class="w-5 h-5"></i></div><div><h3 class="font-bold text-slate-900 text-sm">' + x[1] + '</h3><p class="text-sm text-slate-600 mt-0.5">' + x[2] + '</p></div></div>'; }).join(''), top);
        $('gz4-go').onclick = function () { try { localStorage.setItem('gealdo_about_seen', '1'); } catch (e) { } router.navigate('landing'); };
    }

    function renderSettings(root) {
        var u = appState.user, s = appState.settings, lang = localStorage.getItem('gealdo_lang') === 'en' ? 'en' : 'id';
        var signed = typeof authUser !== 'undefined' && authUser, isAdm = !!(window.gzIsAdmin && window.gzIsAdmin());
        var perm = !('Notification' in window) ? 'Browser ini tidak mendukung notifikasi sistem.' : Notification.permission === 'granted' ? 'Notifikasi browser aktif.' : Notification.permission === 'denied' ? 'Notifikasi browser diblokir. Ubah di pengaturan situs.' : 'Notifikasi browser belum diizinkan.';
        var lb = function (c, t) { return '<button type="button" data-lang="' + c + '" class="px-4 py-2 text-sm font-semibold rounded-lg border ' + (lang === c ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300') + '">' + t + '</button>'; };
        var inp = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm';
        var pill = 'px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 text-center';
        var draft = { photo: undefined };
        var prof;
        if (signed) {
            prof = '<div class="flex items-center gap-4"><div id="st-prev"></div><div class="flex flex-col gap-2">' +
                '<label class="' + pill + ' cursor-pointer">Unggah foto<input id="st-file" type="file" accept="image/*" class="hidden"></label>' +
                '<button type="button" id="st-gph" class="' + pill + '">Pakai foto Google</button>' +
                '<button type="button" id="st-xph" class="' + pill + ' !text-red-600">Hapus foto</button></div></div>' +
                '<label class="text-xs font-semibold text-slate-600 mt-4 block" for="st-nick">Username</label>' +
                '<input id="st-nick" class="' + inp + ' mt-1" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(u ? u.nickname : '') + '" placeholder="contoh: budi.smp">' +
                '<p class="text-xs text-slate-500 mt-1">Unik, 3–24 karakter: huruf, angka, titik, garis bawah, atau strip.</p>' +
                '<label class="text-xs font-semibold text-slate-600 mt-3 block" for="st-sub">Mata pelajaran utama</label><select id="st-sub" class="' + inp + ' mt-1"><option>Matematika</option></select>' +
                '<p class="text-xs text-slate-500 mt-3 break-all">' + esc(authUser.email || '') + '</p>' +
                (function () { var sid = authUser.shortId || (window.GZ_SHORTID && window.GZ_SHORTID.uid === authUser.uid ? window.GZ_SHORTID.id : ''); return '<p class="text-xs text-slate-500 mt-1">ID akun: <b class="break-all select-all">' + esc(sid || '(sedang dibuat...)') + '</b>' + (sid ? ' <button type="button" class="underline text-blue-600" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'' + esc(sid) + '\');toast(\'ID disalin\',\'success\')">salin</button>' : '') + '</p>' + (isAdm ? '<p class="text-[11px] text-slate-400 mt-0.5 break-all">UID teknis: ' + esc(authUser.uid || '-') + '</p>' : ''); })() +
                '<div class="mt-3"><button id="st-save" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Simpan profil</button></div>';
        } else {
            prof = '<p class="text-sm text-slate-600">' + (u ? 'Username saat ini: <b>' + esc(u.nickname) + '</b>. ' : '') + 'Masuk dengan Google agar username, foto, dan data belajarmu tersimpan di akun dan sama di semua perangkat.</p>' +
                '<button id="st-login" class="mt-3 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Masuk dengan Google</button>';
        }
        root.innerHTML = shell('<h1 class="text-2xl font-bold text-slate-900">Pengaturan</h1>' +
            sec('user', 'Profil', prof) +
            (isAdm ? sec('shield-check', 'Admin', '<p class="text-sm text-slate-600 mb-3">Kelola pengguna, soal, dan akses admin.</p><button id="st-admin" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Buka halaman Admin</button>') : '') +
            sec('bell', 'Notifikasi', sw('st-rem', 'Pengingat belajar', 'Ingatkan saat kamu lama tidak berlatih.', s.reminders) + '<label class="text-xs font-semibold text-slate-600 block mt-2">Jarak pengingat</label><select id="st-int" class="' + inp + ' mt-1">' + [15, 30, 45, 60, 120].map(function (m) { return '<option value="' + m + '"' + (m === s.reminderMinutes ? ' selected' : '') + '>' + m + ' menit</option>'; }).join('') + '</select><p class="text-xs text-slate-500 mt-2">' + perm + '</p><button id="st-perm" class="mt-2 px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">Izinkan notifikasi browser</button>') +
            sec('palette', 'Tema', window.gzThemeHTML ? window.gzThemeHTML() : '') +
            sec('languages', 'Bahasa', '<div class="flex gap-2">' + lb('id', 'Indonesia') + lb('en', 'English') + '</div>') +
            sec('volume-2', 'Suara', sw('st-snd', 'Efek suara', 'Bunyi saat menjawab soal.', s.sound)) +
            sec('database', 'Data', '<div class="flex flex-wrap gap-2"><button id="st-exp" class="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">Unduh data belajar</button><button id="st-rst" class="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg border border-red-200">Atur ulang data belajar</button></div><p class="text-xs text-slate-500 mt-2">Mengatur ulang menghapus statistik, riwayat tes, dan catatan kesalahan. Username dan foto tetap.</p>') +
            ((signed || u) ? sec('log-out', 'Keluar akun', '<p class="text-sm text-slate-600 mb-3">Data belajar dan username tersimpan di akun Google-mu. Saat masuk lagi, di perangkat mana pun, semuanya kembali seperti semula.</p><button id="st-out" class="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg border border-red-200">Keluar dari akun</button>') : ''));

        if (signed) {
            var paint = function () {
                var pv = $('st-prev'); if (!pv) return;
                var ph = draft.photo !== undefined ? draft.photo : (authUser.photo || '');
                pv.innerHTML = avatarHtml($('st-nick').value || authUser.name || '?', ph, 'w-20 h-20');
            };
            paint();
            $('st-nick').addEventListener('input', paint);
            $('st-file').addEventListener('change', function () {
                var f = this.files && this.files[0]; this.value = '';
                if (!f) return;
                if (!/^image\//.test(f.type)) return toast('File harus berupa gambar.', 'warn');
                window.gzSquarePhoto(f, 160).then(function (d) { draft.photo = d; paint(); }).catch(function () { toast('Gagal membaca gambar.', 'error'); });
            });
            $('st-gph').onclick = function () { draft.photo = (authUser._g && authUser._g.photo) || ''; paint(); };
            $('st-xph').onclick = function () { draft.photo = ''; paint(); };
            $('st-nick').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('st-save').click(); });
            $('st-save').onclick = function () {
                var b = this, n = $('st-nick').value.trim();
                if (!n) return toast('Isi username dulu.', 'warn');
                b.disabled = true;
                window.gzSaveProfile({ nick: n, subject: $('st-sub').value, photo: draft.photo }).then(function (ok) {
                    b.disabled = false;
                    if (ok) { toast('Profil disimpan.', 'success'); renderSettings(root); icons(); }
                }).catch(function (e) { b.disabled = false; toast('Gagal menyimpan: ' + (e.code || e.message), 'error'); });
            };
        } else {
            $('st-login').onclick = function () { if (window.doSignIn) doSignIn(); };
        }
        if (isAdm) $('st-admin').onclick = function () { router.navigate('admin'); };
        if ($('st-out')) $('st-out').onclick = function () { confirmModal('Keluar dari akun?', 'Data belajarmu aman di akun Google dan kembali saat kamu masuk lagi.', function () { logout(); }); };
        var upd = function () { s.reminders = $('st-rem').checked; s.reminderMinutes = Number($('st-int').value); s.sound = $('st-snd').checked; saveState(); toast('Pengaturan disimpan.', 'success'); };
        ['st-rem', 'st-int', 'st-snd'].forEach(function (i) { $(i).onchange = upd; });
        $('st-perm').onclick = function () { Promise.resolve(window.requestNotifPermission && requestNotifPermission()).then(function () { renderSettings(root); icons(); }); };
        $('st-exp').onclick = function () { var d = JSON.parse(JSON.stringify(appState)); delete d.ownerUid; delete d.rev; var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'gealdo-data.json'; a.click(); };
        $('st-rst').onclick = function () { confirmModal('Atur ulang data belajar?', 'Statistik, riwayat tes, dan catatan kesalahan dihapus dari perangkat ini dan dari akunmu. Username dan foto tetap.', function () { Promise.resolve(window.gzResetProgress ? window.gzResetProgress() : null).then(function () { toast('Data belajar diatur ulang.', 'success'); renderSettings(root); icons(); }); }); };
    }

    var _re = window.renderExtra;
    window.renderExtra = function (root) {
        var r = _re ? _re.apply(this, arguments) : false, c = router.current;
        if (c === 'about') { renderAbout(root); return true; }
        if (c === 'settings') { renderSettings(root); return true; }
        if (c === 'lesson') {
            var t = router.params && router.params.topic, box = root.querySelector('.max-w-3xl');
            if (box && DET[t]) {
                [].some.call(box.children, function (ch) {
                    if (/Ringkasan Konsep/.test(ch.textContent) && !ch.querySelector('#les-ex')) { ch.outerHTML = detailHtml(t); return true; }
                });
            }
        }
        return r;
    };

    /* Papan skor: podium berupa diagram batang + daftar dengan bilah skor */
    window.paintLeaderboard = function (list) {
        lbData = list.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
        var pod = $('lb-podium'), lst = $('lb-list');
        if (!pod || !lst) return;
        var max = Math.max(1, lbData[0] ? lbData[0].score || 0 : 1), total = lbData.reduce(function (a, e) { return a + (e.score || 0); }, 0);
        var col = [['#FFE27A', '#F5A300', '#7a4b00'], ['#f4f5f6', '#bdc1c9', '#3d424b'], ['#F6C697', '#C97B3C', '#5a2e0a']];
        var bars = [1, 0, 2].map(function (i) {
            var e = lbData[i], h = e ? Math.max(46, Math.round(150 * (e.score || 0) / max)) : 46, c = col[i];
            return '<div style="flex:1;max-width:150px;display:flex;flex-direction:column;align-items:center;min-width:0">' +
                (i === 0 && e ? '<i data-lucide="crown" class="w-6 h-6" style="color:#FFD54A"></i>' : '') +
                (e ? avatarHtml(e.name, e.photo, 'w-10 h-10') : '') +
                '<p style="font-size:12px;font-weight:700;margin:4px 0 6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (e ? esc(e.name) : 'Belum ada') + '</p>' +
                '<div class="gz4-bar" style="height:' + h + 'px;background:' + c[0] + ';color:' + c[2] + ';animation-delay:' + i * .1 + 's"><span style="font-size:20px">' + (i + 1) + '</span><span style="font-size:11px">' + (e ? (e.score || 0) + ' poin' : '-') + '</span></div></div>';
        }).join('');
        pod.className = '';
        pod.innerHTML = '<div style="background:#244884;border-radius:24px;padding:20px 16px 0;color:#fff"><div style="display:flex;align-items:center;gap:12px;margin-bottom:18px"><div style="width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center"><i data-lucide="gift" class="w-6 h-6"></i></div><div><p style="font-weight:800;font-size:17px">Papan skor TKA</p><p style="font-size:12px;opacity:.85">' + lbData.length + ' peserta · ' + total + ' poin terkumpul</p></div></div><div style="display:flex;align-items:flex-end;justify-content:center;gap:10px">' + bars + '</div></div>';
        lst.className = 'bg-white rounded-t-3xl border border-slate-200 shadow-sm divide-y divide-slate-100 -mt-1';
        lst.innerHTML = lbData.length ? lbData.map(function (e, i) {
            return '<div class="p-4 flex items-center gap-3"><span class="w-7 text-center text-sm font-bold ' + (i < 3 ? 'text-blue-600' : 'text-slate-400') + '">' + (i + 1) + '</span>' + avatarHtml(e.name, e.photo, 'w-9 h-9') +
                '<div class="min-w-0 flex-1"><div class="flex items-center gap-2"><p class="text-sm font-semibold text-slate-900 truncate">' + esc(e.name) + '</p>' + (i === 0 ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full" style="background:#FFF3C4;color:#8a5a00">Skor tertinggi</span>' : '') + '</div>' +
                '<div class="h-2 rounded-full bg-slate-100 mt-1.5 overflow-hidden"><div style="height:100%;width:' + Math.round(100 * (e.score || 0) / max) + '%;background:#244884;border-radius:99px"></div></div></div>' +
                '<p class="text-sm font-bold text-blue-600 w-16 text-right">' + (e.score || 0) + '</p>' + likeBtn(e) + '</div>';
        }).join('') : '<div class="p-10 text-center text-sm text-slate-500">Belum ada peserta. Masuk dengan Google, selesaikan latihan, dan jadilah yang pertama.</div>';
        icons();
    };

    function setup() {
        var nav = document.querySelector('header nav'), fb = nav && nav.querySelector('[data-nav="feedback"]');
        if (fb) {
            var sp = fb.querySelector('span'); sp.className = ''; sp.textContent = 'Saran';
            if (!nav.querySelector('[data-nav="settings"]')) { var b = fb.cloneNode(true); b.setAttribute('data-nav', 'settings'); b.setAttribute('onclick', "router.navigate('settings')"); b.title = 'Pengaturan';
            b.querySelector('i,svg').outerHTML = '<i class="w-3.5 h-3.5" data-lucide="settings"></i>'; b.querySelector('span').textContent = 'Pengaturan';
            nav.appendChild(b); }
        }
        var dr = document.querySelector('#drawer-content [data-nav="feedback"]');
        if (dr && !document.querySelector('#drawer-content [data-nav="settings"]')) {
            var d2 = dr.cloneNode(true); d2.setAttribute('data-nav', 'settings'); d2.setAttribute('onclick', "drawerNavigate('settings')");
            d2.innerHTML = '<i class="w-4 h-4" data-lucide="settings"></i><span>Pengaturan</span>';
            dr.parentNode.insertBefore(d2, dr);
        }
        var fl = document.querySelector('.gz-foot-links');
        if (fl) fl.insertAdjacentHTML('afterbegin', '<button type="button" onclick="router.navigate(\'about\')">Tentang</button>');
        icons();
        var p = (location.hash.slice(1) || '/').replace(/^\/tka/, '').replace(/\/(index\.html)?$/, '');
        var seen = false; try { seen = !!localStorage.getItem('gealdo_about_seen'); } catch (e) { }
        /* halaman pembuka dinonaktifkan: domain/tka langsung ke beranda (halaman Tentang tetap bisa dibuka dari footer) */
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(setup, 0); }); else setTimeout(setup, 0);
})();
