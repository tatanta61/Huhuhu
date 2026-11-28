(function () {
    var $ = function (id) { return document.getElementById(id); };
    /* Admin dikenali dari tiga sumber: (1) pemeriksaan langsung ke server, (2) koleksi admins, (3) daftar ADMIN_ALLOW.
       Yang mengunci data tetap aturan server (firestore.rules); daftar di sini hanya menentukan tampilan menu. */
    window.gzIsAdmin = function (u) {
        u = u || (typeof authUser !== 'undefined' ? authUser : null);
        if (!u) return false;
        if (window.GZ_PROBE === true) return true;
        if (u.uid && (window.ADMIN_UIDS || []).indexOf(u.uid) >= 0) return true;
        if (!u.email) return false;
        var e = String(u.email).trim().toLowerCase();
        if (!u.verified) return false;
        if ((window.GZ_ADMINS || []).indexOf(e) >= 0) return true;
        return (window.ADMIN_ALLOW || []).some(function (a) {
            a = String(a).trim().toLowerCase();
            return a && (a.charAt(0) === '@' ? e.endsWith(a) : e === a);
        });
    };
    window.GZ_ADMINS = [];
    window.GZ_PROBE = null;
    window.GZ_PROBE_CODE = '';

    /* Tombol Admin ditaruh di area kanan navbar (bersama foto profil), bukan di menu tengah,
       supaya tidak pernah tertutup elemen lain. Di drawer juga ada menu Admin. */
    function navSync() {
        var on = gzIsAdmin(), changed = false;
        var oldNav = document.querySelector('header nav [data-nav="admin"]');
        if (oldNav) oldNav.remove();

        var cl = document.querySelector('header .justify-self-end'), b = $('gz-admin-btn');
        if (on && cl && !b) {
            b = document.createElement('button');
            b.id = 'gz-admin-btn'; b.type = 'button'; b.setAttribute('data-nav', 'admin');
            b.setAttribute('aria-label', 'Buka halaman Admin'); b.title = 'Admin';
            b.innerHTML = '<i class="w-4 h-4" data-lucide="shield-check"></i><span class="gz-ab-t">Admin</span>';
            b.addEventListener('click', function () { router.navigate('admin'); });
            cl.insertBefore(b, cl.firstElementChild);
            if (router.current === 'admin') b.setAttribute('aria-current', 'page');
            changed = true;
        }
        if (!on && b) b.remove();

        var signed = typeof authUser !== 'undefined' && authUser, lb = $('gz-login-btn');
        var sb = $('gz-settings-btn');
        if (cl && !sb) {
            sb = document.createElement('button');
            sb.id = 'gz-settings-btn'; sb.type = 'button'; sb.setAttribute('data-nav', 'settings'); sb.title = 'Pengaturan';
            sb.setAttribute('aria-label', 'Buka Pengaturan');
            sb.innerHTML = '<i class="w-4 h-4" data-lucide="settings"></i>';
            sb.addEventListener('click', function () { router.navigate('settings'); });
            cl.appendChild(sb);
            if (router.current === 'settings') sb.setAttribute('aria-current', 'page');
            changed = true;
        }

        if (!signed && cl && !lb) {
            lb = document.createElement('button');
            lb.id = 'gz-login-btn'; lb.type = 'button'; lb.title = 'Masuk dengan Google';
            lb.style.cssText = 'display:inline-flex;align-items:center;height:34px;padding:0 12px;border-radius:9999px;background:#fff;border:1px solid #d2d5da;color:#282b31;font-size:12px;font-weight:700;white-space:nowrap;flex:0 0 auto;cursor:pointer';
            lb.textContent = 'Masuk Google';
            lb.addEventListener('click', function () { if (window.doSignIn) doSignIn(); });
            cl.insertBefore(lb, cl.firstElementChild);
        }
        if (signed && lb) lb.remove();

        var dr = document.querySelector('#drawer-content [data-nav="settings"]') || document.querySelector('#drawer-content [data-nav="feedback"]'), dex = document.querySelector('#drawer-content [data-nav="admin"]');
        if (on && dr && !dex) {
            var d = dr.cloneNode(true); d.setAttribute('data-nav', 'admin'); d.removeAttribute('aria-current'); d.setAttribute('onclick', "drawerNavigate('admin')");
            d.innerHTML = '<i class="w-4 h-4" data-lucide="shield-check"></i><span>Admin</span>'; dr.parentNode.insertBefore(d, dr);
            changed = true;
        }
        if (!on && dex) dex.remove();
        if (changed) icons();
    }

    /* cek apakah email yang login terdaftar sebagai admin tambahan (koleksi admins) */
    function checkMyAdmin(be, u) {
        window.GZ_ADMINS = []; window.GZ_PROBE = null; window.GZ_PROBE_CODE = ''; window.GZ_ADMINDOC = '';
        if (!u) return Promise.resolve();
        var jobs = [];
        if (be.probeAdmin) jobs.push(be.probeAdmin().then(function (r) { window.GZ_PROBE = r.ok ? true : null; window.GZ_PROBE_CODE = r.code || ''; }).catch(function () { }));
        if (be.isAdminDoc && u.email) jobs.push(be.isAdminDoc(u.email).then(function (ok) { window.GZ_ADMINDOC = ok ? 'ada' : 'tidak ada'; if (ok) window.GZ_ADMINS = [String(u.email).trim().toLowerCase()]; }).catch(function (e) { window.GZ_ADMINDOC = 'gagal dibaca: ' + ((e && (e.code || e.message)) || e); }));
        return Promise.all(jobs);
    }

    /* kirim data login ke server + muat soal buatan admin untuk semua pengguna */
    Backend.get().then(function (be) {
        if (be.onAuth) be.onAuth(function (u) {
            if (u && be.upsertUser) be.upsertUser(Object.assign({}, u, { nickname: (appState.user && appState.user.nickname) || '', subject: (appState.user && appState.user.subject) || '' })).catch(function (e) { console.warn('upsertUser', e); });
            if (u && be.ensureShortId) be.ensureShortId(u, function (i) { return gzMakeId(u.email, i); }, function () { return be.loadIdConfig ? be.loadIdConfig(u.email).then(function (c) { gzApplyIdConfig(c, u.email); }) : null; }).then(function (id) {
                if (!id) return;
                window.GZ_SHORTID = { uid: u.uid, id: id };
                if (authUser && authUser.uid === u.uid) authUser.shortId = id;
                if (router.current === 'settings') renderView();
            }).catch(function (e) { console.warn('shortId', e); });
            checkMyAdmin(be, u).then(function () { window.GZ_ADMIN_READY = true; setTimeout(function () { navSync(); if (router.current === 'admin') renderView(); }, 50); });
        });
        setInterval(function () { if (!document.hidden) navSync(); }, 2500); setTimeout(function () { window.GZ_ADMIN_READY = true; navSync(); }, 5000);
        if (be.listQuestions && window.gzSetRemote) be.listQuestions().then(window.gzSetRemote).catch(function () { });
    });

    var tab = 'users', D = { users: [], scores: {}, qs: [], admins: [], fb: [], fbLoaded: false, fbErr: '', idDomains: [], idCustom: [], idLoaded: false, idErr: '' }, exv = '', editId = null, loading = false, err = '', q = '';
    var fmt = function (ms) { return ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'; };

    function load(root) {
        loading = true; err = ''; D.fbLoaded = false; D.idLoaded = false;
        Backend.get().then(function (be) {
            if (!be.listUsers) throw new Error('Mode demo: Firebase belum aktif.');
            return Promise.all([be.listUsers(), be.listScores(), be.listQuestions(), be.listAdmins ? be.listAdmins().catch(function () { return null; }) : null, be.listAdminUids ? be.listAdminUids().catch(function () { return null; }) : null]);
        }).then(function (r) {
            D.users = r[0]; D.scores = {}; D.board = {}; r[1].forEach(function (x) { D.scores[x.id] = x.score || 0; D.board[x.id] = x; });
            /* samakan dengan papan skor: siapa pun yang ada di papan skor ikut tampil, walau dokumen akunnya belum ada */
            var have = {}; D.users.forEach(function (u) { have[u.id] = 1; var bb = D.board[u.id]; if (bb) { if (bb.photo && !u.photo) u.photo = bb.photo; if (!u.name && bb.name) u.name = bb.name; } });
            r[1].forEach(function (x) { if (!have[x.id]) D.users.push({ id: x.id, name: x.name || '(tanpa nama)', email: '', photo: x.photo || '', nickname: '', shortId: '', lastLogin: 0, noDoc: true }); }); D.qs = r[2]; D.admins = r[3] || []; D.adminUids = r[4] || []; D.adminsErr = r[3] === null || r[4] === null;
            if (window.gzSetRemote) gzSetRemote(D.qs);
        }).catch(function (e) { err = e.code === 'permission-denied' ? 'Server menolak akses. Email yang dibaca server: ' + ((authUser && authUser.email) || '-') + '. Buka Firebase Console > Firestore > Rules, tempel isi firestore.rules terbaru (email pemilik harus programmerterkeren@gmail.com), klik Publish, lalu muat ulang halaman.' : (e.message || 'Gagal memuat data.'); })
            .then(function () { loading = false; if (router.current === 'admin') { paint(root); lazyLoad(root); } });
    }

    /* data tab Saran dan ID dimuat saat dibuka saja, supaya hemat kuota baca Firebase */
    function lazyLoad(root) {
        var done = function () { if (router.current === 'admin') paint(root); };
        if (tab === 'fb' && !D.fbLoaded) {
            D.fbErr = '';
            Backend.get().then(function (be) { return be.listFeedback(); }).then(function (r) { D.fb = r; D.fbLoaded = true; }).catch(function (e) { D.fbErr = e.code || e.message || 'gagal'; }).then(done);
        }
        if (tab === 'ids' && !D.idLoaded) {
            D.idErr = '';
            Backend.get().then(function (be) { return Promise.all([be.listIdDomains(), be.listIdCustom()]); }).then(function (r) { D.idDomains = r[0]; D.idCustom = r[1]; D.idLoaded = true; }).catch(function (e) { D.idErr = e.code || e.message || 'gagal'; }).then(done);
        }
    }

    function paint(root) {
        var tot = Object.keys(D.scores).reduce(function (a, k) { return a + D.scores[k]; }, 0);
        var card = function (l, v) { return '<div class="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 min-w-0"><p class="text-xs text-slate-500 truncate">' + l + '</p><p class="text-xl sm:text-2xl font-bold text-slate-900 mt-1">' + v + '</p></div>'; };
        var tb = function (id, l) { return '<button data-act="tab" data-id="' + id + '" class="gz-tab' + (tab === id ? ' on' : '') + '">' + l + '</button>'; };
        var body = err ? '<p class="p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">' + esc(err) + '</p>' : loading ? '<p class="text-sm text-slate-500">Memuat data...</p>' : tab === 'users' ? usersHtml() : tab === 'admins' ? adminsHtml() : tab === 'ids' ? idsHtml() : tab === 'fb' ? fbHtml() : (tab === 'blokir' || tab === 'pesan') && window.GZAX ? GZAX.html(tab) : questionsHtml();
        root.innerHTML = '<div class="flex-1 bg-slate-50 py-6 sm:py-8 px-3 sm:px-4 animate-fade-in" data-nolang><div class="gz-adm max-w-5xl 2xl:max-w-7xl mx-auto space-y-4"><div class="flex items-center justify-between gap-3"><h1 class="text-2xl font-bold text-slate-900">Admin</h1><button data-act="reload" class="gz-abtn">Muat ulang</button></div><div class="gz-tabs">' + tb('users', 'Pengguna') + tb('qs', 'Soal') + tb('admins', 'Admin') + tb('ids', 'ID') + tb('fb', 'Saran') + (window.GZAX ? GZAX.tabs.map(function (t) { return tb(t[0], t[1]); }).join('') : '') + '</div>' +
            '<div class="grid grid-cols-3 gap-2 sm:gap-3">' + card('Pengguna', D.users.length) + card('Total poin', tot) + card('Soal buatan', D.qs.length) + '</div>' + body + '</div></div>';
        icons();
    }

    function usersHtml() {
        var s = q.toLowerCase();
        var rows = D.users.map(function (u) { u.pts = D.scores[u.id] || 0; return u; }).filter(function (u) { return !s || (u.name + ' ' + u.email + ' ' + (u.nickname || '') + ' ' + (u.shortId || '')).toLowerCase().indexOf(s) >= 0; }).sort(function (a, b) { return b.pts - a.pts; });
        var nodoc = D.users.filter(function (u) { return u.noDoc; }).length;
        var note = nodoc ? '<p class="p-3 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200">' + nodoc + ' pengguna belum punya data akun (terisi setelah mereka login lagi).</p>' : '';
        var card = function (u) {
            return '<div class="gz-ucard" data-act="uview" data-id="' + esc(u.id) + '" title="Klik untuk melihat progres belajar"><div class="gz-uhead">' + avatarHtml(u.name, u.photo, 'w-12 h-12') +
                '<div class="min-w-0 flex-1"><p class="gz-uname">' + esc(u.nickname || (u.email || '').split('@')[0] || u.name) + '</p><p class="gz-usub">' + esc(u.name) + '</p></div>' +
                '<div class="gz-upts"><b>' + u.pts + '</b><span>poin</span></div></div>' +
                '<dl class="gz-ukv"><div><dt>Email</dt><dd>' + esc(u.email || '-') + '</dd></div>' +
                '<div><dt>ID akun</dt><dd><b class="select-all">' + esc(u.shortId || '-') + '</b>' + (u.shortId ? ' <button type="button" data-act="copyid" data-v="' + esc(u.shortId) + '" class="gz-link">Salin</button>' : '') + '</dd></div>' +
                '<div><dt>UID teknis</dt><dd class="gz-mono select-all">' + esc(u.id) + '</dd></div>' +
                '<div><dt>Login terakhir</dt><dd>' + fmt(u.lastLogin) + '</dd></div></dl>' +
                '<div class="gz-uact"><button data-act="uview" data-id="' + esc(u.id) + '" class="gz-abtn">Lihat progres</button><button data-act="setid" data-id="' + esc(u.id) + '" class="gz-abtn">Ganti ID</button><button data-act="delscore" data-id="' + esc(u.id) + '" class="gz-abtn gz-red">Hapus skor</button></div></div>';
        };
        return '<div class="flex flex-wrap gap-2"><input id="ad-q" value="' + esc(q) + '" placeholder="Cari nama, email, atau ID akun" class="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 py-2.5 text-sm" style="min-width:min(100%,220px)"><button data-act="csv" class="gz-abtn">Unduh CSV</button></div>' + note +
            (rows.length ? '<div class="gz-ugrid">' + rows.map(card).join('') + '</div>' : '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Belum ada pengguna yang cocok.</div>');
    }

    function adminsHtml() {
        var owners = (window.ADMIN_ALLOW || []).map(function (x) { return String(x).toLowerCase(); });
        var rows = owners.map(function (m) { return { email: m, owner: true }; }).concat(D.admins.filter(function (a) { return owners.indexOf(a.id) < 0; }).map(function (a) { return { email: a.id, by: a.addedBy }; })).concat((D.adminUids || []).map(function (a) { return { email: a.shortId || a.id, by: a.addedBy, uidDoc: a.id }; }));
        var note = D.adminsErr ? '<p class="p-3 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200">Daftar admin tambahan belum bisa dimuat. Publikasikan firestore.rules terbaru di Firebase Console (tab Rules), lalu klik Muat ulang.</p>' : '';
        return '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"><h2 class="font-bold text-slate-900">Tambah admin</h2>' +
            '<div class="flex flex-col sm:flex-row gap-2"><input id="ad-email" type="text" autocapitalize="off" autocomplete="off" placeholder="ID akun (777JAYA@2903uid) atau email" class="flex-1 min-w-0 border border-slate-300 rounded-lg px-3 py-2 text-sm"><button data-act="addadmin" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Tambah</button></div>' +
            '<p class="text-xs text-slate-500">Tempel ID akun atau email orangnya. Orang itu harus pernah login.</p></div>' + note +
            '<div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">' + rows.map(function (a) {
                return '<div class="p-4 flex items-center gap-3"><div class="min-w-0 flex-1"><p class="text-sm font-semibold text-slate-900 truncate">' + esc(a.email) + '</p><p class="text-xs text-slate-500">' + (a.owner ? 'Pemilik (tetap)' : 'Ditambahkan oleh ' + esc(a.by || '-')) + '</p></div>' + (a.owner ? '' : '<button data-act="' + (a.uidDoc ? 'deladminuid' : 'deladmin') + '" data-id="' + esc(a.uidDoc || a.email) + '" data-label="' + esc(a.email) + '" class="text-xs text-red-600 font-semibold">Hapus</button>') + '</div>';
            }).join('') + '</div>';
    }

    function questionsHtml() {
        var e = D.qs.filter(function (x) { return x.id === editId; })[0] || { options: [], correct: '' }, o = e.options || [];
        var inp = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm', ci = Math.max(0, o.indexOf(e.correct));
        var form = '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"><h2 class="font-bold text-slate-900">' + (editId ? 'Ubah soal' : 'Tambah soal') + '</h2>' +
            '<select id="qf-topic" class="' + inp + '">' + mathTopics.map(function (t) { return '<option' + (t === e.topic ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
            '<textarea id="qf-q" rows="3" class="' + inp + '" placeholder="Teks soal">' + esc(e.question || '') + '</textarea>' +
            '<input id="qf-img" class="' + inp + '" placeholder="Link gambar (https://... atau /soal/gambar.png), boleh kosong" value="' + esc(e.image || '') + '"><input id="qf-ifile" type="file" accept="image/*,.svg" class="text-xs block"><div id="qf-prev"></div>' +
            [0, 1, 2, 3].map(function (i) { return '<div class="flex items-center gap-2"><input type="radio" name="qf-c" value="' + i + '"' + (i === ci ? ' checked' : '') + '><span class="font-bold text-sm w-4">' + 'ABCD'[i] + '</span><input class="qf-o ' + inp + '" placeholder="Pilihan ' + 'ABCD'[i] + ' (teks, atau tombol Gambar)" value="' + esc(o[i] || '') + '"><label class="text-[11px] text-blue-700 font-semibold cursor-pointer whitespace-nowrap border border-slate-300 rounded-lg px-2 py-1.5">Gambar<input type="file" accept="image/*,.svg" class="hidden qf-of" data-i="' + i + '"></label></div>'; }).join('') +
            '<textarea id="qf-x" rows="4" class="' + inp + '" placeholder="Pembahasan teks: tulis satu langkah per baris (wajib bila memakai gambar/SVG pembahasan)">' + esc(e.explanation || '') + '</textarea>' +
            '<div class="rounded-xl border border-dashed border-slate-300 p-3 space-y-2"><p class="text-xs font-semibold text-slate-700">Gambar atau SVG untuk pembahasan (opsional)</p><p class="text-[11px] text-slate-500">Unggah gambar atau .svg, atau tempel kode SVG.</p>' +
            '<input id="qf-xfile" type="file" accept="image/*,.svg" class="text-xs block">' +
            '<textarea id="qf-xsvg" rows="3" class="' + inp + ' font-mono text-xs" placeholder="Atau tempel kode SVG di sini"></textarea>' +
            '<input id="qf-xurl" class="' + inp + '" placeholder="Atau link gambar / video (https://..., .mp4, YouTube)" value="' + esc(/^video:/.test(exv) ? exv.slice(6) : (/^https:|^\//.test(exv) ? exv : '')) + '">' +
            '<div id="qf-xprev">' + (/^video:/.test(exv) ? '<p class="text-xs text-slate-600">Video pembahasan: ' + esc(exv.slice(6)) + '</p>' : safeUrl(exv) ? '<img src="' + safeUrl(exv) + '" alt="" class="max-h-40 rounded-lg border border-slate-200 bg-white">' : '') + '</div>' +
            '<button type="button" data-act="xclear" class="text-xs text-red-600 font-semibold">Hapus gambar pembahasan</button></div>' +
            '<div class="flex gap-2"><button data-act="saveq" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Simpan soal</button>' + (editId ? '<button data-act="cancelq" class="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">Batal</button>' : '') + '</div></div>';
        var list = D.qs.map(function (x) {
            var im = safeUrl(x.image);
            return '<div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3"><div class="min-w-0 flex-1"><span class="text-[11px] font-bold text-blue-700">' + esc(x.topic) + '</span><p class="text-sm text-slate-800 mt-1 break-words">' + esc(x.question) + '</p><p class="text-xs text-emerald-700 mt-1">Kunci: ' + esc(x.correct) + '</p></div>' + (im ? '<img src="' + im + '" alt="" class="h-14 rounded-lg border border-slate-200" onerror="this.style.display=\'none\'">' : '') + (x.explainImage ? '<span class="text-[10px] font-bold text-violet-700 self-start">Pembahasan bergambar</span>' : '') +
                '<div class="flex sm:flex-col gap-4 sm:gap-1 text-sm sm:text-xs font-semibold"><button data-act="editq" data-id="' + esc(x.id) + '" class="text-blue-600">Ubah</button><button data-act="delq" data-id="' + esc(x.id) + '" class="text-red-600">Hapus</button></div></div>';
        }).join('') || '<p class="text-sm text-slate-500">Belum ada soal buatan.</p>';
        var jsonPanel = '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-2"><h2 class="font-bold text-slate-900">Bank soal JSON</h2><p class="text-xs text-slate-500">Format: tipe, soal, gambar, pilihan (teks atau gambar), jawaban, pembahasan, media_pembahasan. Unduh untuk disimpan sebagai data/soal.json di situs, atau impor file JSON untuk menambah banyak soal sekaligus.</p><div class="flex flex-wrap gap-2"><button data-act="expjson" class="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">Unduh soal.json</button><button data-act="impjson" class="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg">Impor JSON</button><input id="qf-jfile" type="file" accept="application/json,.json" class="hidden"></div></div>';
        return jsonPanel + form + '<div class="space-y-3">' + list + '</div>';
    }

    function fbHtml() {
        if (D.fbErr) return '<p class="p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">Saran belum bisa dimuat: ' + esc(D.fbErr) + '</p>';
        if (!D.fbLoaded) return '<p class="text-sm text-slate-500">Memuat saran...</p>';
        if (!D.fb.length) return '<p class="text-sm text-slate-500">Belum ada saran.</p>';
        return '<div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">' + D.fb.map(function (f) {
            return '<div class="p-4 flex gap-3"><div class="min-w-0 flex-1"><p class="text-sm font-semibold text-slate-900">' + esc(f.name || '-') + ' <span class="text-[11px] font-bold text-blue-700">' + esc(f.category || '') + '</span></p><p class="text-sm text-slate-700 mt-1 break-words whitespace-pre-line">' + esc(f.text || '') + '</p><p class="text-xs text-slate-400 mt-1">' + fmt(f.createdAt) + ' · ' + ((f.helpful || []).length) + ' menilai berguna</p></div><button data-act="delfb" data-id="' + esc(f.id) + '" class="text-xs text-red-600 font-semibold self-start">Hapus</button></div>';
        }).join('') + '</div>';
    }

    function idsHtml() {
        if (D.idErr) return '<p class="p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">Pengaturan ID belum bisa dimuat: ' + esc(D.idErr) + '. Pastikan firestore.rules terbaru sudah dipublikasikan.</p>';
        if (!D.idLoaded) return '<p class="text-sm text-slate-500">Memuat pengaturan ID...</p>';
        var inp = 'border border-slate-300 rounded-lg px-3 py-2 text-sm min-w-0';
        var doms = '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"><h2 class="font-bold text-slate-900">Domain email dengan ID khusus</h2>' +
            '<p class="text-xs text-slate-500">Bawaan: <b>smp.belajar.id</b> mendapat ID cantik berakhiran <b>@3003uid</b>. Email lain mendapat ID acak berakhiran <b>@2903uid</b>. Tambahkan domain lain di sini.</p>' +
            '<div class="flex flex-col sm:flex-row gap-2"><input id="id-dom" placeholder="domain, mis. sma.belajar.id" autocapitalize="off" class="flex-1 ' + inp + '"><input id="id-suf" placeholder="4 angka akhiran, mis. 3103" inputmode="numeric" maxlength="4" class="sm:w-48 ' + inp + '"><label class="flex items-center gap-2 text-sm text-slate-700"><input id="id-pty" type="checkbox" checked> ID cantik</label><button data-act="addidom" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Simpan</button></div>' +
            (D.idDomains.length ? '<div class="divide-y divide-slate-100">' + D.idDomains.map(function (d) { return '<div class="py-2 flex items-center gap-3 text-sm"><span class="flex-1 min-w-0 truncate"><b>@' + esc(d.id) + '</b> · @' + esc(d.suffix) + 'uid · ' + (d.pretty ? 'cantik' : 'acak') + '</span><button data-act="delidom" data-id="' + esc(d.id) + '" class="text-xs text-red-600 font-semibold">Hapus</button></div>'; }).join('') + '</div>' : '<p class="text-xs text-slate-400">Belum ada domain tambahan.</p>') + '</div>';
        var cus = '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"><h2 class="font-bold text-slate-900">ID khusus untuk email tertentu</h2>' +
            '<p class="text-xs text-slate-500">3 angka + 4 huruf (mis. 777JAYA), untuk yang belum punya ID.</p>' +
            '<div class="flex flex-col sm:flex-row gap-2"><input id="id-cem" placeholder="email@domain" autocapitalize="off" class="flex-1 ' + inp + '"><input id="id-cco" placeholder="777JAYA" maxlength="7" autocapitalize="characters" class="sm:w-40 ' + inp + '"><button data-act="addidcus" class="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Simpan</button></div>' +
            (D.idCustom.length ? '<div class="divide-y divide-slate-100">' + D.idCustom.map(function (d) { return '<div class="py-2 flex items-center gap-3 text-sm"><span class="flex-1 min-w-0 truncate"><b>' + esc(d.id) + '</b> → ' + esc(d.code) + '</span><button data-act="delidcus" data-id="' + esc(d.id) + '" class="text-xs text-red-600 font-semibold">Hapus</button></div>'; }).join('') + '</div>' : '<p class="text-xs text-slate-400">Belum ada ID khusus.</p>') + '</div>';
        return '<div class="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-sm text-blue-900">Semua ID berbentuk <b>3 angka + 4 huruf + @2903uid</b>. Ganti ID per orang lewat tab Pengguna.</div>' + cus;
    }

    function csv() {
        var r = [['Username', 'Nama', 'Email', 'ID akun', 'UID teknis', 'Poin', 'Login terakhir']].concat(D.users.map(function (u) { return [u.nickname || '', u.name || '', u.email || '', u.shortId || '', u.id || '', D.scores[u.id] || 0, fmt(u.lastLogin)]; }));
        var t = r.map(function (c) { return c.map(function (v) { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = 'pengguna-gealdo.csv'; a.click();
    }

    /* ===== unggah gambar / SVG dari halaman admin (disimpan sebagai data di dokumen soal) ===== */
    function svgToData(t) {
        t = String(t || '').trim();
        if (!/^(<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(t)) throw new Error('Kode SVG harus diawali <svg ...>');
        t = t.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/<\?xml[\s\S]*?\?>/i, '');
        if (!/xmlns\s*=/.test(t.slice(0, 400))) t = t.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(t).replace(/'/g, '%27');
    }
    function fileToData(file, maxSide) {
        return new Promise(function (res, rej) {
            if (!file) return rej(new Error('Tidak ada file.'));
            var fr = new FileReader(); fr.onerror = function () { rej(new Error('File tidak bisa dibaca.')); };
            if (/svg/i.test(file.type) || /\.svg$/i.test(file.name)) { fr.onload = function () { try { res(svgToData(String(fr.result))); } catch (e) { rej(e); } }; fr.readAsText(file); return; }
            fr.onload = function () {
                var im = new Image(); im.onerror = function () { rej(new Error('Gambar tidak bisa dibaca.')); };
                im.onload = function () {
                    var k = Math.min(1, maxSide / Math.max(im.width, im.height)), c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
                    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
                    res(c.toDataURL('image/jpeg', 0.8));
                };
                im.src = fr.result;
            };
            fr.readAsDataURL(file);
        });
    }
    function showXPrev() { var el = $('qf-xprev'); if (el) el.innerHTML = /^video:/.test(exv) ? '<p class="text-xs text-slate-600">Video pembahasan: ' + esc(exv.slice(6)) + '</p>' : safeUrl(exv) ? '<img src="' + safeUrl(exv) + '" alt="" class="max-h-40 rounded-lg border border-slate-200 bg-white">' : (exv ? '<p class="text-xs text-red-600">Gambar terlalu besar atau formatnya tidak diterima.</p>' : ''); }
    function showQPrev() { var el = $('qf-prev'), u = safeUrl($('qf-img').value); if (el) el.innerHTML = u ? '<img src="' + u + '" alt="" class="max-h-32 rounded-lg border border-slate-200 bg-white">' : ''; }

    function saveQ(root) {
        var opts = [].map.call(document.querySelectorAll('.qf-o'), function (i) { return i.value.trim(); });
        var ci = Number((document.querySelector('input[name="qf-c"]:checked') || {}).value || 0), text = $('qf-q').value.trim(), img = $('qf-img').value.trim();
        if (!text) return toast('Isi teks soal dulu.', 'warn');
        if (opts.filter(Boolean).length < 2 || !opts[ci]) return toast('Isi minimal dua pilihan dan pastikan jawaban benar tidak kosong.', 'warn');
        if (exv && !$('qf-x').value.trim()) return toast('Isi pembahasan teks juga, jangan hanya gambar atau SVG.', 'warn');
        if (img && !safeUrl(img)) return toast('Link gambar harus diawali https:// atau /.', 'warn');
        if (exv && !safeUrl(exv)) return toast('Gambar pembahasan terlalu besar atau formatnya tidak diterima.', 'warn');
        if ((img.length + exv.length) > 900000) return toast('Gambar soal + gambar pembahasan terlalu besar (maks sekitar 900 KB). Perkecil salah satunya.', 'warn');
        var data = { topic: $('qf-topic').value, question: text, image: img, explainImage: exv, options: opts.filter(Boolean), correct: opts[ci], explanation: $('qf-x').value.trim(), createdBy: authUser.uid };
        Backend.get().then(function (be) { return be.saveQuestion(data, editId); }).then(function () { toast('Soal tersimpan.', 'success'); editId = null; exv = ''; load(root); }).catch(function (e) { toast('Gagal menyimpan: ' + (e.code || e.message), 'error'); });
    }

    function importJson(file, root) {
        var fr = new FileReader();
        fr.onload = function () {
            var data; try { data = JSON.parse(fr.result); } catch (x) { return toast('File bukan JSON yang valid.', 'warn'); }
            var list = window.gzLegacyFromJson(data.soal || data);
            if (!list.length) return toast('Tidak ada soal valid di file ini.', 'warn');
            Backend.get().then(function (be) { var p = Promise.resolve(); list.forEach(function (q) { q.createdBy = authUser.uid; delete q.id; p = p.then(function () { return be.saveQuestion(q, null); }); }); return p; })
                .then(function () { toast(list.length + ' soal diimpor.', 'success'); load(root); })
                .catch(function (e) { toast('Gagal impor: ' + (e.code || e.message), 'error'); });
        };
        fr.readAsText(file);
    }

    function bind(root) {
        if (root._gzAdm) return; root._gzAdm = true;
        root.addEventListener('input', function (e) {
            if (e.target.id === 'ad-q') { q = e.target.value; var p = e.target.selectionStart, x = $('ad-q'); paint(root); x = $('ad-q'); if (x) { x.focus(); x.setSelectionRange(p, p); } }
            if (e.target.id === 'qf-img') { var u = safeUrl(e.target.value); $('qf-prev').innerHTML = u ? '<img src="' + u + '" alt="" class="max-h-32 rounded-lg border border-slate-200" onerror="this.style.display=\'none\'">' : ''; }
        });
        root.addEventListener('input', function (e) {
            if (e.target.id === 'qf-xsvg') { var v = e.target.value.trim(); if (!v) return; try { exv = svgToData(v); } catch (x) { exv = ''; } showXPrev(); }
            if (e.target.id === 'qf-xurl') { var xv = e.target.value.trim(); exv = /^https:/.test(xv) && (/\.(mp4|webm)(\?|$)/i.test(xv) || /youtu/i.test(xv)) ? 'video:' + xv : xv; showXPrev(); }
        });
        root.addEventListener('change', function (e) {
            var t = e.target;
            if (t.id === 'qf-jfile' && t.files && t.files[0]) { importJson(t.files[0], root); t.value = ''; return; }
            if (t.classList && t.classList.contains('qf-of') && t.files && t.files[0]) { var ix = Number(t.getAttribute('data-i')); fileToData(t.files[0], 360).then(function (d) { var os = document.querySelectorAll('.qf-o'); if (os[ix]) os[ix].value = '[img]' + d; }).catch(function (x) { toast(x.message, 'warn'); }); return; }
            if (t.id === 'qf-xfile' && t.files && t.files[0]) fileToData(t.files[0], 900).then(function (d) { exv = d; showXPrev(); if (!safeUrl(d)) toast('Gambar terlalu besar. Pakai gambar yang lebih kecil.', 'warn'); }).catch(function (x) { toast(x.message, 'warn'); });
            if (t.id === 'qf-ifile' && t.files && t.files[0]) fileToData(t.files[0], 800).then(function (d) { $('qf-img').value = d; showQPrev(); if (!safeUrl(d)) toast('Gambar terlalu besar. Pakai gambar yang lebih kecil.', 'warn'); }).catch(function (x) { toast(x.message, 'warn'); });
        });
        root.addEventListener('click', function (e) {
            var b = e.target.closest('[data-act]'); if (!b || router.current !== 'admin') return;
            var a = b.dataset.act, id = b.dataset.id;
            if (a === 'tab') { tab = id; paint(root); lazyLoad(root); }
            else if (a === 'reload') load(root);
            else if (a === 'uview') { var uv = D.users.filter(function (x) { return x.id === id; })[0] || { id: id }; if (window.GZX && GZX.adminOpen) GZX.adminOpen(Object.assign({}, uv, { pts: D.scores[id] || 0 })); }
            else if (a === 'csv') csv();
            else if (a === 'saveq') saveQ(root);
            else if (a === 'cancelq') { editId = null; exv = ''; paint(root); }
            else if (a === 'expjson') { window.gzDownloadJson(D.qs); }
            else if (a === 'impjson') { $('qf-jfile').click(); }
            else if (a === 'editq') { editId = id; exv = (D.qs.filter(function (x) { return x.id === id; })[0] || {}).explainImage || ''; paint(root); window.scrollTo(0, 0); }
            else if (a === 'xclear') { exv = ''; ['qf-xsvg', 'qf-xurl', 'qf-xfile'].forEach(function (k) { if ($(k)) $(k).value = ''; }); showXPrev(); }
            else if (a === 'delfb') confirmModal('Hapus saran?', 'Saran ini dihapus untuk semua pengguna.', function () { Backend.get().then(function (be) { return be.removeFeedback(id); }).then(function () { D.fb = D.fb.filter(function (f) { return f.id !== id; }); toast('Saran dihapus.', 'success'); paint(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
            else if (a === 'addidom') {
                var dm = ($('id-dom').value || '').trim().toLowerCase().replace(/^@/, ''), sf = ($('id-suf').value || '').trim();
                if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(dm)) return toast('Domain tidak valid, contoh: sma.belajar.id', 'warn');
                if (!/^\d{4}$/.test(sf) || sf === '2903') return toast('Akhiran harus 4 angka dan bukan 2903.', 'warn');
                Backend.get().then(function (be) { return be.saveIdDomain(dm, sf, $('id-pty').checked); }).then(function () { toast('Domain disimpan.', 'success'); D.idLoaded = false; paint(root); lazyLoad(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
            }
            else if (a === 'delidom') confirmModal('Hapus domain?', '@' + id + ' kembali memakai ID acak untuk pendaftar baru. ID yang sudah dibuat tidak berubah.', function () { Backend.get().then(function (be) { return be.removeIdDomain(id); }).then(function () { D.idLoaded = false; paint(root); lazyLoad(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
            else if (a === 'addidcus') {
                var ce = ($('id-cem').value || '').trim().toLowerCase(), cc = ($('id-cco').value || '').trim().toUpperCase();
                if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(ce)) return toast('Email tidak valid.', 'warn');
                if (!/^\d{3}[A-Z]{4}$/.test(cc)) return toast('Kode harus 3 angka lalu 4 huruf, contoh 777JAYA.', 'warn');
                Backend.get().then(function (be) { return be.saveIdCustom(ce, cc); }).then(function () { toast('ID khusus disimpan.', 'success'); D.idLoaded = false; paint(root); lazyLoad(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
            }
            else if (a === 'delidcus') Backend.get().then(function (be) { return be.removeIdCustom(id); }).then(function () { D.idLoaded = false; paint(root); lazyLoad(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
            else if (a === 'setid') {
                var u0 = D.users.filter(function (x) { return x.id === id; })[0] || {}, cur = u0.shortId || '';
                var nv = window.prompt('ID akun baru untuk ' + (u0.nickname || u0.name || id) + '\nFormat: 3 angka + 4 huruf + akhiran, contoh 777JAYA@2903uid', cur);
                if (!nv) return;
                var mm = /^(\d{3})([A-Za-z]{4})@(\d{4})uid$/i.exec(nv.replace(/\s/g, ''));
                if (!mm) return toast('Format ID tidak valid. Contoh: 777JAYA@2903uid', 'warn');
                var nid = mm[1] + mm[2].toUpperCase() + '@' + mm[3] + 'uid';
                Backend.get().then(function (be) { return be.setUserShortId(id, nid, cur, { name: u0.name && u0.name !== '(tanpa nama)' ? u0.name : '', photo: u0.photo || '', email: u0.email || '' }); }).then(function () { toast('ID diganti menjadi ' + nid, 'success'); load(root); }).catch(function (x) { toast(x.code === 'permission-denied' ? 'Ditolak: ID sudah dipakai orang lain atau akhirannya belum diizinkan server.' : 'Gagal: ' + (x.code || x.message), 'error'); });
            }
            else if (a === 'addadmin') {
                var raw = ($('ad-email').value || '').replace(/\s/g, ''), em = raw.toLowerCase(), mid = /^(\d{3})([A-Za-z]{4})@(2903|3003)uid$/i.exec(raw);
                if (mid) {
                    var sid = mid[1] + mid[2].toUpperCase() + '@' + mid[3] + 'uid';
                    Backend.get().then(function (be) {
                        return be.resolveShortId(sid).then(function (uid) {
                            if (!uid) { toast('ID ' + sid + ' belum terdaftar. Orang itu harus login sekali dulu.', 'warn'); return null; }
                            return be.addAdminUid(uid, sid, (authUser && (authUser.shortId || authUser.email)) || '').then(function () { toast('Admin ditambahkan.', 'success'); load(root); });
                        });
                    }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
                    return;
                }
                if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(em)) return toast('Isi ID akun (mis. 777JAYA@2903uid) atau email yang valid.', 'warn');
                Backend.get().then(function (be) { return be.addAdmin(em, authUser.email); }).then(function () { toast('Admin ditambahkan.', 'success'); load(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); });
            }
            else if (a === 'deladminuid') confirmModal('Hapus admin?', (b.dataset.label || id) + ' tidak lagi bisa mengakses menu Admin.', function () { Backend.get().then(function (be) { return be.removeAdminUid(id); }).then(function () { load(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
            else if (a === 'deladmin') confirmModal('Hapus admin?', id + ' tidak lagi bisa mengakses menu Admin.', function () { Backend.get().then(function (be) { return be.removeAdmin(id); }).then(function () { load(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
            else if (a === 'delq') confirmModal('Hapus soal?', 'Soal ini akan hilang dari bank soal semua pengguna.', function () { Backend.get().then(function (be) { return be.deleteQuestion(id); }).then(function () { load(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
            else if (a === 'delscore') confirmModal('Hapus dari papan skor?', 'Skor pengguna ini dihapus dari papan skor. Data login tetap ada.', function () { Backend.get().then(function (be) { return be.deleteScore(id); }).then(function () { load(root); }).catch(function (x) { toast('Gagal: ' + (x.code || x.message), 'error'); }); });
        });
    }

    var _re = window.renderExtra;
    window.renderExtra = function (root) {
        if (router.current !== 'admin') return _re ? _re.apply(this, arguments) : false;
        if (!gzIsAdmin()) {
            var u = typeof authUser !== 'undefined' ? authUser : null, em = u && u.email ? String(u.email) : '', msg, btn = '';
            if (!window.GZ_ADMIN_READY && u) msg = 'Memeriksa hak akses...';
            else if (!u) { msg = 'Masuk dengan akun Google admin untuk membuka halaman ini.'; btn = '<button onclick="doSignIn()" class="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg">Masuk dengan Google</button>'; }
            else if (!em && !/^(firebase|pocketbase)$/.test(window.GZ_MODE)) msg = 'Akun ini tidak punya email (mode demo). Menu Admin butuh login Google lewat Firebase.';
            else if (!em) msg = 'Google tidak mengirim email untuk akun ini, jadi pengenalan lewat email tidak bisa dipakai. Gunakan kunci UID di bawah.';
            else if (!u.verified) msg = 'Email ' + esc(em) + ' belum terverifikasi oleh Google, jadi belum bisa dipakai sebagai admin.';
            else msg = 'Kamu masuk sebagai <b class="break-all">' + esc(em) + '</b>, tetapi email ini belum terdaftar sebagai admin. Masuk dengan email pemilik (' + esc((window.ADMIN_ALLOW || []).join(', ')) + ') atau minta pemilik menambahkanmu lewat Admin &gt; Admin.' +
                '<span class="block mt-3 text-xs text-slate-500 text-left break-words">Rincian: email terbaca = ' + esc(em) + '; terverifikasi = ' + (u.verified ? 'ya' : 'tidak') + '; pemeriksaan server = ' + esc(window.GZ_PROBE_CODE || '-') + '; dokumen admins/' + esc(em.toLowerCase()) + ' = ' + esc(window.GZ_ADMINDOC || '-') + '.</span>';
            if (u && u.uid && /^(firebase|pocketbase)$/.test(window.GZ_MODE) && msg.indexOf('Memeriksa') !== 0)
                msg += '<span class="block mt-3 text-xs text-slate-600 text-left break-words"><b>Kunci UID:</b> ID akun ini <b class="select-all">' + esc(u.uid) + '</b>. Jika ini akun pemilik, tempel ID itu ke <code>ADMIN_UIDS</code> di index.html dan ke <code>isOwner()</code> di firestore.rules (Publish), lalu muat ulang.</span>';
            root.innerHTML = '<div class="flex-1 flex items-center justify-center p-6" data-nolang><div class="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center"><h1 class="font-bold text-slate-900 text-lg">' + (msg.indexOf('Memeriksa') === 0 ? 'Memeriksa akses' : 'Akses ditolak') + '</h1><p class="text-sm text-slate-600 mt-2">' + msg + '</p>' + btn + '</div></div>';
            return true;
        }
        bind(root); paint(root); load(root);
        return true;
    };
})();
