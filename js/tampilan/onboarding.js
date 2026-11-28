/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderOnboarding(container) {
    container.innerHTML = `
                <div class="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 animate-fade-in">
                    <div class="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-xl card-3d">
                        <div class="text-center mb-8">
                            <h2 class="text-2xl font-bold text-slate-900">Mulai Perjalanan Belajarmu</h2>
                            <p class="text-sm text-slate-600 mt-1">Masukkan nama panggilan dan pilih mata pelajaran favorit untuk memulai.</p>
                        </div>
                        <form onsubmit="handleOnboardingSubmit(event)" class="space-y-6">
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-2">Nama Panggilan</label>
                                <input type="text" id="onboard-nickname" required maxlength="24" placeholder="Contoh: Budi" class="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-2">Pilih Mata Pelajaran Utama</label>
                                <select id="onboard-subject" class="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white">
                                    <option value="Matematika">Matematika</option>
                                    <option value="Bahasa Indonesia" disabled>Bahasa Indonesia (Segera Hadir)</option>
                                </select>
                            </div>
                            <button type="submit" class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md smooth-trans hover-lift">Mulai Tes Diagnostik</button>
                        </form>
                    </div>
                </div>`;
}
