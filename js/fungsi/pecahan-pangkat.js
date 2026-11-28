/* GEALDO · Pecahan bertingkat (a/b menjadi a di atas b) dan pangkat (x^2). Hanya mengubah tampilan teks. */
(function () {
    var NUM = '\\d+(?:[.,]\\d+)?', SUP = '[²³⁴⁵⁶⁷⁸⁹]?';

    var TOK = '(?:\\([^()\\s][^()]*\\)|' + NUM + '[a-zA-Z]?' + SUP + '|[a-zA-Z]' + SUP + ')';

    var RE = new RegExp('(^|[^\\w/.,)²³])([-−]?' + TOK + ')/(' + TOK + ')(?![\\w/²³])' +
        '(?!\\s*(?:terjawab|dijawab|benar|salah|soal|selesai|sesi|poin|topik|kesalahan|peserta|pesan|catatan)\\b)' +
        '|([A-Za-z0-9)])\\^(\\([^()]+\\)|[-−]?[A-Za-z0-9]+)', 'g');

    var SKIP = 'script,style,textarea,input,select,option,svg,code,pre,a,[contenteditable],[data-nofrac],.gz-frac,.gz-cap,#test-timer,#chat-input';

    function strip(t) {
        return /^\(.*\)$/.test(t) && t.indexOf('(', 1) < 0 ? t.slice(1, -1) : t;
    }

    function hasDigitOrParen(t) {
        return /[\d()]/.test(t);
    }

    function frac(n, d) {
        var f = document.createElement('span');
        f.className = 'gz-frac';

        f.innerHTML = '<span class="gz-n"></span><span class="gz-sl">/</span><span class="gz-d"></span>';

        f.firstChild.textContent = strip(n);
        f.lastChild.textContent = strip(d);

        return f;
    }

    function convert(node) {
        var text = node.nodeValue;

        if (text.indexOf('/') < 0 && text.indexOf('^') < 0)
            return;

        RE.lastIndex = 0;

        var m, last = 0, frag = null;

        while ((m = RE.exec(text))) {
            var start = m.index, out;

            if (m[3] !== undefined) {
                var prefix = m[1], num = m[2], den = m[3], sign = '';

                if (!hasDigitOrParen(num) && !hasDigitOrParen(den))
                    continue;

                if (/^Skor\s*$/i.test(text.slice(Math.max(0, start + prefix.length - 8), start + prefix.length)))
                    continue;

                if (/^[-−]/.test(num)) {
                    sign = num.charAt(0);
                    num = num.slice(1);
                }

                frag = frag || document.createDocumentFragment();

                frag.appendChild(document.createTextNode(text.slice(last, start) + prefix + sign));

                frag.appendChild(frac(num, den));
            }
            else {
                frag = frag || document.createDocumentFragment();

                frag.appendChild(document.createTextNode(text.slice(last, start) + m[4]));

                out = document.createElement('sup');
                out.className = 'gz-sup';
                out.textContent = strip(m[5]);

                frag.appendChild(out);
            }

            last = RE.lastIndex;
        }

        if (!frag)
            return;

        frag.appendChild(document.createTextNode(text.slice(last)));

        node.parentNode.replaceChild(frag, node);
    }

    function scan(root) {
        if (root.nodeType === 3) {
            if (root.parentElement && !root.parentElement.closest(SKIP))
                convert(root);

            return;
        }

        if (root.nodeType !== 1 || root.closest(SKIP))
            return;

        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];

        while ((n = w.nextNode())) {
            if (n.nodeValue.indexOf('/') < 0 && n.nodeValue.indexOf('^') < 0)
                continue;

            if (n.parentElement && !n.parentElement.closest(SKIP))
                list.push(n);
        }

        list.forEach(convert);
    }

    var CFG = { childList: true, subtree: true, characterData: true };

    var mo = new MutationObserver(function (recs) {
        var nodes = [];

        recs.forEach(function (r) {
            if (r.type === 'characterData')
                nodes.push(r.target);
            else
                r.addedNodes.forEach(function (n) {
                    if (n.nodeType === 1 || n.nodeType === 3)
                        nodes.push(n);
                });
        });

        mo.disconnect();

        try {
            nodes.forEach(function (n) {
                if (n.isConnected)
                    scan(n);
            });
        }
        catch (e) {
            console.warn('pecahan', e);
        }

        mo.observe(document.body, CFG);
    });

    scan(document.body);

    mo.observe(document.body, CFG);
})();
