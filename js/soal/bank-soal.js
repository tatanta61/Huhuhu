/* ===== BANK 3000 SOAL: generator + gambar SVG ===== */

const TEST_LEN = 30, BANK_SIZE = 3000;

const INDO_T = [
    'Makna dan Kosakata',
    'Informasi Tersurat',
    'Struktur dan Ciri Teks',
    'Kelogisan Teks',
    'Simpulan/Inferensi',
    'Evaluasi Gagasan atau Informasi',
    'Unsur Intrinsik/Ekstrinsik'
];

const MATH_IMG = [
    'Objek Geometri',
    'Pengukuran',
    'Transformasi Geometri',
    'Data',
    'Peluang',
    'Barisan dan Deret',
    'Bilangan Real',
    'Bentuk Aljabar'
];
// Blueprint tetap tiap tes: [topik, jumlah soal, jumlah soal bergambar]

const BLUEPRINT = {
    'Matematika': mathTopics.map(t => [t, 3, MATH_IMG.includes(t) ? 1 : 0]),
    'Bahasa Indonesia': INDO_T.map((t, i) => [t, i < 2 ? 5 : 4, (t === 'Informasi Tersurat' || t === 'Simpulan/Inferensi') ? 2 : 0])
};

const pick = a => a[Math.floor(Math.random() * a.length)];

const gcd = (a, b) => b ? gcd(b, a % b) : a;

const frac = (n, d) => {
    const g = gcd(n, d);
    return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};

const svgImg = (w, h, b) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Arial" font-size="14"><rect width="${w}" height="${h}" fill="#fff"/>${b}</svg>`);

const tx = (x, y, s, a = 'middle', e = '') => `<text x="${x}" y="${y}" text-anchor="${a}" ${e}>${s}</text>`;

function mc(question, correct, wrong, explanation, image = null) {
    correct = String(correct);
    const w = [...new Set(wrong.map(String))].filter(x => x !== correct).slice(0, 3);

    if (w.length < 3)
        return null;

    return {
        type: 'multiple_choice',
        question,
        image,
        options: shuffle([correct, ...w]),
        correct,
        explanation
    };
}

const tf = (question, ok, explanation, image = null) => ({
    type: 'true_false',
    question,
    image,
    options: ['Benar', 'Salah'],
    correct: ok ? 'Benar' : 'Salah',
    explanation
});

const pt = (a, b) => `(${a}, ${b})`;

const lin = (a, b) => `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
/* ---- gambar SVG ---- */

function barSvg(labels, vals, ttl) {
    const mx = Math.max(...vals), step = mx > 50 ? 20 : 10, top = Math.ceil(mx / step) * step, n = vals.length, W = Math.max(320, 90 + n * 60);

    let b = tx(W / 2, 20, ttl, 'middle', 'font-weight="bold"');

    for (let g = 0; g <= top; g += step) {
        const y = 210 - g * 160 / top;
        b += `<line x1="50" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#e7e8eb"/>` + tx(44, y + 4, g, 'end', 'font-size="11"');
    }

    vals.forEach((v, i) => {
        const h = v * 160 / top, x = 65 + i * 60;

        b += `<rect x="${x}" y="${210 - h}" width="40" height="${h}" fill="#2F5BA3"/>` + tx(x + 20, 228, labels[i], 'middle', 'font-size="11"');
    });

    return svgImg(W, 245, b);
}

let rectSvg = (a, b) => svgImg(340, 190, `<rect x="40" y="35" width="240" height="110" fill="#D5E3F8" stroke="#244884" stroke-width="3"/>` + tx(160, 25, a, 'middle', 'font-weight="bold"') + tx(290, 95, b, 'start', 'font-weight="bold"'));

let triSvg = (a, b, la, lb, lc) => {
    const s = 190 / Math.max(a, b), x0 = 70, y0 = 210, W = a * s, H = b * s;

    return svgImg(Math.max(320, W + 130), 250, `<polygon points="${x0},${y0} ${x0 + W},${y0} ${x0},${y0 - H}" fill="#dcfce7" stroke="#15803d" stroke-width="3"/><rect x="${x0}" y="${y0 - 14}" width="14" height="14" fill="none" stroke="#15803d"/>` + tx(x0 + W / 2, y0 + 22, la) + tx(x0 - 8, y0 - H / 2, lb, 'end') + tx(x0 + W / 2 + 10, y0 - H / 2 - 8, lc, 'start'));
};

let angSvg = (a, b) => svgImg(360, 230, `<polygon points="40,200 320,200 150,40" fill="#fef9c3" stroke="#a16207" stroke-width="3"/>` + tx(75, 190, a + '°') + tx(285, 190, b + '°') + tx(150, 78, '?', 'middle', 'fill="#dc2626" font-weight="bold"'));

let circSvg = r => svgImg(260, 210, `<circle cx="120" cy="105" r="80" fill="#D5E3F8" stroke="#244884" stroke-width="3"/><line x1="120" y1="105" x2="200" y2="105" stroke="#dc2626" stroke-width="3"/>` + tx(160, 96, `r = ${r} cm`, 'middle', 'font-size="12"'));

let machSvg = (k, a, b) => {
    const bx = (x, t, c) => `<rect x="${x}" y="30" width="95" height="46" rx="8" fill="${c}" stroke="#3d424b"/>` + tx(x + 47, 59, t, 'middle', 'font-weight="bold"');

    let s = bx(10, 'Input: ' + k, '#D5E3F8') + bx(140, '× ' + a, '#fef3c7') + bx(270, '+ ' + b, '#fef3c7') + bx(400, 'Output: ?', '#dcfce7');

    [105, 235, 365].forEach(x => s += `<line x1="${x}" y1="53" x2="${x + 32}" y2="53" stroke="#3d424b" stroke-width="2"/>`);
    return svgImg(510, 100, s);
};

