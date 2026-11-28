/* GEALDO · Teks antarmuka berbahasa Inggris (hanya tampilan; data & logika tidak berubah) */
(function () {
    let LANG = 'id';

    try {
        LANG = localStorage.getItem('gealdo_lang') === 'en' ? 'en' : 'id';
    }
    catch (e) {
    }

    const DEV_ID = DEVELOPERS.map(d => ({ task: d.task, desc: d.desc, long: d.long }));

    const DEV_EN = [
        {
            task: 'Concept & Web Lead',
            desc: 'Core platform development',
            long: 'Designed the platform architecture, built the system, and implemented real-time forum and leaderboard sync.'
        },
        {
            task: 'Data & Research',
            desc: 'Sourcing data for the website',
            long: 'Collected and organised data from multiple sources so that every question and lesson matches the reference material.'
        },
        {
            task: 'UI/UX & Content Curation',
            desc: 'Creating design and inspiration',
            long: 'Designed the website, contributed content ideas, and decided which data should be included.'
        }
    ];

    const TITLES = {
        en: 'GEALDO – Adaptive Learning Platform',
        id: 'GEALDO - Platform Pembelajaran Adaptif'
    };

    function applyDev() {
        const src = LANG === 'en' ? DEV_EN : DEV_ID;
        DEVELOPERS.forEach((d, i) => {
            if (src[i])
                Object.assign(d, src[i]);
        });
    }

    applyDev();
    document.title = TITLES[LANG];

    const D = {
        /* nav & drawer */
        'Beranda': 'Home',
        'Materi': 'Lessons',
        'Latihan': 'Practice',
        'Papan Skor': 'Leaderboard',
        'Saran': 'Feedback',
        'Menu Fitur': 'Menu',
        'Mulai': 'Start',
        'Mulai Belajar': 'Get Started',
        'Bilah Fitur Gealdo': 'Navigation',
        'Beranda Utama': 'Home',
        'Analisis Belajar': 'Analytics Dashboard',
        'Modul Materi TKA': 'Learning Modules',
        'Sesi Latihan Soal': 'Practice Sessions',
        'Komunitas Chat': 'Community Chat',
        'Perangkum PDF': 'PDF Summarizer',
        'Papan Skor Performa': 'Performance Leaderboard',
        'Tim Developer': 'Developer Team',
        'Saran & Kritik': 'Feedback',
        'BARU': 'NEW',
        'Sistem Pembelajaran Adaptif': 'Adaptive Learning System',
        /* landing */
        'Kejar Mimpi Mu Setinggi Langit': 'Reach for the Sky',
        'Latih Kemampuanmu Di Gealdo': 'Train Your Skills with Gealdo',
        'Platform pembelajaran khusus tingkat SMP untuk meningkatkan kemampuan dan cara berpikir': 'A learning platform for junior high students to sharpen skills and critical thinking.',
        'Latih Kemampuanmu': 'Start Training',
        'Lihat Materi': 'Browse Lessons',
        'Keunggulan Gealdo': 'Why Gealdo',
        'Dirancang khusus dengan pendekatan riset pendidikan modern.': 'Designed with a modern, research-based approach to education.',
        'Diagnosis Pintar': 'Smart Diagnosis',
        'Tes awal mengukur pemahaman awal dan memetakan kelemahan konsep secara akurat.': 'An initial test measures your baseline and pinpoints conceptual gaps accurately.',
        'Pendamping Belajar': 'Learning Companion',
        'Ditemani pendamping belajar 24/7 yang membimbing langkah demi langkah tanpa langsung memberikan jawaban instan.': 'A 24/7 learning companion that guides you step by step instead of handing out instant answers.',
        'Analisis Kesalahan': 'Mistake Analysis',
        'Setiap jawaban salah dievaluasi untuk memberikan rekomendasi latihan ulang yang tepat sasaran.': 'Every wrong answer is analysed to recommend targeted practice.',
        '© 2026 GEALDO. Platform Pembelajaran Adaptif untuk SMP.': '© 2026 GEALDO. Adaptive Learning Platform for Junior High School.',
        'Privasi': 'Privacy',
        'Tentang Developer': 'About the Team',
        /* modal & dialogs */
        'Informasi': 'Information',
        'Pesan sistem.': 'System message.',
        'Batal': 'Cancel',
        'Mengerti': 'Got it',
        'Tes Selesai!': 'Test Complete!',
        'Pendaftaran Berhasil': 'Registration Successful',
        'Latihan Dikunci': 'Practice Locked',
        'Yakin ingin mengakhiri tes sekarang?': 'Are you sure you want to end the test now?',
        'Hapus Pesan': 'Delete Message',
        'Hapus Catatan': 'Delete Entry',
        'Hapus Riwayat': 'Delete History',
        'Hapus Masukan': 'Delete Feedback',
        'Segera Hadir': 'Coming Soon',
        'Buat Ulang Soal': 'Regenerate Questions',
        /* onboarding & practice */
        'Mulai Perjalanan Belajarmu': 'Begin Your Learning Journey',
        'Masukkan nama panggilan dan pilih mata pelajaran favorit untuk memulai.': 'Enter your nickname and choose a subject to begin.',
        'Nama Panggilan': 'Nickname',
        'Pilih Mata Pelajaran Utama': 'Choose Your Main Subject',
        'Bahasa Indonesia (Segera Hadir)': 'Bahasa Indonesia (Coming Soon)',
        'Mulai Tes Diagnostik': 'Start Diagnostic Test',
        'Contoh: Budi': 'e.g. Alex',
        'Matematika': 'Mathematics',
        'Mode Latihan Soal': 'Practice Mode',
        'Pilih mata pelajaran untuk memulai latihan mandiri.': 'Choose a subject to start independent practice.',
        'Mata Pelajaran': 'Subject',
        'Mulai Latihan Sekarang': 'Start Practicing',
        /* test */
        'Tes Diagnostik TKA': 'TKA Diagnostic Test',
        'Lewati Soal Ini': 'Skip',
        'Pilih Jawaban': 'Select Your Answer',
        'Memuat soal...': 'Loading question...',
        'Topik': 'Topic',
        'Sebelumnya': 'Previous',
        'Selanjutnya': 'Next',
        'Selesaikan Tes': 'Finish Test',
        ': soal berikutnya ·': ': next ·',
        ': sebelumnya/berikutnya ·': ': prev/next ·',
        'atau': 'or',
        ': pilih jawaban ·': ': choose ·',
        ': lewati ·': ': skip ·',
        ': selesaikan tes': ': finish',
        /* dashboard */
        'Ringkasan Belajar': 'Main Dashboard',
        'Mulai Tes Diagnostik Baru': 'Start New Diagnostic Test',
        'Latihan Soal': 'Practice Questions',
        'Total Soal': 'Total Questions',
        'Akurasi Rata-Rata': 'Average Accuracy',
        'Sesi Selesai': 'Completed Sessions',
        'Catatan Kesalahan': 'Mistake Log',
        'Grafik Akurasi': 'Accuracy Chart',
        'Benar': 'Correct',
        'Salah': 'Wrong',
        'AKURASI': 'ACCURACY',
        'Ringkasan Hasil': 'Results Summary',
        'kesalahan tercatat': 'mistakes logged',
        'hari ini': 'today',
        'Topik perlu diperkuat': 'Topics to strengthen',
        'Lihat Hasil Hari Ini': "View Today's Results",
        'Latihan Ulang': 'Retry Mistakes',
        'Hasil Hari Ini': "Today's Results",
        'Soal dijawab': 'Answered',
        'Sesi selesai': 'Sessions',
        'Sesi Tes Hari Ini': "Today's Test Sessions",
        'Akurasi per Topik': 'Accuracy by Topic',
        'Sebaran Kesalahan per Topik': 'Mistakes by Topic',
        'Seluruh Rangkuman Jawaban Salah': 'All Wrong Answers',
        'Latihan Ulang dari Kesalahan': 'Practice From Mistakes',
        'Kesalahan Terbaru': 'Recent Mistakes',
        'Belum ada kesalahan tercatat.': 'No mistakes logged yet.',
        'Belum ada data. Kerjakan tes atau latihan soal untuk melihat grafik.': 'No data yet. Take a test or practice to see your chart.',
        'Belum ada tes yang diselesaikan hari ini.': 'No tests completed today.',
        /* modules */
        'Materi Pembelajaran TKA SMP': 'TKA Junior High Learning Materials',
        'Daftar lengkap materi Matematika sesuai kisi-kisi asesmen. Materi Bahasa Indonesia segera hadir.': 'Complete list of Mathematics topics aligned with the assessment framework. Bahasa Indonesia materials are coming soon.',
        'Topik Utama': 'Core Topic',
        'Materi esensial dan contoh soal latihan TKA tingkat SMP.': 'Essential material and practice questions for junior high TKA.',
        'Latihan Soal Topik Ini': 'Practice This Topic',
        'Materi Bahasa Indonesia sedang disiapkan': 'Bahasa Indonesia materials are being prepared',
        'Sementara ini, kamu bisa berlatih Matematika terlebih dahulu.': 'For now, you can start with Mathematics.',
        'Bilangan Real': 'Real Numbers',
        'Persamaan dan Pertidaksamaan Linear': 'Linear Equations and Inequalities',
        'Bentuk Aljabar': 'Algebraic Expressions',
        'Fungsi': 'Functions',
        'Barisan dan Deret': 'Sequences and Series',
        'Objek Geometri': 'Geometric Objects',
        'Pengukuran': 'Measurement',
        'Transformasi Geometri': 'Geometric Transformations',
        'Data': 'Data',
        'Peluang': 'Probability',
        /* quiz */
        'Lembar Soal': 'Question Sheet',
        'terjawab': 'answered',
        'Kembali': 'Back',
        'Kembali ke Materi': 'Back to Lessons',
        'Kembali ke Ringkasan': 'Back to Dashboard',
        'Kembali ke Perangkum': 'Back to Summarizer',
        'Hasil': 'Results',
        'Ulangi Soal': 'Retry',
        'Soal Baru': 'New Questions',
        'Jawabanmu benar.': 'Correct answer.',
        'Pembahasan:': 'Step-by-step solution:',
        'Mohon tunggu, soal sedang disiapkan.': 'Please wait, your questions are being prepared.',
        /* forum */
        'Komunitas Diskusi GEALDO': 'GEALDO Discussion Community',
        'Berbagi soal dan berdiskusi secara real-time': 'Share questions and discuss in real time',
        'Kirim': 'Send',
        'Tulis pesan diskusi...': 'Write a message...',
        'Masuk dengan Google': 'Sign in with Google',
        'Masuk untuk Bergabung ke Forum': 'Sign in to Join the Forum',
        'Forum diskusi GEALDO hanya untuk pengguna yang sudah login dengan akun Google.': 'The GEALDO forum is available to users signed in with a Google account.',
        'Belum ada pesan. Jadilah yang pertama menyapa!': 'No messages yet. Be the first to say hi!',
        'Memuat pesan...': 'Loading messages...',
        'Forum Diskusi': 'Discussion Forum',
        'Tanya soal, bagikan cara, dan belajar bareng': 'Ask questions, share methods, and study together',
        'Gambar siap dikirim': 'Image ready to send',
        'Ekspor CSV': 'Export CSV',
        'Masuk': 'In',
        'Semua': 'All',
        /* pdf */
        'Unggah PDF/TXT atau tempel teks materi untuk diringkas secara otomatis.': 'Upload a PDF/TXT or paste study material to summarise it automatically.',
        'Pilih file PDF atau TXT': 'Choose a PDF or TXT file',
        'Atau tempelkan teks materi di sini...': 'Or paste your study material here...',
        'Ringkas Dokumen': 'Summarise Document',
        'Riwayat Ringkasan': 'Summary History',
        'Hasil Ringkasan:': 'Summary:',
        'Jadikan Latihan Soal': 'Generate Practice Questions',
        'Buka Soal': 'Open Questions',
        'Buat Ulang': 'Regenerate',
        /* leaderboard */
        'Papan Skor TKA': 'Live TKA Leaderboard',
        'Peringkat siswa berprestasi dalam persiapan GEALDO. Beri like untuk menyemangati temanmu!': 'Top students preparing with GEALDO. Give a like to cheer on your friends!',
        'Belum ada': 'None yet',
        'Masuk dengan Google untuk ikut & memberi like': 'Sign in with Google to join & like',
        /* feedback */
        'Suara Pengguna': 'User Voice',
        'Kirim Masukan': 'Submit Feedback',
        'Masukan Pengguna': 'User Feedback',
        'Terbaru': 'Latest',
        'Paling Berguna': 'Most Helpful',
        'Berguna': 'Helpful',
        'Masukanmu diperiksa terlebih dahulu. Hanya yang sopan dan relevan yang ditampilkan, lalu pengguna lain menilai apakah masukan itu berguna.': 'Your feedback is reviewed first. Only polite, relevant messages are shown, then other users rate how helpful they are.',
        'Tulis saran atau kritikmu untuk GEALDO...': 'Write your suggestion or critique for GEALDO...',
        'Saran Fitur': 'Feature Suggestion',
        'Bug / Masalah': 'Bug / Issue',
        'Desain & Tampilan': 'Design & Interface',
        'Materi & Soal': 'Content & Questions',
        'Lainnya': 'Other',
        /* developers & settings */
        'Terima Kasih': 'Thank You',
        'Tim di Balik GEALDO': 'The Team Behind GEALDO',
        'Tarik kartunya, lalu lepas. Kartu bisa saling bersenggolan.': 'Pull the card, then let go. The cards can bump into each other.',
        'GEALDO dibangun untuk membantu siswa SMP mempersiapkan Tes Kemampuan Akademik dengan cara yang adaptif, menyenangkan, dan terukur. Terima kasih sudah belajar bersama kami!': 'GEALDO is built to help junior high students prepare for the Academic Ability Test in an adaptive, engaging, and measurable way. Thank you for learning with us!',
        'Notifikasi browser: aktif.': 'Browser notifications: enabled.',
        'Notifikasi browser diblokir. Ubah di pengaturan situs.': 'Browser notifications are blocked. Change this in your site settings.',
        'Notifikasi browser belum diizinkan.': 'Browser notifications are not allowed yet.',
        'Browser ini tidak mendukung notifikasi sistem. Pengingat tetap muncul di dalam aplikasi.': 'This browser does not support system notifications. Reminders will still appear in the app.',
        '1 menit (uji coba)': '1 minute (trial)',
        '30 menit': '30 minutes',
        '45 menit': '45 minutes',
        '1 jam': '1 hour',
        '2 jam': '2 hours',
        'Pengaturan': 'Settings',
        'Efek Suara': 'Sound Effects',
        'Bunyi kecil saat kursor melewati tombol.': 'A subtle sound when the cursor passes over buttons.',
        'Efek suara: Aktif': 'Sound effects: On',
        'Efek suara: Mati': 'Sound effects: Off',
        'Pengingat Belajar': 'Study Reminders',
        'Aktifkan pengingat': 'Enable reminders',
        'Ingatkan jika belum belajar selama': 'Remind me if I haven’t studied for',
        'Izinkan Notifikasi Browser': 'Allow Browser Notifications',
        'Tes': 'Test'
    };

    const R = [
        [
            /^Halo, (.+)!$/,
            (m, n) => 'Hello, ' + n + '!'
        ],
        [
            /^Siap melanjutkan persiapan TKA untuk mata pelajaran (.+) hari ini\?$/,
            (m, s) => 'Ready to continue your TKA preparation for ' + (D[s] || s) + ' today?'
        ],
        [
            /^(.+) - Sesi Tes$/,
            (m, s) => (D[s] || s) + ' · Live Session'
        ],
        [
            /^Soal (\d+) dari (\d+)$/,
            (m, a, b) => 'Question ' + a + ' of ' + b
        ],
        [
            /^(\d+)% · (\d+) soal$/,
            (m, p, n) => p + '% · ' + n + ' questions'
        ],
        [
            /^·\s*(\d+)\/(\d+) benar$/,
            (m, a, b) => '· ' + a + '/' + b + ' correct'
        ],
        [
            /^(\d+) dokumen$/,
            (m, n) => n + ' documents'
        ],
        [
            /^(\d+) Poin$/,
            (m, n) => n + ' pts'
        ],
        [
            /^(\d+) soal · (.+)$/,
            (m, n, t) => n + ' questions · ' + t
        ],
        [
            /^(.+) · 5 soal$/,
            (m, t) => (D[t] || t) + ' · 5 questions'
        ],
        [
            /^Jawabanmu belum tepat\. Jawaban yang benar: (.+)$/,
            (m, a) => 'Not quite. Correct answer: ' + a
        ],
        [
            /^Skor (\d+)\/(\d+)$/,
            (m, a, b) => 'Score ' + a + '/' + b
        ],
        [
            /^(\d+)% benar · (.+)$/,
            (m, p, t) => p + '% correct · ' + t
        ]
    ];

    const SKIP = '[data-nolang],script,style,textarea,#question-text-box,#answer-options-container,#quiz-sheet,#chat-messages-list,.lanyard-labels,.whitespace-pre-wrap';

    function tr(s, parent) {
        const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), c = m[2];

        if (!c)
            return s;

        let out;

        if (c === 'Keluar')
            out = (parent && parent.closest && parent.closest('button.text-red-600')) ? 'Sign out' : 'Out';
        else if (D[c] !== undefined)
            out = D[c];
        else
            for (const [re, fn] of R)
                if (re.test(c)) {
                    out = c.replace(re, fn);
                    break;
                }

        return out === undefined ? s : m[1] + out + m[3];
    }

    const orig = new WeakMap(), touched = new Set(), origA = new WeakMap(), touchedA = new Set();

    function fix(t) {
        if (LANG !== 'en')
            return;

        const p = t.parentNode;

        if (!p || (p.closest && p.closest(SKIP)))
            return;

        const n = tr(t.nodeValue, p);

        if (n !== t.nodeValue) {
            if (!orig.has(t))
                orig.set(t, t.nodeValue);

            touched.add(t);
            t.nodeValue = n;
        }
    }

    function attrs(el) {
        if (LANG !== 'en')
            return;

        ['placeholder', 'title', 'aria-label'].forEach(a => {
            const v = el.getAttribute && el.getAttribute(a);

            if (!v)
                return;

            const n = tr(v, el);

            if (n !== v) {
                const o = origA.get(el) || {};

                if (!(a in o))
                    o[a] = v;

                origA.set(el, o);
                touchedA.add(el);
                el.setAttribute(a, n);
            }
        });
    }

    function walk(root) {
        if (root.nodeType === 3)
            return fix(root);

        if (root.nodeType !== 1 || (root.closest && root.closest(SKIP)))
            return;

        attrs(root);

        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
            acceptNode: n => (n.nodeType === 1 && n.matches(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
        });

        let n;

        while ((n = w.nextNode())) {
            if (n.nodeType === 3)
                fix(n);
            else
                attrs(n);
        }
    }

    const cfg = { childList: true, subtree: true, characterData: true };

    const pending = new Set();
    let sched = false;

    const mo = new MutationObserver(ms => {
        ms.forEach(m => {
            if (m.type === 'childList')
                m.addedNodes.forEach(n => pending.add(n));
            else
                pending.add(m.target);
        });

        if (!sched) {
            sched = true;
            requestAnimationFrame(flush);
        }
    });

    function flush() {
        sched = false;
        mo.disconnect();

        pending.forEach(n => {
            if (n.isConnected)
                walk(n);
        });
        pending.clear();

        if (touched.size > 3000)
            touched.forEach(n => {
                if (!n.isConnected)
                    touched.delete(n);
            });

        ensureLangUI();

        mo.observe(document.body, cfg);
    }
    /* ---- pengalih bahasa di halaman Developer > Pengaturan ---- */

    function paintLang() {
        const d = document.getElementById('lang-box');

        if (!d)
            return;

        const en = LANG === 'en';

        const T = en ? {
            t: 'Language',
            d: 'Switch the interface language. Only some of the text changes.'
        } : {
            t: 'Bahasa',
            d: 'Ganti bahasa antarmuka. Hanya sebagian teks yang berubah.'
        };

        const btn = (c, label) => `<button type="button" data-lang="${c}" aria-pressed="${LANG === c}" class="px-4 py-1.5 text-xs font-semibold rounded-lg smooth-trans" style="${LANG === c ? 'background:var(--card);box-shadow:var(--raise-sm);color:var(--ink)' : 'background:transparent;color:var(--ink-3)'}">${label}</button>`;

        d.innerHTML = `<p class="text-sm font-semibold text-slate-800 mb-1">${T.t}</p><p class="text-xs text-slate-500 mb-3">${T.d}</p><div role="group" aria-label="${T.t}" class="inline-flex p-1 rounded-xl" style="background:var(--cream-100);box-shadow:var(--inset-sm)">${btn('en', 'English')}${btn('id', 'Indonesia')}</div>`;
    }

    function ensureLangUI() {
        const b = document.getElementById('sound-toggle');

        if (!b || document.getElementById('lang-box'))
            return;

        const d = document.createElement('div');
        d.id = 'lang-box';
        d.className = 'mt-5';
        d.setAttribute('data-nolang', '');

        b.parentElement.appendChild(d);
        paintLang();
    }

    function setLang(l) {
        if (l === LANG)
            return;

        LANG = l;

        try {
            localStorage.setItem('gealdo_lang', l);
        }
        catch (e) {
        }

        applyDev();
        document.title = TITLES[l];

        mo.disconnect();

        if (l === 'id') {
            touched.forEach(n => {
                if (n.isConnected && orig.has(n))
                    n.nodeValue = orig.get(n);
            });
            touched.clear();

            touchedA.forEach(el => {
                const o = origA.get(el);

                if (o && el.isConnected)
                    for (const a in o)
                        el.setAttribute(a, o[a]);
            });

            touchedA.clear();
        }

        mo.observe(document.body, cfg);

        if (typeof renderView === 'function')
            renderView();

        if (l === 'en')
            walk(document.body);

        ensureLangUI();
        paintLang();
    }

    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('[data-lang]');

        if (b)
            setLang(b.getAttribute('data-lang'));
    });

    walk(document.body);
    mo.observe(document.body, cfg);
})();
