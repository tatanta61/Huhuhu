/* =====================================================================
   Router
   ===================================================================== */

let viewCleanup = null;

let testActive = false;

let testGrace = false, testEndAt = 0, testGraceLeft = 0;

let aiOk = false;

const router = {
    current: 'landing',
    params: null,
    navigate(view, params = null) {
        const _subj = params && params.subject;

        if (_subj === 'Bahasa Indonesia' && (view === 'test' || view === 'quiz')) {
            alertModal('Segera Hadir', 'Materi dan latihan Bahasa Indonesia masih disiapkan dan akan segera hadir. Silakan berlatih Matematika dulu.');

            return;
        }

        if (testActive && (view === 'quiz' || view === 'pdfsummarizer')) {
            alertModal('Latihan Dikunci', 'Latihan soal dan Perangkum PDF dikunci selama tes berlangsung agar hasilmu murni. Selesaikan tes dulu.');

            return;
        }

        this.current = view;

        this.params = params;

        window.scrollTo(0, 0);

        renderView();
    }
};