let dotSvg = (a, d) => {
    let s = '';

    for (let k = 0; k < 3; k++) {
        const n = a + k * d;
        s += tx(60 + k * 170, 18, 'Pola ke-' + (k + 1), 'middle', 'font-size="12"');

        for (let i = 0; i < n; i++)
            s += `<rect x="${10 + k * 170 + (i % 7) * 17}" y="${30 + Math.floor(i / 7) * 17}" width="14" height="14" fill="#2F5BA3"/>`;
    }

    return svgImg(520, 90, s);
};

let bagSvg = (r, b, g) => {
    const cs = shuffle([...Array(r).fill('#ef4444'), ...Array(b).fill('#2F5BA3'), ...Array(g).fill('#22c55e')]);
    let s = '';
    cs.forEach((c, i) => s += `<circle cx="${25 + (i % 8) * 34}" cy="${25 + Math.floor(i / 8) * 34}" r="13" fill="${c}"/>`);
    return svgImg(300, 30 + Math.ceil(cs.length / 8) * 34, s);
};

let gridSvg = (x, y) => {
    let s = '';

    for (let i = -8; i <= 8; i++) {
        const p = 180 + i * 20, c = i ? '#e7e8eb' : '#3d424b';

        s += `<line x1="${p}" y1="20" x2="${p}" y2="340" stroke="${c}"/><line x1="20" y1="${p}" x2="340" y2="${p}" stroke="${c}"/>`;

        if (i && i % 2 === 0)
            s += tx(p, 194, i, 'middle', 'font-size="9"') + tx(172, 183 - i * 20, i, 'end', 'font-size="9"');
    }

    return svgImg(360, 360, s + `<circle cx="${180 + x * 20}" cy="${180 - y * 20}" r="5" fill="#dc2626"/>` + tx(180 + x * 20 + 8, 180 - y * 20 - 8, 'A', 'start', 'fill="#dc2626" font-weight="bold"'));
};

let posterSvg = (e, h, j, t, bw) => svgImg(380, 250, `<rect x="8" y="8" width="364" height="234" rx="10" fill="#EAF1FC" stroke="#2F5BA3" stroke-width="3"/>` + tx(190, 40, 'PENGUMUMAN', 'middle', 'font-size="20" font-weight="bold" fill="#244884"') + tx(190, 70, e, 'middle', 'font-weight="bold"') + tx(30, 115, 'Hari : ' + h, 'start') + tx(30, 145, 'Pukul : ' + j + ' WIB', 'start') + tx(30, 175, 'Tempat : ' + t, 'start') + tx(30, 205, 'Bawa : ' + bw, 'start'));

const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];

const DICE = [
    ['genap', 3],
    ['ganjil', 3],
    ['prima', 3],
    ['lebih dari 4', 2],
    ['kurang dari 3', 2],
    ['kelipatan 3', 2],
    ['faktor dari 6', 4],
    ['angka 6', 1]
];

const coord = () => {
    let x, y;
    do {
        x = randInt(1, 7) * pick([-1, 1]);
        y = randInt(1, 7) * pick([-1, 1]);
    } while (Math.abs(x) === Math.abs(y));
    return [x, y];
};
/* ---- generator Matematika (tiap topik beberapa keluarga soal, sebagian bergambar) ---- */

