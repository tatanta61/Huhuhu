/* =====================================================================
           RENDER VIEW
           ===================================================================== */
function renderView() {
    if (typeof viewCleanup === 'function') {
        try {
            viewCleanup();
        }
        catch (e) {
        }

        viewCleanup = null;
    }

    if (router.current !== 'test')
        testActive = false;

    if (typeof stopSpeaking === 'function')
        stopSpeaking();

    if (router.current !== 'test') {
        testGrace = false;
        document.body.classList.remove('gz-grace');
    }

    if (router.current !== 'test' && testTimerInterval) {
        clearInterval(testTimerInterval);
        testTimerInterval = null;
    }

    const root = document.getElementById('app-root');

    root.innerHTML = '';

    const authNav = document.getElementById('auth-nav-container');

    /* Tombol "Mulai Belajar", nama pengguna, dan "Keluar" dipindah: profil dan keluar akun ada di Pengaturan. */
    authNav.innerHTML = '';

    switch (router.current) {
        case 'landing':
            renderLanding(root);
            break;
        case 'onboarding':
            renderOnboarding(root);
            break;
        case 'dashboard':
            renderDashboard(root);
            break;
        case 'modules':
            renderModules(root);
            break;
        case 'practice':
            renderPractice(root);
            break;
        case 'test':
            renderTest(root);
            break;
        case 'quiz':
            renderQuiz(root);
            break;
        case 'chat':
            renderChat(root);
            break;
        case 'pdfsummarizer':
            renderPdfSummarizer(root);
            break;
        case 'leaderboard':
            renderLeaderboard(root);
            break;
        case 'developers':
            renderDevelopers(root);
            break;
        case 'feedback':
            renderFeedback(root);
            break;
        default:
            if (window.renderExtra && renderExtra(root))
                break;

            renderLanding(root);
    }

    const curNav = router.current === 'test' ? 'practice' : (router.current === 'quiz' ? (quizRun && quizRun.kind === 'doc' ? 'pdfsummarizer' : 'practice') : router.current);

    document.querySelectorAll('[data-nav]').forEach(b => {
        if (b.dataset.nav === curNav)
            b.setAttribute('aria-current', 'page');
        else
            b.removeAttribute('aria-current');
    });

    icons();
}
// 1. Landing Page


// 2. Onboarding
