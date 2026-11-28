/* GEALDO · Pembahasan matematika rinci (menimpa generator di MG + 3 soal legacy) */
(function () {
    const L = (...a) => a.join('\n');

    const sg = n => (n < 0 ? '−' : '+');

    const A = Math.abs;

    const P = n => (n < 0 ? `(${n})` : `${n}`);

    const OUT = {
        'genap': '2, 4, 6',
        'ganjil': '1, 3, 5',
        'prima': '2, 3, 5',
        'lebih dari 4': '5, 6',
        'kurang dari 3': '1, 2',
        'kelipatan 3': '3, 6',
        'faktor dari 6': '1, 2, 3, 6',
        'angka 6': '6'
    };

    MG['Bilangan Real'] = [
        () => {
            const n = randInt(2, 30) * 10, p = pick([5, 10, 15, 20, 25, 40, 50, 75]), r = n * p / 100;

            return mc(`Berapakah ${p}% dari ${n}?`, r, [r + 5, r - 5, r * 2, r + 10], L(`Langkah 1 – Ubah persen menjadi pecahan: ${p}% = ${p}/100.`, `Langkah 2 – Kata "dari" berarti dikali: ${p}/100 × ${n}.`, `Langkah 3 – Kalikan dahulu: ${p} × ${n} = ${p * n}, lalu bagi 100: ${p * n} ÷ 100 = ${r}.`, `Pengecekan: karena ${p}% kurang dari 100%, hasilnya harus lebih kecil dari ${n}, dan ${r} < ${n}.`, `Jawaban: ${r}.`));
        },
        () => {
            const a = randInt(2, 19), b = randInt(2, 19), c = randInt(2, 19), r = -a + b + c;

            return mc(`Hasil dari (−${a}) + ${b} − (−${c}) adalah ...`, r, [-a + b - c, a + b + c, a - b + c, r + 2], L(`Langkah 1 – Mengurangi bilangan negatif sama dengan menambah lawannya: − (−${c}) = + ${c}.`, `Bentuk soal menjadi: −${a} + ${b} + ${c}.`, `Langkah 2 – Kerjakan dari kiri: −${a} + ${b} = ${b - a}.`, `Langkah 3 – ${b - a} + ${c} = ${r}.`, `Kesalahan umum: lupa mengubah "− (−${c})" menjadi "+ ${c}", sehingga hasilnya keliru (${-a + b - c}).`, `Jawaban: ${r}.`));
        },
        () => {
            const a = randInt(1, 9), b = randInt(1, 9), k = randInt(2, 6), f = n => (n / 10).toFixed(1).replace('.', ','), r = a + b * k;

            return mc(`Hasil dari 0,${a} + 0,${b} × ${k} adalah ...`, f(r), [f((a + b) * k), f(a * k + b), f(r + 1), f(r - 1)], L(`Langkah 1 – Urutan operasi: perkalian dikerjakan sebelum penjumlahan.`, `Langkah 2 – 0,${b} × ${k} = ${f(b * k)}.`, `Langkah 3 – 0,${a} + ${f(b * k)} = ${f(r)}.`, `Kesalahan umum: menjumlahkan lebih dulu (0,${a} + 0,${b}) lalu mengalikan ${k} memberi ${f((a + b) * k)}, padahal urutan operasi tidak boleh dilanggar.`, `Jawaban: ${f(r)}.`));
        },
        () => {
            const s = pick([1, 2]), v = randInt(-9, 9) * s, st = v / s;

            let b = `<line x1="20" y1="60" x2="620" y2="60" stroke="#3d424b" stroke-width="2"/>`;

            for (let i = -10; i <= 10; i++) {
                const x = 320 + i * 28;

                b += `<line x1="${x}" y1="${i % 5 ? 54 : 50}" x2="${x}" y2="70" stroke="#3d424b"/>` + (i % 5 ? '' : tx(x, 90, i * s, 'middle', 'font-size="12"'));
            }

            const px = 320 + v / s * 28;

            b += `<circle cx="${px}" cy="60" r="6" fill="#dc2626"/>` + tx(px, 38, 'A', 'middle', 'fill="#dc2626" font-weight="bold"');

            return mc('Nilai yang ditunjukkan titik A pada garis bilangan adalah ...', v, [v + s, v - s, -v, v + 2 * s], L(`Langkah 1 – Baca skala: angka tertulis setiap 5 garis kecil, sehingga satu garis kecil bernilai ${s}.`, `Langkah 2 – Titik A berada ${st === 0 ? 'tepat di angka 0' : A(st) + ' garis kecil di sebelah ' + (st > 0 ? 'kanan' : 'kiri') + ' angka 0'}.`, `Langkah 3 – Nilai A = ${st} × ${s} = ${v}.`, `Ingat: sebelah kanan nol bernilai positif, sebelah kiri nol bernilai negatif.`, `Jawaban: ${v}.`), svgImg(640, 110, b));
        }
    ];

    MG['Persamaan dan Pertidaksamaan Linear'] = [
        () => {
            const a = randInt(2, 9), x = randInt(-9, 12), b = randInt(1, 20), c = a * x + b;

            return mc(`Tentukan nilai x dari persamaan ${a}x + ${b} = ${c}.`, x, [x + 1, x - 1, x + 2, -x], L(`Langkah 1 – Isolasi suku x: kurangi kedua ruas dengan ${b}.`, `${a}x + ${b} − ${b} = ${c} − ${b}  →  ${a}x = ${c - b}.`, `Langkah 2 – Bagi kedua ruas dengan ${a}: x = ${c - b} ÷ ${a} = ${x}.`, `Pengecekan: ${a}(${x}) + ${b} = ${a * x} + ${b} = ${c}.`, `Jawaban: x = ${x}.`));
        },
        () => {
            const a = randInt(2, 9), t = randInt(1, 12), b = randInt(1, 15), c = a * t + b;

            return mc(`Bilangan bulat terkecil x yang memenuhi ${a}x + ${b} > ${c} adalah ...`, t + 1, [t, t + 2, t - 1, t + 3], L(`Langkah 1 – Kurangi kedua ruas dengan ${b}: ${a}x > ${c} − ${b} = ${c - b}.`, `Langkah 2 – Bagi kedua ruas dengan ${a} (positif, sehingga tanda > tidak berubah): x > ${t}.`, `Langkah 3 – Tanda ">" bersifat tegas, artinya x = ${t} tidak termasuk (${a}·${t} + ${b} = ${c}, bukan lebih dari ${c}).`, `Bilangan bulat terkecil yang lebih besar dari ${t} adalah ${t + 1}. Cek: ${a}(${t + 1}) + ${b} = ${c + a} > ${c}.`, `Jawaban: ${t + 1}.`));
        },
        () => {
            const x = randInt(2, 15), p = randInt(1, 9), q = randInt(1, 9), K = 2 * (2 * x + p + q);

            return mc(`Keliling persegi panjang pada gambar adalah ${K} cm. Nilai x adalah ...`, x, [x + 1, x - 1, x + 2, x * 2], L(`Langkah 1 – Rumus keliling persegi panjang: K = 2 × (panjang + lebar).`, `Langkah 2 – Substitusi: ${K} = 2 × ((x + ${p}) + (x + ${q})) = 2 × (2x + ${p + q}) = 4x + ${2 * (p + q)}.`, `Langkah 3 – Kurangi kedua ruas dengan ${2 * (p + q)}: 4x = ${K} − ${2 * (p + q)} = ${4 * x}.`, `Langkah 4 – Bagi dengan 4: x = ${4 * x} ÷ 4 = ${x}.`, `Pengecekan: panjang = ${x + p} cm, lebar = ${x + q} cm, K = 2 × (${x + p} + ${x + q}) = ${K}.`, `Jawaban: x = ${x}.`), rectSvg(`x + ${p}`, `x + ${q}`));
        }
    ];

    MG['Bentuk Aljabar'] = [
        () => {
            const a = randInt(2, 9), b = randInt(1, 9), c = randInt(1, 9), d = randInt(1, 9);

            return mc(`Bentuk sederhana dari ${a}x + ${b} + ${c}x − ${d} adalah ...`, lin(a + c, b - d), [lin(a - c, b - d), lin(a + c, b + d), lin(a + c, d - b), lin(a * c, b - d)], L(`Langkah 1 – Kelompokkan suku sejenis: (${a}x + ${c}x) dan (${b} − ${d}).`, `Langkah 2 – Jumlahkan koefisien x: ${a} + ${c} = ${a + c}, jadi ${a + c}x.`, `Langkah 3 – Hitung konstanta: ${b} − ${d} = ${b - d}.`, `Hanya suku yang variabelnya sama yang boleh dijumlahkan; x dan angka tanpa x tidak digabung.`, `Jawaban: ${lin(a + c, b - d)}.`));
        },
        () => {
            const a = randInt(1, 9), b = a + randInt(1, 5), f = (p, q) => `x² ${p < 0 ? '−' : '+'} ${A(p)}x ${q < 0 ? '−' : '+'} ${A(q)}`;

            return mc(`Hasil dari (x + ${a})(x − ${b}) adalah ...`, f(a - b, -a * b), [f(a + b, -a * b), f(a - b, a * b), f(b - a, -a * b), f(a + b, a * b)], L(`Langkah 1 – Gunakan sifat distributif, kalikan setiap suku di kurung pertama dengan setiap suku di kurung kedua.`, `(x + ${a})(x − ${b}) = x·x + x·(−${b}) + ${a}·x + ${a}·(−${b}) = x² − ${b}x + ${a}x − ${a * b}.`, `Langkah 2 – Gabungkan suku sejenis: −${b}x + ${a}x = (${a} − ${b})x = ${a - b}x.`, `Langkah 3 – Susun hasil: ${f(a - b, -a * b)}.`, `Jawaban: ${f(a - b, -a * b)}.`));
        },
        () => {
            const x = randInt(-5, 8), a = randInt(1, 6), b = randInt(1, 9), c = randInt(1, 12), r = a * x * x - b * x + c;

            return mc(`Jika x = ${x}, nilai dari ${a}x² − ${b}x + ${c} adalah ...`, r, [a * x * x + b * x + c, r + 1, r - 1, a * x * x - b * x - c], L(`Langkah 1 – Substitusi x = ${x}: ${a}(${P(x)})² − ${b}(${P(x)}) + ${c}.`, `Langkah 2 – Pangkat dikerjakan lebih dulu: (${P(x)})² = ${x * x}, sehingga ${a} × ${x * x} = ${a * x * x}.`, `Langkah 3 – Suku kedua: −${b} × ${P(x)} = ${-b * x}.`, `Langkah 4 – Jumlahkan: ${a * x * x} ${sg(-b * x)} ${A(b * x)} + ${c} = ${r}.`, `Catatan: kuadrat bilangan negatif selalu positif, misalnya (−3)² = 9.`, `Jawaban: ${r}.`));
        },
        () => {
            const a = randInt(1, 6), b = randInt(2, 9);

            return mc('Luas persegi panjang pada gambar dinyatakan dengan bentuk aljabar ...', `${b}x + ${a * b}`, [`${b}x + ${a}`, `x + ${a * b}`, `2x + ${2 * (a + b)}`, `${b + 1}x + ${a * b}`], L(`Langkah 1 – Rumus luas: L = panjang × lebar = (x + ${a}) × ${b}.`, `Langkah 2 – Distributif: ${b} × x + ${b} × ${a} = ${b}x + ${a * b}.`, `Kesalahan umum: hanya mengalikan ${b} dengan x sehingga lupa mengalikan ${b} dengan ${a}.`, `Jawaban: ${b}x + ${a * b}.`), rectSvg(`x + ${a}`, b));
        }
    ];

    MG['Fungsi'] = [
        () => {
            const a = randInt(2, 9), b = randInt(1, 9) * pick([-1, 1]), k = randInt(-5, 9), r = a * k + b;

            return mc(`Diketahui f(x) = ${lin(a, b)}. Nilai f(${k}) adalah ...`, r, [a * k - b, a + k + b, r + a, r - a], L(`Langkah 1 – Ganti setiap x dengan ${k}: f(${k}) = ${a}(${P(k)}) ${sg(b)} ${A(b)}.`, `Langkah 2 – Kalikan: ${a} × ${P(k)} = ${a * k}.`, `Langkah 3 – Jumlahkan: ${a * k} ${sg(b)} ${A(b)} = ${r}.`, `Jawaban: f(${k}) = ${r}.`));
        },
        () => {
            const a = randInt(2, 9), b = randInt(1, 9) * pick([-1, 1]), x = randInt(-4, 10), c = a * x + b;

            return mc(`Diketahui f(x) = ${lin(a, b)}. Jika f(x) = ${c}, maka nilai x adalah ...`, x, [x + 1, x - 1, x + 2, -x], L(`Langkah 1 – Samakan rumus dengan nilainya: ${lin(a, b)} = ${c}.`, `Langkah 2 – ${b < 0 ? 'Tambah' : 'Kurangi'} kedua ruas dengan ${A(b)}: ${a}x = ${c} ${b < 0 ? '+' : '−'} ${A(b)} = ${c - b}.`, `Langkah 3 – Bagi kedua ruas dengan ${a}: x = ${c - b} ÷ ${a} = ${x}.`, `Pengecekan: f(${x}) = ${a}(${P(x)}) ${sg(b)} ${A(b)} = ${c}.`, `Jawaban: x = ${x}.`));
        },
        () => {
            const k = randInt(-4, 9), a = randInt(2, 6), b = randInt(1, 9), r = a * k + b;

            return mc(`Mesin fungsi pada gambar mengalikan input dengan ${a} lalu menambahkan ${b}. Output yang dihasilkan adalah ...`, r, [r + a, r - b, (k + b) * a, k + a + b], L(`Langkah 1 – Input = ${k}. Proses pertama: dikali ${a} → ${k} × ${a} = ${k * a}.`, `Langkah 2 – Proses kedua: ditambah ${b} → ${k * a} + ${b} = ${r}.`, `Urutan proses harus sesuai arah panah. Jika ditambah lebih dulu, hasilnya menjadi ${(k + b) * a} (salah).`, `Jawaban: ${r}.`), machSvg(k, a, b));
        },
        () => {
            const a = randInt(2, 9), b = randInt(1, 9), k = randInt(-3, 8), r = a * k + b, ok = Math.random() < .5, cl = ok ? r : r + pick([1, -1, 2]);

            return tf(`Jika f(x) = ${lin(a, b)}, maka f(${k}) = ${cl}.`, ok, L(`Langkah 1 – Hitung f(${k}) = ${a}(${P(k)}) + ${b} = ${a * k} + ${b} = ${r}.`, `Langkah 2 – Bandingkan dengan pernyataan: ${r} ${ok ? '=' : '≠'} ${cl}.`, `Kesimpulan: pernyataan ${ok ? 'BENAR' : 'SALAH, nilai yang benar adalah ' + r}.`));
        }
    ];

    MG['Barisan dan Deret'] = [
        () => {
            const a = randInt(-5, 20), b = randInt(2, 9), n = randInt(8, 25), U = a + (n - 1) * b;

            return mc(`Suku ke-${n} dari barisan aritmetika ${a}, ${a + b}, ${a + 2 * b}, ... adalah ...`, U, [U + b, U - b, U + 2 * b, U - 2 * b], L(`Langkah 1 – Tentukan suku pertama dan beda: a = ${a}, b = ${a + b} − ${P(a)} = ${b}.`, `Langkah 2 – Rumus suku ke-n barisan aritmetika: Un = a + (n − 1)b.`, `Langkah 3 – Substitusi n = ${n}: U${n} = ${a} + (${n} − 1) × ${b} = ${a} + ${(n - 1) * b} = ${U}.`, `Jawaban: ${U}.`));
        },
        () => {
            const a = randInt(1, 9), b = randInt(1, 6), n = randInt(5, 15), S = n * (2 * a + (n - 1) * b) / 2, inn = 2 * a + (n - 1) * b;

            return mc(`Jumlah ${n} suku pertama deret ${a} + ${a + b} + ${a + 2 * b} + ... adalah ...`, S, [S + n, S - n, 2 * S, S + b], L(`Langkah 1 – Tentukan a = ${a} dan beda b = ${b}.`, `Langkah 2 – Rumus jumlah n suku pertama: Sn = n/2 × (2a + (n − 1)b).`, `Langkah 3 – Hitung isi kurung: 2(${a}) + (${n} − 1)(${b}) = ${2 * a} + ${(n - 1) * b} = ${inn}.`, `Langkah 4 – S${n} = ${n}/2 × ${inn} = ${n * inn} ÷ 2 = ${S}.`, `Jawaban: ${S}.`));
        },
        () => {
            const a = randInt(1, 5), r = pick([2, 3]), n = randInt(4, 7), U = a * r ** (n - 1);

            return mc(`Suku ke-${n} barisan geometri ${a}, ${a * r}, ${a * r * r}, ... adalah ...`, U, [U * r, U / r, U + a, U - a], L(`Langkah 1 – Tentukan suku pertama a = ${a} dan rasio r = ${a * r} ÷ ${a} = ${r}.`, `Langkah 2 – Rumus suku ke-n barisan geometri: Un = a × r^(n − 1).`, `Langkah 3 – U${n} = ${a} × ${r}^${n - 1} = ${a} × ${r ** (n - 1)} = ${U}.`, `Barisan geometri dibentuk dengan perkalian (rasio tetap), bukan penjumlahan.`, `Jawaban: ${U}.`));
        },
        () => {
            const a = randInt(2, 5), d = randInt(2, 4), m = randInt(6, 10);

            return mc(`Pola persegi pada gambar bertambah secara teratur. Banyak persegi pada pola ke-${m} adalah ...`, a + (m - 1) * d, [a + m * d, a + (m - 2) * d, a * m, d * m], L(`Langkah 1 – Hitung persegi tiap pola dari gambar: ${a}, ${a + d}, ${a + 2 * d}.`, `Langkah 2 – Selisih antarpola selalu ${d}, jadi ini barisan aritmetika dengan a = ${a} dan b = ${d}.`, `Langkah 3 – Un = a + (n − 1)b, sehingga U${m} = ${a} + (${m} − 1) × ${d} = ${a} + ${(m - 1) * d} = ${a + (m - 1) * d}.`, `Jawaban: ${a + (m - 1) * d} persegi.`), dotSvg(a, d));
        }
    ];

    MG['Objek Geometri'] = [
        () => {
            const k = pick([1, 1, 2]), [a, b, c] = pick(TRIP).map(v => v * k);

            return mc('Panjang sisi miring segitiga siku-siku pada gambar adalah ... cm.', c, [a + b, c + 1, c - 1, Math.abs(b - a)], L(`Langkah 1 – Sisi miring (hipotenusa) berada di depan sudut siku-siku. Gunakan teorema Pythagoras: c² = a² + b².`, `Langkah 2 – Substitusi: c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}.`, `Langkah 3 – Akarkan: c = √${a * a + b * b} = ${c}.`, `Kesalahan umum: menjumlahkan sisi (${a} + ${b} = ${a + b}) tanpa dikuadratkan dan diakarkan.`, `Jawaban: ${c} cm.`), triSvg(a, b, a + ' cm', b + ' cm', '? cm'));
        },
        () => {
            const k = pick([1, 1, 2]), [a, b, c] = pick(TRIP).map(v => v * k);

            return mc('Panjang sisi yang ditandai tanda tanya pada segitiga siku-siku di gambar adalah ... cm.', b, [b + 1, b - 1, c - a, c + a], L(`Langkah 1 – Sisi miring diketahui (${c} cm), satu sisi siku-siku diketahui (${a} cm). Gunakan Pythagoras: sisi² = miring² − sisi lain².`, `Langkah 2 – ?² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}.`, `Langkah 3 – ? = √${b * b} = ${b}.`, `Ingat: sisi miring dikurangi, bukan dijumlahkan, saat mencari sisi siku-siku.`, `Jawaban: ${b} cm.`), triSvg(a, b, a + ' cm', '? cm', c + ' cm'));
        },
        () => {
            const a = randInt(30, 80), b = randInt(30, 80), c = 180 - a - b;

            return mc('Besar sudut yang ditandai tanda tanya pada segitiga di gambar adalah ...', c + '°', [(180 - a) + '°', (360 - a - b) + '°', (a + b) + '°', (c + 10) + '°'], L(`Langkah 1 – Jumlah ketiga sudut dalam segitiga selalu 180°.`, `Langkah 2 – Jumlahkan dua sudut yang diketahui: ${a}° + ${b}° = ${a + b}°.`, `Langkah 3 – Sudut yang dicari = 180° − ${a + b}° = ${c}°.`, `Jawaban: ${c}°.`), angSvg(a, b));
        },
        () => {
            const k = randInt(1, 4), [a, b, c] = pick(TRIP).map(v => v * k), ok = Math.random() < .5, c2 = ok ? c : c + pick([1, 2]);

            return tf(`Segitiga dengan panjang sisi ${a} cm, ${b} cm, dan ${c2} cm adalah segitiga siku-siku.`, ok, L(`Langkah 1 – Uji dengan kebalikan Pythagoras: sisi terpanjang (${c2}) harus memenuhi ${a}² + ${b}² = ${c2}².`, `Langkah 2 – Ruas kiri: ${a * a} + ${b * b} = ${a * a + b * b}. Ruas kanan: ${c2}² = ${c2 * c2}.`, `Langkah 3 – ${a * a + b * b} ${ok ? '=' : '≠'} ${c2 * c2}.`, `Kesimpulan: segitiga tersebut ${ok ? 'adalah' : 'bukan'} segitiga siku-siku, pernyataan ${ok ? 'BENAR' : 'SALAH'}.`));
        }
    ];

    MG['Pengukuran'] = [
        () => {
            const p = randInt(4, 25), l = randInt(3, 20);

            return mc(`Sebuah persegi panjang berukuran panjang ${p} cm dan lebar ${l} cm. Luasnya (cm²) adalah ...`, p * l, [2 * (p + l), p + l, p * l + p, p * l - l], L(`Langkah 1 – Rumus luas persegi panjang: L = panjang × lebar.`, `Langkah 2 – L = ${p} × ${l} = ${p * l} cm².`, `Jangan tertukar dengan keliling: 2 × (${p} + ${l}) = ${2 * (p + l)} cm, satuannya cm (bukan cm²).`, `Jawaban: ${p * l} cm².`));
        },
        () => {
            const p = randInt(4, 25), l = randInt(3, 20), kel = Math.random() < .5;

            return mc(`${kel ? 'Keliling' : 'Luas'} persegi panjang pada gambar adalah ... ${kel ? 'cm' : 'cm²'}.`, kel ? 2 * (p + l) : p * l, kel ? [p * l, p + l, 2 * p * l, 2 * p + l] : [2 * (p + l), p + l, p * l + p, p * l - l], kel ? L(`Langkah 1 – Baca ukuran dari gambar: panjang ${p} cm, lebar ${l} cm.`, `Langkah 2 – Rumus keliling: K = 2 × (p + l).`, `Langkah 3 – K = 2 × (${p} + ${l}) = 2 × ${p + l} = ${2 * (p + l)} cm.`, `Jawaban: ${2 * (p + l)} cm.`)
                : L(`Langkah 1 – Baca ukuran dari gambar: panjang ${p} cm, lebar ${l} cm.`, `Langkah 2 – Rumus luas: L = p × l.`, `Langkah 3 – L = ${p} × ${l} = ${p * l} cm².`, `Jawaban: ${p * l} cm².`), rectSvg(p + ' cm', l + ' cm'));
        },
        () => {
            const r = 7 * randInt(1, 4), Lc = 22 * r * r / 7;

            return mc('Luas lingkaran pada gambar (π = 22/7) adalah ... cm².', Lc, [44 * r / 7, Lc / 2, r * r, Lc + 44 * r / 7], L(`Langkah 1 – Jari-jari dibaca dari gambar: r = ${r} cm. Rumus luas lingkaran: L = π × r².`, `Langkah 2 – r² = ${r} × ${r} = ${r * r}.`, `Langkah 3 – L = 22/7 × ${r * r} = 22 × (${r * r} ÷ 7) = 22 × ${r * r / 7} = ${Lc}.`, `Jangan tertukar dengan keliling (2πr = ${44 * r / 7} cm).`, `Jawaban: ${Lc} cm².`), circSvg(r));
        },
        () => {
            const p = randInt(3, 15), l = randInt(3, 12), t = randInt(2, 10);

            return mc(`Volume balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm adalah ... cm³.`, p * l * t, [2 * (p * l + p * t + l * t), p + l + t, p * l * t + p, p * l + t], L(`Langkah 1 – Rumus volume balok: V = p × l × t.`, `Langkah 2 – ${p} × ${l} = ${p * l}.`, `Langkah 3 – ${p * l} × ${t} = ${p * l * t}.`, `Satuan volume adalah cm³. Rumus 2(pl + pt + lt) adalah luas permukaan, bukan volume.`, `Jawaban: ${p * l * t} cm³.`));
        }
    ];

    MG['Transformasi Geometri'] = [
        () => {
            const [x, y] = coord(), a = randInt(1, 5) * pick([-1, 1]), b = randInt(1, 5) * pick([-1, 1]);

            return mc(`Titik A pada gambar ditranslasikan oleh (${a}, ${b}). Koordinat bayangan titik A adalah ...`, pt(x + a, y + b), [pt(x - a, y - b), pt(x + b, y + a), pt(x + a, y - b), pt(x - a, y + b)], L(`Langkah 1 – Baca koordinat A dari gambar: A = ${pt(x, y)}.`, `Langkah 2 – Rumus translasi (a, b): (x, y) → (x + a, y + b).`, `Langkah 3 – Absis: ${x} + ${P(a)} = ${x + a}. Ordinat: ${y} + ${P(b)} = ${y + b}.`, `Jawaban: A' = ${pt(x + a, y + b)}.`), gridSvg(x, y));
        },
        () => {
            const [x, y] = coord();

            return mc('Titik A pada gambar dicerminkan terhadap sumbu Y. Koordinat bayangannya adalah ...', pt(-x, y), [pt(x, -y), pt(-x, -y), pt(y, x), pt(-y, -x)], L(`Langkah 1 – Baca koordinat A dari gambar: A = ${pt(x, y)}.`, `Langkah 2 – Pencerminan terhadap sumbu Y: (x, y) → (−x, y). Jarak ke sumbu Y tetap, tetapi sisinya berpindah; ordinat tidak berubah.`, `Langkah 3 – (−(${x}), ${y}) = ${pt(-x, y)}.`, `Jawaban: A' = ${pt(-x, y)}.`), gridSvg(x, y));
        },
        () => {
            const [x, y] = coord(), T = pick([
                ['dicerminkan terhadap sumbu X', pt(x, -y), '(x, y) → (x, −y)'],
                ['dicerminkan terhadap garis y = x', pt(y, x), '(x, y) → (y, x)'],
                ['diputar 180° terhadap titik asal', pt(-x, -y), '(x, y) → (−x, −y)'],
                ['dicerminkan terhadap sumbu Y', pt(-x, y), '(x, y) → (−x, y)']
            ]);

            return mc(`Titik P${pt(x, y)} ${T[0]}. Koordinat bayangannya adalah ...`, T[1], [pt(x, -y), pt(-x, y), pt(-x, -y), pt(y, x), pt(-y, -x)], L(`Langkah 1 – Titik awal: P = ${pt(x, y)}.`, `Langkah 2 – Aturan transformasi: ${T[0]} → ${T[2]}.`, `Langkah 3 – Substitusi x = ${x} dan y = ${y}: P' = ${T[1]}.`, `Jawaban: ${T[1]}.`));
        },
        () => {
            const [x, y] = coord(), k = randInt(2, 5);

            return mc(`Titik Q${pt(x, y)} didilatasi dengan pusat O(0, 0) dan faktor skala ${k}. Koordinat bayangannya adalah ...`, pt(k * x, k * y), [pt(x + k, y + k), pt(k * x, y), pt(x, k * y), pt(-k * x, -k * y)], L(`Langkah 1 – Rumus dilatasi pusat O(0, 0) faktor k: (x, y) → (kx, ky).`, `Langkah 2 – Kalikan kedua koordinat dengan ${k}: (${k} × ${P(x)}, ${k} × ${P(y)}).`, `Langkah 3 – Hasil: ${pt(k * x, k * y)}.`, `Kedua koordinat harus dikali faktor skala, bukan hanya salah satunya.`, `Jawaban: ${pt(k * x, k * y)}.`));
        }
    ];

    MG['Data'] = [
        () => {
            const m = randInt(5, 20), n = [0, 1, 2, 3].map(() => randInt(m - 4, m + 4)), l = 5 * m - n.reduce((s, v) => s + v, 0);

            if (l < 1)
                return null;

            n.push(l);

            return mc(`Rata-rata dari data ${n.join(', ')} adalah ...`, m, [m + 1, m - 1, m + 2, m - 2], L(`Langkah 1 – Rumus rata-rata: jumlah seluruh data ÷ banyak data.`, `Langkah 2 – Jumlah data = ${n.join(' + ')} = ${5 * m}.`, `Langkah 3 – Banyak data = 5, sehingga rata-rata = ${5 * m} ÷ 5 = ${m}.`, `Jawaban: ${m}.`));
        },
        () => {
            const s = shuffle(Array.from({ length: 40 }, (_, i) => i + 2)).slice(0, 5).sort((a, b) => a - b);

            return mc(`Median dari data ${shuffle(s.slice()).join(', ')} adalah ...`, s[2], [s[1], s[3], s[0], s[4]], L(`Langkah 1 – Median adalah nilai tengah setelah data diurutkan dari yang terkecil.`, `Langkah 2 – Data terurut: ${s.join(', ')}.`, `Langkah 3 – Banyak data 5 (ganjil), maka median adalah data ke-(5 + 1) ÷ 2 = ke-3, yaitu ${s[2]}.`, `Jangan langsung mengambil data di tengah urutan awal; urutkan dulu.`, `Jawaban: ${s[2]}.`));
        },
        () => {
            const v = randInt(2, 30), o = shuffle(Array.from({ length: 30 }, (_, i) => i + 2).filter(i => i !== v)).slice(0, 5);

            return mc(`Modus dari data ${shuffle([v, v, v, ...o]).join(', ')} adalah ...`, v, o.slice(0, 3), L(`Langkah 1 – Modus adalah nilai yang paling sering muncul.`, `Langkah 2 – Hitung frekuensi: nilai ${v} muncul 3 kali, sedangkan nilai lainnya hanya muncul 1 kali.`, `Jawaban: ${v}.`));
        },
        () => {
            const set = pick([
                ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'],
                ['A', 'B', 'C', 'D', 'E'],
                ['Apel', 'Jeruk', 'Mangga', 'Pisang', 'Salak']
            ]), ttl = pick(['Banyak buku terjual', 'Jumlah pengunjung (orang)', 'Hasil panen (kg)']), v = shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 5), S = v.reduce((a, b) => a + b, 0), mx = Math.max(...v), mn = Math.min(...v), img = barSvg(set, v, ttl), t = randInt(0, 3);

            const rd = `Langkah 1 – Baca tinggi tiap batang: ${set.map((s, i) => `${s} = ${v[i]}`).join(', ')}.`;

            if (t === 0)
                return mc('Jumlah seluruh data pada diagram batang di atas adalah ...', S, [S + 10, S - 10, S + 20, S - 20], L(rd, `Langkah 2 – Jumlahkan semua nilai: ${v.join(' + ')} = ${S}.`, `Jawaban: ${S}.`), img);

            if (t === 1)
                return mc('Selisih data tertinggi dan terendah pada diagram batang adalah ...', mx - mn, [mx - mn + 10, mx - mn - 10, mx + mn, mx], L(rd, `Langkah 2 – Data tertinggi = ${mx} (${set[v.indexOf(mx)]}), data terendah = ${mn} (${set[v.indexOf(mn)]}).`, `Langkah 3 – Selisih = ${mx} − ${mn} = ${mx - mn}.`, `Jawaban: ${mx - mn}.`), img);

            if (t === 2)
                return mc('Rata-rata data pada diagram batang tersebut adalah ...', S / 5, [S / 5 + 2, S / 5 - 2, S / 5 + 5, mx], L(rd, `Langkah 2 – Jumlah data = ${v.join(' + ')} = ${S}.`, `Langkah 3 – Rata-rata = jumlah ÷ banyak data = ${S} ÷ 5 = ${S / 5}.`, `Jawaban: ${S / 5}.`), img);

            return mc('Kategori dengan nilai tertinggi pada diagram batang adalah ...', set[v.indexOf(mx)], set.filter((_, i) => i !== v.indexOf(mx)), L(rd, `Langkah 2 – Cari batang paling tinggi: nilainya ${mx}.`, `Langkah 3 – Batang tersebut adalah kategori ${set[v.indexOf(mx)]}.`, `Jawaban: ${set[v.indexOf(mx)]}.`), img);
        }
    ];

    MG['Peluang'] = [
        () => {
            const e = pick(DICE), Lc = e[1];

            return mc(`Sebuah dadu dilempar satu kali. Peluang muncul mata dadu ${e[0]} adalah ...`, frac(Lc, 6), [frac(6 - Lc, 6), frac(Lc, 5), frac(Lc + 1, 6), '1/6', '1/3', '2/3', '1/2'], L(`Langkah 1 – Ruang sampel dadu: {1, 2, 3, 4, 5, 6}, sehingga n(S) = 6.`, `Langkah 2 – Kejadian "${e[0]}": {${OUT[e[0]] || ''}}, sehingga n(A) = ${Lc}.`, `Langkah 3 – P(A) = n(A) ÷ n(S) = ${Lc}/6${gcd(Lc, 6) > 1 ? ' = ' + frac(Lc, 6) + ' (disederhanakan)' : ''}.`, `Jawaban: ${frac(Lc, 6)}.`));
        },
        () => {
            const r = randInt(2, 8), b = randInt(2, 8), g = randInt(1, 6), t = r + b + g, i = randInt(0, 2), c = [r, b, g][i], nm = ['merah', 'biru', 'hijau'][i];

            return mc(`Sebuah kantong berisi bola seperti pada gambar. Satu bola diambil secara acak. Peluang terambil bola ${nm} adalah ...`, frac(c, t), [frac(t - c, t), frac(c, t - c), frac(c, t + 1), frac(c + 1, t)], L(`Langkah 1 – Hitung banyak bola tiap warna dari gambar: merah ${r}, biru ${b}, hijau ${g}.`, `Langkah 2 – Total bola = ${r} + ${b} + ${g} = ${t}. Bola ${nm} = ${c}.`, `Langkah 3 – P(${nm}) = ${c}/${t}${gcd(c, t) > 1 ? ' = ' + frac(c, t) + ' (disederhanakan)' : ''}.`, `Penyebut adalah total semua bola (${t}), bukan hanya bola warna lain.`, `Jawaban: ${frac(c, t)}.`), bagSvg(r, b, g));
        },
        () => {
            const k = randInt(2, 20), e = pick(DICE);

            return mc(`Sebuah dadu dilempar ${6 * k} kali. Frekuensi harapan muncul mata dadu ${e[0]} adalah ... kali.`, k * e[1], [k * (6 - e[1]), k * e[1] + k, k * e[1] + 1, 3 * k], L(`Langkah 1 – Peluang kejadian "${e[0]}" = ${e[1]}/6 (muncul pada mata dadu ${OUT[e[0]] || ''}).`, `Langkah 2 – Rumus frekuensi harapan: Fh = banyak percobaan × peluang.`, `Langkah 3 – Fh = ${6 * k} × ${e[1]}/6 = ${k} × ${e[1]} = ${k * e[1]}.`, `Jawaban: ${k * e[1]} kali.`));
        }
    ];
    /* Tiga soal bawaan (legacy). Soal m2 diperbaiki: kunci lama (x = 5 dan 6) tidak sesuai dengan persamaan 2x + 5 = 15. */

    const LEG = {
        m1: {
            explanation: L(`Langkah 1 – Ubah semua bilangan ke desimal: 3/4 = 0,75 dan 1/2 = 0,5.`, `Langkah 2 – Kerjakan dari kiri ke kanan: 0,75 + 0,5 = 1,25.`, `Langkah 3 – 1,25 − 0,5 = 0,75.`, `Cara lain: 0,5 − 1/2 = 0, sehingga hasilnya tinggal 3/4 = 0,75.`, `Jawaban: 0,75.`)
        },
        m2: {
            question: 'Pilihlah semua nilai x yang memenuhi pertidaksamaan 2x + 5 > 15:',
            options: ['x = 5', 'x = 6', 'x = 7', 'x = 4'],
            correct: ['x = 6', 'x = 7'],
            explanation: L(`Langkah 1 – Kurangi kedua ruas dengan 5: 2x > 10.`, `Langkah 2 – Bagi kedua ruas dengan 2 (positif, tanda tidak berubah): x > 5.`, `Langkah 3 – Uji tiap pilihan: x = 5 → 2(5) + 5 = 15, bukan lebih dari 15 (tidak memenuhi). x = 6 → 17 > 15 (memenuhi). x = 7 → 19 > 15 (memenuhi). x = 4 → 13 > 15 (tidak memenuhi).`, `Jawaban: x = 6 dan x = 7.`)
        },
        m3: {
            explanation: L(`Langkah 1 – Substitusi x = 4 pada f(x) = 2x − 3: f(4) = 2(4) − 3.`, `Langkah 2 – 2 × 4 = 8, lalu 8 − 3 = 5.`, `Langkah 3 – Nilainya sama dengan yang diklaim (5), maka pernyataan BENAR.`)
        }
    };

    const _lq = legacyQuestions;

    legacyQuestions = function (subject) {
        const qs = _lq(subject);

        if (subject === 'Matematika')
            qs.forEach(q => {
                if (LEG[q.id])
                    Object.assign(q, LEG[q.id]);
            });

        return qs;
    };
})();
