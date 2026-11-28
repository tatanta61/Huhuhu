(function () {
    var reduced = false;

    var PFX = 'data:image/svg+xml;utf8,', STEP_MS = 2600, MAX_MISTAKES = 150;

    var en = function () {
        try {
            return localStorage.getItem('gealdo_lang') === 'en';
        }
        catch (e) {
            return true;
        }
    };

    var T = function (id, e) {
        return en() ? e : id;
    };

    function trimMistakes() {
        if (appState.mistakes.length > MAX_MISTAKES)
            appState.mistakes.splice(0, appState.mistakes.length - MAX_MISTAKES);
    }
    /* ===== ANIMASI PEMBAHASAN: gambar muncul bertahap, sinkron dengan langkah ===== */

    function prep(uri, n) {
        if (!uri || uri.indexOf(PFX) !== 0)
            return '';

        var raw;

        try {
            raw = decodeURIComponent(uri.slice(PFX.length));
        }
        catch (e) {
            return '';
        }

        var t = document.createElement('div');
        t.innerHTML = raw;

        var s = t.querySelector('svg');

        if (!s)
            return '';

        var els = [].slice.call(s.querySelectorAll('line,polygon,polyline,rect,circle,ellipse,path,text'));

        if (els.length && els[0].tagName === 'rect' && els[0].getAttribute('fill') === '#fff') {
            els[0].remove();
            els.shift();
        }

        var m = els.length;

        if (!m)
            return '';

        var cnt = [], idx = [];

        els.forEach(function (e, i) {
            var g = Math.min(n - 1, Math.floor(i * n / m));
            e._g = g;
            cnt[g] = (cnt[g] || 0) + 1;
        });

        els.forEach(function (e) {
            var g = e._g, tag = e.tagName, st = !!e.getAttribute('stroke') && tag !== 'text';

            var red = e.getAttribute('fill') === '#dc2626' || e.getAttribute('stroke') === '#dc2626', c = 'gzel ';

            if (tag === 'text')
                c += 'gz-t';
            else if (tag === 'rect' && (e.classList.contains('gk-bar') || e.classList.contains('gk-h') || (!st && e.getAttribute('fill') === '#2F5BA3')))
                c += 'gz-g';
            else if (st) {
                c += 'gz-s';
                e.setAttribute('pathLength', '1');
            }
            else
                c += 'gz-p';

            if (red)
                c += ' gz-hl';

            idx[g] = (idx[g] || 0) + 1;

            e.setAttribute('class', ((e.getAttribute('class') || '') + ' ' + c).trim());

            e.setAttribute('data-g', g);

            e.style.setProperty('--d', ((idx[g] - 1) * Math.min(0.25, 1 / cnt[g])).toFixed(2) + 's');
        });

        return s.outerHTML;
    }

    function makeHost(image, expl) {
        var steps = String(expl || '').split('\n').map(function (l) {
            return texToText(l).trim();
        }).filter(Boolean);

        if (!steps.length)
            return null;

        var svg = prep(image, steps.length);

        if (!svg)
            return null;

        var d = document.createElement('div');

        d.innerHTML = '<div class="gz-anim" data-nolang><div class="gz-head"><span class="gz-title">' + T('Animasi Pembahasan', 'Explanation Animation') + '</span><button type="button" data-a="replay">' + GZI.i('replay', 14) + ' ' + T('Putar Ulang', 'Replay') + '</button></div>' +
            '<div class="gz-svg">' + svg + '</div><div class="gz-cap" aria-live="polite"></div>' +
            '<div class="gz-ctl"><button type="button" data-a="prev" aria-label="' + T('Langkah sebelumnya', 'Previous step') + '">' + GZI.i('left', 16) + '</button><div class="gz-dots">' + steps.map(function (_, i) {
            return '<i data-k="' + i + '"></i>';
        }).join('') + '</div><button type="button" data-a="play" aria-label="' + T('Putar atau jeda', 'Play or pause') + '">' + GZI.i('pause', 16) + '</button><button type="button" data-a="next" aria-label="' + T('Langkah berikutnya', 'Next step') + '">' + GZI.i('right', 16) + '</button></div></div>';

        var h = d.firstChild;
        h._steps = steps;
        h._k = -1;
        h._play = false;

        return h;
    }

    function goTo(h, k, anim) {
        var els = h.querySelectorAll('.gzel'), n = h._steps.length;
        k = Math.max(0, Math.min(n - 1, k));
        h._k = k;

        [].forEach.call(els, function (e) {
            var g = +e.getAttribute('data-g');

            if (g === k && anim)
                e.classList.remove('on');
        });

        void h.offsetWidth;

        [].forEach.call(els, function (e) {
            var g = +e.getAttribute('data-g'), c = e.classList;

            c.toggle('on', g <= k);
            c.toggle('done', g < k || (g === k && !anim && reduced));
            c.toggle('cur', g === k);
        });

        h.querySelector('.gz-cap').innerHTML = '<b>' + (k + 1) + '/' + n + '</b> ' + esc(h._steps[k]);

        [].forEach.call(h.querySelectorAll('.gz-dots i'), function (d, i) {
            d.classList.toggle('on', i <= k);
        });

        h.querySelector('[data-a=prev]').disabled = k === 0;
        h.querySelector('[data-a=next]').disabled = k === n - 1;
    }

    function setPlay(h, on) {
        h._play = on;
        clearTimeout(h._t);
        h.querySelector('[data-a=play]').innerHTML = on ? GZI.i('pause', 16) : GZI.i('play', 16);

        if (on)
            sched(h);
    }

    function sched(h) {
        h._t = setTimeout(function () {
            if (!h.isConnected)
                return;

            if (h._k < h._steps.length - 1) {
                goTo(h, h._k + 1, true);
                sched(h);
            }
            else
                setPlay(h, false);
        }, STEP_MS);
    }

    function attach(parent, image, expl) {
        if (!parent || parent.querySelector('.gz-anim'))
            return;

        var h = makeHost(image, expl);

        if (!h)
            return;

        parent.appendChild(h);

        h.addEventListener('click', function (e) {
            var b = e.target.closest('[data-a],[data-k]');

            if (!b || !h.contains(b))
                return;

            var a = b.getAttribute('data-a');

            if (b.hasAttribute('data-k')) {
                setPlay(h, false);
                goTo(h, +b.getAttribute('data-k'), true);
            }
            else if (a === 'prev') {
                setPlay(h, false);
                goTo(h, h._k - 1, false);
            }
            else if (a === 'next') {
                setPlay(h, false);
                goTo(h, h._k + 1, true);
            }
            else if (a === 'play') {
                if (!h._play && h._k >= h._steps.length - 1)
                    goTo(h, 0, true);

                setPlay(h, !h._play);
            }
            else if (a === 'replay') {
                goTo(h, 0, true);
                setPlay(h, true);
            }
        });

        if (reduced) {
            h._steps.forEach(function (_, i) {
                goTo(h, i, false);
            });
            h.querySelector('.gz-cap').innerHTML = h._steps.map(esc).join('<br>');
            setPlay(h, false);
        }
        else {
            goTo(h, 0, true);
            setPlay(h, true);
        }
    }

    function decorate(i) {
        var q = quizRun && quizRun.questions && quizRun.questions[i];

        if (!q || q.answered === null)
            return;

        var c = document.getElementById('qq-' + i), fbx = c && c.querySelector('.animate-fade-in');

        if (fbx) {
            if (q.image && q.explanation)
                attach(fbx, q.image, q.explanation);

            if (window.gzExplainVisual)
                window.gzExplainVisual(fbx, q.question, q.explanation);
        }
    }

    var _aq = window.answerQuizQ;

    window.answerQuizQ = function (i) {
        var n0 = appState.mistakes.length;
        _aq.apply(this, arguments);

        var q = quizRun && quizRun.questions && quizRun.questions[i];

        if (q && q.image && appState.mistakes.length > n0) {
            appState.mistakes[appState.mistakes.length - 1].image = q.image;
            trimMistakes();
            saveState();
        }

        decorate(i);
    };

    var _pq = window.paintQuiz;

    window.paintQuiz = function () {
        _pq.apply(this, arguments);

        if (quizRun && quizRun.questions)
            quizRun.questions.forEach(function (_, i) {
                decorate(i);
            });
    };

    var _st = window.submitTest;

    window.submitTest = function () {
        var wrong = [];

        currentTestQuestions.forEach(function (q, idx) {
            var a = testUserAnswers[idx];

            var ok = Array.isArray(q.correct) ? (Array.isArray(a) && a.length === q.correct.length && a.every(function (v) {
                return q.correct.indexOf(v) > -1;
            })) : a === q.correct;

            if (!ok)
                wrong.push(q);
        });

        var n0 = appState.mistakes.length;
        _st.apply(this, arguments);

        wrong.forEach(function (q, k) {
            var m = appState.mistakes[n0 + k];

            if (m && q.image)
                m.image = q.image;
        });

        trimMistakes();
        saveState();
    };

    document.addEventListener('toggle', function (e) {
        var d = e.target;

        if (!d || d.tagName !== 'DETAILS' || !d.open || !d.closest('#results-overlay'))
            return;

        var box = d.querySelector(':scope > div'), qp = box && box.querySelector('p');

        if (!qp || box.querySelector('.gz-anim'))
            return;

        var txt = qp.textContent, all = box.textContent;

        for (var i = appState.mistakes.length - 1; i >= 0; i--) {
            var x = appState.mistakes[i];

            if (texToText(x.question) === txt && all.indexOf(texToText(x.userAnswer)) > -1 && all.indexOf(texToText(x.correctAnswer)) > -1) {
                if (x.image)
                    attach(box, x.image, x.explanation);

                if (window.gzExplainVisual)
                    window.gzExplainVisual(box, x.question, x.explanation);

                if (window.gzRichInto)
                    window.gzRichInto(box, x.explanation);

                break;
            }
        }
    }, true);
    /* ===== PROFIL: username & foto kustom (tampil di chat, papan skor, saran) ===== */

    var PK = function (uid) {
        return 'gealdo_profile_' + uid;
    };

    function loadProf(uid) {
        var p = {};

        if (appState.user && appState.user.nickname)
            p.name = appState.user.nickname;

        if (appState.profile && typeof appState.profile.photo === 'string')
            p.photo = appState.profile.photo;
        else {
            try {
                var o = JSON.parse(localStorage.getItem(PK(uid))) || {};

                if (typeof o.photo === 'string')
                    p.photo = o.photo;
            }
            catch (e) {
            }
        }

        return p;
    }

    function sync(force) {
        if (!authUser || (authUser._ap && !force))
            return;

        if (!authUser._g)
            authUser._g = { name: authUser.name, photo: authUser.photo || '' };

        var p = loadProf(authUser.uid);

        authUser.name = p.name || authUser._g.name;

        authUser.photo = typeof p.photo === 'string' ? p.photo : authUser._g.photo;

        authUser._ap = true;
    }

    var _rv = window.renderView;
    window.renderView = function () {
        sync();
        var r = _rv.apply(this, arguments);
        navBtn();
        return r;
    };

    var _ps = window.publishScore;
    window.publishScore = function () {
        sync();
        return _ps.apply(this, arguments);
    };

    var _mh = window.msgHtml;

    window.msgHtml = function (m) {
        if (authUser && m && m.type !== 'system' && m.uid === authUser.uid) {
            sync();
            m = Object.assign({}, m, { name: authUser.name, photo: authUser.photo });
        }

        return _mh.call(this, m);
    };

    /* Tombol profil di header dihapus; profil diubah lewat halaman Pengaturan. */
    function navBtn() {
        var b = document.getElementById('gz-profile-btn');

        if (b)
            b.remove();
    }

    setInterval(function () { if (!document.hidden) navBtn(); }, 1500);

    function squarePhoto(file, size) {
        return new Promise(function (res, rej) {
            var fr = new FileReader();
            fr.onerror = rej;

            fr.onload = function () {
                var im = new Image();
                im.onerror = rej;

                im.onload = function () {
                    var s = Math.min(im.width, im.height), c = document.createElement('canvas');
                    c.width = c.height = size;

                    c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, size, size);

                    res(c.toDataURL('image/jpeg', 0.82));
                };

                im.src = fr.result;
            };

            fr.readAsDataURL(file);
        });
    }

    function openProfile() {
        router.navigate('settings');
    }

    window.openProfile = openProfile;
    window.gzProfSync = sync;
    window.gzSquarePhoto = squarePhoto;

    window.gzAttach = attach;
})();
