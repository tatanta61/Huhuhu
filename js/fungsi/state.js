/* =====================================================================
   STATE
   ===================================================================== */

const STORAGE_KEY = 'tka_Gealdo_state_v4';

let appState = {
    user: null, // { nickname, subject, grade: 'SMP' }
    stats: {
        totalAnswered: 0,
        correctCount: 0,
        completedSessions: 0,
        streak: 1,
        accuracyByTopic: {}
    },
    mistakes: [],
    testHistory: [],
    pdfSummaries: [],
    aiSessions: [],
    currentSessionId: null,
    lastStudyAt: 0,
    settings: {
        sound: true,
        reminders: true,
        reminderMinutes: 45,
        aiModel: 'DigiAi'
    }
};

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const p = JSON.parse(saved);

            appState = {
                ...appState,
                ...p,
                settings: { ...appState.settings, ...(p.settings || {}) },
                stats: { ...appState.stats, ...(p.stats || {}) }
            };
        }
    }
    catch (e) {
        console.error('Failed to load state', e);
    }

    if (appState.user && appState.user.subject === 'Bahasa Indonesia')
        appState.user.subject = 'Matematika';

    delete appState.financeRecords;
    delete appState.financeGoal;
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    }
    catch (e) {
        console.error('Failed to save state', e);
    }
}

loadState();

Sfx.on = appState.settings.sound !== false;

async function logout() {
    try {
        if (window.gzSyncFlush)
            await window.gzSyncFlush();
    }
    catch (e) {
        console.warn('flush', e);
    }

    try {
        const be = await Backend.get();

        if (be.signOut)
            await be.signOut();
    }
    catch (e) {
        console.warn('signOut', e);
    }

    /* data akun sudah tersimpan di server; perangkat dibersihkan supaya akun lain tidak ikut melihatnya */
    if (window.gzWipeLocal)
        window.gzWipeLocal();
    else {
        appState.user = null;
        saveState();
    }

    router.navigate('landing');
}

function markStudy() {
    appState.lastStudyAt = Date.now();
    Reminder.lastFired = 0;
    saveState();
}

function recordAnswer(topic, correct) {
    appState.stats.totalAnswered += 1;

    if (correct)
        appState.stats.correctCount += 1;

    const t = appState.stats.accuracyByTopic[topic] || { c: 0, t: 0 };

    t.t += 1;

    if (correct)
        t.c += 1;

    appState.stats.accuracyByTopic[topic] = t;

    markStudy();
}
