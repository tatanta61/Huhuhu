/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderDevelopers(container) {
    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-6xl mx-auto space-y-8">
                        <div class="text-center">
                            <span class="px-3.5 py-1 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 rounded-full border border-blue-200 inline-block mb-3">Terima Kasih</span>
                            <h1 class="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">Tim di Balik GEALDO</h1>
                            <p class="text-slate-600 mt-2">Tarik kartunya, lalu lepas. Kartu bisa saling bersenggolan.</p>
                        </div>
                        <div id="lanyard-stage" class="lanyard-stage"></div>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                            ${DEVELOPERS.map((d, i) => `
                                <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm card-3d animate-pop-in" style="animation-delay:${i * 0.08}s">
                                    <div class="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold mb-3" style="background:${d.c1}">${esc(d.name.charAt(0))}</div>
                                    <h3 class="font-bold text-slate-900">${esc(d.name)}</h3>
                                    <p class="text-xs font-semibold mt-0.5" style="color:${d.c1}">${esc(d.task)}</p>
                                    <p class="text-sm text-slate-600 mt-3 leading-relaxed">${esc(d.long)}</p>
                                </div>`).join('')}
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 class="font-bold text-slate-900 mb-4 flex items-center space-x-2"><i data-lucide="settings" class="w-4 h-4 text-blue-600"></i><span>Pengaturan</span></h2>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p class="text-sm font-semibold text-slate-800 mb-1">Efek Suara</p>
                                    <p class="text-xs text-slate-500 mb-3">Bunyi kecil saat kursor melewati tombol.</p>
                                    <button id="sound-toggle" onclick="toggleSound()" class="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 smooth-trans inline-flex items-center space-x-2">${soundBtnHtml()}</button>
                                </div>
                                <div>
                                    <p class="text-sm font-semibold text-slate-800 mb-1">Pengingat Belajar</p>
                                    <label class="flex items-center justify-between text-sm text-slate-700 mb-3"><span>Aktifkan pengingat</span><input type="checkbox" id="rem-enabled" onchange="saveReminderSettings()" class="w-4 h-4 accent-blue-600"></label>
                                    <label class="block text-xs font-medium text-slate-500 mb-1">Ingatkan jika belum belajar selama</label>
                                    <select id="rem-interval" onchange="saveReminderSettings()" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white mb-3">
                                        <option value="1">1 menit (uji coba)</option><option value="30">30 menit</option><option value="45">45 menit</option><option value="60">1 jam</option><option value="120">2 jam</option>
                                    </select>
                                    <div class="flex space-x-2">
                                        <button onclick="requestNotifPermission()" class="flex-1 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 smooth-trans">Izinkan Notifikasi Browser</button>
                                        <button onclick="Reminder.fire(true)" class="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 smooth-trans">Tes</button>
                                    </div>
                                    <p id="notif-perm-label" class="text-[11px] text-slate-500 mt-3"></p>
                                </div>
                            </div>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
                            <p class="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">GEALDO dibangun untuk membantu siswa SMP mempersiapkan Tes Kemampuan Akademik dengan cara yang adaptif, menyenangkan, dan terukur. Terima kasih sudah belajar bersama kami!</p>
                        </div>
                    </div>
                </div>`;

    document.getElementById('rem-enabled').checked = !!appState.settings.reminders;

    document.getElementById('rem-interval').value = String(appState.settings.reminderMinutes);

    updatePermLabel();

    setTimeout(() => {
        viewCleanup = startLanyardScene(document.getElementById('lanyard-stage'));
    }, 30);
}
