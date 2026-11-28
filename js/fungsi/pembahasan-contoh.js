(function () {
    var en = function () {
        try {
            return localStorage.getItem('gealdo_lang') === 'en';
        }
        catch (e) {
            return false;
        }
    };

    var T = function (id, e) {
        return en() ? e : id;
    };

    var rid5 = function () {
        return Math.random().toString(36).slice(2, 7);
    };
    /* ===== A. Ikon: pin versi + pengganti otomatis bila nama ikon tidak dikenal ===== */

    var ALT = {
        'bar-chart-3': 'chart-column',
        'pie-chart': 'chart-pie',
        'file-question': 'file-question-mark',
        'id-card': 'contact',
        'message-circle-heart': 'heart',
        'check-square': 'square-check',
        'alert-circle': 'circle-alert',
        'lock-keyhole': 'lock',
        'image-plus': 'image',
        'piggy-bank': 'wallet',
        'trash-2': 'trash',
        'reply': 'corner-up-left',
        'message-square': 'message-circle',
        'pen-tool': 'pencil',
        'award': 'medal',
        'receipt': 'file-text',
        'arrow-down-left': 'arrow-down',
        'arrow-up-right': 'arrow-up',
        'refresh-cw': 'refresh-ccw',
        'thumbs-up': 'heart',
        'shield-check': 'shield',
        'timer': 'clock'
    };

    var _ic = window.icons;

    window.icons = function () {
        _ic.apply(this, arguments);

        if (!window.lucide)
            return;

        var f = 0;

        document.querySelectorAll('i[data-lucide]').forEach(function (el) {
            el.setAttribute('data-lucide', ALT[el.getAttribute('data-lucide')] || 'circle');
            f = 1;
        });

        if (f) {
            try {
                lucide.createIcons();
            }
            catch (e) {
            }
        }
    };
    /* ===== B. Pembahasan rinci: kartu langkah bertingkat + animasi masuk ===== */

    function rich(expl) {
        var n = 0, h = '';

        String(expl || '').split('\n').map(function (l) {
            return texToText(l).trim();
        }).filter(Boolean).forEach(function (l, i) {
            var m, cls = 'st', tag, body = l;

            if ((m = l.match(/^Langkah\s*(\d+)\s*[–-]\s*(.*)$/))) {
                n++;
                tag = m[1];
                body = m[2];
            }
            else if (/^Jawaban/i.test(l)) {
                cls = 'ans';
                tag = GZI.i('check', 14);
            }
            else if (/^(Pengecekan|Cek )/i.test(l)) {
                cls = 'chk';
                tag = GZI.i('check', 14);
            }
            else if (/^(Kesalahan umum|Catatan|Ingat|Jangan|Cara lain|Hanya|Urutan|Penyebut|Kedua|Kesimpulan|Rumus)/i.test(l)) {
                cls = 'tip';
                tag = '!';
            }
            else
                tag = ++n;

            h += '<div class="' + cls + '" style="--i:' + i + '"><b class="no">' + tag + '</b><span>' + esc(body) + '</span></div>';
        });

        return '<div class="gz-ex"><div class="gz-exh">' + T('Pembahasan Rinci', 'Step-by-step Solution') + '</div>' + h + '</div>';
    }

    window.gzRich = rich;

    var _qc = window.qCardHtml;

    window.qCardHtml = function (i) {
        var h = _qc.apply(this, arguments), q = quizRun && quizRun.questions && quizRun.questions[i];

        if (!q || q.answered === null || !q.explanation)
            return h;

        return h.replace(/<p class="mt-1 text-slate-700"><strong>Pembahasan:<\/strong>[\s\S]*?<\/p>/, function () {
            return rich(q.explanation);
        });
    };

    window.gzRichInto = function (box, expl) {
        if (!expl)
            return;

        var p = [].slice.call(box.querySelectorAll('p')).filter(function (x) {
            return /^Pembahasan:/.test(x.textContent.trim());
        })[0];

        if (p) {
            var d = document.createElement('div');
            d.innerHTML = rich(expl);
            p.replaceWith(d.firstChild);
        }
    };
    /* ===== C. Soal cerita HOTS (literasi + penalaran, bukan sekadar hitung) ===== */

    try {
        var nm = function () {
            return pick(['Rina', 'Budi', 'Sari', 'Dimas', 'Putri', 'Andi', 'Maya', 'Raka', 'Salsa', 'Fajar']);
        };

        var hq = function (q, c, w, lines, img) {
            var r = mc('Soal Cerita (HOTS)\n' + q, c, w, lines.join('\n'), img || null);

            if (r)
                r.hots = true;

            return r;
        };

        var H = {
            'Bilangan Real': function () {
                var n = nm(), p = randInt(4, 20) * 10000, d = pick([10, 20, 25, 30]), o = randInt(1, 5) * 5000, hg = p * (100 - d) / 100, pay = hg + o, cash = Math.ceil(pay / 50000) * 50000 + pick([0, 50000]), ch = cash - pay;

                return hq(`${n} ingin membeli sepatu seharga ${fmtRp(p)} di toko daring. Toko memberi diskon ${d}%, tetapi pembeli harus membayar ongkos kirim ${fmtRp(o)}. ${n} membayar dengan uang ${fmtRp(cash)}. Berapa kembalian yang seharusnya diterima ${n}?`, fmtRp(ch), [fmtRp(ch + o), fmtRp(cash - hg + o), fmtRp(cash - p - o), fmtRp(cash - pay + d * 1000)], [
                    `Langkah 1 – Pahami cerita: harga ${fmtRp(p)}, diskon ${d}%, ongkir ${fmtRp(o)}. Diskon hanya berlaku untuk harga barang, bukan ongkir.`,
                    `Langkah 2 – Potongan = ${d}% × ${fmtRp(p)} = ${fmtRp(p * d / 100)}, sehingga harga setelah diskon = ${fmtRp(hg)}.`,
                    `Langkah 3 – Total bayar = ${fmtRp(hg)} + ${fmtRp(o)} = ${fmtRp(pay)}.`,
                    `Langkah 4 – Kembalian = ${fmtRp(cash)} − ${fmtRp(pay)} = ${fmtRp(ch)}.`,
                    `Kesalahan umum: ikut mendiskon ongkos kirim atau lupa menambahkannya.`,
                    `Jawaban: ${fmtRp(ch)}.`
                ]);
            },
            'Persamaan dan Pertidaksamaan Linear': function () {
                var n = nm(), a = randInt(5, 15) * 1000, b = randInt(4, 10) * 500, k = randInt(3, 18), Tt = a + b * k;

                return hq(`Sebuah aplikasi ojek daring menetapkan biaya awal ${fmtRp(a)} ditambah ${fmtRp(b)} untuk setiap kilometer. ${n} membayar total ${fmtRp(Tt)}. Berapa kilometer jarak perjalanan ${n}?`, k + ' km', [(k + 1) + ' km', (k - 1) + ' km', Math.round(Tt / b) + ' km', (k + 2) + ' km'], [
                    `Langkah 1 – Buat model: biaya awal + biaya per km × jarak, yaitu ${a} + ${b}x = ${Tt} (x = jarak dalam km).`,
                    `Langkah 2 – Kurangi biaya awal: ${b}x = ${Tt} − ${a} = ${Tt - a}.`,
                    `Langkah 3 – Bagi dengan ${b}: x = ${Tt - a} ÷ ${b} = ${k}.`,
                    `Pengecekan: ${a} + ${b} × ${k} = ${Tt}.`,
                    `Jawaban: ${k} km.`
                ]);
            },
            'Bentuk Aljabar': function () {
                var n = nm(), a = randInt(2, 5), b = randInt(4, 9), c = randInt(2, 5);

                return hq(`Harga sebuah buku tulis ${b} ribu rupiah dan harga sebuah pulpen ${a} ribu rupiah. ${n} membeli x buku tulis dan pulpen yang jumlahnya ${c} lebih banyak daripada buku tulis. Bentuk aljabar total belanja ${n} (dalam ribu rupiah) adalah ...`, `${a + b}x + ${a * c}`, [`${a + b}x + ${c}`, `${a * b}x + ${a * c}`, `${a + b + c}x`, `${b}x + ${a * c}`], [
                    `Langkah 1 – Terjemahkan cerita: buku = x, pulpen = x + ${c} (lebih banyak ${c}).`,
                    `Langkah 2 – Total = ${b}·x + ${a}·(x + ${c}).`,
                    `Langkah 3 – Distributif: ${a}(x + ${c}) = ${a}x + ${a * c}.`,
                    `Langkah 4 – Gabungkan suku sejenis: ${b}x + ${a}x = ${a + b}x, sehingga totalnya ${a + b}x + ${a * c}.`,
                    `Jawaban: ${a + b}x + ${a * c}.`
                ]);
            },
            'Fungsi': function () {
                var n = nm(), a = randInt(2, 5) * 1000, b = randInt(1, 3) * 1000, t = randInt(4, 9), r = a + b * (t - 1);

                return hq(`Tarif parkir sebuah mal adalah ${fmtRp(a)} untuk jam pertama dan ${fmtRp(b)} untuk setiap jam berikutnya. ${n} memarkir motor mulai pukul 08.00 sampai pukul ${8 + t}.00. Berapa biaya parkir yang harus dibayar?`, fmtRp(r), [fmtRp(a + b * t), fmtRp(a * t), fmtRp(b * t), fmtRp(r + b)], [
                    `Langkah 1 – Lama parkir = ${8 + t} − 8 = ${t} jam.`,
                    `Langkah 2 – Buat fungsi: f(t) = ${a} + ${b}(t − 1), karena jam pertama sudah termasuk di tarif awal.`,
                    `Langkah 3 – f(${t}) = ${a} + ${b} × ${t - 1} = ${a} + ${b * (t - 1)} = ${r}.`,
                    `Kesalahan umum: mengalikan semua jam dengan tarif jam berikutnya atau menghitung jam pertama dua kali.`,
                    `Jawaban: ${fmtRp(r)}.`
                ]);
            },
            'Barisan dan Deret': function () {
                var n = nm(), a = randInt(2, 6) * 5000, b = randInt(1, 3) * 5000, k = randInt(5, 10), S = k * (2 * a + (k - 1) * b) / 2;

                return hq(`${n} menabung ${fmtRp(a)} pada minggu pertama. Setiap minggu berikutnya, tabungannya ${fmtRp(b)} lebih banyak daripada minggu sebelumnya. Berapa total uang yang ditabung ${n} selama ${k} minggu?`, fmtRp(S), [fmtRp(a + (k - 1) * b), fmtRp(S + b), fmtRp(k * a), fmtRp(S - a)], [
                    `Langkah 1 – Kenali pola: tiap minggu naik tetap ${fmtRp(b)}, jadi barisan aritmetika dengan a = ${a}, b = ${b}.`,
                    `Langkah 2 – Yang ditanya total, maka pakai jumlah n suku: Sn = n/2 × (2a + (n − 1)b).`,
                    `Langkah 3 – S${k} = ${k}/2 × (${2 * a} + ${(k - 1) * b}) = ${k}/2 × ${2 * a + (k - 1) * b} = ${S}.`,
                    `Kesalahan umum: menghitung hanya tabungan minggu ke-${k} (${a + (k - 1) * b}), padahal diminta jumlah seluruh minggu.`,
                    `Jawaban: ${fmtRp(S)}.`
                ]);
            },
            'Objek Geometri': function () {
                var n = nm(), t = pick(TRIP), a = t[0], b = t[1], c = t[2];

                return hq(`Sebuah tiang bendera berdiri tegak lurus di tanah datar. ${n} memasang tali penopang sepanjang ${c} meter dari puncak tiang ke sebuah pasak di tanah yang berjarak ${a} meter dari kaki tiang. Berapa tinggi tiang bendera tersebut?`, b + ' m', [(b + 1) + ' m', (c - a) + ' m', (c + a) + ' m', (b - 1) + ' m'], [
                    `Langkah 1 – Gambarkan: tiang, tanah, dan tali membentuk segitiga siku-siku. Tali adalah sisi miring (${c} m), jarak pasak ke tiang ${a} m.`,
                    `Langkah 2 – Pythagoras: tinggi² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}.`,
                    `Langkah 3 – tinggi = √${b * b} = ${b} m.`,
                    `Kesalahan umum: menjumlahkan ${a} + ${c} atau mengurangkannya tanpa dikuadratkan.`,
                    `Jawaban: ${b} meter.`
                ]);
            },
            'Pengukuran': function () {
                var n = nm(), p = 2 * randInt(2, 6), l = randInt(3, 8), u = p * l * 4, dus = p * l / 2;

                return hq(`Lantai ruang tamu ${n} berbentuk persegi panjang berukuran ${p} m × ${l} m. Lantai akan dipasang keramik berukuran 50 cm × 50 cm. Keramik dijual per dus dan satu dus berisi 8 keramik. Paling sedikit berapa dus yang harus dibeli?`, dus + ' dus', [(p * l) + ' dus', (u / 10 | 0) + ' dus', u + ' dus', (dus + 2) + ' dus'], [
                    `Langkah 1 – Samakan satuan: 50 cm = 0,5 m, jadi luas satu keramik = 0,5 × 0,5 = 0,25 m².`,
                    `Langkah 2 – Luas lantai = ${p} × ${l} = ${p * l} m².`,
                    `Langkah 3 – Banyak keramik = ${p * l} ÷ 0,25 = ${u} keramik.`,
                    `Langkah 4 – Banyak dus = ${u} ÷ 8 = ${dus} dus.`,
                    `Kesalahan umum: lupa mengubah cm ke m sehingga luas keramik salah hitung.`,
                    `Jawaban: ${dus} dus.`
                ]);
            },
            'Transformasi Geometri': function () {
                var n = nm(), xy = coord(), x = xy[0], y = xy[1], a = randInt(1, 5), b = randInt(1, 5), fx = -(x + a), fy = y + b;

                return hq(`Pada peta berpetak, robot milik ${n} berada di titik ${pt(x, y)}. Robot bergeser ${a} satuan ke kanan dan ${b} satuan ke atas. Setelah itu, posisinya dicerminkan terhadap sumbu Y untuk menentukan titik kembar di sisi lain peta. Koordinat titik kembar tersebut adalah ...`, pt(fx, fy), [pt(x + a, y + b), pt(-x + a, y + b), pt(fx, -fy), pt(x - a, y - b)], [
                    `Langkah 1 – Geser (translasi): (x, y) → (x + ${a}, y + ${b}) = ${pt(x + a, y + b)}.`,
                    `Langkah 2 – Cerminkan terhadap sumbu Y: (x, y) → (−x, y), sehingga hasilnya ${pt(fx, fy)}.`,
                    `Urutan penting: geser dulu, baru dicerminkan. Jika dibalik, hasilnya berbeda.`,
                    `Jawaban: ${pt(fx, fy)}.`
                ]);
            },
            'Data': function () {
                var n = nm(), m = randInt(70, 80), t = m + randInt(1, 4), need = 5 * t - 4 * m;

                return hq(`Setelah empat kali ulangan Matematika, rata-rata nilai ${n} adalah ${m}. ${n} ingin rata-rata setelah ulangan kelima menjadi ${t}. Berapa nilai minimal yang harus diperoleh ${n} pada ulangan kelima?`, need, [t, need - 5, need + 5, 5 * t], [
                    `Langkah 1 – Jumlah nilai empat ulangan = ${m} × 4 = ${4 * m}.`,
                    `Langkah 2 – Agar rata-rata lima ulangan ${t}, jumlah yang dibutuhkan = ${t} × 5 = ${5 * t}.`,
                    `Langkah 3 – Nilai ulangan kelima = ${5 * t} − ${4 * m} = ${need}.`,
                    `Kesalahan umum: mengira nilai kelima sama dengan rata-rata target (${t}).`,
                    `Jawaban: ${need}.`
                ]);
            },
            'Peluang': function () {
                var n = nm(), a = randInt(8, 16), b = randInt(8, 16), k = randInt(2, 6), tot = a + b, days = tot * k, r = k * b;

                return hq(`Di kelas ${n} terdapat ${a} siswa putra dan ${b} siswa putri. Setiap hari guru memilih satu siswa secara acak untuk memimpin doa. Dalam ${days} hari, kira-kira berapa kali seorang siswi terpilih?`, r + ' kali', [k * a + ' kali', tot + ' kali', (r + k) + ' kali', b + ' kali'], [
                    `Langkah 1 – Banyak siswa = ${a} + ${b} = ${tot}. Peluang terpilih siswi = ${b}/${tot}.`,
                    `Langkah 2 – Frekuensi harapan = banyak percobaan × peluang = ${days} × ${b}/${tot}.`,
                    `Langkah 3 – ${days} ÷ ${tot} = ${k}, lalu ${k} × ${b} = ${r}.`,
                    `Jawaban: ${r} kali.`
                ]);
            }
        };

        Object.keys(H).forEach(function (t) {
            MG[t].push(H[t]);
        });
    }
    catch (e) {
        console.warn('HOTS', e);
    }
    /* ===== D. Diagram baru: bervariasi, berwarna, dan beranimasi (animasi ada di dalam gambar) ===== */

    try {
        var KS = '<style>.gk-bar{transform-box:fill-box;transform-origin:50% 100%;animation:gkg .9s cubic-bezier(.22,1,.36,1) both}.gk-h{transform-box:fill-box;transform-origin:0 50%;animation:gkh .9s cubic-bezier(.22,1,.36,1) both}.gk-dash{stroke-dasharray:6 5;animation:gkd 1.2s linear infinite}.gk-pulse,.gk-ping{transform-box:fill-box;transform-origin:center}.gk-pulse{animation:gkp 1.4s ease-in-out infinite}.gk-bob{animation:gkb 2s ease-in-out infinite}.gk-ping{animation:gkping 1.6s ease-out infinite}@keyframes gkg{from{transform:scaleY(0)}}@keyframes gkh{from{transform:scaleX(0)}}@keyframes gkd{to{stroke-dashoffset:-22}}@keyframes gkp{50%{transform:scale(1.25)}}@keyframes gkb{50%{transform:translateY(-3px)}}@keyframes gkping{from{transform:scale(.5);opacity:.8}to{transform:scale(2.4);opacity:0}}</style>';

        var pill = function (x, y, t) {
            var w = Math.max(52, String(t).length * 8 + 16);

            return '<rect x="' + (x - w / 2) + '" y="' + (y - 12) + '" width="' + w + '" height="22" rx="11" fill="#f4f5f6" stroke="#d2d5da"/>' + tx(x, y + 4, t, 'middle', 'font-size="12" font-weight="bold" fill="#282b31"');
        };

        var hdim = function (x1, x2, y) {
            return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#6c7483"/><line x1="' + x1 + '" y1="' + (y - 5) + '" x2="' + x1 + '" y2="' + (y + 5) + '" stroke="#6c7483"/><line x1="' + x2 + '" y1="' + (y - 5) + '" x2="' + x2 + '" y2="' + (y + 5) + '" stroke="#6c7483"/>';
        };

        var vdim = function (x, y1, y2) {
            return '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="#6c7483"/><line x1="' + (x - 5) + '" y1="' + y1 + '" x2="' + (x + 5) + '" y2="' + y1 + '" stroke="#6c7483"/><line x1="' + (x - 5) + '" y1="' + y2 + '" x2="' + (x + 5) + '" y2="' + y2 + '" stroke="#6c7483"/>';
        };

        barSvg = function (lb, v, ttl) {
            var id = 'g' + rid5(), P = pick([['#3E6DB5', '#D5E3F8'], ['#244884', '#B5CDF0'], ['#f97316', '#fed7aa'], ['#10b981', '#a7f3d0']]), mx = Math.max.apply(null, v), st = mx > 50 ? 20 : 10, top = Math.ceil(mx / st) * st, n = v.length, hor = Math.random() < 0.4, g, W, Hh;

            var b = KS + '<defs><linearGradient id="' + id + '" x1="0" y1="' + (hor ? 0 : 1) + '" x2="' + (hor ? 1 : 0) + '" y2="0"><stop offset="0" stop-color="' + P[1] + '"/><stop offset="1" stop-color="' + P[0] + '"/></linearGradient></defs>';

            if (!hor) {
                W = Math.max(320, 90 + n * 60);
                b += tx(W / 2, 20, ttl, 'middle', 'font-weight="bold" fill="#3d424b"');

                for (g = 0; g <= top; g += st) {
                    var y = 210 - g * 160 / top;

                    b += '<line x1="50" y1="' + y + '" x2="' + (W - 10) + '" y2="' + y + '" stroke="#e7e8eb" stroke-dasharray="3 4"/>' + tx(44, y + 4, g, 'end', 'font-size="11" fill="#6c7483"');
                }

                v.forEach(function (x, i) {
                    var h = x * 160 / top, X = 65 + i * 60;

                    b += '<rect class="gk-bar" style="animation-delay:' + (i * 0.12) + 's" x="' + X + '" y="' + (210 - h) + '" width="40" height="' + h + '" rx="9" fill="url(#' + id + ')"/>' + tx(X + 20, 228, lb[i], 'middle', 'font-size="11" fill="#3d424b"');
                });

                return svgImg(W, 245, b);
            }

            W = 380;
            Hh = 50 + n * 38;
            b += tx(W / 2, 20, ttl, 'middle', 'font-weight="bold" fill="#3d424b"');

            for (g = 0; g <= top; g += st) {
                var x = 80 + g * 270 / top;

                b += '<line x1="' + x + '" y1="32" x2="' + x + '" y2="' + (Hh - 14) + '" stroke="#e7e8eb" stroke-dasharray="3 4"/>' + tx(x, Hh, g, 'middle', 'font-size="11" fill="#6c7483"');
            }

            v.forEach(function (x, i) {
                var Y = 40 + i * 38;

                b += '<rect class="gk-h" style="animation-delay:' + (i * 0.12) + 's" x="80" y="' + Y + '" width="' + (x * 270 / top) + '" height="26" rx="13" fill="url(#' + id + ')"/>' + tx(74, Y + 18, lb[i], 'end', 'font-size="11" fill="#3d424b"');
            });

            return svgImg(W, Hh + 8, b);
        };

        rectSvg = function (a, b) {
            var id = 'p' + rid5();

            return svgImg(360, 210, KS + '<defs><pattern id="' + id + '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#EAF1FC"/><line x1="0" y1="0" x2="0" y2="10" stroke="#6C97D6" stroke-width="3"/></pattern></defs><rect x="50" y="55" width="240" height="105" rx="6" fill="url(#' + id + ')" stroke="#2F5BA3" stroke-width="3" class="gk-dash"/>' + hdim(50, 290, 38) + tx(170, 28, a, 'middle', 'font-weight="bold" fill="#244884"') + vdim(312, 55, 160) + tx(322, 112, b, 'start', 'font-weight="bold" fill="#244884"'));
        };

        triSvg = function (a, b, la, lb, lc) {
            var id = 't' + rid5(), s = 190 / Math.max(a, b), x0 = 70, y0 = 210, W = a * s, Hh = b * s;

            return svgImg(Math.max(320, W + 150), 250, KS + '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bbf7d0"/><stop offset="1" stop-color="#6ee7b7"/></linearGradient></defs><polygon points="' + x0 + ',' + y0 + ' ' + (x0 + W) + ',' + y0 + ' ' + x0 + ',' + (y0 - Hh) + '" fill="url(#' + id + ')" stroke="#047857" stroke-width="3"/><path d="M' + x0 + ',' + (y0 - 16) + ' h16 v16" fill="none" stroke="#047857" stroke-width="2"/><line x1="' + (x0 + W) + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + (y0 - Hh) + '" stroke="#ef4444" stroke-width="4" class="gk-dash" stroke-linecap="round"/>' + pill(x0 + W / 2, y0 + 22, la) + pill(x0 - 28, y0 - Hh / 2, lb) + pill(x0 + W / 2 + 26, y0 - Hh / 2 - 14, lc));
        };

        angSvg = function (a, b) {
            return svgImg(360, 230, KS + '<polygon points="40,200 320,200 150,40" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><path d="M72,200 A32 32 0 0 0 62,177" fill="none" stroke="#f59e0b" stroke-width="3"/><path d="M290,200 A30 30 0 0 1 300,178" fill="none" stroke="#f59e0b" stroke-width="3"/><circle cx="150" cy="78" r="16" fill="none" stroke="#ef4444" stroke-width="2.5" class="gk-ping"/>' + tx(88, 190, a + '°', 'middle', 'font-weight="bold"') + tx(272, 190, b + '°', 'middle', 'font-weight="bold"') + tx(150, 84, '?', 'middle', 'fill="#dc2626" font-weight="bold" font-size="18"'));
        };

        circSvg = function (r) {
            var id = 'c' + rid5();

            return svgImg(260, 210, KS + '<defs><radialGradient id="' + id + '"><stop offset="0" stop-color="#EAF1FC"/><stop offset="1" stop-color="#4E7FC4"/></radialGradient></defs><circle cx="120" cy="105" r="80" fill="url(#' + id + ')" stroke="#1B2A4A" stroke-width="3"/><g><animateTransform attributeName="transform" type="rotate" from="0 120 105" to="360 120 105" dur="7s" repeatCount="indefinite"/><line x1="120" y1="105" x2="200" y2="105" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><circle cx="200" cy="105" r="5" fill="#dc2626"/></g><circle cx="120" cy="105" r="4" fill="#1B2A4A"/>' + pill(120, 198, 'r = ' + r + ' cm'));
        };

        machSvg = function (k, a, b) {
            var bx = function (x, t, c, s) {
                return '<rect x="' + x + '" y="30" width="95" height="46" rx="12" fill="' + c + '" stroke="' + s + '" stroke-width="2"/>' + tx(x + 47, 59, t, 'middle', 'font-weight="bold"');
            };

            var s = KS + bx(10, 'Input: ' + k, '#D5E3F8', '#2F5BA3') + bx(140, '× ' + a, '#fef3c7', '#d97706') + bx(270, '+ ' + b, '#EAF1FC', '#244884') + bx(400, 'Output: ?', '#dcfce7', '#16a34a');

            [105, 235, 365].forEach(function (x) {
                s += '<line x1="' + x + '" y1="53" x2="' + (x + 32) + '" y2="53" stroke="#3d424b" stroke-width="3" class="gk-dash"/>';
            });

            s += '<circle r="6" fill="#ef4444"><animateMotion dur="4s" repeatCount="indefinite" path="M20 53 L490 53"/></circle>';
            return svgImg(510, 100, s);
        };

        dotSvg = function (a, d) {
            var cs = ['#3E6DB5', '#f97316', '#10b981'], s = KS, k, i;

            for (k = 0; k < 3; k++) {
                var n = a + k * d;
                s += tx(60 + k * 170, 18, 'Pola ke-' + (k + 1), 'middle', 'font-size="12" fill="#3d424b"');

                for (i = 0; i < n; i++)
                    s += '<circle class="gk-bob" style="animation-delay:' + ((i % 7) * 0.15) + 's" cx="' + (17 + k * 170 + (i % 7) * 17) + '" cy="' + (37 + Math.floor(i / 7) * 17) + '" r="6.5" fill="' + cs[k] + '"/>';
            }

            return svgImg(520, 90, s);
        };

        bagSvg = function (r, b, g) {
            var cs = shuffle([].concat(Array(r).fill('#ef4444'), Array(b).fill('#2F5BA3'), Array(g).fill('#22c55e'))), rows = Math.ceil(cs.length / 8), h = 48 + rows * 34, s = KS + '<rect x="6" y="14" width="288" height="' + (h - 18) + '" rx="22" fill="#fafafb" stroke="#9da4af" stroke-width="3"/><rect x="60" y="4" width="180" height="14" rx="7" fill="#d2d5da"/>';

            cs.forEach(function (c, i) {
                s += '<circle class="gk-bob" style="animation-delay:' + ((i % 8) * 0.18) + 's" cx="' + (32 + (i % 8) * 34) + '" cy="' + (46 + Math.floor(i / 8) * 34) + '" r="13" fill="' + c + '"/>';
            });

            return svgImg(300, h, s);
        };

        gridSvg = function (x, y) {
            var s = KS, i, p, c;

            for (i = -8; i <= 8; i++) {
                p = 180 + i * 20;
                c = i ? '#e7e8eb' : '#3d424b';

                s += '<line x1="' + p + '" y1="20" x2="' + p + '" y2="340" stroke="' + c + '"/><line x1="20" y1="' + p + '" x2="340" y2="' + p + '" stroke="' + c + '"/>';

                if (i && i % 2 === 0)
                    s += tx(p, 194, i, 'middle', 'font-size="9"') + tx(172, 183 - i * 20, i, 'end', 'font-size="9"');
            }

            var X = 180 + x * 20, Y = 180 - y * 20;

            return svgImg(360, 360, s + '<circle cx="' + X + '" cy="' + Y + '" r="9" fill="none" stroke="#ef4444" stroke-width="2" class="gk-ping"/><circle cx="' + X + '" cy="' + Y + '" r="5" fill="#dc2626"/>' + tx(X + 8, Y - 8, 'A', 'start', 'fill="#dc2626" font-weight="bold"'));
        };

        posterSvg = function (e, h, j, t, bw) {
            return svgImg(380, 250, KS + '<rect x="8" y="14" width="364" height="228" rx="14" fill="#fffbeb" stroke="#f59e0b" stroke-width="3"/><rect x="8" y="14" width="364" height="44" rx="14" fill="#f59e0b"/><circle cx="190" cy="14" r="8" fill="#ef4444" class="gk-pulse"/>' + tx(190, 43, 'PENGUMUMAN', 'middle', 'font-size="19" font-weight="bold" fill="#fff"') + tx(190, 84, e, 'middle', 'font-weight="bold" fill="#92400e"') + tx(30, 125, 'Hari : ' + h, 'start') + tx(30, 155, 'Pukul : ' + j + ' WIB', 'start') + tx(30, 185, 'Tempat : ' + t, 'start') + tx(30, 215, 'Bawa : ' + bw, 'start'));
        };
    }
    catch (e) {
        console.warn('SVG', e);
    }
    /* ===== E. Halaman materi: konsep + contoh soal + tombol tes uji coba ===== */

    var LESSON = {
        'Bilangan Real': [
            'Bilangan real mencakup bilangan bulat, pecahan, desimal, dan irasional (mis. √2, π); semuanya dapat diletakkan pada garis bilangan.',
            'Mengurangi bilangan negatif sama dengan menambah lawannya: a − (−b) = a + b.',
            'Urutan operasi: kurung → pangkat → kali/bagi → tambah/kurang (dari kiri ke kanan).',
            'Persen: p% dari n = p/100 × n. Pecahan, desimal, dan persen dapat saling diubah.'
        ],
        'Persamaan dan Pertidaksamaan Linear': [
            'Persamaan linear ax + b = c diselesaikan dengan operasi yang sama pada kedua ruas: x = (c − b) ÷ a.',
            'Pertidaksamaan diselesaikan serupa, tetapi tanda berbalik jika dikali atau dibagi bilangan negatif.',
            'Tanda > atau < tidak menyertakan batas; ≥ atau ≤ menyertakan batas.',
            'Selalu cek jawaban dengan mensubstitusi kembali ke soal.'
        ],
        'Bentuk Aljabar': [
            'Suku sejenis (variabel dan pangkat sama) boleh dijumlahkan: 3x + 2x = 5x.',
            'Sifat distributif: a(b + c) = ab + ac.',
            'Perkalian dua kurung: (x + a)(x + b) = x² + (a + b)x + ab.',
            'Substitusi: ganti variabel dengan angka, kerjakan pangkat lebih dulu.'
        ],
        'Fungsi': [
            'Fungsi memasangkan setiap input x dengan tepat satu output f(x).',
            'Pada f(x) = ax + b, nilai f(k) didapat dengan mengganti x dengan k.',
            'Mencari x jika f(x) = c: selesaikan persamaan ax + b = c.',
            'Mesin fungsi: ikuti urutan proses dari input ke output sesuai arah panah.'
        ],
        'Barisan dan Deret': [
            'Aritmetika (beda tetap): Un = a + (n − 1)b dan Sn = n/2 × (2a + (n − 1)b).',
            'Geometri (rasio tetap): Un = a × r^(n−1).',
            'Barisan adalah daftar suku, deret adalah jumlah suku-sukunya.',
            'Pola gambar: hitung tiap pola, cari selisih atau rasio, lalu pakai rumus.'
        ],
        'Objek Geometri': [
            'Pythagoras pada segitiga siku-siku: c² = a² + b², dengan c sisi miring.',
            'Tripel Pythagoras yang sering muncul: 3-4-5, 5-12-13, 8-15-17.',
            'Jumlah ketiga sudut segitiga selalu 180°.',
            'Kebalikan Pythagoras: jika a² + b² = c², segitiganya siku-siku.'
        ],
        'Pengukuran': [
            'Persegi panjang: L = p × l dan K = 2(p + l).',
            'Lingkaran: L = πr² dan K = 2πr (π = 22/7 atau 3,14).',
            'Balok: V = p × l × t.',
            'Samakan satuan lebih dulu (cm, m) dan ingat satuan luas cm², volume cm³.'
        ],
        'Transformasi Geometri': [
            'Translasi (a, b): (x, y) → (x + a, y + b).',
            'Refleksi: sumbu X → (x, −y); sumbu Y → (−x, y); garis y = x → (y, x).',
            'Rotasi 180° terhadap titik asal: (x, y) → (−x, −y).',
            'Dilatasi pusat O faktor k: (x, y) → (kx, ky).'
        ],
        'Data': [
            'Rata-rata = jumlah data ÷ banyak data.',
            'Median = nilai tengah setelah data diurutkan; modus = nilai yang paling sering muncul.',
            'Jangkauan = data terbesar − data terkecil.',
            'Diagram batang: baca tinggi batang pada skala sumbu dengan teliti.'
        ],
        'Peluang': [
            'Peluang kejadian A: P(A) = n(A) ÷ n(S).',
            'Nilai peluang 0 sampai 1; 0 mustahil dan 1 pasti terjadi.',
            'Frekuensi harapan: Fh = banyak percobaan × P(A).',
            'Ruang sampel dadu {1, 2, 3, 4, 5, 6}; koin {Angka, Gambar}.'
        ]
    };

    var exCard = function (q, i) {
        var o = q.options.map(function (t, k) {
            var c = t === q.correct;

            return '<div class="flex gap-2 px-3 py-2 rounded-xl text-sm" style="background:' + (c ? '#ECFDF3' : 'var(--card)') + ';box-shadow:var(--raise-sm);' + (c ? 'border-left:4px solid #059669' : '') + '"><b>' + 'ABCDEFGH'[k] + '.</b><span>' + esc(t) + '</span>' + (c ? '<b class="ml-auto text-emerald-700">' + GZI.i('check', 14) + ' Benar</b>' : '') + '</div>';
        }).join('');

        return '<article class="bg-white rounded-2xl p-5"><p class="text-[11px] font-bold uppercase tracking-wider text-blue-700">Contoh ' + (i + 1) + (q.hots ? ' · Soal Cerita HOTS' : '') + '</p><p class="mt-2 font-medium whitespace-pre-line">' + esc(q.question) + '</p>' + (q.image ? '<img src="' + q.image + '" class="mt-3 max-w-full rounded-lg bg-white" alt="Gambar soal">' : '') + '<div class="mt-3 space-y-2">' + o + '</div>' + rich(q.explanation) + '<div class="gz-fig"></div></article>';
    };

    function fillEx(t) {
        var box = document.getElementById('les-ex');

        if (!box)
            return;

        var gens = MG[t].slice(), out = [], tries = 0;

        while (out.length < 3 && tries++ < 60) {
            var q = pick(gens)();

            if (q && !out.some(function (o) {
                return o.question === q.question;
            }))
                out.push(q);
        }

        box.innerHTML = out.map(exCard).join('');

        [].forEach.call(box.querySelectorAll('article'), function (a, i) {
            if (out[i].image && window.gzAttach)
                window.gzAttach(a.querySelector('.gz-fig'), out[i].image, out[i].explanation);
        });
    }

    window.renderExtra = function (root) {
        if (router.current !== 'lesson')
            return false;

        var t = router.params && router.params.topic, L = LESSON[t];

        if (!L) {
            renderModules(root);
            return true;
        }

        root.innerHTML = '<div class="flex-1 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in" data-nolang><div class="max-w-3xl w-full mx-auto space-y-6">' +
            '<button onclick="router.navigate(\'modules\')" class="text-xs font-semibold text-slate-600 hover:text-blue-700 inline-flex items-center gap-1.5">' + GZI.i("back", 14) + ' Kembali ke Daftar Materi</button>' +
            '<div class="bg-white rounded-2xl p-6"><span class="text-[11px] font-bold uppercase tracking-widest text-blue-700">Materi Matematika</span><h1 class="text-2xl md:text-3xl font-bold text-slate-900 mt-1">' + esc(t) + '</h1><p class="text-sm text-slate-600 mt-1">Pelajari konsepnya, lihat contoh soal beserta pembahasannya, lalu uji pemahamanmu.</p></div>' +
            '<div class="bg-white rounded-2xl p-6"><h2 class="font-bold text-slate-900 mb-3">Ringkasan Konsep</h2><ul class="space-y-2">' + L.map(function (x, i) {
            return '<li class="flex gap-3 text-sm text-slate-700 leading-relaxed"><b class="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center shrink-0" style="background:var(--sky-600)">' + (i + 1) + '</b><span>' + esc(x) + '</span></li>';
        }).join('') + '</ul></div>' +
            '<div class="flex items-center justify-between"><h2 class="font-bold text-slate-900">Contoh Soal & Pembahasan</h2><button id="les-more" class="text-xs font-semibold px-3 py-1.5 rounded-full" style="background:var(--card);box-shadow:var(--raise-sm)">Tampilkan Contoh Lain</button></div>' +
            '<div id="les-ex" class="space-y-4"></div>' +
            '<div class="bg-white rounded-2xl p-6 text-center"><p class="text-sm text-slate-600 mb-4">Sudah paham? Kerjakan 5 soal latihan untuk menguji materi ini.</p><button id="les-go" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl smooth-trans hover-lift">Mulai Tes Uji Coba Materi ' + esc(t) + '</button></div></div></div>';

        fillEx(t);

        document.getElementById('les-more').onclick = function () {
            fillEx(t);
        };

        document.getElementById('les-go').onclick = function () {
            router.navigate('quiz', { kind: 'topic', subject: 'Matematika', topic: t });
        };

        return true;
    };

    window.openTopicInAi = function (s, t) {
        router.navigate('lesson', { subject: s, topic: t });
    };

    function cards() {
        document.querySelectorAll('#app-root .card-3d').forEach(function (c) {
            var b = c.querySelector('button[onclick*="openTopicInAi"]');

            if (!b)
                return;

            var m = b.getAttribute('onclick').match(/openTopicInAi\('([^']*)',\s*'([^']*)'\)/);

            if (!m)
                return;

            c.style.cursor = 'pointer';
            b.textContent = 'Buka Materi & Contoh Soal';

            var d = c.querySelector('p.text-xs');

            if (d)
                d.textContent = 'Penjelasan konsep, contoh soal dengan pembahasan, lalu tes uji coba.';

            c.addEventListener('click', function (e) {
                if (!e.target.closest('button'))
                    router.navigate('lesson', { subject: m[1], topic: m[2] });
            });
        });
    }
    /* ===== F. Alamat URL per halaman (domain/dashboard, domain/team, domain/materi/aljabar) ===== */

    var ROUTES = {
        landing: '/',
        onboarding: '/mulai',
        dashboard: '/dashboard',
        modules: '/materi',
        practice: '/latihan',
        test: '/tes',
        quiz: '/soal',
        chat: '/forum',
        pdfsummarizer: '/pdf',
        leaderboard: '/papan-skor',
        developers: '/team',
        feedback: '/saran',
        about: '/tentang',
        settings: '/pengaturan',
        admin: '/admin'
    };

    var SL = {
        'Bilangan Real': 'bilangan-real',
        'Persamaan dan Pertidaksamaan Linear': 'persamaan-linear',
        'Bentuk Aljabar': 'aljabar',
        'Fungsi': 'fungsi',
        'Barisan dan Deret': 'barisan-deret',
        'Objek Geometri': 'geometri',
        'Pengukuran': 'pengukuran',
        'Transformasi Geometri': 'transformasi',
        'Data': 'data',
        'Peluang': 'peluang'
    };

    var HASH = true; /* rute SELALU berbasis hash (#/...) agar refresh tidak 404 di server statis (localhost, python http.server, dsb) */

    var curPath = function () {
        var p = HASH ? (location.hash.slice(1) || '/') : location.pathname;
        return p.replace(/^\/tka(?=\/|$)/, '').replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';
    };

    var pathOf = function (v, p) {
        return v === 'lesson' && p && p.topic ? '/materi/' + SL[p.topic] : (ROUTES[v] || '/');
    };

    function parse(p) {
        var m = p.match(/^\/materi\/([^\/]+)$/);

        if (m) {
            var t = Object.keys(SL).filter(function (k) {
                return SL[k] === m[1];
            })[0];
            return t ? {
                v: 'lesson',
                p: { subject: 'Matematika', topic: t }
            } : { v: 'modules' };
        }

        for (var k in ROUTES)
            if (ROUTES[k] === p)
                return { v: k };

        return { v: 'landing' };
    }

    var silent = false, _nav = router.navigate;

    router.navigate = function (v, p) {
        if (v === 'test' && !p && !savedTest())
            v = 'practice';

        if (v === 'quiz' && !p && !quizRun && !localStorage.getItem(QK))
            v = 'practice';

        _nav.call(router, v, p);

        if (silent || router.current !== v)
            return;

        var path = pathOf(v, p);

        if (curPath() !== path && v !== 'test' && v !== 'quiz') {
            try {
                history.pushState(null, '', HASH ? '#/tka' + (path === '/' ? '' : path) : '/tka' + (path === '/' ? '' : path));
            }
            catch (e) {
            }
        }
    };

    function fromUrl() {
        var r = parse(curPath());
        silent = true;
        router.navigate(r.v, r.p);
        silent = false;

        try {
            if (router.current === 'test' || router.current === 'quiz') return;
            var _q = pathOf(router.current, router.params); _q = '/tka' + (_q === '/' ? '' : _q); history.replaceState(null, '', HASH ? '#' + _q : _q);
        }
        catch (e) {
        }
    }

    addEventListener('popstate', function () {
        if (testActive) {
            restartTest(T('Kamu meninggalkan halaman tes. Tes diulang dari awal dengan soal baru.', 'You left the test page. The test restarts with new questions.'));

            return;
        }

        fromUrl();
    });

    addEventListener('DOMContentLoaded', function () {
        if (curPath() !== '/')
            fromUrl();

        /* alamat tidak lagi berubah ke /tes, jadi tes yang sedang berjalan dilanjutkan dari penyimpanan */
        try { if (curPath() !== '/admin' && savedTest() && router.current !== 'test') { silent = true; router.navigate('test'); silent = false; } } catch (e) { silent = false; }
    });

    var _tg = window.toggleNavDrawer;
    window.toggleNavDrawer = function () {
        if (testActive)
            return;

        return _tg.apply(this, arguments);
    };
    /* ===== G. Tes: tetap di halaman saat refresh, daftar soal, wajib terjawab semua, peringatan pindah tab ===== */

    var SK = 'gealdo_test_v1', QK = 'gealdo_quiz_v1', deadline = 0, away = false;

    var done = function (a) {
        return a !== undefined && a !== null && !(Array.isArray(a) && !a.length);
    };

    function savedTest() {
        try {
            var s = JSON.parse(localStorage.getItem(SK));
            return s && s.qs && s.qs.length && s.deadline + 110000 > Date.now() ? s : null;
        }
        catch (e) {
            return null;
        }
    }

    function clearSaved() {
        try {
            localStorage.removeItem(SK);
        }
        catch (e) {
        }
    }

    function persist() {
        if (!testActive)
            return;

        try {
            localStorage.setItem(SK, JSON.stringify({
                subject: (router.params && router.params.subject) || 'Matematika',
                qs: currentTestQuestions,
                idx: currentTestIndex,
                ans: testUserAnswers,
                deadline: deadline
            }));
        }
        catch (e) {
        }
    }

    function restartTest(msg) {
        var sub = (router.params && router.params.subject) || 'Matematika';
        testActive = false;
        away = false;
        clearSaved();
        alertModal(T('Peringatan', 'Warning'), msg, function () {
            router.navigate('test', { subject: sub });
        });
    }

    var _rt = window.renderTest;

    window.renderTest = function (c) {
        var sv = !router.params && savedTest();

        if (sv)
            router.params = { subject: sv.subject };

        _rt.call(this, c);

        if (sv) {
            currentTestQuestions = sv.qs;
            currentTestIndex = sv.idx || 0;
            testUserAnswers = sv.ans || {};
            deadline = sv.deadline;
            testEndAt = deadline;
            testTimeRemaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            loadTestQuestionData();
            tickTest();
        }
        else {
            deadline = Date.now() + 70 * 60000;
            testEndAt = deadline;
            persist();
        }
    };

    function qSnippet(q) {
        var t = String(q.question || '').replace(/\s+/g, ' ').trim();
        return t.length > 120 ? t.slice(0, 117) + '...' : t;
    }

    function closeQList() {
        var m = document.getElementById('gz-qmodal');

        if (m)
            m.remove();

        document.removeEventListener('keydown', qKey, true);
    }

    function qKey(e) {
        e.stopImmediatePropagation();

        if (e.key === 'Escape')
            closeQList();
    }

    function openQList() {
        closeQList();

        var n = currentTestQuestions.length, ok = 0, rows = '';

        for (var i = 0; i < n; i++) {
            var q = currentTestQuestions[i], d = done(testUserAnswers[i]);

            if (d)
                ok++;

            rows += '<button type="button" class="gz-qrow' + (i === currentTestIndex ? ' is-now' : '') + (d ? ' is-done' : '') + '" data-q="' + i + '" aria-label="Soal ' + (i + 1) + (d ? ', sudah dikerjakan' : ', belum dikerjakan') + '" title="' + esc(q.topic || '') + '">' +
                '<span class="gz-qno' + (d ? ' is-done' : '') + '">' + (i + 1) + '</span>' +
                '<span class="gz-qtxt"><b>' + esc(q.topic || '') + '</b><span>' + esc(qSnippet(q)) + '</span></span>' +
                '<span class="gz-qst' + (d ? ' is-done' : '') + '">' + (d ? GZI.i('check', 14) + ' Dijawab' : 'Belum dijawab') + '</span></button>';
        }

        var m = document.createElement('div');
        m.id = 'gz-qmodal';
        m.setAttribute('data-nolang', '');

        m.innerHTML = '<div class="gz-qback" data-close></div><div class="gz-qpanel" role="dialog" aria-modal="true" aria-label="Daftar Soal">' +
            '<div class="gz-qhead"><div><h3>Daftar Soal</h3><p>' + ok + ' dari ' + n + ' soal terjawab</p></div><button type="button" class="gz-qclose" data-close aria-label="Tutup">' + GZI.i('x', 18) + '</button></div>' +
            '<div class="gz-qlegend"><span><i class="lg-done"></i>Sudah dikerjakan</span><span><i class="lg-todo"></i>Belum dikerjakan</span></div>' +
            '<div class="gz-qlist">' + rows + '</div></div>';

        m.addEventListener('click', function (e) {
            if (e.target.closest('[data-close]')) {
                closeQList();
                return;
            }

            var b = e.target.closest('[data-q]');

            if (b) {
                currentTestIndex = +b.getAttribute('data-q');
                closeQList();
                loadTestQuestionData();
            }
        });

        document.body.appendChild(m);
        document.addEventListener('keydown', qKey, true);

        var cur = m.querySelector('.is-now');

        if (cur)
            cur.scrollIntoView({ block: 'center' });
    }

    function panel() {
        var opt = document.getElementById('answer-options-container');

        if (!opt)
            return;

        var box = document.getElementById('gz-qlist');

        if (!box) {
            box = document.createElement('div');
            box.id = 'gz-qlist';
            box.setAttribute('data-nolang', '');
            box.style.cssText = 'margin-bottom:20px';

            var qb = document.getElementById('question-text-box'), host = qb && qb.parentElement;

            if (host)
                host.insertBefore(box, host.firstElementChild);
            else
                opt.parentElement.parentElement.insertBefore(box, opt.parentElement);

            box.addEventListener('click', function (e) {
                if (e.target.closest('#gz-qopen'))
                    openQList();
            });
        }

        var n = currentTestQuestions.length, ok = 0;

        for (var i = 0; i < n; i++)
            if (done(testUserAnswers[i]))
                ok++;

        box.innerHTML = '<button type="button" id="gz-qopen" class="gz-qopen">' + GZI.i('list', 18) + '<span>Daftar Soal</span><span class="gz-qcount">' + ok + '/' + n + ' terjawab</span></button>';
    }

    var _l = window.loadTestQuestionData;

    window.loadTestQuestionData = function () {
        _l.apply(this, arguments);
        panel();
        persist();
        clarify();
    };

    var _sub = window.submitTest;

    window.submitTest = function () {
        if (testActive && testTimeRemaining > 0) {
            var miss = [];
            currentTestQuestions.forEach(function (_, i) {
                if (!done(testUserAnswers[i]))
                    miss.push(i + 1);
            });

            if (miss.length) {
                alertModal('Belum Bisa Dikumpulkan', 'Masih ada ' + miss.length + ' soal yang belum dijawab (no. ' + miss.slice(0, 12).join(', ') + (miss.length > 12 ? ', ...' : '') + '). Jawab semua soal dulu.', function () {
                    currentTestIndex = miss[0] - 1;
                    loadTestQuestionData();
                });

                return;
            }
        }

        var r = _sub.apply(this, arguments);
        clearSaved();
        return r;
    };

    document.addEventListener('visibilitychange', function () {
        if (!testActive)
            return;

        if (document.hidden)
            away = true;
        else if (away)
            restartTest(T('Kamu berpindah tab atau jendela saat tes berlangsung. Tes diulang dari awal dengan soal baru.', 'You switched tabs or windows during the test. The test restarts with new questions.'));
    });

    function saveQ() {
        try {
            if (quizRun && quizRun.questions && !quizRun.loading)
                localStorage.setItem(QK, JSON.stringify(quizRun));
        }
        catch (e) {
        }
    }

    var _aq2 = window.answerQuizQ;
    window.answerQuizQ = function () {
        _aq2.apply(this, arguments);
        saveQ();
    };

    var _pq2 = window.paintQuiz;

    window.paintQuiz = function () {
        _pq2.apply(this, arguments);
        saveQ();

        var hd = document.getElementById('quiz-head');
    };

    var _rq = window.renderQuiz;

    window.renderQuiz = function () {
        if (!quizRun && !router.params) {
            try {
                var s = JSON.parse(localStorage.getItem(QK));

                if (s && s.questions && s.questions.length)
                    quizRun = s;
            }
            catch (e) {
            }
        }

        return _rq.apply(this, arguments);
    };
    /* ===== H. Label tombol lebih jelas ===== */

    var CL = {
        'Lewati Soal Ini': 'Lewati Soal Ini',
        'Sebelumnya': 'Soal Sebelumnya',
        'Selanjutnya': 'Soal Berikutnya',
        'Selesaikan Tes': 'Kumpulkan Jawaban',
        'Keluar': 'Keluar Akun',
        'Latihan Ulang': 'Ulangi Soal yang Salah',
        'Ulangi Soal': 'Kerjakan Ulang',
        'Soal Baru': 'Ganti dengan Soal Baru',
        'Jadikan Latihan Soal': 'Buat Soal dari Ringkasan',
        'Buka Soal': 'Kerjakan Soal Ringkasan',
        'Buat Ulang': 'Susun Soal Baru',
        'Mulai Tes Diagnostik Baru': 'Mulai Tes Diagnostik (70 menit)',
        'Latihan Soal': 'Latihan Mandiri',
        'Ringkas Dokumen': 'Buat Ringkasan',
        'Kirim Masukan': 'Kirim Saran',
        'Menu Fitur': 'Daftar Menu'
    };

    function clarify() {
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, L = [];

        while ((n = w.nextNode())) {
            var t = n.nodeValue.trim();

            if (CL[t] && n.parentElement && n.parentElement.closest('button') && !n.parentElement.closest('[data-nolang]'))
                L.push(n);
        }

        L.forEach(function (x) {
            var t = x.nodeValue.trim();
            x.nodeValue = x.nodeValue.replace(t, CL[t]);
        });
    }

    var _rv3 = window.renderView;

    window.renderView = function () {
        var r = _rv3.apply(this, arguments);

        if (router.current === 'lesson')
            document.querySelectorAll('[data-nav=modules]').forEach(function (b) {
                b.setAttribute('aria-current', 'page');
            });

        if (router.current === 'modules')
            cards();

        clarify();
        return r;
    };
    /* ===== GEALDO STUDY BOOST: spaced repetition, adaptive difficulty, simulation & formula cards ===== */

    var SRK = 'gealdo_spaced_v1', SIMK = 'gealdo_sim_history_v1';

    function readStore(k) {
        try {
            return JSON.parse(localStorage.getItem(k)) || [];
        }
        catch (e) {
            return [];
        }
    }

    function writeStore(k, v) {
        try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (e) {
        }
    }

    function dueMistakes() {
        var now = Date.now();
        return readStore(SRK).filter(function (x) {
            return x.due <= now;
        });
    }

    function scheduleMistake(q, ok) {
        var a = readStore(SRK), i = a.findIndex(function (x) {
            return x.question === q.question;
        });

        if (ok) {
            if (i >= 0)
                a.splice(i, 1);
        }
        else {
            var old = i >= 0 ? a[i] : {}, step = old.step || 0, days = [1, 3, 7], due = Date.now() + days[Math.min(step, 2)] * 86400000, item = {
                question: q.question,
                topic: q.topic,
                correct: q.correct,
                explanation: q.explanation,
                step: Math.min(step + 1, 3),
                due: due
            };

            if (i >= 0)
                a[i] = item;
            else
                a.push(item);
        }

        writeStore(SRK, a);
    }

    function accuracy(t) {
        var x = appState.stats.accuracyByTopic[t] || { c: 0, t: 0 };
        return x.t ? x.c / x.t : 0.5;
    }

    var _spacedAnswer = window.answerQuizQ;

    window.answerQuizQ = function (i, oi) {
        var r = quizRun, q = r && r.questions && r.questions[i], ok = q && q.options[oi] === q.correct;

        if (q)
            scheduleMistake(q, ok);

        return _spacedAnswer.apply(this, arguments);
    };

    var _bankAdaptive = window.bankQuiz;

    window.bankQuiz = function (subject, topic, n) {
        var qs = _bankAdaptive.apply(this, arguments);

        if (!topic)
            return qs;

        var acc = accuracy(topic), pool = getBank().filter(function (q) {
            return q.subject === subject && normTopic(q.topic) === normTopic(topic) && q.type !== 'double_choice';
        });

        if (acc > .70) {
            var hot = pool.filter(function (q) {
                return q.hots || /hots/i.test(q.label || '') || /hots/i.test(q.question || '');
            });

            if (hot.length)
                qs = shuffle(hot).slice(0, n).map(function (q) {
                    return {
                        topic: q.topic,
                        label: 'HOTS · ' + q.topic,
                        question: q.question,
                        options: q.options.slice(),
                        correct: q.correct,
                        explanation: q.explanation || '',
                        image: q.image || null,
                        answered: null,
                        hots: true
                    };
                });
        }
        else if (acc < .40) {
            var basic = pool.filter(function (q) {
                return !q.hots && !/hots/i.test(q.label || '');
            });

            if (basic.length)
                qs = shuffle(basic).slice(0, n).map(function (q) {
                    return {
                        topic: q.topic,
                        label: 'Dasar · ' + q.topic,
                        question: q.question,
                        options: q.options.slice(),
                        correct: q.correct,
                        explanation: q.explanation || '',
                        image: q.image || null,
                        answered: null
                    };
                });
        }

        return qs;
    };

    var _startSpaced = startQuiz;

    startQuiz = function (p) {
        if (p && p.kind === 'spaced') {
            var due = dueMistakes();
            var all = getBank();

            var qs = due.map(function (m) {
                var q = all.find(function (x) {
                    return x.question === m.question;
                });

                return q ? {
                    topic: q.topic,
                    label: 'Pengulangan berjarak',
                    question: q.question,
                    options: q.options.slice(),
                    correct: q.correct,
                    explanation: q.explanation || m.explanation || '',
                    image: q.image || null,
                    answered: null
                } : null;
            }).filter(Boolean).slice(0, 10);

            quizRun = {
                token: rid('q'),
                kind: 'spaced',
                loading: false,
                questions: qs,
                finished: false,
                back: 'practice',
                backLabel: 'Kembali ke Latihan',
                title: 'Pengulangan Berjarak',
                sub: 'Soal jatuh tempo · jawab benar untuk menuntaskannya',
                n: qs.length
            };

            if (!qs.length)
                quizRun.error = 'Belum ada soal jatuh tempo. Soal yang salah akan dijadwalkan 1, 3, dan 7 hari lagi.';

            return;
        }

        if (p && p.kind === 'simulation') {
            var topics = Array.from(new Set(getBank().filter(function (q) {
                return q.subject === (p.subject || 'Matematika');
            }).map(function (q) {
                return q.topic;
            })));

            var selected = topics.map(function (t) {
                return bankQuiz(p.subject || 'Matematika', t, 2);
            }).flat().slice(0, 20);

            quizRun = {
                token: rid('q'),
                kind: 'simulation',
                loading: false,
                questions: selected,
                finished: false,
                back: 'practice',
                backLabel: 'Kembali ke Latihan',
                title: 'Simulasi TKA Penuh',
                sub: 'Semua topik · komposisi tetap · 20 soal',
                n: selected.length
            };

            return;
        }

        _startSpaced(p);
    };

    var _simResult = window.quizResultHtml;

    if (typeof _simResult === 'function')
        window.quizResultHtml = function () {
            var r = quizRun;

            if (r && r.kind === 'simulation' && r.finished) {
                var total = r.questions.length, score = r.questions.filter(function (q) {
                    return q.options[q.answered] === q.correct;
                }).length, pct = total ? Math.round(score / total * 100) : 0, h = readStore(SIMK);

                h.push({ date: Date.now(), score: score, total: total, pct: pct });
                writeStore(SIMK, h.slice(-30));
                var prev = h.length > 1 ? h[h.length - 2] : null;

                return _simResult.apply(this, arguments).replace('</div></div>', '<p class="text-xs text-slate-500 mt-2">' + (prev ? 'Simulasi sebelumnya: ' + prev.score + '/' + prev.total + ' (' + prev.pct + '%) · perubahan ' + (pct - prev.pct >= 0 ? '+' : '') + (pct - prev.pct) + ' poin' : 'Hasil pertama tersimpan sebagai tolok ukur') + '</p></div></div>');
            }

            return _simResult.apply(this, arguments);
        };
    /* Extend practice landing with quick study actions and due count. */

    var _rp = window.renderPractice;

    window.renderPractice = function (container) {
        _rp.apply(this, arguments);
        var box = container.querySelector('.max-w-4xl');

        if (!box || box.querySelector('#gz-study-actions'))
            return;

        var n = dueMistakes().length;

        box.insertAdjacentHTML('beforeend', '<div id="gz-study-actions" class="mt-6 grid sm:grid-cols-2 gap-3"><button onclick="router.navigate(\'quiz\',{kind:\'spaced\'})" class="p-4 text-left rounded-2xl border border-amber-200 bg-amber-50 hover-lift"><b>' + GZI.i("clock", 16) + ' Pengulangan berjarak</b><span class="block text-xs mt-1">' + n + ' soal jatuh tempo · jadwal 1, 3, 7 hari</span></button><button onclick="router.navigate(\'quiz\',{kind:\'simulation\',subject:\'Matematika\'})" class="p-4 text-left rounded-2xl border border-blue-200 bg-blue-50 hover-lift"><b>' + GZI.i("list", 16) + ' Simulasi TKA penuh</b><span class="block text-xs mt-1">Semua topik, komposisi tetap, 20 soal</span></button></div>');
    };
    /* Formula card drawer sourced from the exact lesson concept summary. */

    var _lessonFormula = window.renderExtra;

    window.renderExtra = function (root) {
        var handled = _lessonFormula.apply(this, arguments);

        if (router.current === 'lesson') {
            var t = router.params && router.params.topic, lesson = ({
                'Bilangan Real': [
                    'Urutan operasi: kurung → pangkat → kali/bagi → tambah/kurang',
                    'Persen: p% dari n = p/100 × n',
                    'a − (−b) = a + b'
                ],
                'Persamaan dan Pertidaksamaan Linear': [
                    'ax + b = c → x = (c − b) ÷ a',
                    'Jika dikali/dibagi bilangan negatif, tanda pertidaksamaan berbalik'
                ],
                'Bentuk Aljabar': ['a(b + c) = ab + ac', '(x + a)(x + b) = x² + (a + b)x + ab'],
                'Fungsi': ['f(x) = ax + b', 'Untuk mencari f(k), ganti x dengan k'],
                'Barisan dan Deret': ['Un = a + (n − 1)b', 'Sn = n/2 × (2a + (n − 1)b)', 'Un geometri = a × r^(n−1)'],
                'Objek Geometri': ['Pythagoras: c² = a² + b²', 'Sudut segitiga = 180°'],
                'Pengukuran': ['Persegi panjang: L = p × l; K = 2(p + l)', 'Lingkaran: L = πr²; K = 2πr', 'Balok: V = p × l × t'],
                'Transformasi Geometri': ['Translasi: (x,y) → (x+a,y+b)', 'Refleksi sumbu Y: (x,y) → (−x,y)', 'Dilatasi: (x,y) → (kx,ky)'],
                'Data': ['Rata-rata = jumlah ÷ banyak data', 'Jangkauan = nilai terbesar − nilai terkecil'],
                'Peluang': ['P(A) = n(A) ÷ n(S)', 'Frekuensi harapan = banyak percobaan × P(A)']
            })[t];

            var ex = document.getElementById('les-ex');

            if (ex && lesson && !document.getElementById('gz-formula')) {
                var card = document.createElement('details');
                card.id = 'gz-formula';
                card.className = 'bg-white rounded-2xl border border-blue-200 p-4';

                card.innerHTML = '<summary class="cursor-pointer font-bold text-blue-800">' + GZI.i("sigma", 16) + ' Kartu Rumus Cepat · ' + esc(t) + '</summary><ul class="mt-3 space-y-2 text-sm">' + lesson.map(function (x) {
                    return '<li class="rounded-xl bg-blue-50 p-3 font-medium">' + esc(x) + '</li>';
                }).join('') + '</ul>';

                ex.parentNode.insertBefore(card, ex);
            }
        }

        return handled;
    };
    /* Add lively exponent/radical/percentage practice items to the existing math bank. */

    try {
        var mg = MG;

        [
            [
                'Bilangan Real',
                function () {
                    var a = randInt(2, 9), b = randInt(2, 8), p = randInt(1, 5), ans = a * a + b - p * 2;

                    return mc('Hitung cepat: ' + a + '² + √' + (b * b) + ' − ' + p + '% dari 200', ans, [a * a - b, a + b, a * a + b + 10], 'Pangkat dulu: ' + a + '² = ' + (a * a) + '. Akar: √' + (b * b) + ' = ' + b + '. Persen: ' + p + '% × 200 = ' + (p * 2) + '. Hasilnya ' + ans + '.');
                }
            ],
            [
                'Bentuk Aljabar',
                function () {
                    var a = randInt(2, 7), b = randInt(2, 9);

                    return mc('Jika x = ' + a + ', berapa nilai x² + √' + (b * b) + '?', a * a + b, [a + b, a * a - b, a * b], 'Substitusi x = ' + a + ': x² = ' + (a * a) + '. Akar = ' + b + ', jadi hasilnya ' + (a * a + b) + '.');
                }
            ],
            [
                'Pengukuran',
                function () {
                    var r = randInt(2, 9);

                    return mc('Luas lingkaran berjari-jari ' + r + ' cm adalah ... (gunakan π = 3,14)', (3.14 * r * r).toFixed(2) + ' cm²', [('' + (2 * 3.14 * r)).slice(0, 5) + ' cm²', (3.14 * r).toFixed(2) + ' cm²', (3.14 * r * r * r).toFixed(2) + ' cm²'], 'L = πr² = 3,14 × ' + r + '² = ' + (3.14 * r * r).toFixed(2) + ' cm².');
                }
            ]
        ].forEach(function (x) {
            if (mg[x[0]])
                mg[x[0]].push(x[1]);
        });
    }
    catch (e) {
        console.warn('bonus questions', e);
    }
})();
