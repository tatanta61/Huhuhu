/* =====================================================================
   GEALDO · Lapisan data sistem (blokir, pesan ke admin).
   Firebase: koleksi blocked, blocked_devices, support_messages.
   Mode demo (tanpa Firebase): disimpan di localStorage agar bisa diuji.
   Pakai: GZS.api().then(function (a) { a.getBlock(uid) ... })
   ===================================================================== */
(function () {
    'use strict';
    var W = window;
    var J = {
        get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
        set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    };
    var ms = function (x) { return x && x.toMillis ? x.toMillis() : (typeof x === 'number' ? x : 0); };

    /* ---------- mode demo (localStorage + BroadcastChannel) ---------- */
    var subs = new Set(), bc = null;
    try { bc = new BroadcastChannel('gz_sys'); bc.onmessage = fire; } catch (e) { }
    W.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('gz_sys_') === 0) fire(); });
    function fire() { subs.forEach(function (f) { try { f(); } catch (e) { } }); }
    function changed() { fire(); try { bc && bc.postMessage(1); } catch (e) { } }
    function sub(fn) { subs.add(fn); fn(); return function () { subs.delete(fn); }; }

    function localApi() {
        var B = function () { return J.get('gz_sys_blocked', {}); };
        var D = function () { return J.get('gz_sys_devs', {}); };
        var M = function () { return J.get('gz_sys_support', []); };
        return {
            mode: 'lokal',
            getBlock: function (uid) { return Promise.resolve(B()[uid] || null); },
            getDevBlock: function (dev) { return Promise.resolve(D()[dev] || null); },
            subBlock: function (uid, cb) { return sub(function () { cb(B()[uid] || null); }); },
            putBlock: function (r) { var b = B(); if (!b[r.uid]) b[r.uid] = r; J.set('gz_sys_blocked', b); if (r.dev) { var d = D(); d[r.dev] = { uid: r.uid }; J.set('gz_sys_devs', d); } changed(); return Promise.resolve(); },
            listBlocked: function () { var b = B(); return Promise.resolve(Object.keys(b).map(function (k) { return b[k]; })); },
            subBlocked: function (cb) { return sub(function () { var b = B(); cb(Object.keys(b).map(function (k) { return b[k]; })); }); },
            unblock: function (uid) { var b = B(), r = b[uid]; delete b[uid]; J.set('gz_sys_blocked', b); if (r && r.dev) { var d = D(); delete d[r.dev]; J.set('gz_sys_devs', d); } changed(); return Promise.resolve(); },
            sendSupport: function (m) { var a = M(); m = Object.assign({ id: 'm' + Date.now() + Math.random().toString(36).slice(2, 6), createdAt: Date.now() }, m); a.push(m); J.set('gz_sys_support', a.slice(-400)); changed(); return Promise.resolve(); },
            subSupportMine: function (uid, cb) { return sub(function () { cb(M().filter(function (x) { return x.uid === uid; })); }); },
            subSupportAll: function (cb) { return sub(function () { cb(M().slice().sort(function (a, b) { return b.createdAt - a.createdAt; })); }); }
        };
    }

    /* ---------- Firebase ---------- */
    function fbApi(be) {
        var F = be._F, db = be._db;
        var norm = function (id, d) { d = d || {}; return Object.assign({ id: id }, d, { at: ms(d.at) || ms(d.createdAt) || 0 }); };
        var snapList = function (s) { return s.docs.map(function (d) { var x = d.data(); return Object.assign({ id: d.id }, x, { createdAt: ms(x.createdAt) || Date.now(), pending: d.metadata.hasPendingWrites }); }); };
        return {
            mode: 'firebase',
            getBlock: function (uid) { return F.getDoc(F.doc(db, 'blocked', uid)).then(function (s) { return s.exists() ? norm(s.id, s.data()) : null; }); },
            getDevBlock: function (dev) { return F.getDoc(F.doc(db, 'blocked_devices', dev)).then(function (s) { return s.exists() ? norm(s.id, s.data()) : null; }); },
            subBlock: function (uid, cb) { return F.onSnapshot(F.doc(db, 'blocked', uid), function (s) { cb(s.exists() ? norm(s.id, s.data()) : null); }, function () { }); },
            putBlock: function (r) {
                var b = F.writeBatch(db), rec = Object.assign({}, r, { at: F.serverTimestamp() });
                b.set(F.doc(db, 'blocked', r.uid), rec);
                if (r.dev) b.set(F.doc(db, 'blocked_devices', r.dev), { uid: r.uid, at: F.serverTimestamp() });
                return b.commit();
            },
            listBlocked: function () { return F.getDocs(F.collection(db, 'blocked')).then(function (s) { return s.docs.map(function (d) { return norm(d.id, d.data()); }); }); },
            subBlocked: function (cb, onErr) { return F.onSnapshot(F.collection(db, 'blocked'), function (s) { cb(s.docs.map(function (d) { return norm(d.id, d.data()); })); }, onErr || function () { }); },
            unblock: function (uid) {
                return F.getDoc(F.doc(db, 'blocked', uid)).then(function (s) {
                    var dev = s.exists() ? s.data().dev : '', b = F.writeBatch(db);
                    b.delete(F.doc(db, 'blocked', uid));
                    if (dev) b.delete(F.doc(db, 'blocked_devices', dev));
                    return b.commit();
                });
            },
            sendSupport: function (m) { return F.addDoc(F.collection(db, 'support_messages'), Object.assign({}, m, { createdAt: F.serverTimestamp() })); },
            subSupportMine: function (uid, cb, onErr) {
                /* hanya where(uid) (tanpa orderBy) supaya tidak butuh indeks gabungan; urut di sisi klien */
                return F.onSnapshot(F.query(F.collection(db, 'support_messages'), F.where('uid', '==', uid)), function (s) { cb(snapList(s).sort(function (a, b) { return a.createdAt - b.createdAt; })); }, onErr || function () { });
            },
            subSupportAll: function (cb, onErr) {
                return F.onSnapshot(F.query(F.collection(db, 'support_messages'), F.orderBy('createdAt', 'desc'), F.limit(300)), function (s) { cb(snapList(s)); }, onErr || function () { });
            }
        };
    }

    var cache = null;
    W.GZS = {
        api: function () {
            if (!cache) cache = Backend.get().then(function (be) { return be.mode === 'firebase' && be._F ? fbApi(be) : localApi(); });
            return cache;
        },
        /* IP publik (untuk catatan admin). Hanya informasi; blokir tidak memakai IP supaya satu Wi-Fi sekolah tidak ikut terblokir. */
        ip: function () {
            try { var c = sessionStorage.getItem('gz_ip'); if (c) return Promise.resolve(c); } catch (e) { }
            var tryUrl = function (u) {
                var ctl = W.AbortController ? new AbortController() : null, t = setTimeout(function () { ctl && ctl.abort(); }, 4000);
                return fetch(u, { cache: 'no-store', signal: ctl && ctl.signal }).then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); return String(j.ip || ''); });
            };
            return tryUrl('https://api.ipify.org?format=json').catch(function () { return tryUrl('https://api64.ipify.org?format=json'); }).then(function (ip) {
                try { sessionStorage.setItem('gz_ip', ip); } catch (e) { } return ip;
            }).catch(function () { return ''; });
        },
        devId: function () {
            var k = 'gz_dev', v = '';
            try { v = localStorage.getItem(k) || ''; if (!/^[a-z0-9]{12,40}$/.test(v)) { var a = new Uint8Array(10); crypto.getRandomValues(a); v = Array.prototype.map.call(a, function (x) { return (x % 36).toString(36); }).join('') + Date.now().toString(36); localStorage.setItem(k, v); } } catch (e) { v = v || 'tanpa-id'; }
            return v;
        },
        /* identitas pengguna saat ini (untuk catatan blokir dan pesan) */
        who: function () {
            var u = (typeof authUser !== 'undefined' && authUser) || null;
            return {
                uid: u ? u.uid : '',
                username: String((W.gzAccountNick && W.gzAccountNick()) || (typeof appState !== 'undefined' && appState.user && appState.user.nickname) || (u && u.name) || '').slice(0, 40),
                name: u ? String(u.name || '').slice(0, 60) : '',
                email: u ? String(u.email || '') : '',
                shortId: u ? String(u.shortId || (W.GZ_SHORTID && W.GZ_SHORTID.uid === u.uid && W.GZ_SHORTID.id) || '') : ''
            };
        },
        esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
        fmt: function (t) { return t ? new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'; }
    };
})();
