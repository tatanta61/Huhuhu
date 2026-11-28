/* =====================================================================
   USERNAME UNIK + DATA AKUN
   - Satu akun Google = satu username. Username dan data belajar disimpan di server (Firestore),
     jadi perangkat mana pun yang masuk dengan email yang sama melihat username dan data yang sama.
   - Masuk dengan email lain di perangkat yang sama memuat data email tersebut, bukan data akun sebelumnya.
   ===================================================================== */
(function () {
    var accountNick = '', ready = false, timer = 0, lastUid = null, warned = false;
    var rawSave = window.saveState;

    function fresh() {
        return {
            user: null,
            stats: { totalAnswered: 0, correctCount: 0, completedSessions: 0, streak: 1, accuracyByTopic: {} },
            mistakes: [], testHistory: [], pdfSummaries: [], aiSessions: [], currentSessionId: null, lastStudyAt: 0,
            settings: { sound: true, reminders: true, reminderMinutes: 45, aiModel: 'DigiAi' }
        };
    }
    function replaceState(st) {
        Object.keys(appState).forEach(function (k) { delete appState[k]; });
        Object.assign(appState, st);
        if (typeof Sfx !== 'undefined') Sfx.on = appState.settings.sound !== false;
    }
    function owned() { return !!(authUser && appState.ownerUid === authUser.uid); }

    function serialize() {
        var o = { v: 1, rev: appState.rev || Date.now(), user: appState.user, stats: appState.stats, mistakes: appState.mistakes || [], testHistory: appState.testHistory || [], lastStudyAt: appState.lastStudyAt || 0, settings: appState.settings, profile: appState.profile || null };
        var j = JSON.stringify(o), g = 0;
        while (j.length > 600000 && g++ < 60) {
            if (o.testHistory.length > 20) o.testHistory = o.testHistory.slice(Math.ceil(o.testHistory.length * 0.3));
            else if (o.mistakes.length > 50) o.mistakes = o.mistakes.slice(Math.ceil(o.mistakes.length * 0.3));
            else break;
            j = JSON.stringify(o);
        }
        return j;
    }

    async function push() {
        if (!ready || !owned()) return;
        try {
            var be = await Backend.get();
            if (!be.saveProgress) return;
            await be.saveProgress(authUser.uid, serialize());
        } catch (e) {
            console.warn('saveProgress', e);
            if (!warned) { warned = true; toast('Data belajar belum tersimpan ke akun (' + (e.code || e.message) + '). Pastikan firestore.rules terbaru sudah dipublikasikan.', 'warn', 8000); }
        }
    }
    function schedule() {
        if (!ready || !owned()) return;
        clearTimeout(timer);
        timer = setTimeout(push, 2500);
    }
    function backup() {
        if (!owned()) return;
        try { localStorage.setItem('gealdo_acct_' + authUser.uid, serialize()); } catch (e) { }
    }
    function readBackup(uid) {
        try { return JSON.parse(localStorage.getItem('gealdo_acct_' + uid) || 'null'); } catch (e) { return null; }
    }
    window.gzSyncFlush = async function () { clearTimeout(timer); backup(); await push(); };

    /* setiap saveState juga menjadwalkan simpan ke akun */
    window.saveState = function () {
        appState.rev = Date.now();
        var r = rawSave.apply(this, arguments);
        backup();
        schedule();
        return r;
    };

    window.gzAccountNick = function () { return accountNick; };

    window.gzWipeLocal = function () {
        if (appState.ownerUid) {
            var st = fresh(); st.settings = Object.assign(st.settings, appState.settings);
            replaceState(st);
            try { ['gealdo_test_v1', 'gealdo_quiz_v1'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { }
        } else {
            appState.user = null;
        }
        accountNick = ''; ready = false; lastUid = null; clearTimeout(timer);
        rawSave();
    };

    /* atur ulang data belajar (username dan foto tetap) di perangkat ini dan di akun */
    window.gzResetProgress = async function () {
        var st = fresh(); st.settings = Object.assign(st.settings, appState.settings);
        st.user = appState.user; st.profile = appState.profile; st.ownerUid = appState.ownerUid;
        replaceState(st);
        window.saveState();
        await window.gzSyncFlush();
    };

    async function attach(u) {
        ready = false;
        var be = await Backend.get();
        if (!be.getAccount) return;
        var acc;
        try { acc = await be.getAccount(u.uid); }
        catch (e) { console.warn('getAccount', e); toast('Data akun belum bisa dimuat dari server (' + (e.code || e.message) + ').', 'warn', 7000); return; }

        var cloud = acc.progress, mine = appState.ownerUid === u.uid;
        var bk = readBackup(u.uid);
        if (bk && (!cloud || (bk.rev || 0) > (cloud.rev || 0))) cloud = bk; /* salinan di perangkat lebih baru atau server tidak terjangkau */
        if (acc.errs && acc.errs.length) toast('Server menolak sebagian data akun (' + acc.errs.join(', ') + '). Publikasikan firestore.rules terbaru di Firebase Console.', 'warn', 9000);
        if (cloud && !(mine && (appState.rev || 0) > (cloud.rev || 0))) {
            /* akun ini sudah punya data di server: pakai data itu di perangkat ini */
            var st = fresh();
            if (mine) { st.aiSessions = appState.aiSessions || []; st.pdfSummaries = appState.pdfSummaries || []; st.currentSessionId = appState.currentSessionId || null; }
            ['user', 'stats', 'mistakes', 'testHistory', 'lastStudyAt', 'profile'].forEach(function (k) { if (cloud[k] !== undefined && cloud[k] !== null) st[k] = cloud[k]; });
            st.stats = Object.assign(fresh().stats, st.stats);
            st.settings = Object.assign(fresh().settings, cloud.settings || {});
            st.rev = cloud.rev || 0;
            replaceState(st);
        } else if (!cloud && appState.ownerUid && !mine) {
            /* data di perangkat milik akun lain: jangan dipindahkan ke akun ini */
            var st2 = fresh(); st2.settings = Object.assign(st2.settings, appState.settings);
            replaceState(st2);
            try { ['gealdo_test_v1', 'gealdo_quiz_v1'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { }
        }

        accountNick = acc.nickname || '';
        if (accountNick && be.checkNick) {
            /* pemulihan akun lama: pastikan username tercatat atas nama akun ini; bila ternyata dipakai akun lain, minta ganti */
            try {
                var chk = await be.checkNick(u.uid, accountNick);
                if (chk === 'missing') { if (!(await be.claimUsername(u, accountNick))) chk = 'taken'; }
                if (chk === 'taken') {
                    var dupName = accountNick;
                    accountNick = ''; appState.user = null;
                    toast('Username "' + dupName + '" ternyata sudah dipakai akun lain. Pilih username baru agar tidak kembar.', 'warn', 9000);
                }
            } catch (e) { console.warn('checkNick', e); }
        }
        if (accountNick) {
            appState.user = Object.assign({ subject: 'Matematika', grade: 'SMP' }, appState.user, { nickname: accountNick });
        } else if (appState.user && appState.user.nickname && be.claimUsername) {
            /* profil lama yang hanya ada di perangkat: daftarkan ke akun ini bila username masih tersedia */
            try {
                if (await be.claimUsername(u, appState.user.nickname)) accountNick = appState.user.nickname;
                else { appState.user = null; toast('Username lama sudah dipakai orang lain. Pilih username baru di Pengaturan.', 'warn', 6000); }
            } catch (e) { console.warn('claim lama', e); }
        }

        appState.ownerUid = u.uid;
        rawSave();
        ready = true;
        if (window.gzProfSync) window.gzProfSync(true);
        await push();
        if (typeof publishScore === 'function' && appState.user) publishScore(true);

        var c = router.current;
        if (c === 'onboarding' && appState.user) router.navigate('dashboard');
        else if (['test', 'quiz'].indexOf(c) < 0) renderView();
    }

    Backend.get().then(function (be) {
        if (!be.onAuth) return;
        be.onAuth(function (u) {
            if (u && u.uid !== lastUid) { lastUid = u.uid; window.GZ_SYNC_P = attach(u).catch(function (e) { console.warn('attach', e); }); }
            if (!u) { lastUid = null; ready = false; }
        });
    });

    /* ---------- klaim username ---------- */
    window.gzClaimNick = async function (nick, opt) {
        nick = String(nick || '').trim();
        if (!/^[A-Za-z0-9_.-]{3,24}$/.test(nick)) { toast('Username 3-24 karakter: huruf, angka, titik, garis bawah, atau strip (tanpa spasi).', 'warn'); return false; }
        if (typeof FB_BAD !== 'undefined' && FB_BAD.test(nick)) { toast('Gunakan username yang sopan.', 'warn'); return false; }
        var be = await Backend.get();
        if (!be.claimUsername) return true; /* mode demo: tidak ada server */
        if (!authUser) {
            toast('Masuk dengan Google dulu agar username ini terikat ke akunmu.', 'warn');
            try { await doSignIn(); } catch (e) { }
            for (var i = 0; i < 40 && !authUser; i++) await new Promise(function (r) { setTimeout(r, 100); });
            if (!authUser) return false;
        }
        try { if (window.GZ_SYNC_P) await window.GZ_SYNC_P; } catch (e) { }
        if (accountNick && !(opt && opt.rename)) {
            if (accountNick.toLowerCase() !== nick.toLowerCase()) toast('Akun Google ini sudah memakai username "' + accountNick + '", jadi username itu yang dipakai.', 'info', 5000);
            return true;
        }
        if (accountNick && accountNick === nick) return true;
        try {
            var ok = await be.claimUsername(authUser, nick);
            if (!ok) { toast('Username "' + nick + '" sudah dipakai orang lain. Coba yang lain.', 'warn'); return false; }
            accountNick = nick; appState.ownerUid = authUser.uid;
            return true;
        } catch (e) { toast('Gagal menyimpan username: ' + (e.code || e.message), 'error', 6000); return false; }
    };

    /* simpan profil (username + foto + mata pelajaran) dari halaman Pengaturan */
    window.gzSaveProfile = async function (o) {
        if (!authUser) return false;
        var nick = String(o.nick || '').trim();
        if (nick !== (appState.user && appState.user.nickname || '')) {
            if (!(await window.gzClaimNick(nick, { rename: true }))) return false;
        }
        appState.user = Object.assign({ subject: 'Matematika', grade: 'SMP' }, appState.user, { nickname: nick });
        if (o.subject) appState.user.subject = o.subject;
        if (typeof o.photo === 'string') appState.profile = { photo: o.photo };
        appState.ownerUid = authUser.uid;
        window.saveState();
        if (window.gzProfSync) window.gzProfSync(true);
        if (typeof publishScore === 'function') publishScore(true);
        return true;
    };
})();
