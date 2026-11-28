/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderTest(container) {
    const subject = (router.params && router.params.subject) || 'Matematika';

    currentTestQuestions = generateTestQuestions(subject);

    currentTestIndex = 0;

    testUserAnswers = {};

    testTimeRemaining = TEST_SECONDS;

    testEndAt = Date.now() + TEST_SECONDS * 1000;

    testGrace = false;
    testGraceLeft = GRACE_SECONDS;

    document.body.classList.remove('gz-grace');

    testActive = true;

    if (testTimerInterval)
        clearInterval(testTimerInterval);

    testTimerInterval = setInterval(tickTest, 1000);

    container.innerHTML = `
                <div id="test-shell" class="flex-1 flex flex-col bg-slate-50 min-h-[calc(100vh-4rem)] animate-fade-in">
                    <div class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <p class="gz-eyebrow">Tes Diagnostik TKA</p>
                            <h2 class="text-lg font-semibold text-slate-900 mt-0.5">${esc(subject)}</h2>
                        </div>
                        <div class="flex items-center space-x-4">
                            <div id="test-timer-box" class="flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-300">
                                <i data-lucide="timer" class="w-4 h-4 text-slate-500"></i>
                                <span id="test-timer-label" class="text-xs text-slate-500">Sisa waktu</span>
                                <span id="test-timer" class="font-mono font-bold text-slate-900">70:00</span>
                            </div>
                            <button id="btn-skip" onclick="skipTestQuestion()" class="px-4 py-1.5 text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 smooth-trans">Lewati Soal Ini</button>
                        </div>
                    </div>
                    <div class="flex-1 grid grid-cols-1 lg:grid-cols-12">
                        <div class="lg:col-span-7 p-6 border-r border-slate-200 bg-white">
                            <div class="mb-5">
                                <p class="gz-eyebrow">Judul materi</p>
                                <h3 id="q-topic-badge" class="gz-materi-title">Topik</h3>
                                <span id="q-counter" class="text-sm text-slate-600">Soal 1 dari ${currentTestQuestions.length}</span>
                            </div>
                            <div id="question-text-box" class="text-lg font-medium text-slate-900 mb-6 leading-relaxed">Memuat soal...</div>
                        </div>
                        <div class="lg:col-span-5 flex flex-col bg-slate-50">
                            <div class="p-6 flex-1 border-b border-slate-200">
                                <h3 class="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Pilih Jawaban</h3>
                                <div id="answer-options-container" class="space-y-3"></div>
                            </div>

                        </div>
                    </div>
                    <div class="bg-white border-t border-slate-200 px-6 py-4 flex justify-between items-center">
                        <button onclick="prevTestQuestion()" id="btn-prev" class="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-50 smooth-trans">Sebelumnya</button>
                        <button onclick="nextTestQuestion()" id="btn-next" class="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm smooth-trans hover-lift">Selanjutnya</button>
                    </div>
                </div>`;

    loadTestQuestionData();
}
