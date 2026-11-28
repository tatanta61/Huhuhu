let testTimerInterval = null;

let testTimeRemaining = 70 * 60;

const TEST_SECONDS = 70 * 60, GRACE_SECONDS = 110; /* 70 menit + masa kumpul 1:50 */

function fmtClock(t) {
    t = Math.max(0, t);
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}

function tickTest() {
    const now = Date.now(), el = document.getElementById('test-timer');

    testTimeRemaining = Math.max(0, Math.ceil((testEndAt - now) / 1000));

    if (testTimeRemaining > 0) {
        if (el)
            el.innerText = fmtClock(testTimeRemaining);

        return;
    }

    testGraceLeft = Math.max(0, Math.ceil((testEndAt + GRACE_SECONDS * 1000 - now) / 1000));

    if (!testGrace) {
        testGrace = true;
        enterGrace();
    }

    if (el)
        el.innerText = fmtClock(testGraceLeft);

    if (testGraceLeft <= 0) {
        clearInterval(testTimerInterval);
        submitTest();
    }
}

function enterGrace() {
    document.body.classList.add('gz-grace');

    const shell = document.getElementById('test-shell');

    if (shell && !document.getElementById('gz-grace-banner')) {
        shell.insertAdjacentHTML('afterbegin', '<div id="gz-grace-banner" class="gz-banner" role="alert">' + GZI.i('clock', 20) + '<div><b>Waktu pengerjaan habis</b><span>Kumpulkan jawaban sebelum hitungan mundur selesai. Jawaban tidak dapat diubah lagi dan akan dikumpulkan otomatis saat waktu kumpul berakhir.</span></div></div>');
    }

    const lbl = document.getElementById('test-timer-label');

    if (lbl)
        lbl.innerText = 'Batas kumpul';

    if (typeof loadTestQuestionData === 'function')
        loadTestQuestionData();
}

function lockForGrace() {
    document.querySelectorAll('#answer-options-container button').forEach(b => {
        b.disabled = true;
        b.classList.add('gz-locked');
    });

    const prev = document.getElementById('btn-prev'), skip = document.getElementById('btn-skip'), next = document.getElementById('btn-next');

    if (prev)
        prev.style.display = 'none';

    if (skip)
        skip.style.display = 'none';

    if (next) {
        next.innerText = 'Selesaikan Tes';
        next.dataset.final = '1';
        next.onclick = submitTest;
    }
}

let currentTestQuestions = [];

let currentTestIndex = 0;

let testUserAnswers = {};


function loadTestQuestionData() {
    const q = currentTestQuestions[currentTestIndex];

    document.getElementById('q-counter').innerText = `Soal ${currentTestIndex + 1} dari ${currentTestQuestions.length}`;

    document.getElementById('q-topic-badge').innerText = q.topic;

    document.getElementById('question-text-box').innerHTML = esc(q.question).replace(/\n/g, '<br>') + (q.image ? `<img src="${safeUrl(q.image)}" onerror="this.style.display='none'" alt="Gambar soal" class="mt-4 max-w-full rounded-lg border border-slate-200 bg-white">` : '');

    const optContainer = document.getElementById('answer-options-container');

    optContainer.innerHTML = '';

    const currentAnswer = testUserAnswers[currentTestIndex];

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
        q.options.forEach((opt, oi) => {
            const isSelected = currentAnswer === opt;

            const btn = document.createElement('button');

            btn.className = `w-full text-left px-4 py-3 rounded-xl border text-sm font-medium smooth-trans ${isSelected ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm' : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-800'}`;

            btn.innerHTML = `<b class="mr-2 text-slate-400">${'ABCDEFGH'[oi]}.</b>${esc(opt)}`;

            btn.onclick = () => {
                testUserAnswers[currentTestIndex] = opt;
                loadTestQuestionData();
            };

            optContainer.appendChild(btn);
        });
    }
    else if (q.type === 'double_choice') {
        q.options.forEach(opt => {
            const selectedList = currentAnswer || [];

            const isSelected = selectedList.includes(opt);

            const btn = document.createElement('button');

            btn.className = `w-full text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between smooth-trans ${isSelected ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm' : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-800'}`;

            btn.innerHTML = `<span><b class="mr-2 text-slate-400">${'ABCDEFGH'[q.options.indexOf(opt)]}.</b>${esc(opt)}</span> <span class="text-xs px-2 py-0.5 rounded ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'}">${isSelected ? 'Dipilih' : 'Pilih'}</span>`;

            btn.onclick = () => {
                let list = [...(testUserAnswers[currentTestIndex] || [])];

                if (isSelected)
                    list = list.filter(item => item !== opt);
                else
                    list.push(opt);

                testUserAnswers[currentTestIndex] = list;

                loadTestQuestionData();
            };

            optContainer.appendChild(btn);
        });
    }

    document.getElementById('btn-prev').disabled = currentTestIndex === 0;

    const nextBtn = document.getElementById('btn-next');

    if (currentTestIndex === currentTestQuestions.length - 1) {
        nextBtn.innerText = 'Selesaikan Tes';
        nextBtn.onclick = submitTest;
    }
    else {
        nextBtn.innerText = 'Selanjutnya';
        nextBtn.onclick = nextTestQuestion;
    }

    if (currentTestIndex === currentTestQuestions.length - 1)
        nextBtn.dataset.final = '1';
    else
        delete nextBtn.dataset.final;

    if (testGrace)
        lockForGrace();
}

