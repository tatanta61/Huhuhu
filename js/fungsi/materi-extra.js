/* GEALDO · Materi diperluas: penjelasan dari nol, istilah, langkah kerja, contoh berlangkah, tips */
(function () {
    var D = {
        'Bilangan Real': {
            i: ['Bayangkan penggaris yang panjangnya tak terbatas ke kiri dan ke kanan. Setiap titik pada penggaris itu adalah sebuah bilangan real. Titik 0 ada di tengah; ke kanan bilangan positif (makin besar), ke kiri bilangan negatif (makin kecil).',
                'Bilangan real punya “keluarga”: bilangan asli (1, 2, 3, …), cacah (0, 1, 2, …), bulat (…, −2, −1, 0, 1, 2, …), rasional (bisa ditulis sebagai pecahan, seperti 1/2 dan 0,75), dan irasional (tidak bisa ditulis sebagai pecahan, seperti √2 dan π).',
                'Saat menghitung, ada “aturan lalu lintas” supaya semua orang mendapat jawaban yang sama: kurung lebih dulu, lalu pangkat dan akar, lalu kali dan bagi, terakhir tambah dan kurang.'],
            w: [['Bilangan bulat', 'Bilangan utuh, termasuk yang negatif, misalnya −3, 0, 5.'], ['Rasional', 'Bilangan yang bisa ditulis sebagai pecahan a/b dengan b ≠ 0.'], ['Irasional', 'Bilangan yang desimalnya tak berakhir dan tak berulang, misalnya √2 dan π.'], ['Lawan bilangan', 'Bilangan dengan jarak sama dari 0 tetapi arah berbeda: lawan dari 5 adalah −5.']],
            s: ['Tulis soalnya, lalu tandai bagian di dalam kurung.', 'Hitung pangkat dan akar.', 'Kerjakan kali dan bagi dari kiri ke kanan.', 'Kerjakan tambah dan kurang dari kiri ke kanan.', 'Periksa lagi tanda negatif sebelum menulis jawaban akhir.'],
            x: [['Hitung −7 + 12 − (−3)', ['Mengurangi bilangan negatif sama dengan menambah lawannya, jadi − (−3) menjadi + 3.', '−7 + 12 = 5.', '5 + 3 = 8.', 'Jawaban: 8.']], ['Ubah 3/8 menjadi persen', ['Bagi pembilang dengan penyebut: 3 ÷ 8 = 0,375.', 'Kalikan 100 agar menjadi persen: 0,375 × 100 = 37,5.', 'Jawaban: 37,5%.']]],
            t: 'Gambar garis bilangan di kertas coretan. Bilangan yang letaknya lebih ke kanan selalu lebih besar.'
        },
        'Persamaan dan Pertidaksamaan Linear': {
            i: ['Persamaan itu seperti timbangan dua sisi yang seimbang. 2x + 3 = 11 berarti sisi kiri dan sisi kanan sama berat. Jika kamu menambah atau mengurangi sesuatu di satu sisi, sisi lainnya harus diperlakukan sama supaya tetap seimbang.',
                'Tujuan kita adalah mencari nilai x sampai x berdiri sendirian di satu sisi. Caranya: bereskan dulu angka yang ditambah atau dikurang, baru angka yang mengali x.',
                'Pertidaksamaan memakai tanda <, >, ≤, atau ≥, sehingga jawabannya berupa banyak nilai, bukan satu. Ada satu aturan khusus: bila kedua sisi dikali atau dibagi bilangan negatif, arah tandanya dibalik.'],
            w: [['Variabel', 'Huruf pengganti bilangan yang belum diketahui, misalnya x.'], ['Koefisien', 'Angka yang menempel pada variabel; pada 3x koefisiennya 3.'], ['Konstanta', 'Angka tanpa variabel, misalnya 5 pada 2x + 5.'], ['Ruas', 'Sisi kiri atau sisi kanan dari tanda sama dengan.']],
            s: ['Pindahkan konstanta ke ruas lain dengan operasi kebalikannya (tambah menjadi kurang).', 'Bagi kedua ruas dengan koefisien x.', 'Pada pertidaksamaan, balik tanda jika membagi atau mengali dengan bilangan negatif.', 'Substitusikan jawaban ke soal untuk mengecek.'],
            x: [['Selesaikan 5x − 7 = 18', ['Tambah 7 pada kedua ruas: 5x = 25.', 'Bagi kedua ruas dengan 5: x = 5.', 'Cek: 5(5) − 7 = 18 ✓.', 'Jawaban: x = 5.']], ['Selesaikan 3 − 2x > 9', ['Kurangi 3 pada kedua ruas: −2x > 6.', 'Bagi −2 dan balik tandanya: x < −3.', 'Jawaban: x < −3, yaitu semua bilangan di sebelah kiri −3.']]],
            t: 'Bayangkan timbangan: apa pun yang kamu lakukan di ruas kiri, lakukan juga di ruas kanan.'
        },
        'Bentuk Aljabar': {
            i: ['Aljabar memakai huruf sebagai “kotak kosong” untuk bilangan. Jika harga satu pensil x rupiah, maka tiga pensil harganya 3x rupiah. Jadi aljabar hanyalah cara singkat menulis kalimat berhitung.',
                'Suku sejenis ibarat barang sejenis: 3 apel + 2 apel = 5 apel, tetapi 3 apel + 2 jeruk tidak bisa disatukan. Begitu juga 3x + 2x = 5x, sedangkan 3x + 2y tetap seperti itu.',
                'Saat mengalikan kurung, setiap suku di dalam kurung harus “kebagian” pengalinya, seperti membagikan permen kepada semua anak.'],
            w: [['Suku', 'Bagian bentuk aljabar yang dipisahkan tanda + atau −.'], ['Suku sejenis', 'Suku dengan variabel dan pangkat yang sama, misalnya 4x dan −x.'], ['Faktor', 'Bilangan atau bentuk yang saling dikalikan.'], ['Substitusi', 'Mengganti variabel dengan angka tertentu.']],
            s: ['Tandai tiap suku beserta tanda di depannya.', 'Jika ada kurung, kalikan pengali dengan semua suku di dalamnya.', 'Kelompokkan suku sejenis.', 'Jumlahkan atau kurangkan koefisiennya.', 'Tulis hasil dari pangkat tertinggi ke terendah.'],
            x: [['Sederhanakan 2(3x − 4) + 5x', ['Kalikan 2 ke dalam kurung: 6x − 8.', 'Gabungkan suku sejenis: 6x + 5x = 11x.', 'Jawaban: 11x − 8.']], ['Nilai 3a² − 2a untuk a = −2', ['Ganti a dengan −2: 3(−2)² − 2(−2).', '(−2)² = 4, sehingga 3 × 4 = 12.', '−2 × (−2) = +4.', '12 + 4 = 16.', 'Jawaban: 16.']]],
            t: 'Anggap huruf sebagai nama barang: hanya barang bernama sama yang boleh digabung.'
        },
        'Fungsi': {
            i: ['Fungsi itu seperti mesin: kamu memasukkan sesuatu (input), mesin bekerja menurut aturan, lalu mengeluarkan hasil (output). Pada mesin pengali dua, masuk 3 keluar 6.',
                'Aturan pentingnya: satu input hanya boleh menghasilkan satu output. Dua input berbeda boleh menghasilkan output yang sama, tetapi satu input tidak boleh punya dua output.',
                'f(x) dibaca “f dari x”, artinya hasil mesin f untuk input x. Pada f(x) = 2x + 1, memasukkan x = 4 memberi f(4) = 2(4) + 1 = 9.'],
            w: [['Domain', 'Himpunan semua input yang boleh dimasukkan.'], ['Daerah hasil', 'Himpunan output yang benar-benar dihasilkan fungsi.'], ['f(k)', 'Nilai fungsi ketika x diganti dengan k.'], ['Pemetaan', 'Pasangan input dan output yang digambar dengan panah.']],
            s: ['Tulis rumus fungsinya.', 'Ganti x dengan nilai input; pakai kurung, terutama untuk bilangan negatif.', 'Hitung sesuai urutan operasi.', 'Jika diminta mencari x, buat persamaan f(x) = hasil lalu selesaikan.'],
            x: [['f(x) = 4x − 3. Hitung f(−2).', ['Ganti x dengan −2: 4(−2) − 3.', '4 × (−2) = −8.', '−8 − 3 = −11.', 'Jawaban: f(−2) = −11.']], ['Jika f(x) = 3x + 2 dan f(a) = 17, berapa a?', ['Buat persamaan: 3a + 2 = 17.', '3a = 15.', 'a = 5.', 'Jawaban: a = 5.']]],
            t: 'Selalu pakai kurung saat mengganti x: tulis 3(−2), bukan 3−2.'
        },
        'Barisan dan Deret': {
            i: ['Barisan adalah deretan bilangan yang berpola, seperti nomor rumah 2, 4, 6, 8. Setiap bilangan disebut suku. Deret adalah hasil penjumlahan suku-sukunya: 2 + 4 + 6 + 8 = 20.',
                'Pada barisan aritmetika polanya “tambah angka yang sama” (disebut beda, b): 5, 8, 11, 14 punya b = 3. Pada barisan geometri polanya “kali angka yang sama” (disebut rasio, r): 3, 6, 12, 24 punya r = 2.',
                'Rumus suku ke-n membantu kita melompat langsung ke suku yang jauh tanpa menulis satu per satu.'],
            w: [['Suku (Un)', 'Bilangan pada urutan ke-n; U1 adalah suku pertama.'], ['Beda (b)', 'Selisih dua suku berurutan pada barisan aritmetika.'], ['Rasio (r)', 'Hasil bagi dua suku berurutan pada barisan geometri.'], ['Sn', 'Jumlah n suku pertama.']],
            s: ['Cek jenis pola: selisih tetap (aritmetika) atau perbandingan tetap (geometri).', 'Catat suku pertama a, serta b atau r.', 'Masukkan ke rumus Un atau Sn.', 'Hitung teliti, mulai dari (n − 1).'],
            x: [['Suku ke-12 dari 4, 7, 10, …', ['Selisihnya tetap 3, jadi aritmetika dengan a = 4 dan b = 3.', 'Un = a + (n − 1)b, sehingga U12 = 4 + 11 × 3.', '4 + 33 = 37.', 'Jawaban: 37.']], ['Suku ke-5 dari 3, 6, 12, …', ['Perbandingannya tetap 2, jadi geometri dengan a = 3 dan r = 2.', 'Un = a × r^(n−1), sehingga U5 = 3 × 2⁴.', '2⁴ = 16, maka 3 × 16 = 48.', 'Jawaban: 48.']]],
            t: 'Ingat n − 1: suku pertama belum mengalami “lompatan” sama sekali.'
        },
        'Objek Geometri': {
            i: ['Geometri mempelajari bentuk di sekitar kita. Bangun datar (segitiga, persegi, lingkaran) hanya punya panjang dan lebar, seperti gambar di kertas. Bangun ruang (kubus, balok, tabung) punya tinggi juga, seperti kotak yang bisa kamu pegang.',
                'Pada segitiga siku-siku ada sisi miring, yaitu sisi di depan sudut 90° dan yang paling panjang. Teorema Pythagoras: kuadrat sisi miring sama dengan jumlah kuadrat dua sisi lainnya. Contoh 3, 4, 5: 9 + 16 = 25.',
                'Jumlah sudut segitiga selalu 180°. Jadi bila dua sudut diketahui, sudut ketiga tinggal 180° dikurangi jumlah keduanya.'],
            w: [['Sisi miring', 'Sisi terpanjang pada segitiga siku-siku, di depan sudut 90°.'], ['Sudut siku-siku', 'Sudut 90°, seperti pojok kertas.'], ['Rusuk', 'Garis pertemuan dua sisi pada bangun ruang.'], ['Titik sudut', 'Titik tempat beberapa rusuk bertemu.']],
            s: ['Gambar bangunnya dan beri nama sisi atau sudutnya.', 'Tentukan sisi atau sudut yang diketahui dan yang ditanya.', 'Pilih rumus: Pythagoras atau jumlah sudut 180°.', 'Hitung, lalu cek: sisi miring harus paling panjang.'],
            x: [['Sisi siku-siku 5 cm dan 12 cm. Berapa sisi miringnya?', ['c² = 5² + 12² = 25 + 144 = 169.', 'c = √169 = 13.', 'Jawaban: 13 cm.']], ['Segitiga punya sudut 40° dan 75°. Berapa sudut ketiga?', ['Jumlah ketiga sudut 180°.', '40° + 75° = 115°.', '180° − 115° = 65°.', 'Jawaban: 65°.']]],
            t: 'Sisi miring selalu yang terpanjang. Jika hasilmu lebih pendek dari sisi lain, ada yang keliru.'
        },
        'Pengukuran': {
            i: ['Mengukur berarti membandingkan sesuatu dengan satuan: panjang dengan meter, massa dengan kilogram, waktu dengan detik. Tanpa satuan, angka tidak berarti, sebab “5” bisa berarti 5 cm atau 5 km.',
                'Keliling adalah panjang garis di tepi bangun, seperti pagar yang mengelilingi kebun. Luas adalah besar permukaan yang tertutup, seperti ubin di lantai. Volume adalah ruang di dalam bangun, seperti air di dalam bak.',
                'Satuan luas dipangkatkan dua (cm²) dan volume dipangkatkan tiga (cm³), karena luas dihitung dari dua arah dan volume dari tiga arah.'],
            w: [['Keliling (K)', 'Panjang batas luar bangun datar.'], ['Luas (L)', 'Besar permukaan datar suatu bangun.'], ['Volume (V)', 'Besar ruang yang ditempati bangun ruang.'], ['π (pi)', 'Perbandingan keliling dengan diameter lingkaran; dipakai 22/7 atau 3,14.']],
            s: ['Baca soal: yang ditanya keliling, luas, atau volume?', 'Samakan semua satuan lebih dulu.', 'Tulis rumus, lalu masukkan angkanya.', 'Tulis satuan yang benar (cm, cm², atau cm³).'],
            x: [['Persegi panjang 12 cm × 5 cm: berapa keliling dan luasnya?', ['K = 2(p + l) = 2(12 + 5) = 34 cm.', 'L = p × l = 12 × 5 = 60 cm².', 'Jawaban: K = 34 cm dan L = 60 cm².']], ['Luas lingkaran berjari-jari 7 cm (π = 22/7)', ['L = πr² = 22/7 × 7 × 7.', '7 dibagi 7 = 1, tersisa 22 × 7 = 154.', 'Jawaban: 154 cm².']]],
            t: 'Bila ragu memilih rumus, tanya dulu: yang dihitung garis tepi (keliling), permukaan (luas), atau isi (volume)?'
        },
        'Transformasi Geometri': {
            i: ['Transformasi artinya mengubah posisi atau ukuran bangun pada bidang koordinat, seperti menggeser stiker di layar. Ada empat jenis: geser, cermin, putar, dan perbesar atau perkecil.',
                'Translasi menggeser setiap titik sejauh yang sama: (a, b) berarti geser a ke kanan (ke kiri jika negatif) dan b ke atas (ke bawah jika negatif). Refleksi membuat bayangan cermin; ukuran bangun tidak berubah, hanya posisinya terbalik.',
                'Rotasi memutar bangun terhadap sebuah titik pusat. Dilatasi memperbesar atau memperkecil bangun dengan faktor k terhadap pusat; bentuknya tetap sama, ukurannya berubah.'],
            w: [['Bayangan', 'Hasil bangun setelah ditransformasi, ditulis dengan tanda aksen: A′.'], ['Pusat', 'Titik tetap acuan rotasi atau dilatasi.'], ['Faktor skala (k)', 'Pengali pada dilatasi; k > 1 memperbesar, 0 < k < 1 memperkecil.'], ['Sumbu cermin', 'Garis yang menjadi “cermin” pada refleksi.']],
            s: ['Tulis koordinat titik awal (x, y).', 'Kenali jenis transformasinya.', 'Pakai aturan yang sesuai (lihat Konsep inti).', 'Tulis koordinat bayangan, lalu gambar di bidang koordinat untuk memastikan.'],
            x: [['Titik P(3, −2) ditranslasi (−5, 4). Di mana bayangannya?', ['Pakai (x + a, y + b) = (3 + (−5), −2 + 4).', '3 − 5 = −2 dan −2 + 4 = 2.', 'Jawaban: P′(−2, 2).']], ['Titik Q(4, 6) didilatasi pusat O dengan faktor 1/2', ['Pakai (kx, ky) = (1/2 × 4, 1/2 × 6).', 'Jawaban: Q′(2, 3).']]],
            t: 'Refleksi terhadap sumbu X mengubah tanda y; terhadap sumbu Y mengubah tanda x.'
        },
        'Data': {
            i: ['Data adalah kumpulan informasi hasil pengamatan, misalnya nilai ulangan satu kelas. Agar mudah dibaca, data dirangkum dengan satu angka yang mewakili: mean, median, atau modus.',
                'Mean (rata-rata) seperti membagi rata: jumlahkan semua data, lalu bagi dengan banyak data. Median adalah nilai paling tengah setelah data diurutkan dari kecil ke besar. Modus adalah nilai yang paling sering muncul, seperti ukuran sepatu yang paling laku.',
                'Saat membaca diagram, lihat dulu judul, sumbu, skala, dan satuannya, baru baca tinggi batangnya.'],
            w: [['Mean', 'Jumlah seluruh data dibagi banyak data.'], ['Median', 'Nilai tengah dari data yang sudah terurut.'], ['Modus', 'Nilai yang paling sering muncul.'], ['Jangkauan', 'Data terbesar dikurangi data terkecil.']],
            s: ['Tulis semua data dan hitung banyaknya.', 'Urutkan dari kecil ke besar bila mencari median.', 'Hitung mean, median, atau modus sesuai pertanyaan.', 'Untuk diagram, baca skala sumbu terlebih dahulu.'],
            x: [['Data 3, 8, 5, 8, 6. Tentukan mean, median, dan modus.', ['Jumlah = 3 + 8 + 5 + 8 + 6 = 30; banyak data 5, jadi mean = 30 ÷ 5 = 6.', 'Urutkan: 3, 5, 6, 8, 8. Nilai tengah (ke-3) = 6, jadi median = 6.', 'Angka 8 muncul dua kali, jadi modus = 8.', 'Jawaban: mean 6, median 6, modus 8.']], ['Median dari 12, 7, 9, 15', ['Urutkan: 7, 9, 12, 15.', 'Banyak data genap, jadi median = rata-rata dua nilai tengah: (9 + 12) ÷ 2.', 'Jawaban: 10,5.']]],
            t: 'Untuk median, urutkan dulu. Selalu.'
        },
        'Peluang': {
            i: ['Peluang mengukur seberapa mungkin sesuatu terjadi, dari 0 (mustahil) sampai 1 (pasti). Pada lemparan koin, peluang muncul Angka adalah 1/2, karena ada dua hasil yang sama mungkin dan satu yang kita inginkan.',
                'Rumusnya: peluang = banyak hasil yang diinginkan ÷ banyak semua kemungkinan hasil. Semua kemungkinan hasil disebut ruang sampel; hasil yang diinginkan disebut kejadian.',
                'Frekuensi harapan memperkirakan berapa kali suatu kejadian muncul jika percobaan diulang banyak kali: banyak percobaan × peluang.'],
            w: [['Ruang sampel (S)', 'Semua hasil yang mungkin terjadi.'], ['Kejadian (A)', 'Hasil yang kita inginkan.'], ['Frekuensi harapan', 'Perkiraan banyaknya kejadian pada percobaan berulang.'], ['Komplemen', 'Kejadian “bukan A”, peluangnya 1 − P(A).']],
            s: ['Tulis semua kemungkinan (ruang sampel) dan hitung banyaknya.', 'Hitung hasil yang diinginkan.', 'Bagi: P(A) = n(A) ÷ n(S), lalu sederhanakan.', 'Pastikan hasilnya antara 0 dan 1.'],
            x: [['Sebuah dadu dilempar. Berapa peluang muncul mata dadu lebih dari 4?', ['Ruang sampel {1, 2, 3, 4, 5, 6}, jadi n(S) = 6.', 'Lebih dari 4 berarti 5 dan 6, jadi n(A) = 2.', 'P = 2/6 = 1/3.', 'Jawaban: 1/3.']], ['Kantong berisi 3 bola merah dan 5 bola biru. Berapa peluang terambil biru, dan harapan biru jika percobaan 40 kali (bola dikembalikan)?', ['n(S) = 3 + 5 = 8 dan n(biru) = 5, jadi P = 5/8.', 'Fh = 40 × 5/8 = 25.', 'Jawaban: peluang 5/8; harapan 25 kali.']]],
            t: 'Penyebut peluang selalu total semua hasil, bukan jumlah hasil lawannya.'
        }
    };
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var h2 = '<h2 class="font-bold text-slate-900 mb-2">';
    window.gzIntro = function (t) {
        var d = D[t];
        if (!d) return '';
        return '<section>' + h2 + 'Mulai dari nol</h2>' + d.i.map(function (p) { return '<p class="text-sm text-slate-700 leading-relaxed mb-2">' + esc(p) + '</p>'; }).join('') + '</section>' +
            '<section>' + h2 + 'Istilah penting</h2><dl class="grid sm:grid-cols-2 gap-3">' + d.w.map(function (x) { return '<div class="rounded-xl border border-slate-200 p-3"><dt class="text-sm font-bold text-slate-900">' + esc(x[0]) + '</dt><dd class="text-sm text-slate-600 mt-1">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></section>';
    };
    window.gzOutro = function (t) {
        var d = D[t];
        if (!d) return '';
        return '<section>' + h2 + 'Cara mengerjakan, langkah demi langkah</h2><ol class="list-decimal pl-5 text-sm text-slate-700 space-y-1">' + d.s.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>' +
            '<section>' + h2 + 'Contoh dengan pembahasan lengkap</h2>' + d.x.map(function (x, n) {
                return '<details class="rounded-xl border border-slate-200 p-3 mb-2"' + (n === 0 ? ' open' : '') + '><summary class="cursor-pointer text-sm font-semibold text-slate-800">' + esc(x[0]) + '</summary><ol class="list-decimal pl-5 text-sm text-slate-700 mt-2 space-y-1">' + x[1].map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></details>';
            }).join('') + '</section>' +
            '<div class="rounded-xl bg-amber-50 p-4 text-sm text-amber-800"><b>Tips mengingat.</b> ' + esc(d.t) + '</div>';
    };
})();