const MG = {
    'Bilangan Real': [
        () => {
            const n = randInt(2, 30) * 10, p = pick([5, 10, 15, 20, 25, 40, 50, 75]), r = n * p / 100;
            return mc(`Berapakah ${p}% dari ${n}?`, r, [r + 5, r - 5, r * 2, r + 10], `${p}% × ${n} = ${r}.`);
        },
        () => {
            const a = randInt(2, 19), b = randInt(2, 19), c = randInt(2, 19), r = -a + b + c;

            return mc(`Hasil dari (−${a}) + ${b} − (−${c}) adalah ...`, r, [-a + b - c, a + b + c, a - b + c, r + 2], `−${a} + ${b} + ${c} = ${r}.`);
        },
        () => {
            const a = randInt(1, 9), b = randInt(1, 9), k = randInt(2, 6), f = n => (n / 10).toFixed(1).replace('.', ','), r = a + b * k;

            return mc(`Hasil dari 0,${a} + 0,${b} × ${k} adalah ...`, f(r), [f((a + b) * k), f(a * k + b), f(r + 1), f(r - 1)], `Kali dahulu: 0,${b} × ${k} = ${f(b * k)}; lalu + 0,${a} = ${f(r)}.`);
        },
        () => {
            const s = pick([1, 2]), v = randInt(-9, 9) * s;
            let b = `<line x1="20" y1="60" x2="620" y2="60" stroke="#3d424b" stroke-width="2"/>`;

            for (let i = -10; i <= 10; i++) {
                const x = 320 + i * 28;

                b += `<line x1="${x}" y1="${i % 5 ? 54 : 50}" x2="${x}" y2="70" stroke="#3d424b"/>` + (i % 5 ? '' : tx(x, 90, i * s, 'middle', 'font-size="12"'));
            }

            const px = 320 + v / s * 28;

            b += `<circle cx="${px}" cy="60" r="6" fill="#dc2626"/>` + tx(px, 38, 'A', 'middle', 'fill="#dc2626" font-weight="bold"');

            return mc('Nilai yang ditunjukkan titik A pada garis bilangan adalah ...', v, [v + s, v - s, -v, v + 2 * s], `Setiap skala bernilai ${s}; titik A berada pada ${v}.`, svgImg(640, 110, b));
        }
    ],
    'Persamaan dan Pertidaksamaan Linear': [
        () => {
            const a = randInt(2, 9), x = randInt(-9, 12), b = randInt(1, 20), c = a * x + b;

            return mc(`Tentukan nilai x dari persamaan ${a}x + ${b} = ${c}.`, x, [x + 1, x - 1, x + 2, -x], `${a}x = ${c} − ${b} = ${c - b}, maka x = ${x}.`);
        },
        () => {
            const a = randInt(2, 9), t = randInt(1, 12), b = randInt(1, 15), c = a * t + b;

            return mc(`Bilangan bulat terkecil x yang memenuhi ${a}x + ${b} > ${c} adalah ...`, t + 1, [t, t + 2, t - 1, t + 3], `${a}x > ${c - b} sehingga x > ${t}; bilangan bulat terkecil adalah ${t + 1}.`);
        },
        () => {
            const x = randInt(2, 15), p = randInt(1, 9), q = randInt(1, 9), K = 2 * (2 * x + p + q);

            return mc(`Keliling persegi panjang pada gambar adalah ${K} cm. Nilai x adalah ...`, x, [x + 1, x - 1, x + 2, x * 2], `K = 2[(x + ${p}) + (x + ${q})] = 4x + ${2 * (p + q)} = ${K}, sehingga x = ${x}.`, rectSvg(`x + ${p}`, `x + ${q}`));
        }
    ],
    'Bentuk Aljabar': [
        () => {
            const a = randInt(2, 9), b = randInt(1, 9), c = randInt(1, 9), d = randInt(1, 9);

            return mc(`Bentuk sederhana dari ${a}x + ${b} + ${c}x − ${d} adalah ...`, lin(a + c, b - d), [lin(a - c, b - d), lin(a + c, b + d), lin(a + c, d - b), lin(a * c, b - d)], `Suku sejenis dijumlahkan: ${a + c}x dan ${b - d}.`);
        },
        () => {
            const a = randInt(1, 9), b = a + randInt(1, 5), f = (p, q) => `x² ${p < 0 ? '−' : '+'} ${Math.abs(p)}x ${q < 0 ? '−' : '+'} ${Math.abs(q)}`;

            return mc(`Hasil dari (x + ${a})(x − ${b}) adalah ...`, f(a - b, -a * b), [f(a + b, -a * b), f(a - b, a * b), f(b - a, -a * b), f(a + b, a * b)], `x² − ${b}x + ${a}x − ${a * b} = ${f(a - b, -a * b)}.`);
        },
        () => {
            const x = randInt(-5, 8), a = randInt(1, 6), b = randInt(1, 9), c = randInt(1, 12), r = a * x * x - b * x + c;

            return mc(`Jika x = ${x}, nilai dari ${a}x² − ${b}x + ${c} adalah ...`, r, [a * x * x + b * x + c, r + 1, r - 1, a * x * x - b * x - c], `${a}(${x})² − ${b}(${x}) + ${c} = ${r}.`);
        },
        () => {
            const a = randInt(1, 6), b = randInt(2, 9);

            return mc('Luas persegi panjang pada gambar dinyatakan dengan bentuk aljabar ...', `${b}x + ${a * b}`, [`${b}x + ${a}`, `x + ${a * b}`, `2x + ${2 * (a + b)}`, `${b + 1}x + ${a * b}`], `Luas = ${b} × (x + ${a}) = ${b}x + ${a * b}.`, rectSvg(`x + ${a}`, b));
        }
    ],
    'Fungsi': [
        () => {
            const a = randInt(2, 9), b = randInt(1, 9) * pick([-1, 1]), k = randInt(-5, 9), r = a * k + b;

            return mc(`Diketahui f(x) = ${lin(a, b)}. Nilai f(${k}) adalah ...`, r, [a * k - b, a + k + b, r + a, r - a], `f(${k}) = ${a}(${k}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${r}.`);
        },
        () => {
            const a = randInt(2, 9), b = randInt(1, 9) * pick([-1, 1]), x = randInt(-4, 10), c = a * x + b;

            return mc(`Diketahui f(x) = ${lin(a, b)}. Jika f(x) = ${c}, maka nilai x adalah ...`, x, [x + 1, x - 1, x + 2, -x], `${a}x = ${c - b} sehingga x = ${x}.`);
        },
        () => {
            const k = randInt(-4, 9), a = randInt(2, 6), b = randInt(1, 9), r = a * k + b;

            return mc(`Mesin fungsi pada gambar mengalikan input dengan ${a} lalu menambahkan ${b}. Output yang dihasilkan adalah ...`, r, [r + a, r - b, (k + b) * a, k + a + b], `${k} × ${a} + ${b} = ${r}.`, machSvg(k, a, b));
        },
        () => {
            const a = randInt(2, 9), b = randInt(1, 9), k = randInt(-3, 8), r = a * k + b, ok = Math.random() < .5;
            return tf(`Jika f(x) = ${lin(a, b)}, maka f(${k}) = ${ok ? r : r + pick([1, -1, 2])}.`, ok, `f(${k}) = ${r}.`);
        }
    ],
    'Barisan dan Deret': [
        () => {
            const a = randInt(-5, 20), b = randInt(2, 9), n = randInt(8, 25), U = a + (n - 1) * b;

            return mc(`Suku ke-${n} dari barisan aritmetika ${a}, ${a + b}, ${a + 2 * b}, ... adalah ...`, U, [U + b, U - b, U + 2 * b, U - 2 * b], `Un = ${a} + (${n} − 1)(${b}) = ${U}.`);
        },
        () => {
            const a = randInt(1, 9), b = randInt(1, 6), n = randInt(5, 15), S = n * (2 * a + (n - 1) * b) / 2;

            return mc(`Jumlah ${n} suku pertama deret ${a} + ${a + b} + ${a + 2 * b} + ... adalah ...`, S, [S + n, S - n, 2 * S, S + b], `Sn = ${n}/2 × (2·${a} + ${n - 1}·${b}) = ${S}.`);
        },
        () => {
            const a = randInt(1, 5), r = pick([2, 3]), n = randInt(4, 7), U = a * r ** (n - 1);

            return mc(`Suku ke-${n} barisan geometri ${a}, ${a * r}, ${a * r * r}, ... adalah ...`, U, [U * r, U / r, U + a, U - a], `Un = ${a} × ${r}^${n - 1} = ${U}.`);
        },
        () => {
            const a = randInt(2, 5), d = randInt(2, 4), m = randInt(6, 10);

            return mc(`Pola persegi pada gambar bertambah secara teratur. Banyak persegi pada pola ke-${m} adalah ...`, a + (m - 1) * d, [a + m * d, a + (m - 2) * d, a * m, d * m], `Beda = ${d}. Un = ${a} + (${m} − 1)(${d}) = ${a + (m - 1) * d}.`, dotSvg(a, d));
        }
    ],
    'Objek Geometri': [
        () => {
            const k = pick([1, 1, 2]), [a, b, c] = pick(TRIP).map(v => v * k);

            return mc('Panjang sisi miring segitiga siku-siku pada gambar adalah ... cm.', c, [a + b, c + 1, c - 1, Math.abs(b - a)], `c² = ${a}² + ${b}² = ${a * a + b * b}, sehingga c = ${c}.`, triSvg(a, b, a + ' cm', b + ' cm', '? cm'));
        },
        () => {
            const k = pick([1, 1, 2]), [a, b, c] = pick(TRIP).map(v => v * k);

            return mc('Panjang sisi yang ditandai tanda tanya pada segitiga siku-siku di gambar adalah ... cm.', b, [b + 1, b - 1, c - a, c + a], `b² = ${c}² − ${a}² = ${b * b}, sehingga b = ${b}.`, triSvg(a, b, a + ' cm', '? cm', c + ' cm'));
        },
        () => {
            const a = randInt(30, 80), b = randInt(30, 80), c = 180 - a - b;

            return mc('Besar sudut yang ditandai tanda tanya pada segitiga di gambar adalah ...', c + '°', [(180 - a) + '°', (360 - a - b) + '°', (a + b) + '°', (c + 10) + '°'], `Jumlah sudut segitiga 180°, sehingga ? = 180° − ${a}° − ${b}° = ${c}°.`, angSvg(a, b));
        },
        () => {
            const k = randInt(1, 4), [a, b, c] = pick(TRIP).map(v => v * k), ok = Math.random() < .5, c2 = ok ? c : c + pick([1, 2]);

            return tf(`Segitiga dengan panjang sisi ${a} cm, ${b} cm, dan ${c2} cm adalah segitiga siku-siku.`, ok, ok ? `${a}² + ${b}² = ${c}², memenuhi Pythagoras.` : `${a}² + ${b}² = ${a * a + b * b} ≠ ${c2}², tidak memenuhi Pythagoras.`);
        }
    ],
    'Pengukuran': [
        () => {
            const p = randInt(4, 25), l = randInt(3, 20);

            return mc(`Sebuah persegi panjang berukuran panjang ${p} cm dan lebar ${l} cm. Luasnya (cm²) adalah ...`, p * l, [2 * (p + l), p + l, p * l + p, p * l - l], `Luas = ${p} × ${l} = ${p * l}.`);
        },
        () => {
            const p = randInt(4, 25), l = randInt(3, 20), kel = Math.random() < .5;

            return mc(`${kel ? 'Keliling' : 'Luas'} persegi panjang pada gambar adalah ... ${kel ? 'cm' : 'cm²'}.`, kel ? 2 * (p + l) : p * l, kel ? [p * l, p + l, 2 * p * l, 2 * p + l] : [2 * (p + l), p + l, p * l + p, p * l - l], kel ? `K = 2(${p} + ${l}) = ${2 * (p + l)}.` : `L = ${p} × ${l} = ${p * l}.`, rectSvg(p + ' cm', l + ' cm'));
        },
        () => {
            const r = 7 * randInt(1, 4), L = 22 * r * r / 7;

            return mc('Luas lingkaran pada gambar (π = 22/7) adalah ... cm².', L, [44 * r / 7, L / 2, r * r, L + 44 * r / 7], `L = 22/7 × ${r}² = ${L}.`, circSvg(r));
        },
        () => {
            const p = randInt(3, 15), l = randInt(3, 12), t = randInt(2, 10);

            return mc(`Volume balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm adalah ... cm³.`, p * l * t, [2 * (p * l + p * t + l * t), p + l + t, p * l * t + p, p * l + t], `V = ${p} × ${l} × ${t} = ${p * l * t}.`);
        }
    ],
    'Transformasi Geometri': [
        () => {
            const [x, y] = coord(), a = randInt(1, 5) * pick([-1, 1]), b = randInt(1, 5) * pick([-1, 1]);

            return mc(`Titik A pada gambar ditranslasikan oleh (${a}, ${b}). Koordinat bayangan titik A adalah ...`, pt(x + a, y + b), [pt(x - a, y - b), pt(x + b, y + a), pt(x + a, y - b), pt(x - a, y + b)], `A = ${pt(x, y)}; A' = ${pt(x + a, y + b)}.`, gridSvg(x, y));
        },
        () => {
            const [x, y] = coord();

            return mc('Titik A pada gambar dicerminkan terhadap sumbu Y. Koordinat bayangannya adalah ...', pt(-x, y), [pt(x, -y), pt(-x, -y), pt(y, x), pt(-y, -x)], `A = ${pt(x, y)}; pencerminan terhadap sumbu Y mengubah x menjadi −x.`, gridSvg(x, y));
        },
        () => {
            const [x, y] = coord(), T = pick([
                ['dicerminkan terhadap sumbu X', pt(x, -y)],
                ['dicerminkan terhadap garis y = x', pt(y, x)],
                ['diputar 180° terhadap titik asal', pt(-x, -y)],
                ['dicerminkan terhadap sumbu Y', pt(-x, y)]
            ]);

            return mc(`Titik P${pt(x, y)} ${T[0]}. Koordinat bayangannya adalah ...`, T[1], [pt(x, -y), pt(-x, y), pt(-x, -y), pt(y, x), pt(-y, -x)], `Hasil transformasi: ${T[1]}.`);
        },
        () => {
            const [x, y] = coord(), k = randInt(2, 5);

            return mc(`Titik Q${pt(x, y)} didilatasi dengan pusat O(0, 0) dan faktor skala ${k}. Koordinat bayangannya adalah ...`, pt(k * x, k * y), [pt(x + k, y + k), pt(k * x, y), pt(x, k * y), pt(-k * x, -k * y)], `Dilatasi: (${k}·${x}, ${k}·${y}).`);
        }
    ],
    'Data': [
        () => {
            const m = randInt(5, 20), n = [0, 1, 2, 3].map(() => randInt(m - 4, m + 4)), l = 5 * m - n.reduce((s, v) => s + v, 0);

            if (l < 1)
                return null;

            n.push(l);

            return mc(`Rata-rata dari data ${n.join(', ')} adalah ...`, m, [m + 1, m - 1, m + 2, m - 2], `Jumlah data ${5 * m}, dibagi 5 = ${m}.`);
        },
        () => {
            const s = shuffle(Array.from({ length: 40 }, (_, i) => i + 2)).slice(0, 5).sort((a, b) => a - b);

            return mc(`Median dari data ${shuffle(s.slice()).join(', ')} adalah ...`, s[2], [s[1], s[3], s[0], s[4]], `Data terurut: ${s.join(', ')}; nilai tengahnya ${s[2]}.`);
        },
        () => {
            const v = randInt(2, 30), o = shuffle(Array.from({ length: 30 }, (_, i) => i + 2).filter(i => i !== v)).slice(0, 5);

            return mc(`Modus dari data ${shuffle([v, v, v, ...o]).join(', ')} adalah ...`, v, o.slice(0, 3), `Nilai ${v} muncul paling sering (3 kali).`);
        },
        () => {
            const set = pick([
                ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'],
                ['A', 'B', 'C', 'D', 'E'],
                ['Apel', 'Jeruk', 'Mangga', 'Pisang', 'Salak']
            ]), ttl = pick(['Banyak buku terjual', 'Jumlah pengunjung (orang)', 'Hasil panen (kg)']), v = shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 5), S = v.reduce((a, b) => a + b, 0), mx = Math.max(...v), mn = Math.min(...v), img = barSvg(set, v, ttl), t = randInt(0, 3);

            if (t === 0)
                return mc('Jumlah seluruh data pada diagram batang di atas adalah ...', S, [S + 10, S - 10, S + 20, S - 20], `Jumlah = ${v.join(' + ')} = ${S}.`, img);

            if (t === 1)
                return mc('Selisih data tertinggi dan terendah pada diagram batang adalah ...', mx - mn, [mx - mn + 10, mx - mn - 10, mx + mn, mx], `${mx} − ${mn} = ${mx - mn}.`, img);

            if (t === 2)
                return mc('Rata-rata data pada diagram batang tersebut adalah ...', S / 5, [S / 5 + 2, S / 5 - 2, S / 5 + 5, mx], `${S} : 5 = ${S / 5}.`, img);

            return mc('Kategori dengan nilai tertinggi pada diagram batang adalah ...', set[v.indexOf(mx)], set.filter((_, i) => i !== v.indexOf(mx)), `Batang tertinggi bernilai ${mx}.`, img);
        }
    ],
    'Peluang': [
        () => {
            const e = pick(DICE), L = e[1];

            return mc(`Sebuah dadu dilempar satu kali. Peluang muncul mata dadu ${e[0]} adalah ...`, frac(L, 6), [frac(6 - L, 6), frac(L, 5), frac(L + 1, 6), '1/6', '1/3', '2/3', '1/2'], `Ada ${L} kejadian yang diharapkan dari 6 kemungkinan.`);
        },
        () => {
            const r = randInt(2, 8), b = randInt(2, 8), g = randInt(1, 6), t = r + b + g, i = randInt(0, 2), c = [r, b, g][i];

            return mc(`Sebuah kantong berisi bola seperti pada gambar. Satu bola diambil secara acak. Peluang terambil bola ${['merah', 'biru', 'hijau'][i]} adalah ...`, frac(c, t), [frac(t - c, t), frac(c, t - c), frac(c, t + 1), frac(c + 1, t)], `Ada ${c} bola ${['merah', 'biru', 'hijau'][i]} dari ${t} bola.`, bagSvg(r, b, g));
        },
        () => {
            const k = randInt(2, 20), e = pick(DICE);

            return mc(`Sebuah dadu dilempar ${6 * k} kali. Frekuensi harapan muncul mata dadu ${e[0]} adalah ... kali.`, k * e[1], [k * (6 - e[1]), k * e[1] + k, k * e[1] + 1, 3 * k], `Fh = ${6 * k} × ${frac(e[1], 6)} = ${k * e[1]}.`);
        }
    ]
};
/* ---- generator Bahasa Indonesia ---- */

