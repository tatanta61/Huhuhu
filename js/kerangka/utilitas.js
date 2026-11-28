/* =====================================================================
           UTILITAS UMUM
           ===================================================================== */
function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

let __iconTries = 0;

function icons() {
    if (window.lucide) {
        try {
            lucide.createIcons();
        }
        catch (e) {
            console.warn('lucide', e);
        }
    }
    else if (__iconTries++ < 20)
        setTimeout(icons, 400);
}

function rid(p = 'id') {
    return p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function shuffle(a) {
    a = a.slice();

    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
}

function fmtRp(n) {
    return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}
/* Ubah penulisan LaTeX (\( \times \frac{a}{b} ...) menjadi teks biasa yang mudah dibaca */

function texToText(t) {
    let s = String(t ?? '');

    if (!/[\\$^]/.test(s))
        return s;

    const sup = {
        '0': '⁰',
        '1': '¹',
        '2': '²',
        '3': '³',
        '4': '⁴',
        '5': '⁵',
        '6': '⁶',
        '7': '⁷',
        '8': '⁸',
        '9': '⁹',
        '-': '⁻',
        '+': '⁺',
        'n': 'ⁿ'
    };

    for (let i = 0; i < 3; i++)
        s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b) => (/^[\w.]+$/.test(a) && /^[\w.]+$/.test(b)) ? a + '/' + b : '(' + a + ')/(' + b + ')');

    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)')
        .replace(/\\(?:text|mathrm|mathbf)\s*\{([^{}]*)\}/g, '$1')
        .replace(/\\left|\\right/g, '')
        .replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\cdot/g, '·').replace(/\\pm/g, '±')
        .replace(/\\leq?(?![a-z])/g, '≤').replace(/\\geq?(?![a-z])/g, '≥').replace(/\\neq?(?![a-z])/g, '≠').replace(/\\approx/g, '≈')
        .replace(/\\pi(?![a-z])/g, 'π').replace(/\\%/g, '%').replace(/\\(?:,|;|!|quad|qquad)/g, ' ')
        .replace(/\\rightarrow|\\to(?![a-z])/g, '→')
        .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
        .replace(/\$\$?([^$\n]*[\\^=][^$\n]*)\$\$?/g, '$1')
        .replace(/\^\{?([-+]?\d+|n)\}?/g, (m, e) => Array.from(e).map(c => sup[c] || c).join(''));

    return s;
}

function mdLite(t) {
    let h = esc(texToText(t));

    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code class="px-1 bg-slate-100 text-slate-800 rounded">$1</code>');

    return h.split('\n').map(l => {
        if (/^\s{0,3}#{1,6}\s+/.test(l))
            return '<strong class="block mt-1">' + l.replace(/^\s{0,3}#{1,6}\s+/, '') + '</strong>';

        if (/^\s*\d+[.)]\s+/.test(l))
            return '<span class="block pl-3 mt-0.5">' + l.replace(/^\s*(\d+[.)])\s+/, '<strong>$1</strong> ') + '</span>';

        if (/^\s*[-*]\s+/.test(l))
            return '<span class="block pl-3">• ' + l.replace(/^\s*[-*]\s+/, '') + '</span>';

        return l + '<br>';
    }).join('').replace(/<br>$/, '');
}

function toast(msg, type = 'info', ms = 4200) {
    const colors = {
        info: '#2F5BA3',
        success: '#059669',
        error: '#dc2626',
        warn: '#d97706'
    };

    const root = document.getElementById('toast-root');

    const el = document.createElement('div');

    el.className = 'toast';

    el.setAttribute('role', 'status');

    el.style.borderLeftColor = colors[type] || colors.info;

    el.innerHTML = `<div class="toast-row"><div class="toast-msg text-slate-800 font-medium">${esc(msg)}</div><button type="button" class="toast-close" aria-label="Tutup notifikasi" title="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;

    root.appendChild(el);

    let closed = false, timer = null;

    const close = () => {
        if (closed)
            return;

        closed = true;
        clearTimeout(timer);

        el.classList.add('out');
        setTimeout(() => el.remove(), 320);
    };

    el.querySelector('.toast-close').addEventListener('click', close);

    timer = setTimeout(close, ms);
}
