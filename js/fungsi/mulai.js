/* =====================================================================
   START
   ===================================================================== */

window.addEventListener('DOMContentLoaded', () => {
    router.navigate('landing');

    Reminder.start();

    document.addEventListener('click', (e) => {
        const p = document.getElementById('notif-panel');

        if (p && !p.classList.contains('hidden') && !p.contains(e.target) && !e.target.closest('[onclick*="toggleNotifPanel"]'))
            p.classList.add('hidden');
    });
});
    
