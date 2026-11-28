function handleOnboardingSubmit(e) {
    e.preventDefault();

    const nickname = document.getElementById('onboard-nickname').value.trim();

    const subject = document.getElementById('onboard-subject').value;

    if (!nickname)
        return;

    window.gzClaimNick(nickname).then(ok => {
        if (!ok)
            return;

        /* bila akun Google ini sudah punya username (misalnya dari perangkat lain), username itu yang dipakai */
        const final = (window.gzAccountNick && window.gzAccountNick()) || nickname;

        appState.user = { nickname: final, subject, grade: 'SMP' };

        saveState();

        alertModal('Pendaftaran Berhasil', 'Halo ' + final + '! Mari kita mulai Tes Diagnostik 70 Menit.', () => {
            router.navigate('test', { subject });
        });
    });
}
// 3. Test Interface