function nextTestQuestion() {
    if (currentTestIndex < currentTestQuestions.length - 1) {
        currentTestIndex++;
        loadTestQuestionData();
    }
}

function prevTestQuestion() {
    if (currentTestIndex > 0) {
        currentTestIndex--;
        loadTestQuestionData();
    }
}

function skipTestQuestion() {
    testUserAnswers[currentTestIndex] = null;
    nextTestQuestion();
}

function submitTest() {
    testActive = false;
    testGrace = false;
    document.body.classList.remove('gz-grace');

    if (testTimerInterval)
        clearInterval(testTimerInterval);

    let correctCount = 0;

    currentTestQuestions.forEach((q, idx) => {
        const ans = testUserAnswers[idx];

        let ok = false;

        if (Array.isArray(q.correct))
            ok = Array.isArray(ans) && ans.length === q.correct.length && ans.every(v => q.correct.includes(v));
        else
            ok = ans === q.correct;

        if (ok)
            correctCount++;
        else
            appState.mistakes.push({
                id: 'mis_' + Date.now() + '_' + idx,
                question: q.question,
                userAnswer: Array.isArray(ans) ? (ans.join(', ') || 'Tidak dijawab') : (ans || 'Tidak dijawab'),
                correctAnswer: Array.isArray(q.correct) ? q.correct.join(', ') : q.correct,
                topic: q.topic,
                explanation: q.explanation,
                date: new Date().toLocaleDateString('id-ID'),
                ts: Date.now(),
                options: Array.isArray(q.options) && !Array.isArray(q.correct) ? q.options.slice() : undefined,
                img: q.image && JSON.stringify(q.image).length <= 4000 ? q.image : undefined,
                noImg: !!(q.image && JSON.stringify(q.image).length > 4000)
            });

        recordAnswer(q.topic, ok);
    });

    const score = Math.round((correctCount / currentTestQuestions.length) * 100);

    appState.stats.completedSessions += 1;

    appState.testHistory.push({
        id: 'test_' + Date.now(),
        date: new Date().toLocaleDateString('id-ID'),
        score,
        subject: (router.params && router.params.subject) || 'Matematika',
        correctCount,
        total: currentTestQuestions.length
    });

    saveState();

    publishScore();

    alertModal('Tes Selesai!', `Skor TKA Anda: ${score} (${correctCount} benar dari ${currentTestQuestions.length} soal). Hasil telah dicatat untuk analisis adaptif.`, () => {
        router.navigate('dashboard');
    });
}
// 4. Student Dashboard


// 5. ing Modules

function openTopicInAi(subject, topic) {
    router.navigate('quiz', { kind: 'topic', subject, topic });
}


// 6. Practice Mode
