/* =====================================================================
   Bank Soal
   ===================================================================== */

const mathTopics = [
    "Bilangan Real",
    "Persamaan dan Pertidaksamaan Linear",
    "Bentuk Aljabar",
    "Fungsi",
    "Barisan dan Deret",
    "Objek Geometri",
    "Pengukuran",
    "Transformasi Geometri",
    "Data",
    "Peluang"
];

const indoTopics = [
    "Makna dan Kosakata",
    "Informasi Tersurat",
    "Struktur dan Ciri Teks",
    "Kelogisan Teks",
    "Simpulan/Inferensi",
    "Evaluasi Gagasan atau Informasi",
    "Unsur Intrinsik atau Ekstrinsik"
];

function legacyQuestions(subject) {
    if (subject === 'Matematika') {
        return [
            {
                id: 'm1',
                topic: 'Bilangan Real',
                type: 'multiple_choice',
                question: 'Hasil dari operasi hitung bilangan real berikut: 3/4 + 0.5 - 1/2 adalah ...',
                image: null,
                options: ['0.50', '0.75', '1.00', '1.25'],
                correct: '0.75',
                explanation: '3/4 = 0.75. 0.5 - 1/2 = 0. Maka 0.75 + 0 = 0.75.'
            },
            {
                id: 'm2',
                topic: 'Persamaan dan Pertidaksamaan Linear',
                type: 'double_choice',
                question: 'Pilihlah semua nilai x yang memenuhi persamaan linear 2x + 5 = 15 dan pertidaksamaan 3x > 10:',
                image: null,
                options: ['x = 5', 'x = 3', 'x = 4', 'x = 6'],
                correct: ['x = 5', 'x = 6'],
                explanation: 'Untuk 2x + 5 = 15 didapat 2x = 10, sehingga x = 5. Nilai x > 3.33, maka x = 5 dan x = 6 memenuhi.'
            },
            {
                id: 'm3',
                topic: 'Fungsi',
                type: 'true_false',
                question: 'Tentukan apakah pernyataan berikut benar atau salah: Jika f(x) = 2x - 3, maka nilai f(4) adalah 5.',
                image: null,
                options: ['Benar', 'Salah'],
                correct: 'Benar',
                explanation: 'f(4) = 2(4) - 3 = 8 - 3 = 5. Pernyataan tersebut benar.'
            }
        ];
    }

    return [
        // ===== MAKNA DAN KOSAKATA (m1-m15) =====
        {
            id: 'm1',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kata "ambigu" memiliki makna ...',
            image: null,
            options: ['Bermakna ganda sehingga membingungkan', 'Bermakna jelas', 'Bermakna kiasan', 'Bermakna sempit'],
            correct: 'Bermakna ganda sehingga membingungkan',
            explanation: 'Ambigu berarti bermakna lebih dari satu (taksa) sehingga menimbulkan keraguan.'
        },
        {
            id: 'm2',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Sinonim kata "gigih" adalah ...',
            image: null,
            options: ['Mudah putus asa', 'Pantang menyerah', 'Malas', 'Ragu-ragu'],
            correct: 'Pantang menyerah',
            explanation: 'Gigih berarti tekun dan keras hati dalam berusaha, sepadan dengan pantang menyerah.'
        },
        {
            id: 'm3',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Antonim kata "kikir" adalah ...',
            image: null,
            options: ['Hemat', 'Dermawan', 'Pelit', 'Tamak'],
            correct: 'Dermawan',
            explanation: 'Kikir (pelit) berlawanan makna dengan dermawan (suka memberi).'
        },
        {
            id: 'm4',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Makna ungkapan "membanting tulang" adalah ...',
            image: null,
            options: ['Mematahkan tulang', 'Bekerja keras', 'Beristirahat', 'Berolahraga'],
            correct: 'Bekerja keras',
            explanation: 'Membanting tulang adalah idiom yang berarti bekerja sekuat tenaga.'
        },
        {
            id: 'm5',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kata "eksis" dalam KBBI bermakna ...',
            image: null,
            options: ['Hilang', 'Ada atau keberadaannya diakui', 'Terkenal', 'Ditinggalkan'],
            correct: 'Ada atau keberadaannya diakui',
            explanation: 'Eksis berasal dari kata exist yang berarti ada atau berada.'
        },
        {
            id: 'm6',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kalimat berikut yang menggunakan makna denotatif adalah ...',
            image: null,
            options: [
                'Ia anak emas di kantornya.',
                'Ayah membeli sebuah rumah di pinggir kota.',
                'Ibu panjang tangan terhadap barang tetangga.',
                'Dia adalah buah hati kami.'
            ],
            correct: 'Ayah membeli sebuah rumah di pinggir kota.',
            explanation: 'Makna denotatif adalah makna sebenarnya. Kalimat lain memakai ungkapan kiasan (anak emas, panjang tangan, buah hati).'
        },
        {
            id: 'm7',
            topic: 'Makna dan Kosakata',
            type: 'true_false',
            question: 'Kata "bunga" pada kalimat "Bunga bank bulan ini naik" bermakna sama dengan "bunga" pada kalimat "Bunga mawar itu harum".',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Kedua kata berhomonim: ejaan dan lafal sama tetapi maknanya berbeda (keuntungan pinjaman vs. tumbuhan).'
        },
        {
            id: 'm8',
            topic: 'Makna dan Kosakata',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA pasangan sinonim yang benar!',
            image: null,
            options: ['Rupawan - Elok', 'Murka - Gembira', 'Lazim - Biasa', 'Fana - Abadi'],
            correct: ['Rupawan - Elok', 'Lazim - Biasa'],
            explanation: 'Murka berarti marah (bukan gembira) dan fana berarti tidak kekal (antonim abadi).'
        },
        {
            id: 'm9',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Hipotesis adalah ...',
            image: null,
            options: [
                'Kesimpulan akhir penelitian',
                'Dugaan sementara yang perlu dibuktikan',
                'Data hasil observasi',
                'Kutipan pendapat ahli'
            ],
            correct: 'Dugaan sementara yang perlu dibuktikan',
            explanation: 'Hipotesis ialah jawaban sementara terhadap masalah yang masih harus diuji kebenarannya.'
        },
        {
            id: 'm10',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Penulisan kata baku yang benar terdapat pada ...',
            image: null,
            options: ['Apotik', 'Apotek', 'Apotick', 'Apotex'],
            correct: 'Apotek',
            explanation: 'Bentuk baku menurut KBBI adalah apotek.'
        },
        {
            id: 'm11',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kata yang berkonotasi positif untuk menggambarkan tubuh yang tidak gemuk adalah ...',
            image: null,
            options: ['Kerempeng', 'Ramping', 'Kurus kering', 'Kerdil'],
            correct: 'Ramping',
            explanation: 'Ramping bernilai rasa positif, sedangkan kerempeng, kurus kering, dan kerdil bernilai rasa negatif.'
        },
        {
            id: 'm12',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kasus korupsi itu menjadi buah bibir masyarakat. Makna "buah bibir" pada kalimat tersebut adalah ...',
            image: null,
            options: ['Buah yang dimakan', 'Bahan pembicaraan orang banyak', 'Rahasia yang dijaga', 'Berita bohong'],
            correct: 'Bahan pembicaraan orang banyak',
            explanation: 'Buah bibir adalah idiom yang berarti sesuatu yang banyak dibicarakan orang.'
        },
        {
            id: 'm13',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Sikapnya yang arogan membuat rekan kerjanya enggan berdiskusi. Makna kata "arogan" adalah ...',
            image: null,
            options: ['Ramah', 'Sombong', 'Pemalu', 'Gugup'],
            correct: 'Sombong',
            explanation: 'Arogan berarti sombong atau congkak.'
        },
        {
            id: 'm14',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Padanan kata "download" dalam bahasa Indonesia adalah ...',
            image: null,
            options: ['Unggah', 'Unduh', 'Ubah', 'Undang'],
            correct: 'Unduh',
            explanation: 'Download = unduh, sedangkan upload = unggah.'
        },
        {
            id: 'm15',
            topic: 'Makna dan Kosakata',
            type: 'multiple_choice',
            question: 'Kata yang bermakna umum (hipernim) dari mawar, melati, dan anggrek adalah ...',
            image: null,
            options: ['Bunga', 'Daun', 'Akar', 'Batang'],
            correct: 'Bunga',
            explanation: 'Mawar, melati, dan anggrek termasuk (hiponim dari) bunga.'
        },
        // ===== INFORMASI TERSURAT (t1-t15) =====
        {
            id: 't1',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nCandi Borobudur dibangun pada abad ke-8 oleh Dinasti Syailendra. Candi ini terletak di Magelang, Jawa Tengah. Borobudur terdiri atas sembilan teras berundak dengan sebuah stupa induk di puncaknya.\n\nCandi Borobudur dibangun oleh ...',
            image: null,
            options: ['Dinasti Sanjaya', 'Dinasti Syailendra', 'Kerajaan Majapahit', 'Kerajaan Sriwijaya'],
            correct: 'Dinasti Syailendra',
            explanation: 'Kalimat pertama menyebutkan bahwa Borobudur dibangun oleh Dinasti Syailendra.'
        },
        {
            id: 't2',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nCandi Borobudur dibangun pada abad ke-8 oleh Dinasti Syailendra. Candi ini terletak di Magelang, Jawa Tengah. Borobudur terdiri atas sembilan teras berundak dengan sebuah stupa induk di puncaknya.\n\nJumlah teras Candi Borobudur adalah ...',
            image: null,
            options: ['Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'],
            correct: 'Sembilan',
            explanation: 'Teks menyebut Borobudur terdiri atas sembilan teras berundak.'
        },
        {
            id: 't3',
            topic: 'Informasi Tersurat',
            type: 'true_false',
            question: 'Bacalah teks berikut!\n\nCandi Borobudur dibangun pada abad ke-8 oleh Dinasti Syailendra. Candi ini terletak di Magelang, Jawa Tengah. Borobudur terdiri atas sembilan teras berundak dengan sebuah stupa induk di puncaknya.\n\nPernyataan: Candi Borobudur terletak di Yogyakarta.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Menurut teks, Borobudur terletak di Magelang, Jawa Tengah.'
        },
        {
            id: 't4',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nHutan mangrove berfungsi sebagai penahan abrasi dan gelombang pasang. Akar-akar mangrove yang kuat mampu menyaring sedimen sehingga air laut menjadi lebih jernih. Selain itu, hutan ini menjadi tempat berkembang biak ikan, udang, dan kepiting. Sayangnya, luas hutan mangrove di Indonesia terus menyusut akibat alih fungsi lahan menjadi tambak dan permukiman.\n\nSelain menahan abrasi, hutan mangrove berfungsi sebagai ...',
            image: null,
            options: [
                'Penghasil kayu bakar',
                'Tempat berkembang biak ikan, udang, dan kepiting',
                'Pengatur arus sungai',
                'Penghasil garam'
            ],
            correct: 'Tempat berkembang biak ikan, udang, dan kepiting',
            explanation: 'Disebutkan pada kalimat ketiga teks.'
        },
        {
            id: 't5',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nHutan mangrove berfungsi sebagai penahan abrasi dan gelombang pasang. Akar-akar mangrove yang kuat mampu menyaring sedimen sehingga air laut menjadi lebih jernih. Selain itu, hutan ini menjadi tempat berkembang biak ikan, udang, dan kepiting. Sayangnya, luas hutan mangrove di Indonesia terus menyusut akibat alih fungsi lahan menjadi tambak dan permukiman.\n\nPenyebab menyusutnya luas hutan mangrove adalah ...',
            image: null,
            options: ['Abrasi pantai', 'Alih fungsi lahan', 'Gelombang pasang', 'Penyaringan sedimen'],
            correct: 'Alih fungsi lahan',
            explanation: 'Kalimat terakhir menyebut penyusutan akibat alih fungsi lahan menjadi tambak dan permukiman.'
        },
        {
            id: 't6',
            topic: 'Informasi Tersurat',
            type: 'multiple_select',
            question: 'Bacalah teks berikut!\n\nHutan mangrove berfungsi sebagai penahan abrasi dan gelombang pasang. Akar-akar mangrove yang kuat mampu menyaring sedimen sehingga air laut menjadi lebih jernih. Selain itu, hutan ini menjadi tempat berkembang biak ikan, udang, dan kepiting. Sayangnya, luas hutan mangrove di Indonesia terus menyusut akibat alih fungsi lahan menjadi tambak dan permukiman.\n\nPilihlah SEMUA informasi yang sesuai dengan teks!',
            image: null,
            options: [
                'Akar mangrove menyaring sedimen',
                'Mangrove menyebabkan air laut keruh',
                'Mangrove menjadi tempat berkembang biak kepiting',
                'Luas mangrove di Indonesia terus bertambah'
            ],
            correct: ['Akar mangrove menyaring sedimen', 'Mangrove menjadi tempat berkembang biak kepiting'],
            explanation: 'Mangrove justru menjernihkan air laut dan luasnya terus menyusut.'
        },
        {
            id: 't7',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nKopi Gayo berasal dari Dataran Tinggi Gayo, Aceh Tengah. Kopi ini ditanam pada ketinggian 1.200 meter di atas permukaan laut. Proses pascapanennya dilakukan secara basah bergilir sehingga menghasilkan cita rasa yang khas dengan keasaman rendah.\n\nKopi Gayo ditanam pada ketinggian ...',
            image: null,
            options: ['800 mdpl', '1.000 mdpl', '1.200 mdpl', '1.500 mdpl'],
            correct: '1.200 mdpl',
            explanation: 'Disebutkan pada kalimat kedua: 1.200 meter di atas permukaan laut.'
        },
        {
            id: 't8',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nKopi Gayo berasal dari Dataran Tinggi Gayo, Aceh Tengah. Kopi ini ditanam pada ketinggian 1.200 meter di atas permukaan laut. Proses pascapanennya dilakukan secara basah bergilir sehingga menghasilkan cita rasa yang khas dengan keasaman rendah.\n\nCita rasa khas Kopi Gayo ditandai dengan ...',
            image: null,
            options: ['Rasa manis pekat', 'Keasaman rendah', 'Aroma bunga kuat', 'Rasa pahit tinggi'],
            correct: 'Keasaman rendah',
            explanation: 'Kalimat terakhir menyebut cita rasa khas dengan keasaman rendah.'
        },
        {
            id: 't9',
            topic: 'Informasi Tersurat',
            type: 'true_false',
            question: 'Bacalah teks berikut!\n\nKopi Gayo berasal dari Dataran Tinggi Gayo, Aceh Tengah. Kopi ini ditanam pada ketinggian 1.200 meter di atas permukaan laut. Proses pascapanennya dilakukan secara basah bergilir sehingga menghasilkan cita rasa yang khas dengan keasaman rendah.\n\nPernyataan: Kopi Gayo berasal dari Sumatera Utara.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Teks menyebut Kopi Gayo berasal dari Aceh Tengah.'
        },
        {
            id: 't10',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah pengumuman berikut!\n\nSMA Nusantara akan menggelar lomba cerdas cermat pada Sabtu, 15 Agustus 2026, pukul 08.00 WIB di aula sekolah. Pendaftaran dibuka hingga 5 Agustus 2026 melalui panitia di ruang OSIS.\n\nLomba cerdas cermat akan diselenggarakan di ...',
            image: null,
            options: ['Ruang OSIS', 'Lapangan upacara', 'Aula sekolah', 'Perpustakaan'],
            correct: 'Aula sekolah',
            explanation: 'Tempat lomba disebut di aula sekolah.'
        },
        {
            id: 't11',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah pengumuman berikut!\n\nSMA Nusantara akan menggelar lomba cerdas cermat pada Sabtu, 15 Agustus 2026, pukul 08.00 WIB di aula sekolah. Pendaftaran dibuka hingga 5 Agustus 2026 melalui panitia di ruang OSIS.\n\nPendaftaran lomba ditutup pada ...',
            image: null,
            options: ['5 Agustus 2026', '8 Agustus 2026', '12 Agustus 2026', '15 Agustus 2026'],
            correct: '5 Agustus 2026',
            explanation: 'Pendaftaran dibuka hingga 5 Agustus 2026.'
        },
        {
            id: 't12',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah pengumuman berikut!\n\nSMA Nusantara akan menggelar lomba cerdas cermat pada Sabtu, 15 Agustus 2026, pukul 08.00 WIB di aula sekolah. Pendaftaran dibuka hingga 5 Agustus 2026 melalui panitia di ruang OSIS.\n\nLomba dimulai pada pukul ...',
            image: null,
            options: ['07.00 WIB', '08.00 WIB', '09.00 WIB', '10.00 WIB'],
            correct: '08.00 WIB',
            explanation: 'Waktu pelaksanaan lomba: pukul 08.00 WIB.'
        },
        {
            id: 't13',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nTempe adalah makanan tradisional Indonesia yang dibuat dari kedelai yang difermentasi dengan jamur Rhizopus. Tempe kaya akan protein, serat, dan vitamin B12. Tempe dikenal sebagai sumber protein nabati yang murah dan mudah ditemukan.\n\nBahan dasar pembuatan tempe adalah ...',
            image: null,
            options: ['Kacang tanah', 'Kedelai', 'Kacang hijau', 'Jagung'],
            correct: 'Kedelai',
            explanation: 'Kalimat pertama: tempe dibuat dari kedelai.'
        },
        {
            id: 't14',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nTempe adalah makanan tradisional Indonesia yang dibuat dari kedelai yang difermentasi dengan jamur Rhizopus. Tempe kaya akan protein, serat, dan vitamin B12. Tempe dikenal sebagai sumber protein nabati yang murah dan mudah ditemukan.\n\nJamur yang digunakan dalam fermentasi tempe adalah ...',
            image: null,
            options: ['Saccharomyces', 'Aspergillus', 'Rhizopus', 'Penicillium'],
            correct: 'Rhizopus',
            explanation: 'Disebutkan secara tersurat dalam kalimat pertama.'
        },
        {
            id: 't15',
            topic: 'Informasi Tersurat',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nTempe adalah makanan tradisional Indonesia yang dibuat dari kedelai yang difermentasi dengan jamur Rhizopus. Tempe kaya akan protein, serat, dan vitamin B12. Tempe dikenal sebagai sumber protein nabati yang murah dan mudah ditemukan.\n\nZat gizi yang TIDAK disebutkan dalam teks adalah ...',
            image: null,
            options: ['Protein', 'Serat', 'Vitamin B12', 'Vitamin C'],
            correct: 'Vitamin C',
            explanation: 'Teks hanya menyebut protein, serat, dan vitamin B12.'
        },
        // ===== STRUKTUR DAN CIRI TEKS (s1-s14) =====
        {
            id: 's1',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Struktur teks eksposisi yang benar adalah ...',
            image: null,
            options: [
                'Orientasi - komplikasi - resolusi',
                'Tesis - argumentasi - penegasan ulang',
                'Pernyataan umum - deret penjelas - interpretasi',
                'Tujuan - bahan - langkah'
            ],
            correct: 'Tesis - argumentasi - penegasan ulang',
            explanation: 'Teks eksposisi tersusun atas tesis, rangkaian argumentasi, dan penegasan ulang.'
        },
        {
            id: 's2',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Ciri utama teks prosedur adalah ...',
            image: null,
            options: [
                'Berisi langkah-langkah berurutan untuk mencapai tujuan',
                'Menceritakan kisah tokoh',
                'Menyampaikan pendapat dan argumen',
                'Menjelaskan proses terjadinya fenomena alam'
            ],
            correct: 'Berisi langkah-langkah berurutan untuk mencapai tujuan',
            explanation: 'Teks prosedur memuat tujuan, bahan/alat, dan langkah-langkah yang berurutan.'
        },
        {
            id: 's3',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Bagian teks narasi yang berisi pengenalan tokoh, latar waktu, dan tempat disebut ...',
            image: null,
            options: ['Komplikasi', 'Resolusi', 'Orientasi', 'Koda'],
            correct: 'Orientasi',
            explanation: 'Orientasi memperkenalkan tokoh, waktu, tempat, dan suasana awal cerita.'
        },
        {
            id: 's4',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Pada teks laporan hasil observasi, bagian yang memuat gambaran umum objek yang diamati disebut ...',
            image: null,
            options: ['Pernyataan umum', 'Deskripsi bagian', 'Interpretasi', 'Penegasan ulang'],
            correct: 'Pernyataan umum',
            explanation: 'Struktur laporan hasil observasi: pernyataan umum, deskripsi bagian, dan deskripsi manfaat.'
        },
        {
            id: 's5',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Teks berita yang baik memuat unsur ...',
            image: null,
            options: [
                'Apa, siapa, kapan, di mana, mengapa, dan bagaimana',
                'Tokoh, alur, dan latar',
                'Tujuan, bahan, dan langkah',
                'Tesis, argumen, dan simpulan'
            ],
            correct: 'Apa, siapa, kapan, di mana, mengapa, dan bagaimana',
            explanation: 'Unsur 5W+1H menjadi ciri kelengkapan informasi berita.'
        },
        {
            id: 's6',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Kalimat yang diawali "Dengan demikian, ..." pada akhir teks biasanya berfungsi sebagai ...',
            image: null,
            options: ['Pembuka', 'Contoh', 'Simpulan atau penegasan ulang', 'Pertanyaan retoris'],
            correct: 'Simpulan atau penegasan ulang',
            explanation: 'Frasa "dengan demikian" menandai simpulan dari uraian sebelumnya.'
        },
        {
            id: 's7',
            topic: 'Struktur dan Ciri Teks',
            type: 'true_false',
            question: 'Teks editorial atau opini hanya memuat fakta dan sama sekali tidak memuat pendapat penulis.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Teks opini/editorial justru memuat pendapat penulis yang didukung fakta.'
        },
        {
            id: 's8',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA ciri teks argumentasi!',
            image: null,
            options: [
                'Memuat data atau fakta pendukung',
                'Bertujuan meyakinkan pembaca',
                'Berisi bahasa kiasan berlebihan tanpa bukti',
                'Berisi langkah-langkah praktis'
            ],
            correct: ['Memuat data atau fakta pendukung', 'Bertujuan meyakinkan pembaca'],
            explanation: 'Argumentasi bertujuan meyakinkan pembaca dengan alasan dan bukti yang kuat.'
        },
        {
            id: 's9',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nUntuk membuat teh manis, didihkan air terlebih dahulu. Selanjutnya, seduh teh celup dalam gelas selama tiga menit. Setelah itu, tambahkan gula secukupnya dan aduk hingga larut.\n\nJenis teks tersebut adalah ...',
            image: null,
            options: ['Eksposisi', 'Prosedur', 'Narasi', 'Deskripsi'],
            correct: 'Prosedur',
            explanation: 'Teks memuat langkah-langkah berurutan (terlebih dahulu, selanjutnya, setelah itu).'
        },
        {
            id: 's10',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nJakarta kembali dilanda banjir pada Senin (4/3). Ketinggian air mencapai 80 sentimeter di sejumlah titik. Warga mengungsi ke masjid terdekat.\n\nJenis teks tersebut adalah ...',
            image: null,
            options: ['Cerpen', 'Berita', 'Eksposisi', 'Prosedur'],
            correct: 'Berita',
            explanation: 'Teks melaporkan peristiwa aktual secara singkat, padat, dan faktual.'
        },
        {
            id: 's11',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Paragraf yang kalimat utamanya terletak di awal paragraf disebut paragraf ...',
            image: null,
            options: ['Induktif', 'Deduktif', 'Campuran', 'Naratif'],
            correct: 'Deduktif',
            explanation: 'Deduktif: umum ke khusus (kalimat utama di awal). Induktif: kalimat utama di akhir.'
        },
        {
            id: 's12',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Ciri teks deskripsi adalah ...',
            image: null,
            options: [
                'Memaparkan langkah kerja',
                'Melukiskan objek sehingga pembaca seolah melihat atau merasakannya',
                'Menyampaikan peristiwa secara kronologis',
                'Menyampaikan ajakan untuk bertindak'
            ],
            correct: 'Melukiskan objek sehingga pembaca seolah melihat atau merasakannya',
            explanation: 'Deskripsi menggambarkan objek secara rinci dengan melibatkan panca indra.'
        },
        {
            id: 's13',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Pada teks eksplanasi, bagian "deret penjelas" berisi ...',
            image: null,
            options: [
                'Pendapat penulis',
                'Rangkaian sebab-akibat terjadinya suatu fenomena',
                'Tokoh dan latar cerita',
                'Ajakan kepada pembaca'
            ],
            correct: 'Rangkaian sebab-akibat terjadinya suatu fenomena',
            explanation: 'Deret penjelas menguraikan proses atau hubungan sebab-akibat secara berurutan.'
        },
        {
            id: 's14',
            topic: 'Struktur dan Ciri Teks',
            type: 'multiple_choice',
            question: 'Kalimat "Ayo, jaga kebersihan lingkungan demi masa depan anak cucu kita!" merupakan ciri teks ...',
            image: null,
            options: ['Persuasi', 'Deskripsi', 'Prosedur', 'Eksplanasi'],
            correct: 'Persuasi',
            explanation: 'Kalimat ajakan yang bertujuan memengaruhi pembaca merupakan ciri teks persuasi.'
        },
        // ===== KELOGISAN TEKS (k1-k14) =====
        {
            id: 'k1',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Susunlah kalimat berikut menjadi paragraf yang padu!\n\n(1) Setelah itu, aduk adonan hingga rata.\n(2) Pertama, campurkan tepung, telur, dan gula dalam wadah.\n(3) Terakhir, panggang adonan selama 30 menit.\n(4) Kemudian, tuang adonan ke dalam loyang.',
            image: null,
            options: ['2-1-4-3', '2-4-1-3', '1-2-4-3', '2-1-3-4'],
            correct: '2-1-4-3',
            explanation: 'Urutan: pertama (2), setelah itu (1), kemudian (4), terakhir (3).'
        },
        {
            id: 'k2',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Bacalah paragraf berikut!\n\n(1) Olahraga teratur menyehatkan jantung. (2) Selain itu, olahraga membantu mengendalikan berat badan. (3) Harga sepatu olahraga sekarang cukup mahal. (4) Olahraga juga mengurangi stres.\n\nKalimat yang tidak padu dengan gagasan paragraf adalah kalimat nomor ...',
            image: null,
            options: ['(1)', '(2)', '(3)', '(4)'],
            correct: '(3)',
            explanation: 'Kalimat (3) membahas harga sepatu, bukan manfaat olahraga.'
        },
        {
            id: 'k3',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Dia rajin belajar, ... nilainya selalu bagus. Kata hubung yang tepat adalah ...',
            image: null,
            options: ['sehingga', 'tetapi', 'meskipun', 'kecuali'],
            correct: 'sehingga',
            explanation: 'Hubungan akibat: rajin belajar menyebabkan nilai bagus.'
        },
        {
            id: 'k4',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Hujan turun dengan deras. ..., pertandingan tetap dilanjutkan. Kata hubung antarkalimat yang tepat adalah ...',
            image: null,
            options: ['Oleh karena itu', 'Namun', 'Jadi', 'Sebab'],
            correct: 'Namun',
            explanation: 'Dua kalimat berhubungan pertentangan sehingga memerlukan "namun".'
        },
        {
            id: 'k5',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Kalimat yang hubungan sebab-akibatnya paling logis adalah ...',
            image: null,
            options: [
                'Karena rajin belajar, ia tidak lulus ujian.',
                'Karena listrik padam, kami belajar menggunakan lilin.',
                'Karena hujan deras, jemuran menjadi kering.',
                'Karena sehat, ia dirawat di rumah sakit.'
            ],
            correct: 'Karena listrik padam, kami belajar menggunakan lilin.',
            explanation: 'Hanya pilihan ini yang sebab dan akibatnya masuk akal.'
        },
        {
            id: 'k6',
            topic: 'Kelogisan Teks',
            type: 'true_false',
            question: 'Kalimat "Meskipun sakit, ia tetap hadir di sekolah" menyatakan hubungan pertentangan (konsesif).',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Benar',
            explanation: 'Konjungsi "meskipun" menyatakan hubungan konsesif.'
        },
        {
            id: 'k7',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Lengkapilah paragraf rumpang berikut!\n\nSampah plastik sangat sulit terurai oleh tanah. (...) Oleh karena itu, kita perlu mengurangi penggunaan plastik sekali pakai.\n\nKalimat yang tepat untuk mengisi bagian rumpang adalah ...',
            image: null,
            options: [
                'Plastik biasanya berwarna-warni.',
                'Akibatnya, sampah menumpuk dan mencemari tanah serta laut.',
                'Banyak orang suka berbelanja.',
                'Harga plastik sangat murah di pasar.'
            ],
            correct: 'Akibatnya, sampah menumpuk dan mencemari tanah serta laut.',
            explanation: 'Kalimat tersebut menjembatani sebab (sulit terurai) dengan simpulan (perlu mengurangi plastik).'
        },
        {
            id: 'k8',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Urutkan kalimat berikut secara kronologis!\n\n(1) Ia berangkat ke sekolah pukul enam pagi.\n(2) Setelah bangun, Rina mandi dan sarapan.\n(3) Alarm berbunyi tepat pukul lima.\n(4) Di sekolah, ia mengikuti upacara bendera.',
            image: null,
            options: ['3-2-1-4', '2-3-1-4', '3-1-2-4', '1-3-2-4'],
            correct: '3-2-1-4',
            explanation: 'Alarm - bangun dan mandi - berangkat - upacara di sekolah.'
        },
        {
            id: 'k9',
            topic: 'Kelogisan Teks',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA konjungsi yang menyatakan hubungan pertentangan!',
            image: null,
            options: ['tetapi', 'sehingga', 'namun', 'karena'],
            correct: ['tetapi', 'namun'],
            explanation: 'Sehingga menyatakan akibat dan karena menyatakan sebab.'
        },
        {
            id: 'k10',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Kata hubung antarkalimat yang tepat untuk menambahkan informasi pada kalimat sebelumnya adalah ...',
            image: null,
            options: ['Selain itu', 'Akan tetapi', 'Oleh sebab itu', 'Sebaliknya'],
            correct: 'Selain itu',
            explanation: '"Selain itu" menyatakan penambahan.'
        },
        {
            id: 'k11',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Semua mamalia bernapas dengan paru-paru. Paus adalah mamalia. Jadi, ...',
            image: null,
            options: [
                'Paus hidup di darat',
                'Paus bernapas dengan paru-paru',
                'Paus adalah ikan',
                'Paus bernapas dengan insang'
            ],
            correct: 'Paus bernapas dengan paru-paru',
            explanation: 'Penalaran deduktif: premis umum diterapkan pada kasus khusus.'
        },
        {
            id: 'k12',
            topic: 'Kelogisan Teks',
            type: 'true_false',
            question: 'Dalam paragraf yang padu, setiap kalimat harus mendukung gagasan utama paragraf.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Benar',
            explanation: 'Kepaduan (koherensi) menuntut semua kalimat berkaitan dengan gagasan utama.'
        },
        {
            id: 'k13',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Budi pandai matematika, jadi ia pasti pandai semua mata pelajaran. Kesalahan penalaran pada kalimat tersebut adalah ...',
            image: null,
            options: [
                'Generalisasi yang terlalu luas',
                'Analogi yang tepat',
                'Hubungan sebab-akibat yang jelas',
                'Simpulan berdasarkan data'
            ],
            correct: 'Generalisasi yang terlalu luas',
            explanation: 'Dari satu kemampuan ditarik simpulan umum tanpa dasar yang cukup.'
        },
        {
            id: 'k14',
            topic: 'Kelogisan Teks',
            type: 'multiple_choice',
            question: 'Kakaknya rajin menabung. Sebaliknya, adiknya sangat boros. Kata "Sebaliknya" menyatakan hubungan ...',
            image: null,
            options: ['Penambahan', 'Pertentangan', 'Sebab', 'Waktu'],
            correct: 'Pertentangan',
            explanation: 'Sifat rajin menabung dan boros saling bertentangan.'
        },
        // ===== SIMPULAN / INFERENSI (i1-i14) =====
        {
            id: 'i1',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nSetiap pagi, Pak Darman berjalan kaki sejauh dua kilometer menuju pasar. Ia tidak pernah mengeluh meski usianya hampir 70 tahun. Dokter mengatakan kondisi jantung dan paru-parunya sangat baik.\n\nSimpulan yang tepat adalah ...',
            image: null,
            options: [
                'Pak Darman tidak memiliki kendaraan',
                'Kebiasaan berjalan kaki membuat Pak Darman tetap bugar',
                'Pak Darman sering berobat ke dokter',
                'Pasar berjarak sangat jauh dari rumahnya'
            ],
            correct: 'Kebiasaan berjalan kaki membuat Pak Darman tetap bugar',
            explanation: 'Kebiasaan aktif dan kondisi sehat dalam teks mengarah pada simpulan ini.'
        },
        {
            id: 'i2',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nSejak sekolah menerapkan program membaca 15 menit sebelum pelajaran, nilai ulangan Bahasa Indonesia siswa naik rata-rata 10 poin. Perpustakaan pun semakin ramai dikunjungi.\n\nSimpulan teks tersebut adalah ...',
            image: null,
            options: [
                'Siswa tidak menyukai pelajaran Bahasa Indonesia',
                'Program membaca berdampak positif pada hasil belajar dan minat baca',
                'Perpustakaan perlu diperluas',
                'Nilai siswa naik karena soal dipermudah'
            ],
            correct: 'Program membaca berdampak positif pada hasil belajar dan minat baca',
            explanation: 'Nilai naik dan perpustakaan ramai setelah program berjalan.'
        },
        {
            id: 'i3',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nMuka air sungai terus meningkat dan hewan-hewan kecil mulai berpindah ke tempat yang lebih tinggi. Petani memperkirakan hujan lebat akan segera tiba.\n\nInferensi yang tepat adalah ...',
            image: null,
            options: [
                'Musim kemarau akan datang',
                'Wilayah tersebut berpotensi dilanda banjir',
                'Sungai akan mengering',
                'Petani akan panen raya'
            ],
            correct: 'Wilayah tersebut berpotensi dilanda banjir',
            explanation: 'Air sungai naik dan hujan lebat diperkirakan, sehingga potensi banjir tinggi.'
        },
        {
            id: 'i4',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah dialog berikut!\n\n"Sudah tiga hari ini Rani tidak masuk kelas, ponselnya juga mati," kata Dita.\n"Kemarin kulihat ia membawa koper besar di terminal," sahut Anto.\n\nInferensi yang paling mungkin adalah ...',
            image: null,
            options: [
                'Rani sedang berlibur atau pergi ke luar kota',
                'Rani pindah ke kelas lain',
                'Rani sedang ujian',
                'Rani kehilangan ponselnya'
            ],
            correct: 'Rani sedang berlibur atau pergi ke luar kota',
            explanation: 'Koper dan terminal mengisyaratkan Rani bepergian.'
        },
        {
            id: 'i5',
            topic: 'Simpulan/Inferensi',
            type: 'true_false',
            question: 'Simpulan yang baik harus ditarik berdasarkan fakta atau informasi yang terdapat dalam teks.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Benar',
            explanation: 'Simpulan harus dapat dipertanggungjawabkan dengan bukti dari teks.'
        },
        {
            id: 'i6',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA kata atau frasa yang biasanya menandai simpulan!',
            image: null,
            options: ['Jadi', 'Misalnya', 'Dengan demikian', 'Contohnya'],
            correct: ['Jadi', 'Dengan demikian'],
            explanation: 'Misalnya dan contohnya menandai pemberian contoh, bukan simpulan.'
        },
        {
            id: 'i7',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah kutipan berikut!\n\nSang nenek memandangi foto lama itu lama sekali. Air matanya menetes, tetapi bibirnya tersenyum.\n\nPerasaan sang nenek yang paling tepat adalah ...',
            image: null,
            options: ['Marah', 'Haru dan rindu', 'Takut', 'Bosan'],
            correct: 'Haru dan rindu',
            explanation: 'Menangis sambil tersenyum menandakan kenangan yang mengharukan.'
        },
        {
            id: 'i8',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nHarga cabai rawit melonjak dari Rp40.000 menjadi Rp80.000 per kilogram. Menurut pedagang, hal itu disebabkan gagal panen akibat curah hujan tinggi di sentra produksi.\n\nSimpulan yang tepat adalah ...',
            image: null,
            options: [
                'Gagal panen menyebabkan kenaikan harga cabai',
                'Pedagang sengaja menaikkan harga',
                'Permintaan cabai menurun',
                'Curah hujan tinggi menurunkan harga'
            ],
            correct: 'Gagal panen menyebabkan kenaikan harga cabai',
            explanation: 'Teks menghubungkan kenaikan harga dengan gagal panen.'
        },
        {
            id: 'i9',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nHarga cabai rawit melonjak dari Rp40.000 menjadi Rp80.000 per kilogram. Menurut pedagang, hal itu disebabkan gagal panen akibat curah hujan tinggi di sentra produksi.\n\nHarga cabai rawit mengalami kenaikan sebesar ...',
            image: null,
            options: ['Setengah kali lipat', 'Dua kali lipat', 'Tiga kali lipat', 'Empat kali lipat'],
            correct: 'Dua kali lipat',
            explanation: '80.000 dibagi 40.000 sama dengan 2, berarti naik dua kali lipat.'
        },
        {
            id: 'i10',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nDi toko itu, setiap pembeli selalu disapa dengan senyum dan dilayani sepenuh hati. Penjualnya juga mengantar barang tanpa biaya tambahan. Pelanggan pun terus bertambah.\n\nSimpulan yang tepat adalah ...',
            image: null,
            options: [
                'Toko itu menjual barang termurah',
                'Pelayanan yang ramah menjadi kunci bertambahnya pelanggan',
                'Pembeli hanya datang karena promosi',
                'Toko itu baru dibuka'
            ],
            correct: 'Pelayanan yang ramah menjadi kunci bertambahnya pelanggan',
            explanation: 'Teks menekankan pelayanan ramah dan antar gratis, lalu pelanggan bertambah.'
        },
        {
            id: 'i11',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Wajah Ibu murung saat melihat rapor adikku. Makna tersirat kalimat tersebut adalah ...',
            image: null,
            options: [
                'Adik mendapat peringkat terbaik',
                'Nilai adik kurang memuaskan',
                'Ibu baru pulang dari pasar',
                'Adik akan pindah sekolah'
            ],
            correct: 'Nilai adik kurang memuaskan',
            explanation: 'Wajah murung saat melihat rapor mengisyaratkan hasil yang mengecewakan.'
        },
        {
            id: 'i12',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nPenggunaan kendaraan listrik terus meningkat. Pemerintah memberikan insentif pajak dan membangun stasiun pengisian daya di berbagai kota.\n\nSimpulan teks tersebut adalah ...',
            image: null,
            options: [
                'Kendaraan listrik dilarang beredar',
                'Pemerintah mendukung perkembangan kendaraan listrik',
                'Kendaraan listrik lebih murah dari motor biasa',
                'Stasiun pengisian daya sudah tersedia di semua desa'
            ],
            correct: 'Pemerintah mendukung perkembangan kendaraan listrik',
            explanation: 'Insentif pajak dan pembangunan stasiun pengisian daya adalah bentuk dukungan.'
        },
        {
            id: 'i13',
            topic: 'Simpulan/Inferensi',
            type: 'true_false',
            question: 'Dari kalimat "Lampu kelas padam dan siswa pulang lebih awal", dapat disimpulkan dengan pasti bahwa PLN memadamkan listrik di seluruh kota.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Informasi tidak cukup. Kelas bisa padam karena gangguan setempat, sehingga simpulan itu berlebihan.'
        },
        {
            id: 'i14',
            topic: 'Simpulan/Inferensi',
            type: 'multiple_choice',
            question: 'Meski telah mendaki selama enam jam, Dani tidak tampak lelah, bahkan ia mendahului rombongan. Inferensi yang tepat adalah ...',
            image: null,
            options: [
                'Dani baru pertama kali mendaki',
                'Dani memiliki stamina yang prima',
                'Dani tersesat',
                'Dani ingin cepat pulang'
            ],
            correct: 'Dani memiliki stamina yang prima',
            explanation: 'Tidak lelah dan mendahului rombongan menunjukkan stamina yang kuat.'
        },
        // ===== EVALUASI GAGASAN ATAU INFORMASI (e1-e14) =====
        {
            id: 'e1',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Pernyataan: "Pelajaran olahraga dihapus saja karena tidak penting."\n\nKelemahan argumen tersebut adalah ...',
            image: null,
            options: [
                'Alasannya tidak didukung bukti atau data yang kuat',
                'Menggunakan data statistik lengkap',
                'Memiliki sumber ilmiah',
                'Menyertakan contoh nyata'
            ],
            correct: 'Alasannya tidak didukung bukti atau data yang kuat',
            explanation: 'Alasan "tidak penting" hanya berupa anggapan tanpa bukti.'
        },
        {
            id: 'e2',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Kalimat berikut yang merupakan fakta adalah ...',
            image: null,
            options: [
                'Gunung Bromo adalah gunung terindah di dunia.',
                'Gunung Bromo terletak di Provinsi Jawa Timur.',
                'Mendaki Bromo sangat menyenangkan.',
                'Semua wisatawan pasti terpukau oleh Bromo.'
            ],
            correct: 'Gunung Bromo terletak di Provinsi Jawa Timur.',
            explanation: 'Fakta dapat dibuktikan kebenarannya, sedangkan pilihan lain berupa penilaian subjektif.'
        },
        {
            id: 'e3',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Kalimat berikut yang merupakan opini adalah ...',
            image: null,
            options: [
                'Air mendidih pada suhu 100 derajat Celsius pada tekanan standar.',
                'Sungai Musi mengalir di Sumatera Selatan.',
                'Soto adalah makanan terenak di dunia.',
                'Bulan mengelilingi Bumi.'
            ],
            correct: 'Soto adalah makanan terenak di dunia.',
            explanation: '"Terenak" adalah penilaian subjektif yang tidak dapat dibuktikan secara objektif.'
        },
        {
            id: 'e4',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Iklan: "Obat pelangsing X dijamin menurunkan berat badan 10 kilogram dalam seminggu tanpa efek samping!"\n\nKelemahan iklan tersebut adalah ...',
            image: null,
            options: [
                'Klaimnya berlebihan dan tidak disertai bukti ilmiah',
                'Menggunakan bahasa baku',
                'Menyebutkan sumber penelitian',
                'Memuat data yang akurat'
            ],
            correct: 'Klaimnya berlebihan dan tidak disertai bukti ilmiah',
            explanation: 'Janji hasil ekstrem tanpa bukti penelitian patut dicurigai.'
        },
        {
            id: 'e5',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'true_false',
            question: 'Gagasan yang baik harus didukung alasan dan bukti yang relevan.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Benar',
            explanation: 'Alasan dan bukti yang relevan membuat gagasan dapat dipertanggungjawabkan.'
        },
        {
            id: 'e6',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Gagasan: "Bermain gim lebih dari 8 jam sehari membuat remaja kurang tidur."\n\nData yang paling kuat mendukung gagasan tersebut adalah ...',
            image: null,
            options: [
                'Gim daring sangat populer di kalangan remaja.',
                'Survei terhadap 1.000 pelajar menunjukkan pemain gim lebih dari 8 jam per hari rata-rata tidur kurang dari 6 jam.',
                'Harga konsol gim terus menurun setiap tahun.',
                'Banyak remaja menyukai gim petualangan.'
            ],
            correct: 'Survei terhadap 1.000 pelajar menunjukkan pemain gim lebih dari 8 jam per hari rata-rata tidur kurang dari 6 jam.',
            explanation: 'Hanya data survei ini yang langsung menghubungkan lama bermain gim dengan kurang tidur.'
        },
        {
            id: 'e7',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nBersepeda ke sekolah mengurangi emisi karbon, menghemat biaya transportasi, dan menyehatkan tubuh.\n\nJudul yang paling sesuai dengan isi teks adalah ...',
            image: null,
            options: [
                'Sejarah Sepeda di Indonesia',
                'Manfaat Bersepeda ke Sekolah',
                'Cara Merakit Sepeda',
                'Harga Sepeda Terbaru'
            ],
            correct: 'Manfaat Bersepeda ke Sekolah',
            explanation: 'Teks berisi tiga manfaat bersepeda ke sekolah.'
        },
        {
            id: 'e8',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Bacalah teks berikut!\n\nMembaca buku fisik membantu konsentrasi, sedangkan membaca layar dalam waktu lama cenderung melelahkan mata.\n\nPernyataan yang sesuai dengan teks adalah ...',
            image: null,
            options: [
                'Membaca buku fisik mengganggu konsentrasi.',
                'Membaca layar terlalu lama dapat melelahkan mata.',
                'Membaca layar lebih menyehatkan daripada buku.',
                'Buku fisik membuat mata cepat lelah.'
            ],
            correct: 'Membaca layar terlalu lama dapat melelahkan mata.',
            explanation: 'Sesuai dengan klausa kedua pada teks.'
        },
        {
            id: 'e9',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA ciri kalimat opini!',
            image: null,
            options: [
                'Mengandung kata penilaian (misalnya indah, terbaik)',
                'Dapat dibuktikan dengan data',
                'Bersifat subjektif',
                'Berisi angka statistik hasil survei'
            ],
            correct: ['Mengandung kata penilaian (misalnya indah, terbaik)', 'Bersifat subjektif'],
            explanation: 'Opini berupa penilaian atau pendapat pribadi, bukan fakta yang terbukti.'
        },
        {
            id: 'e10',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Pernyataan "Semua remaja kecanduan gawai" memiliki kelemahan karena ...',
            image: null,
            options: [
                'Menggeneralisasi tanpa data yang memadai',
                'Menggunakan bahasa baku',
                'Terlalu singkat',
                'Memakai kata hubung'
            ],
            correct: 'Menggeneralisasi tanpa data yang memadai',
            explanation: 'Kata "semua" menyiratkan generalisasi yang sulit dibuktikan.'
        },
        {
            id: 'e11',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Tanggapan yang paling santun dan kritis terhadap pendapat teman adalah ...',
            image: null,
            options: [
                'Pendapatmu bodoh sekali.',
                'Saya kurang setuju karena data survei terbaru menunjukkan hal sebaliknya. Bagaimana menurutmu?',
                'Terserah kamu saja, aku tidak peduli.',
                'Semua orang tahu kamu salah.'
            ],
            correct: 'Saya kurang setuju karena data survei terbaru menunjukkan hal sebaliknya. Bagaimana menurutmu?',
            explanation: 'Tanggapan yang baik menyertakan alasan dan tetap menghargai lawan bicara.'
        },
        {
            id: 'e12',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Beredar pesan berantai bahwa minum air es menyebabkan kanker. Pesan itu tidak mencantumkan sumber ataupun nama ahli.\n\nSikap yang paling tepat adalah ...',
            image: null,
            options: [
                'Langsung menyebarkan pesan tersebut',
                'Memeriksa kebenarannya melalui sumber tepercaya',
                'Mempercayainya karena banyak yang membagikan',
                'Mengabaikan tanpa mencari tahu apa pun'
            ],
            correct: 'Memeriksa kebenarannya melalui sumber tepercaya',
            explanation: 'Informasi tanpa sumber perlu diverifikasi sebelum dipercaya atau disebarkan.'
        },
        {
            id: 'e13',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'true_false',
            question: 'Kritik yang baik terhadap sebuah tulisan sebaiknya menyerang pribadi penulis, bukan isi tulisannya.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Salah',
            explanation: 'Kritik yang baik menilai isi gagasan dengan argumen, bukan menyerang pribadi penulis.'
        },
        {
            id: 'e14',
            topic: 'Evaluasi Gagasan atau Informasi',
            type: 'multiple_choice',
            question: 'Alasan yang paling mendukung gagasan "Kita harus menghemat air" adalah ...',
            image: null,
            options: [
                'Air berwarna bening.',
                'Air bersih semakin langka dan persediaan air tanah menurun setiap tahun.',
                'Banyak orang suka berenang.',
                'Air dijual di warung.'
            ],
            correct: 'Air bersih semakin langka dan persediaan air tanah menurun setiap tahun.',
            explanation: 'Kelangkaan air adalah alasan logis dan relevan untuk berhemat.'
        },
        // ===== UNSUR INTRINSIK / EKSTRINSIK (u1-u14) =====
        {
            id: 'u1',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Bacalah kutipan cerpen berikut!\n\nMalam itu hujan turun deras. Raka duduk termenung di teras rumah neneknya, menunggu ayahnya yang tak kunjung pulang dari kota.\n\nLatar waktu pada kutipan tersebut adalah ...',
            image: null,
            options: ['Pagi hari', 'Siang hari', 'Malam hari', 'Sore hari'],
            correct: 'Malam hari',
            explanation: 'Kata "malam itu" menunjukkan latar waktu.'
        },
        {
            id: 'u2',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Bacalah kutipan cerpen berikut!\n\nMalam itu hujan turun deras. Raka duduk termenung di teras rumah neneknya, menunggu ayahnya yang tak kunjung pulang dari kota.\n\nLatar suasana pada kutipan tersebut adalah ...',
            image: null,
            options: ['Riang', 'Cemas dan sendu', 'Tegang karena perkelahian', 'Meriah'],
            correct: 'Cemas dan sendu',
            explanation: 'Hujan deras, termenung, dan menunggu ayah yang tak kunjung pulang menciptakan suasana cemas dan sendu.'
        },
        {
            id: 'u3',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Bacalah kutipan berikut!\n\nKini Pak Hasan sudah menjadi pengusaha sukses. Ia teringat saat sepuluh tahun lalu masih menjadi pedagang asongan di terminal.\n\nTeknik penceritaan yang digunakan adalah ...',
            image: null,
            options: ['Sorot balik (flashback)', 'Alur maju murni', 'Dialog batin', 'Pembayangan'],
            correct: 'Sorot balik (flashback)',
            explanation: 'Tokoh mengenang peristiwa masa lalu dalam alur cerita.'
        },
        {
            id: 'u4',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Lina membagi bekal makan siangnya kepada temannya yang tidak membawa bekal, meski dirinya masih lapar.\n\nWatak tokoh Lina adalah ...',
            image: null,
            options: ['Pelit', 'Peduli dan dermawan', 'Sombong', 'Pemarah'],
            correct: 'Peduli dan dermawan',
            explanation: 'Tindakan berbagi walau lapar menunjukkan kepedulian dan kedermawanan.'
        },
        {
            id: 'u5',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Aku menatap langit sore itu. Hatiku berdebar menanti pengumuman kelulusan.\n\nSudut pandang yang digunakan adalah ...',
            image: null,
            options: ['Orang ketiga serba tahu', 'Orang pertama pelaku utama', 'Orang ketiga pengamat', 'Orang kedua'],
            correct: 'Orang pertama pelaku utama',
            explanation: 'Kata ganti "aku" menunjukkan tokoh utama bercerita sendiri.'
        },
        {
            id: 'u6',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Anto selalu menunda tugasnya hingga menjelang tenggat. Akhirnya ia gagal dalam ujian akhir.\n\nAmanat yang tepat adalah ...',
            image: null,
            options: [
                'Jangan menunda-nunda pekerjaan',
                'Ujian akhir itu sulit',
                'Belajarlah hanya saat ujian',
                'Tugas sebaiknya dikerjakan orang lain'
            ],
            correct: 'Jangan menunda-nunda pekerjaan',
            explanation: 'Akibat kegagalan Anto menjadi pesan bagi pembaca agar tidak menunda pekerjaan.'
        },
        {
            id: 'u7',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Sebuah cerita mengisahkan anak penjual koran yang tetap bersekolah dengan semangat meskipun hidup serba kekurangan.\n\nTema cerita tersebut adalah ...',
            image: null,
            options: ['Persahabatan', 'Perjuangan meraih pendidikan', 'Kisah cinta remaja', 'Petualangan di hutan'],
            correct: 'Perjuangan meraih pendidikan',
            explanation: 'Gagasan pokok cerita adalah perjuangan anak untuk tetap bersekolah.'
        },
        {
            id: 'u8',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Berikut yang termasuk unsur ekstrinsik karya sastra adalah ...',
            image: null,
            options: ['Tokoh', 'Alur', 'Latar belakang pengarang', 'Latar'],
            correct: 'Latar belakang pengarang',
            explanation: 'Unsur ekstrinsik berada di luar karya, misalnya biografi pengarang dan kondisi masyarakat.'
        },
        {
            id: 'u9',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_select',
            question: 'Pilihlah SEMUA unsur intrinsik karya sastra!',
            image: null,
            options: ['Tema', 'Biografi pengarang', 'Alur', 'Nilai sosial masyarakat saat karya dibuat'],
            correct: ['Tema', 'Alur'],
            explanation: 'Biografi pengarang dan kondisi masyarakat termasuk unsur ekstrinsik.'
        },
        {
            id: 'u10',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Meskipun kaya, ia tidak pernah sombong dan selalu menolong tetangga yang kesulitan.\n\nNilai yang terkandung dalam kutipan tersebut adalah ...',
            image: null,
            options: ['Kerendahan hati dan kepedulian sosial', 'Kerja keras', 'Keserakahan', 'Kesetiaan pada negara'],
            correct: 'Kerendahan hati dan kepedulian sosial',
            explanation: 'Tidak sombong dan suka menolong menunjukkan kerendahan hati dan kepedulian sosial.'
        },
        {
            id: 'u11',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'true_false',
            question: 'Klimaks merupakan puncak konflik dalam sebuah alur cerita.',
            image: null,
            options: ['Benar', 'Salah'],
            correct: 'Benar',
            explanation: 'Klimaks adalah titik ketegangan tertinggi sebelum penyelesaian.'
        },
        {
            id: 'u12',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Majas yang terdapat pada kalimat "Matahari tersenyum menyambut pagi" adalah ...',
            image: null,
            options: ['Hiperbola', 'Personifikasi', 'Metafora', 'Ironi'],
            correct: 'Personifikasi',
            explanation: 'Benda mati (matahari) digambarkan bertingkah laku seperti manusia.'
        },
        {
            id: 'u13',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Hatinya bimbang antara mengakui kesalahan atau diam saja.\n\nJenis konflik yang dialami tokoh adalah ...',
            image: null,
            options: ['Konflik batin', 'Konflik antartokoh', 'Konflik dengan alam', 'Konflik dengan masyarakat'],
            correct: 'Konflik batin',
            explanation: 'Pertentangan terjadi dalam diri tokoh sendiri.'
        },
        {
            id: 'u14',
            topic: 'Unsur Intrinsik/Ekstrinsik',
            type: 'multiple_choice',
            question: 'Sebuah novel menggambarkan tradisi sedekah bumi yang hidup dalam masyarakat Jawa. Gambaran tradisi tersebut termasuk ...',
            image: null,
            options: [
                'Unsur intrinsik berupa alur',
                'Unsur intrinsik berupa tema',
                'Unsur ekstrinsik berupa nilai budaya',
                'Unsur intrinsik berupa amanat'
            ],
            correct: 'Unsur ekstrinsik berupa nilai budaya',
            explanation: 'Nilai budaya masyarakat termasuk unsur ekstrinsik yang memengaruhi karya.'
        },
    ];
}
