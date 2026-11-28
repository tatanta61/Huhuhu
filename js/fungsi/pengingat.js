/* =====================================================================
   PENGINGAT BELAJAR
   ===================================================================== */

const Reminder = {
    timer: null,
    lastFired: 0,
    start() {
        clearInterval(this.timer);

        this.timer = setInterval(() => this.check(), 30000);

        setTimeout(() => {
            const s = appState.settings;

            const today = new Date().toDateString();

            if (s.reminders && (!appState.lastStudyAt || new Date(appState.lastStudyAt).toDateString() !== today))
                this.fire(false);
        }, 6000);
    },
    check() {
        const s = appState.settings;

        if (!s.reminders)
            return;

        const gap = s.reminderMinutes * 60000;

        const ref = appState.lastStudyAt || this.startedAt;

        if (Date.now() - ref >= gap && Date.now() - this.lastFired >= gap)
            this.fire(false);
    },
    startedAt: Date.now(),
    fire(test) {
        this.lastFired = Date.now();

        const name = (appState.user && appState.user.nickname) || 'Sobat';

        const msgs = [
            `Hai ${name}, waktunya belajar! Yuk kerjakan beberapa soal TKA.`,
            `Sudah lama tidak latihan, ${name}. Coba 3 soal untuk pemanasan`,
            `Konsisten itu kunci. Luangkan 10 menit belajar hari ini, ${name}.`
        ];

        const msg = msgs[randInt(0, msgs.length - 1)];

        toast((test ? '[Tes] ' : '') + msg, 'info', 7000);

        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                new Notification('GEALDO', { body: msg });
            }
            catch (e) {
            }
        }
    }
};

function toggleNotifPanel() {
    const p = document.getElementById('notif-panel');

    p.classList.toggle('hidden');

    if (!p.classList.contains('hidden')) {
        document.getElementById('rem-enabled').checked = !!appState.settings.reminders;

        document.getElementById('rem-interval').value = String(appState.settings.reminderMinutes);

        updatePermLabel();
        icons();
    }
}

function saveReminderSettings() {
    appState.settings.reminders = document.getElementById('rem-enabled').checked;

    appState.settings.reminderMinutes = Number(document.getElementById('rem-interval').value);

    saveState();
    toast(appState.settings.reminders ? 'Pengingat belajar aktif.' : 'Pengingat belajar dimatikan.', 'success');
}

function updatePermLabel() {
    const el = document.getElementById('notif-perm-label');

    if (!el)
        return;

    el.innerText = !('Notification' in window) ? 'Browser ini tidak mendukung notifikasi sistem. Pengingat tetap muncul di dalam aplikasi.'
        : Notification.permission === 'granted' ? 'Notifikasi browser: aktif.'
            : Notification.permission === 'denied' ? 'Notifikasi browser diblokir. Ubah di pengaturan situs.' : 'Notifikasi browser belum diizinkan.';
}

async function requestNotifPermission() {
    if (!('Notification' in window))
        return updatePermLabel();

    try {
        await Notification.requestPermission();
    }
    catch (e) {
    }

    updatePermLabel();
}
    