const LEX = [
    'gigih|tekun|malas',
    'arogan|sombong|rendah hati',
    'kikir|pelit|dermawan',
    'cermat|teliti|ceroboh',
    'damai|tenteram|kacau',
    'fasih|lancar|gagap',
    'indah|elok|buruk',
    'jujur|lurus hati|curang',
    'kaya|berada|miskin',
    'lemah|lunglai|kuat',
    'megah|mewah|sederhana',
    'nyaring|lantang|lirih',
    'optimis|yakin|pesimis',
    'pandai|cerdas|dungu',
    'ramah|santun|kasar',
    'sedih|pilu|gembira',
    'tangkas|gesit|lamban',
    'unggul|terbaik|terburuk',
    'vital|penting|remeh',
    'wajar|lazim|ganjil',
    'zalim|kejam|adil',
    'abadi|kekal|fana',
    'marah|berang|sabar',
    'berani|gagah|penakut',
    'bersih|suci|kotor',
    'luas|lapang|sempit',
    'tinggi|jangkung|pendek',
    'sedikit|minim|banyak',
    'mahir|terampil|canggung',
    'murah|terjangkau|mahal',
    'terang|benderang|gelap',
    'kuno|purba|modern',
    'asli|murni|palsu',
    'nyata|konkret|semu',
    'sulit|rumit|mudah',
    'sehat|bugar|sakit',
    'awal|mula|akhir',
    'pusat|tengah|pinggir',
    'maju|berkembang|mundur',
    'lengkap|utuh|kurang',
    'tulus|ikhlas|pamrih'
];

