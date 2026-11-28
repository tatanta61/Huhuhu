/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderDashboard(container) {
    const user = appState.user || { nickname: 'Siswa', subject: 'Matematika' };

    const accuracy = appState.stats.totalAnswered > 0 ? Math.round((appState.stats.correctCount / appState.stats.totalAnswered) * 100) : 0;

    const topics = Object.entries(appState.stats.accuracyByTopic).map(([k, v]) => ({ k, pct: Math.round(v.c / v.t * 100), t: v.t })).sort((a, b) => a.pct - b.pct);

    const recent = appState.mistakes.slice(-4).reverse();

    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-7xl mx-auto space-y-8">
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between">
                            <div>
                                <span class="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">Ringkasan Belajar</span>
                                <h1 class="text-2xl md:text-3xl font-bold text-slate-900 mt-2">Halo, ${esc(user.nickname)}!</h1>
                                <p class="text-sm text-slate-600 mt-1">Siap melanjutkan persiapan TKA untuk mata pelajaran ${esc(user.subject)} hari ini?</p>
                            </div>
                            <div class="mt-4 md:mt-0 flex flex-wrap gap-3">
                                <button onclick="router.navigate('test', { subject: '${esc(user.subject)}' })" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm smooth-trans hover-lift">Mulai Tes Diagnostik Baru</button>
                                <button onclick="router.navigate('practice')" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl border border-slate-300 smooth-trans hover-lift">Latihan Soal</button>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm card-3d animate-pop-in">
                                <div class="flex items-center justify-between mb-2"><span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Soal</span><i data-lucide="check-square" class="w-5 h-5 text-blue-600"></i></div>
                                <p class="text-3xl font-bold text-slate-900 mt-2">${appState.stats.totalAnswered}</p>
                            </div>
                            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm card-3d animate-pop-in" style="animation-delay: 0.1s;">
                                <div class="flex items-center justify-between mb-2"><span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Akurasi Rata-Rata</span><i data-lucide="pie-chart" class="w-5 h-5 text-emerald-600"></i></div>
                                <p class="text-3xl font-bold text-slate-900 mt-2">${accuracy}%</p>
                            </div>
                            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm card-3d animate-pop-in" style="animation-delay: 0.2s;">
                                <div class="flex items-center justify-between mb-2"><span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Sesi Selesai</span><i data-lucide="award" class="w-5 h-5 text-amber-600"></i></div>
                                <p class="text-3xl font-bold text-slate-900 mt-2">${appState.stats.completedSessions}</p>
                            </div>
                            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm card-3d animate-pop-in" style="animation-delay: 0.3s;">
                                <div class="flex items-center justify-between mb-2"><span class="text-xs font-medium text-slate-500 uppercase tracking-wider">Catatan Kesalahan</span><i data-lucide="alert-circle" class="w-5 h-5 text-red-600"></i></div>
                                <p class="text-3xl font-bold text-slate-900 mt-2">${appState.mistakes.length}</p>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <h2 class="font-bold text-slate-900 mb-4">Akurasi per Topik</h2>
                                ${topics.length ? topics.map(t => `
                                    <div class="mb-3">
                                        <div class="flex justify-between text-xs mb-1"><span class="font-medium text-slate-700">${esc(t.k)}</span><span class="text-slate-500">${t.pct}% · ${t.t} soal</span></div>
                                        <div class="h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full rounded-full ${t.pct >= 70 ? 'bg-emerald-500' : t.pct >= 40 ? 'bg-amber-500' : 'bg-red-500'}" style="width:${t.pct}%"></div></div>
                                    </div>`).join('') : '<p class="text-sm text-slate-500">Belum ada data. Kerjakan tes atau latihan soal untuk melihat analisis.</p>'}
                            </div>
                            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <div class="flex items-center justify-between mb-4"><h2 class="font-bold text-slate-900">Kesalahan Terbaru</h2>
                                    <button onclick="router.navigate('quiz', { kind: 'mistakes' })" class="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg smooth-trans">Latihan Ulang</button></div>
                                ${recent.length ? recent.map(m => `
                                    <div class="p-3 mb-2 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                                        <span class="font-semibold text-blue-600">${esc(m.topic)}</span>
                                        <p class="text-slate-800 mt-1">${esc(m.question)}</p>
                                        <p class="mt-1 text-red-600">Jawabanmu: ${esc(m.userAnswer)}</p>
                                        <p class="text-emerald-700">Benar: ${esc(m.correctAnswer)}</p>
                                    </div>`).join('') : '<p class="text-sm text-slate-500">Belum ada kesalahan tercatat.</p>'}
                            </div>
                        </div>
                    </div>
                </div>`;
}
