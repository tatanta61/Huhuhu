/* GEALDO · Dasbor v3: grafik animasi + panel "Lihat Hasil Hari Ini" (tanpa pindah halaman) */
(function () {
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    var todayStr = function () {
        return new Date().toLocaleDateString('id-ID');
    };

    function col(p) {
        return p >= 70 ? '#059669' : p >= 40 ? '#d97706' : '#dc2626';
    }

    function calc() {
        var st = appState.stats;

        var acc = st.totalAnswered ? Math.round(st.correctCount / st.totalAnswered * 100) : 0;

        var topics = Object.keys(st.accuracyByTopic).map(function (k) {
            var v = st.accuracyByTopic[k];
            return { k: k, pct: Math.round(v.c / v.t * 100), t: v.t, c: v.c };
        }).sort(function (a, b) {
            return a.pct - b.pct;
        });

        return { st: st, acc: acc, topics: topics };
    }
    /* ---------- animasi: donut, batang, hitung naik ---------- */

    function count(el) {
        if (el.__done)
            return;

        el.__done = 1;

        var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';

        if (reduced) {
            el.textContent = to + suf;
            return;
        }

        var t0 = performance.now(), d = 1000;

        (function f(t) {
            var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);

            el.textContent = Math.round(to * e) + suf;

            if (k < 1)
                requestAnimationFrame(f);
        })(t0);
    }

    function run(el) {
        if (el.hasAttribute('data-donut')) {
            var c = +el.getAttribute('data-c'), p = +el.getAttribute('data-donut');
            el.style.strokeDashoffset = (c * (1 - p / 100)).toFixed(2);
        }

        if (el.hasAttribute('data-bar'))
            el.style.transform = 'scaleX(' + (+el.getAttribute('data-bar') / 100) + ')';

        if (el.hasAttribute('data-count'))
            count(el);
    }

    function play(scope) {
        if (!scope)
            return;

        var els = scope.querySelectorAll('[data-donut],[data-bar],[data-count]');

        if (reduced || !('IntersectionObserver' in window)) {
            els.forEach(run);
            return;
        }

        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (e.isIntersecting) {
                    io.unobserve(e.target);
                    run(e.target);
                }
            });
        }, { threshold: .15 });
        /* dua frame supaya keadaan awal sempat digambar sebelum transisi dimulai */

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                els.forEach(function (el) {
                    io.observe(el);
                });
            });
        });
    }

    function donut(pct, size, hasData) {
        var r = 52, c = 2 * Math.PI * r, color = hasData ? col(pct) : '#244884';

        return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="Akurasi ' + pct + ' persen" style="flex-shrink:0">' +
            '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#EBD79A" stroke-opacity=".55" stroke-width="12"/>' +
            '<circle data-donut="' + pct + '" data-c="' + c.toFixed(2) + '" cx="60" cy="60" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + c.toFixed(2) + '" transform="rotate(-90 60 60)" style="transition:stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)"/>' +
            '<text x="60" y="60" text-anchor="middle" font-size="26" font-weight="800" fill="#2d3138" font-family="Inter,sans-serif" data-count="' + pct + '" data-suffix="%">' + (reduced ? pct + '%' : '0%') + '</text>' +
            '<text x="60" y="78" text-anchor="middle" font-size="10" font-weight="600" fill="#5a616e" font-family="Inter,sans-serif">AKURASI</text></svg>';
    }

    function bar(label, pct, right, color, num, suffix) {
        return '<div class="mb-3"><div class="flex justify-between gap-3 text-xs mb-1"><span class="font-medium text-slate-700">' + esc(label) + '</span><span class="text-slate-500 whitespace-nowrap"><b data-count="' + num + '" data-suffix="' + suffix + '">' + (reduced ? num + suffix : '0' + suffix) + '</b>' + (right ? ' · ' + right : '') + '</span></div>' +
            '<div style="height:10px;border-radius:9999px;overflow:hidden;background:rgba(235,215,154,.6)"><div data-bar="' + pct + '" style="height:100%;width:100%;border-radius:9999px;background:' + color + ';transform-origin:left;transform:' + (reduced ? 'scaleX(' + pct / 100 + ')' : 'scaleX(0)') + ';transition:transform 1s cubic-bezier(.22,1,.36,1)"></div></div></div>';
    }

    function stat(label, icon, color, n) {
        return '<div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm card-3d"><div class="flex items-center justify-between mb-2"><span class="text-xs font-medium text-slate-500 uppercase tracking-wider">' + label + '</span><i data-lucide="' + icon + '" class="w-5 h-5 ' + color + '"></i></div><p class="text-3xl font-bold text-slate-900 mt-2" data-count="' + n + '">' + (reduced ? n : 0) + '</p></div>';
    }
    /* ---------- halaman dasbor ---------- */

    window.renderDashboard = function (container) {
        var user = appState.user || { nickname: 'Siswa', subject: 'Matematika' };

        var d = calc(), st = d.st, has = st.totalAnswered > 0;

        var wrong = Math.max(0, st.totalAnswered - st.correctCount);

        var todayWrong = appState.mistakes.filter(function (m) {
            return m.date === todayStr();
        }).length;

        var weak = d.topics.slice(0, 3);

        container.innerHTML =
            '<div class="flex-1 bg-slate-50 py-8 px-4 sm:px-6 lg:px-8"><div class="max-w-7xl mx-auto space-y-8">' +
                '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between">' +
                '<div><span class="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">Ringkasan Belajar</span>' +
                '<h1 class="text-2xl md:text-3xl font-bold text-slate-900 mt-2">Halo, ' + esc(user.nickname) + '!</h1>' +
                '<p class="text-sm text-slate-600 mt-1">Siap melanjutkan persiapan TKA untuk mata pelajaran ' + esc(user.subject) + ' hari ini?</p></div>' +
                '<div class="mt-4 md:mt-0 flex flex-wrap gap-3">' +
                '<button onclick="router.navigate(\'test\', { subject: \'' + esc(user.subject) + '\' })" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm smooth-trans hover-lift">Mulai Tes Diagnostik Baru</button>' +
                '<button onclick="router.navigate(\'practice\')" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl border border-slate-300 smooth-trans hover-lift">Latihan Soal</button></div></div>' +
                '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">' +
                stat('Total Soal', 'check-square', 'text-blue-600', st.totalAnswered) +
                stat('Akurasi Rata-Rata', 'pie-chart', 'text-emerald-600', d.acc).replace('data-count="' + d.acc + '"', 'data-count="' + d.acc + '" data-suffix="%"').replace('>0<', '>0%<') +
                stat('Sesi Selesai', 'award', 'text-amber-600', st.completedSessions) +
                stat('Catatan Kesalahan', 'alert-circle', 'text-red-600', appState.mistakes.length) +
                '</div>' +
                '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' +
                '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><h2 class="font-bold text-slate-900 mb-4">Grafik Akurasi</h2>' +
                (has ? '<div class="flex items-center gap-5 mb-6">' + donut(d.acc, 132, true) +
                    '<div class="space-y-2 text-sm"><p class="flex items-center gap-2"><span style="width:10px;height:10px;border-radius:3px;background:#059669"></span><span class="text-slate-600">Benar</span> <b class="text-slate-900">' + st.correctCount + '</b></p>' +
                    '<p class="flex items-center gap-2"><span style="width:10px;height:10px;border-radius:3px;background:#EBD79A"></span><span class="text-slate-600">Salah</span> <b class="text-slate-900">' + wrong + '</b></p></div></div>' +
                    d.topics.map(function (t) {
                        return bar(t.k, t.pct, t.c + '/' + t.t + ' benar', col(t.pct), t.pct, '%');
                    }).join('')
                    : '<p class="text-sm text-slate-500">Belum ada data. Kerjakan tes atau latihan soal untuk melihat grafik.</p>') +
                '</div>' +
                '<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col"><h2 class="font-bold text-slate-900 mb-4">Ringkasan Hasil</h2>' +
                '<div class="flex items-end gap-3"><p class="text-5xl font-extrabold text-slate-900" data-count="' + appState.mistakes.length + '">' + (reduced ? appState.mistakes.length : 0) + '</p><p class="text-sm text-slate-600 pb-1.5">kesalahan tercatat' + (todayWrong ? ', <b class="text-slate-900">' + todayWrong + '</b> hari ini' : '') + '</p></div>' +
                '<div class="mt-5 flex-1">' + (weak.length ? '<p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Topik perlu diperkuat</p><div class="flex flex-wrap gap-2">' +
                weak.map(function (t) {
                    return '<span class="text-xs font-semibold px-2.5 py-1 rounded-full border" style="border-color:' + col(t.pct) + ';color:' + col(t.pct) + ';background:#fff">' + esc(t.k) + ' · ' + t.pct + '%</span>';
                }).join('') + '</div>'
                : '<p class="text-sm text-slate-500">Belum ada kesalahan tercatat. Mulai tes untuk mendapatkan ringkasan.</p>') + '</div>' +
                '<div class="mt-6 flex flex-col sm:flex-row gap-3">' +
                '<button onclick="openResultsPanel()" class="flex-1 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm smooth-trans hover-lift inline-flex items-center justify-center gap-2"><i data-lucide="bar-chart-3" class="w-4 h-4"></i><span>Lihat Hasil Hari Ini</span></button>' +
                '<button onclick="router.navigate(\'quiz\', { kind: \'mistakes\' })" class="px-5 py-3 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 smooth-trans">Latihan Ulang</button></div>' +
                '</div>' +
                '</div></div></div>';

        play(container);
    };
    /* ---------- panel hasil (overlay, tetap di halaman yang sama) ---------- */

    var prevFocus = null, onKey = null, resFilter = 'all', resAll = [];

    function mistakeItem(m, i) {
        return '<details class="rounded-2xl border bg-white" style="border-color:var(--line)">' +
            '<summary class="flex items-start gap-3 p-4"><span class="w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0" style="background:#FDE8E8;color:#B91C1C">' + (i + 1) + '</span>' +
            '<span class="min-w-0 flex-1"><span class="block text-xs font-semibold text-blue-700">' + esc(m.topic) + ' <span class="font-normal text-slate-400">· ' + esc(m.date || '') + '</span></span>' +
            '<span class="block text-sm text-slate-800 mt-0.5" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(texToText(m.question)) + '</span></span>' +
            '<i data-lucide="chevron-down" class="chev w-4 h-4 text-slate-400 mt-1 shrink-0"></i></summary>' +
            '<div class="px-4 pb-4 pt-0 text-sm"><p class="text-slate-800 whitespace-pre-line">' + esc(texToText(m.question)) + '</p>' +
            '<p class="mt-2 text-red-600"><b>Jawabanmu:</b> ' + esc(texToText(m.userAnswer)) + '</p>' +
            '<p class="text-emerald-700"><b>Jawaban benar:</b> ' + esc(texToText(m.correctAnswer)) + '</p>' +
            (m.explanation ? '<p class="mt-2 text-slate-700 rounded-xl p-3" style="background:#F4E8BC"><b>Pembahasan:</b> ' + esc(texToText(m.explanation)) + '</p>' : '') + '</div></details>';
    }

    function paintList() {
        var box = document.getElementById('res-list');

        if (!box)
            return;

        var today = todayStr();

        var list = resFilter === 'today' ? resAll.filter(function (m) {
            return m.date === today;
        }) : resAll;

        box.innerHTML = list.length ? list.map(mistakeItem).join('') :
            '<p class="text-sm text-slate-500 text-center py-8">' + (resFilter === 'today' ? 'Belum ada kesalahan hari ini.' : 'Belum ada kesalahan tercatat.') + '</p>';

        document.querySelectorAll('#results-overlay .res-tab').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === resFilter));
        });

        icons();
    }

    window.setResFilter = function (f) {
        resFilter = f;
        paintList();
    };

    window.closeResultsPanel = function (instant) {
        var ov = document.getElementById('results-overlay');

        if (!ov)
            return;

        if (onKey) {
            document.removeEventListener('keydown', onKey, true);
            onKey = null;
        }

        document.body.style.overflow = '';

        var done = function () {
            if (ov.parentNode)
                ov.parentNode.removeChild(ov);

            if (prevFocus && prevFocus.focus && document.contains(prevFocus)) {
                try {
                    prevFocus.focus();
                }
                catch (e) {
                }
            }

            prevFocus = null;
        };

        if (instant || reduced) {
            done();
            return;
        }

        ov.style.opacity = '0';
        var p = document.getElementById('res-panel');

        if (p)
            p.style.transform = 'translateY(16px) scale(.98)';

        setTimeout(done, 240);
    };

    window.openResultsPanel = function () {
        window.closeResultsPanel(true);

        var d = calc(), st = d.st, today = todayStr(), has = st.totalAnswered > 0;

        var wrong = Math.max(0, st.totalAnswered - st.correctCount);

        var tests = appState.testHistory.filter(function (t) {
            return t.date === today;
        });

        resAll = appState.mistakes.slice().reverse();
        resFilter = 'all';

        var todayN = resAll.filter(function (m) {
            return m.date === today;
        }).length;

        var byTopic = {};
        appState.mistakes.forEach(function (m) {
            byTopic[m.topic] = (byTopic[m.topic] || 0) + 1;
        });

        var spread = Object.keys(byTopic).map(function (k) {
            return { k: k, n: byTopic[k] };
        }).sort(function (a, b) {
            return b.n - a.n;
        });

        var maxN = spread.length ? spread[0].n : 1;

        var tile = function (l, n, c) {
            return '<div class="rounded-2xl p-4 bg-white border" style="border-color:var(--line)"><p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">' + l + '</p><p class="text-2xl font-extrabold mt-1" style="color:' + c + '" data-count="' + n + '">' + (reduced ? n : 0) + '</p></div>';
        };

        var ov = document.createElement('div');

        ov.id = 'results-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-labelledby', 'res-title');

        ov.style.cssText = 'position:fixed;inset:0;z-index:100002;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(45,49,56,.55);opacity:0;transition:opacity .25s ease';

        ov.innerHTML =
            '<div id="res-panel" style="width:100%;max-width:56rem;max-height:92vh;display:flex;flex-direction:column;background:#FFFBEA;border-radius:28px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(45,49,56,.6);transform:translateY(24px) scale(.98);transition:transform .35s cubic-bezier(.22,1,.36,1)">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 22px;border-bottom:1px solid var(--line);background:#FBF4D8">' +
                '<div><h2 id="res-title" class="text-xl font-bold text-slate-900">Hasil Hari Ini</h2><p class="text-xs text-slate-500 mt-0.5">' + esc(new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div>' +
                '<button id="res-close" onclick="closeResultsPanel()" class="p-2 rounded-xl text-slate-500 hover:bg-white" aria-label="Tutup"><i data-lucide="x" class="w-5 h-5"></i></button></div>' +
                '<div id="res-scroll" style="overflow-y:auto;padding:22px;display:flex;flex-direction:column;gap:26px">' +
                '<section><div class="flex flex-col sm:flex-row items-center gap-6">' + donut(d.acc, 156, has) +
                '<div class="grid grid-cols-2 gap-3 w-full">' + tile('Soal dijawab', st.totalAnswered, '#2d3138') + tile('Benar', st.correctCount, '#059669') + tile('Salah', wrong, '#dc2626') + tile('Sesi selesai', st.completedSessions, '#244884') + '</div></div></section>' +
                '<section><h3 class="font-bold text-slate-900 mb-3">Sesi Tes Hari Ini</h3>' +
                (tests.length ? '<div class="space-y-2">' + tests.map(function (t) {
                    return '<div class="rounded-2xl bg-white border p-3" style="border-color:var(--line)">' + bar(t.subject + ' · ' + t.correctCount + '/' + t.total + ' benar', t.score, '', col(t.score), t.score, '') + '</div>';
                }).join('') + '</div>' : '<p class="text-sm text-slate-500">Belum ada tes yang diselesaikan hari ini.</p>') + '</section>' +
                (has ? '<section><h3 class="font-bold text-slate-900 mb-3">Akurasi per Topik</h3>' + d.topics.map(function (t) {
                    return bar(t.k, t.pct, t.c + '/' + t.t + ' benar', col(t.pct), t.pct, '%');
                }).join('') + '</section>' : '') +
                (spread.length ? '<section><h3 class="font-bold text-slate-900 mb-3">Sebaran Kesalahan per Topik</h3>' + spread.map(function (s) {
                    return bar(s.k, Math.round(s.n / maxN * 100), 'kesalahan', '#dc2626', s.n, '');
                }).join('') + '</section>' : '') +
                '<section><div class="flex flex-wrap items-center justify-between gap-2 mb-3"><h3 class="font-bold text-slate-900">Seluruh Rangkuman Jawaban Salah</h3>' +
                '<div class="flex gap-1.5"><button class="res-tab" data-f="all" aria-pressed="true" onclick="setResFilter(\'all\')">Semua (' + resAll.length + ')</button><button class="res-tab" data-f="today" aria-pressed="false" onclick="setResFilter(\'today\')">Hari ini (' + todayN + ')</button></div></div>' +
                '<div id="res-list" class="space-y-2"></div></section>' +
                '<div style="display:flex;justify-content:flex-end"><button onclick="closeResultsPanel(true);router.navigate(\'quiz\', { kind: \'mistakes\' })" class="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm smooth-trans hover-lift">Latihan Ulang dari Kesalahan</button></div>' +
                '</div></div>';

        prevFocus = document.activeElement;

        document.body.appendChild(ov);

        document.body.style.overflow = 'hidden';

        ov.addEventListener("mousedown", function (e) {
            if (e.target === ov)
                window.closeResultsPanel();
        });

        onKey = function (e) {
            if (e.key === 'Escape') {
                e.stopPropagation();
                window.closeResultsPanel();
                return;
            }

            if (e.key !== 'Tab')
                return;

            var f = ov.querySelectorAll('button, summary, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');

            if (!f.length)
                return;

            var first = f[0], last = f[f.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
            else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKey, true);

        paintList();
        icons();

        requestAnimationFrame(function () {
            ov.style.opacity = '1';
            var p = document.getElementById('res-panel');

            if (p)
                p.style.transform = 'none';

            var c = document.getElementById('res-close');

            if (c)
                c.focus();

            play(document.getElementById('res-scroll'));
        });
    };
    /* tutup panel bila halaman berganti */

    var origRV = window.renderView;

    if (typeof origRV === 'function')
        window.renderView = function () {
            window.closeResultsPanel(true);
            return origRV.apply(this, arguments);
        };
})();
    