const BAKU = [
    'apotek|apotik',
    'analisis|analisa',
    'risiko|resiko',
    'objek|obyek',
    'kualitas|kwalitas',
    'teknik|tehnik',
    'praktik|praktek',
    'nasihat|nasehat',
    'izin|ijin',
    'jadwal|jadual',
    'sistem|sistim',
    'silakan|silahkan',
    'sekadar|sekedar',
    'kuitansi|kwitansi',
    'hakikat|hakekat',
    'karisma|kharisma',
    'khotbah|khutbah',
    'konkret|kongkrit',
    'metode|metoda',
    'November|Nopember',
    'Februari|Pebruari',
    'atlet|atlit',
    'ijazah|ijasah',
    'aktif|aktip',
    'bus|bis',
    'frasa|frase',
    'hierarki|hirarki',
    'kompleks|komplek',
    'lembap|lembab',
    'napas|nafas',
    'paham|faham',
    'persen|prosen',
    'sanksi|sangsi',
    'standar|standard',
    'subjek|subyek',
    'tobat|taubat',
    'utang|hutang',
    'azan|adzan',
    'zaman|jaman',
    'antre|antri'
];

const TEKS = [
    'teks eksposisi|memaparkan gagasan disertai fakta dan data pendukung',
    'teks narasi|menceritakan rangkaian peristiwa dengan tokoh, latar, dan alur',
    'teks deskripsi|menggambarkan objek secara rinci agar pembaca seolah melihatnya',
    'teks argumentasi|memuat pendapat yang diperkuat alasan dan bukti untuk meyakinkan pembaca',
    'teks persuasi|bertujuan mengajak atau membujuk pembaca melakukan sesuatu',
    'teks prosedur|berisi langkah-langkah berurutan untuk melakukan atau membuat sesuatu',
    'teks berita|menyajikan peristiwa aktual dengan unsur 5W+1H',
    'teks eksplanasi|menjelaskan proses terjadinya suatu fenomena alam atau sosial',
    'teks laporan hasil observasi|memaparkan hasil pengamatan terhadap suatu objek secara sistematis',
    'teks ulasan|menilai kelebihan dan kekurangan suatu karya',
    'teks pidato|disampaikan secara lisan di depan khalayak untuk menyampaikan gagasan atau ajakan',
    'teks surat dinas|bersifat resmi dan digunakan oleh instansi atau lembaga'
];

