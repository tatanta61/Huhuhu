async function publishScore(force = false) {
    if (!authUser)
        return;

    try {
        const be = await Backend.get();

        await be.upsertScore(authUser, {
            score: appState.stats.correctCount * 10,
            subject: (appState.user && appState.user.subject) || '-'
        });
    }
    catch (e) {
        console.warn('publishScore', e);
    }
}

async function doSignIn() {
    try {
        const be = await Backend.get();
        await be.signIn();
    }
    catch (e) {
        toast('Gagal masuk: ' + (e.code || e.message), 'error', 6000);
    }
}

async function doSignOut() {
    const be = await Backend.get();
    await be.signOut();
    toast('Kamu telah keluar dari akun forum.', 'info');
}
