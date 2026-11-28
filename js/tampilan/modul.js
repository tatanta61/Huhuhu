/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderModules(container) {
    const card = (subject, topic) => `
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl card-3d flex flex-col justify-between">
                    <div>
                        <span class="text-xs font-semibold text-blue-600">Topik Utama</span>
                        <h3 class="font-bold text-slate-900 mt-1">${esc(topic)}</h3>
                        <p class="text-xs text-slate-600 mt-2">Materi esensial dan contoh soal latihan TKA tingkat SMP.</p>
                    </div>
                    <button onclick="openTopicInAi('${subject}', '${esc(topic)}')" class="mt-4 px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg text-center smooth-trans">Latihan Soal Topik Ini</button>
                </div>`;

    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-7xl mx-auto space-y-8">
                        <div>
                            <h1 class="text-2xl md:text-3xl font-bold text-slate-900">Materi Pembelajaran TKA SMP</h1>
                            <p class="text-sm text-slate-600 mt-1">Daftar lengkap materi Matematika sesuai kisi-kisi asesmen. Materi Bahasa Indonesia segera hadir.</p>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 class="text-lg font-bold text-slate-900 mb-1">Game Belajar</h2>
                            <p class="text-xs text-slate-500 mb-3">Latih rumus dari semua topik Matematika dengan cara yang seru.</p>
                            ${gzGamesBar()}
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 class="text-lg font-bold text-slate-900 mb-4">Matematika</h2>
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${mathTopics.map(t => card('Matematika', t)).join('')}</div>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">Bahasa Indonesia <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Segera Hadir</span></h2>
                            <div class="flex flex-col items-center text-center py-10 px-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50">
                                <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3"><i data-lucide="clock" class="w-6 h-6"></i></div>
                                <span class="text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Segera Hadir</span>
                                <p class="font-bold text-slate-900 mt-3">Materi Bahasa Indonesia sedang disiapkan</p>
                                <p class="text-sm text-slate-600 mt-1 max-w-md">Sementara ini, kamu bisa berlatih Matematika terlebih dahulu.</p>
                            </div>
                        </div>
                    </div>
                </div>`;
}