const MAJAS = [
    'Angin berbisik di telingaku.|personifikasi',
    'Tangisnya membanjiri seluruh kota.|hiperbola',
    'Dia adalah singa di arena debat.|metafora',
    'Wajahnya secerah bulan purnama.|simile',
    'Rapi sekali kamarmu, bajunya berserakan di lantai.|ironi',
    'Mampirlah ke gubuk kami yang sederhana.|litotes',
    'Ia merasa kesepian di tengah keramaian.|paradoks',
    'Aku rindu, aku rindu, aku sangat rindu padamu.|repetisi',
    'Sudah seminggu batang hidungnya tidak terlihat.|sinekdoke pars pro toto',
    'Tua muda, kaya miskin berkumpul di balai desa.|antitesis',
    'Ayahnya telah berpulang ke rahmatullah.|eufemisme'
];

function genIndo() {
    const out = [], T = INDO_T, sp = a => a.map(s => s.split('|')), L = sp(LEX), B = sp(BAKU), X = sp(TEKS), M = sp(MAJAS);

    const oth = (arr, i, k, n) => shuffle(arr.filter((_, j) => j !== i).map(r => r[k])).slice(0, n);

    const add = (t, q) => {
        if (q)
            out.push({ topic: t, ...q });
    };

    L.forEach(([w, s, a], i) => {
        add(T[0], mc(`Sinonim kata "${w}" adalah ...`, s, [a, ...oth(L, i, 1, 2)], `"${w}" bersinonim dengan "${s}".`));

        add(T[0], mc(`Antonim kata "${w}" adalah ...`, a, [s, ...oth(L, i, 2, 2)], `"${w}" berantonim dengan "${a}".`));

        add(T[0], tf(`Kata "${w}" bersinonim dengan kata "${s}".`, true, `Benar, "${w}" sepadan dengan "${s}".`));

        add(T[0], tf(`Kata "${w}" berantonim dengan kata "${a}".`, true, `Benar, lawan kata "${w}" adalah "${a}".`));

        oth(L, i, 1, 3).forEach(x => add(T[0], tf(`Kata "${w}" bersinonim dengan kata "${x}".`, false, `Salah, sinonim "${w}" adalah "${s}".`)));

        oth(L, i, 2, 3).forEach(x => add(T[0], tf(`Kata "${w}" berantonim dengan kata "${x}".`, false, `Salah, antonim "${w}" adalah "${a}".`)));
    });

    B.forEach(([k, n], i) => {
        add(T[0], mc(`Bentuk baku dari kata "${n}" adalah ...`, k, oth(B, i, 1, 3), `Menurut KBBI, bentuk bakunya "${k}".`));

        add(T[0], tf(`Kata "${k}" merupakan bentuk baku.`, true, `Benar, "${k}" adalah bentuk baku.`));

        add(T[0], tf(`Kata "${n}" merupakan bentuk baku.`, false, `Salah, bentuk bakunya "${k}".`));
    });

    X.forEach(([j, c], i) => {
        add(T[2], mc(`Teks yang ${c} disebut ...`, j, oth(X, i, 0, 3), `Ciri tersebut dimiliki ${j}.`));

        add(T[2], tf(`Ciri "${c}" dimiliki oleh ${j}.`, true, `Benar, itu ciri ${j}.`));

        oth(X, i, 1, 5).forEach(x => add(T[2], tf(`Ciri "${x}" dimiliki oleh ${j}.`, false, `Salah, ciri ${j} adalah "${c}".`)));
    });

    M.forEach(([k, m], i) => {
        add(T[6], mc(`Majas yang terdapat pada kalimat "${k}" adalah ...`, m, oth(M, i, 1, 3), `Kalimat tersebut menggunakan majas ${m}.`));

        add(T[6], tf(`Kalimat "${k}" menggunakan majas ${m}.`, true, `Benar, majas ${m}.`));

        oth(M, i, 1, 3).forEach(x => add(T[6], tf(`Kalimat "${k}" menggunakan majas ${x}.`, false, `Salah, majas yang tepat ${m}.`)));
    });
    // Informasi tersurat: pengumuman bergambar

    const EV = [
        'Lomba Kebersihan Kelas',
        'Bazar Buku Murah',
        'Pentas Seni Sekolah',
        'Donor Darah',
        'Kerja Bakti Lingkungan',
        'Seminar Literasi',
        'Turnamen Futsal Antarkelas',
        'Pelatihan Pramuka'
    ], HR = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], JM = ['07.00', '08.30', '09.00', '13.00', '14.30', '15.30'], TP = [
        'Aula sekolah',
        'Lapangan utama',
        'Perpustakaan',
        'Ruang multimedia',
        'Balai desa',
        'Taman sekolah'
    ], BW = ['topi', 'botol minum', 'alat tulis', 'jas almamater', 'tikar', 'kartu pelajar'];

    for (let n = 0; n < 220; n++) {
        const e = pick(EV), h = pick(HR), j = pick(JM), t = pick(TP), b = pick(BW), img = posterSvg(e, h, j, t, b), z = randInt(0, 3);

        const w = (arr, c) => shuffle(arr.filter(v => v !== c)).slice(0, 3), ex = (a, c) => `Pada pengumuman tertulis: ${a} ${c}.`;

        if (z === 0)
            add(T[1], mc(`Kegiatan "${e}" pada pengumuman di atas dilaksanakan pada hari ...`, h, w(HR, h), ex('hari', h), img));

        if (z === 1)
            add(T[1], mc(`Kegiatan "${e}" pada pengumuman di atas dimulai pukul ... WIB.`, j, w(JM, j), ex('pukul', j), img));

        if (z === 2)
            add(T[1], mc(`Kegiatan "${e}" pada pengumuman di atas bertempat di ...`, t, w(TP, t), ex('tempat', t), img));

        if (z === 3)
            add(T[1], mc(`Barang yang harus dibawa peserta "${e}" menurut pengumuman adalah ...`, b, w(BW, b), ex('bawa', b), img));
    }
    // Simpulan/inferensi: grafik bergambar

    const CS = [
        ['Jenis bacaan favorit siswa (orang)', ['Fiksi', 'Sains', 'Sejarah', 'Komik', 'Biografi']],
        ['Ekstrakurikuler pilihan siswa (orang)', ['Futsal', 'Basket', 'Voli', 'Renang', 'Panahan']],
        ['Mata pelajaran favorit siswa (orang)', ['Matematika', 'IPA', 'IPS', 'B. Indo', 'Seni']]
    ];

    for (let n = 0; n < 160; n++) {
        const [ttl, lb] = pick(CS), v = shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 5), mx = Math.max(...v), mn = Math.min(...v), S = v.reduce((a, b) => a + b, 0), img = barSvg(lb, v, ttl), z = randInt(0, 3);

        if (z === 0)
            add(T[4], mc(`Berdasarkan grafik "${ttl}", simpulan yang tepat adalah ... paling banyak diminati.`, lb[v.indexOf(mx)], lb.filter((_, i) => i !== v.indexOf(mx)), `Batang tertinggi bernilai ${mx}.`, img));

        if (z === 1)
            add(T[4], mc(`Berdasarkan grafik "${ttl}", yang paling sedikit peminatnya adalah ...`, lb[v.indexOf(mn)], lb.filter((_, i) => i !== v.indexOf(mn)), `Batang terendah bernilai ${mn}.`, img));

        if (z === 2)
            add(T[4], mc(`Berdasarkan grafik "${ttl}", jumlah seluruh siswa yang disurvei adalah ...`, S, [S + 10, S - 10, S + 20, S - 20], `Jumlah = ${v.join(' + ')} = ${S}.`, img));

        if (z === 3)
            add(T[4], mc(`Berdasarkan grafik "${ttl}", selisih peminat terbanyak dan tersedikit adalah ...`, mx - mn, [mx - mn + 10, mx - mn - 10, mx + mn, mx], `${mx} − ${mn} = ${mx - mn}.`, img));
    }

    return out;
}

