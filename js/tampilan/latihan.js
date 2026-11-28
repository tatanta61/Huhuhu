/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderPractice(container) {
    container.innerHTML = `
                <div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
                    <div class="max-w-4xl mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                        <h1 class="text-2xl font-bold text-slate-900 mb-2">Mode Latihan Soal</h1>
                        <p class="text-sm text-slate-600 mb-6">Pilih mata pelajaran untuk memulai latihan mandiri.</p>
                        <div class="space-y-6">
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-2">Mata Pelajaran</label>
                                <select id="practice-subject" class="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm bg-white">
                                    <option value="Matematika">Matematika</option>
                                    <option value="Bahasa Indonesia" disabled>Bahasa Indonesia (Segera Hadir)</option>
                                </select>
                            </div>
                            <button onclick="startPracticeSession()" class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm smooth-trans hover-lift">Mulai Latihan Sekarang</button>
                        </div>
                        <div class="mt-8 pt-6 border-t border-slate-200">
                            <h2 class="font-bold text-slate-900 mb-1">Game Belajar</h2>
                            <p class="text-xs text-slate-500 mb-3">Dua permainan terpisah untuk menghafal dan memahami rumus.</p>
                            ${gzGamesBar()}
                        </div>
                    </div>
                </div>`;
}