let _bank = null;

function getBank() {
    if (_bank)
        return _bank;
    if (window.GZ_JSON_AKTIF)
        return (_bank = []); /* soal dimuat dari data/*.json */

    const items = [], seen = new Set();

    const add = (subject, q) => {
        if (!q || !q.question || !q.options)
            return;

        const k = subject + q.question + (q.image || '');

        if (seen.has(k) || items.length >= BANK_SIZE)
            return;

        seen.add(k);
        items.push({
            ...q,
            subject,
            type: q.type === 'multiple_select' ? 'double_choice' : q.type,
            image: q.image || null
        });
    };

    ['Matematika', 'Bahasa Indonesia'].forEach(s => legacyQuestions(s).forEach(q => add(s, q)));

    genIndo().forEach(q => add('Bahasa Indonesia', q));

    for (let g = 0; items.length < BANK_SIZE && g < 80000; g++) {
        const t = mathTopics[g % mathTopics.length], q = pick(MG[t])();

        if (q)
            add('Matematika', { ...q, topic: t });
    }

    items.forEach((q, i) => q.id = 'b' + (i + 1));

    return (_bank = items);
}
// 30 soal berbeda per tes, komposisi topik & jumlah soal bergambar selalu sama (blueprint)

function generateTestQuestions(subject) {
    const bank = getBank().filter(q => q.subject === subject), used = new Set(), out = [], key = q => q.question + (q.image || '');

    const take = (pool, k) => {
        let c = 0;

        for (const q of pool) {
            if (c >= k)
                break;

            if (used.has(key(q)))
                continue;

            used.add(key(q));
            out.push(q);
            c++;
        }

        return c;
    };

    (BLUEPRINT[subject] || BLUEPRINT['Matematika']).forEach(([t, n, im]) => {
        const pool = shuffle(bank.filter(q => q.topic === t));

        let c = take(pool.filter(q => q.image), im);

        c += take(pool.filter(q => !q.image), n - c);

        take(pool, n - c);
    });

    return shuffle(out).slice(0, TEST_LEN);
}
/* ---- Shortcut keyboard tes ---- */

document.addEventListener('keydown', e => {
    if (router.current !== 'test' || e.repeat)
        return;

    const modal = document.getElementById('custom-modal');

    if (modal && !modal.classList.contains('hidden')) {
        if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('modal-ok').click();
        }
        else if (e.key === 'Escape') {
            const c = document.getElementById('modal-cancel');

            if (c && !c.classList.contains('hidden'))
                c.click();
        }

        return;
    }

    if (!testActive || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || ''))
        return;

    if (testGrace) {
        if (e.key === 'Enter') {
            e.preventDefault();
            submitTest();
        }

        return;
    }

    const q = currentTestQuestions[currentTestIndex];

    if (!q)
        return;

    const k = e.key, last = currentTestIndex === currentTestQuestions.length - 1, finish = () => confirmModal('Selesaikan Tes', 'Yakin ingin mengakhiri tes sekarang?', submitTest);

    let hit = true;

    if ((e.ctrlKey || e.metaKey) && k === 'Enter')
        finish();
    else if (k === 'Enter' || k === 'ArrowRight') {
        if (!last)
            nextTestQuestion();
        else if (k === 'Enter')
            finish();
    }
    else if (k === 'ArrowLeft' || k === 'Backspace')
        prevTestQuestion();
    else if (/^[sS]$/.test(k))
        skipTestQuestion();
    else if (/^[1-8a-hA-H]$/.test(k)) {
        const idx = /\d/.test(k) ? Number(k) - 1 : k.toLowerCase().charCodeAt(0) - 97, opt = q.options[idx];

        if (opt === undefined)
            hit = false;
        else if (q.type === 'double_choice') {
            let l = [...(testUserAnswers[currentTestIndex] || [])];
            l = l.includes(opt) ? l.filter(v => v !== opt) : [...l, opt];
            testUserAnswers[currentTestIndex] = l;
            loadTestQuestionData();
        }
        else {
            testUserAnswers[currentTestIndex] = opt;
            loadTestQuestionData();
        }
    }
    else
        hit = false;

    if (hit) {
        e.preventDefault();

        if (document.activeElement && document.activeElement !== document.body)
            document.activeElement.blur();
    }
});
// Generator soal lokal (dipakai AI Agent saat server AI tidak dapat dijangkau)

function randInt(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
}

function mkOptions(correct, distractors) {
    const set = [String(correct)];

    distractors.forEach(d => {
        d = String(d);

        if (!set.includes(d))
            set.push(d);
    });

    let k = 1;

    while (set.length < 4) {
        const d = String(Number(correct) + k++);

        if (!set.includes(d))
            set.push(d);
    }

    return shuffle(set.slice(0, 4));
}

function randMath(kind) {
    if (kind === 0) {
        const a = randInt(2, 9), x = randInt(1, 12), b = randInt(1, 20), c = a * x + b;

        return {
            topic: 'Persamaan dan Pertidaksamaan Linear',
            question: `Tentukan nilai x dari persamaan ${a}x + ${b} = ${c}.`,
            options: mkOptions(x, [x + 1, x - 1, x + 2]),
            correct: String(x),
            explanation: `${a}x = ${c} - ${b} = ${c - b}, sehingga x = ${c - b} / ${a} = ${x}.`
        };
    }

    if (kind === 1) {
        const p = randInt(4, 15), l = randInt(3, 12);

        return {
            topic: 'Pengukuran',
            question: `Sebuah persegi panjang berukuran panjang ${p} cm dan lebar ${l} cm. Berapakah luasnya (cm²)?`,
            options: mkOptions(p * l, [2 * (p + l), p + l, p * l + p]),
            correct: String(p * l),
            explanation: `Luas = panjang × lebar = ${p} × ${l} = ${p * l} cm².`
        };
    }

    if (kind === 2) {
        const m = randInt(5, 20);
        const nums = [randInt(m - 4, m + 4), randInt(m - 4, m + 4), randInt(m - 4, m + 4), randInt(m - 4, m + 4)];

        nums.push(5 * m - nums.reduce((s, v) => s + v, 0));

        return {
            topic: 'Data',
            question: `Rata-rata dari data ${nums.join(', ')} adalah ...`,
            options: mkOptions(m, [m + 1, m - 1, m + 2]),
            correct: String(m),
            explanation: `Jumlah data = ${nums.reduce((s, v) => s + v, 0)}. Dibagi 5 data, rata-ratanya ${m}.`
        };
    }

    const n = randInt(2, 20) * 10, pc = [10, 20, 25, 50][randInt(0, 3)], r = n * pc / 100;

    return {
        topic: 'Bilangan Real',
        question: `Berapakah ${pc}% dari ${n}?`,
        options: mkOptions(r, [r + 5, r - 5, r * 2]),
        correct: String(r),
        explanation: `${pc}% × ${n} = ${pc}/100 × ${n} = ${r}.`
    };
}

function localQuiz(subject, n = 3) {
    const b = shuffle(getBank().filter(q => q.subject === subject && q.type !== 'double_choice')), k = Math.max(1, Math.round(n / 3));

    return shuffle([...b.filter(q => q.image).slice(0, k), ...b.filter(q => !q.image).slice(0, n - k)]).map(q => ({
        topic: q.topic,
        question: q.question,
        options: q.options,
        correct: q.correct,
        explanation: q.explanation,
        image: q.image
    }));
}
