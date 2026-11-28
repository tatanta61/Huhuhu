/* =====================================================================
   BACKEND FORUM & PAPAN SKOR  (Firebase asli atau mode demo lokal)
   ===================================================================== */

const REACTIONS = {
    like: GZI.i('thumb', 14),
    love: GZI.i('heart', 14),
    laugh: GZI.i('smile', 14),
    wow: GZI.i('star', 14),
    sad: GZI.i('frown', 14)
};

async function makeFirebase() {
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/';

    const [A, Au, F] = await Promise.all([
        import(base + 'firebase-app.js'),
        import(base + 'firebase-auth.js'),
        import(base + 'firebase-firestore.js')
    ]);

    const app = A.initializeApp(FIREBASE_CONFIG);

    const auth = Au.getAuth(app);

    const db = F.getFirestore(app);

    const toUser = u => u ? {
        uid: u.uid,
        name: u.displayName || (u.email || 'pengguna').split('@')[0],
        photo: u.photoURL || '',
        email: String(u.email || ((u.providerData || []).filter(x => x && x.email)[0] || {}).email || (u.reloadUserInfo && (u.reloadUserInfo.email || ((u.reloadUserInfo.providerUserInfo || []).filter(x => x && x.email)[0] || {}).email)) || '').trim().toLowerCase(),
        providers: (u.providerData || []).map(x => x && x.providerId).join(',') || 'tanpa-provider',
        anon: !!u.isAnonymous,
        verified: !!u.emailVerified || (u.providerData || []).some(x => x && x.providerId === 'google.com')
    } : null;

    return {
        mode: 'firebase',
        _F: F, _db: db, _auth: auth, /* dipakai js/firebase/backend-sistem.js (blokir, pesan admin) */
        async upsertUser(u) {
            /* nickname hanya dikirim bila sudah ada; username diubah lewat claimUsername supaya tetap satu per akun */
            /* hanya tulis kolom yang terisi: login tanpa email/foto tidak lagi menimpa data lama dengan kosong */
            const d = { lastLogin: F.serverTimestamp() };
            if (u.name) d.name = String(u.name).slice(0, 60);
            if (u.email) d.email = String(u.email).trim().toLowerCase();
            if (u.photo) d.photo = u.photo;
            if (u.subject) d.subject = String(u.subject).slice(0, 30);
            await F.setDoc(F.doc(db, 'users', u.uid), d, { merge: true });
        },
        /* Data akun di server: username (satu akun = satu username) dan data belajar. Dipakai agar semua perangkat sama. */
        async getAccount(uid) {
            /* tiap bacaan berdiri sendiri: satu yang ditolak server tidak menggagalkan yang lain */
            const errs = [];
            let nickname = '', subject = '', progress = null;
            try { const a = await F.getDoc(F.doc(db, 'users', uid)); if (a.exists()) { nickname = String(a.data().nickname || ''); subject = String(a.data().subject || ''); } }
            catch (e) { errs.push('users:' + (e.code || e.message)); }
            try { const b = await F.getDoc(F.doc(db, 'progress', uid)); if (b.exists()) progress = JSON.parse(b.data().data || 'null'); }
            catch (e) { errs.push('progress:' + (e.code || e.message)); }
            if (!nickname) {
                /* cadangan: cari username milik uid ini langsung di koleksi usernames (terbuka untuk dibaca) */
                try { const q = await F.getDocs(F.query(F.collection(db, 'usernames'), F.where('uid', '==', uid), F.limit(1))); if (!q.empty) nickname = String(q.docs[0].data().name || ''); }
                catch (e) { errs.push('usernames:' + (e.code || e.message)); }
            }
            return { nickname, subject, progress, errs };
        },
        async saveProgress(uid, json) {
            await F.setDoc(F.doc(db, 'progress', uid), { data: String(json), updatedAt: F.serverTimestamp() });
        },
        async deleteProgress(uid) {
            await F.deleteDoc(F.doc(db, 'progress', uid));
        },
        /* Admin: baca data belajar satu siswa (aturan Firestore harus mengizinkan admin membaca progress/<uid>) */
        async getUserProgress(uid) {
            const b = await F.getDoc(F.doc(db, 'progress', uid));
            if (!b.exists()) return null;
            const d = b.data();
            let data = null;
            try { data = JSON.parse(d.data || 'null'); } catch (e) { throw new Error('Data belajar rusak atau tidak terbaca.'); }
            return { data: data, updatedAt: (d.updatedAt && d.updatedAt.toMillis && d.updatedAt.toMillis()) || 0 };
        },
        /* true bila aturan Firestore mengenali akun ini sebagai admin (sumber kebenaran ada di server) */
        async probeAdmin() {
            try { await F.getDoc(F.doc(db, 'admin_probe', 'ping')); return { ok: true, code: 'ok' }; }
            catch (e) { return { ok: false, code: (e && e.code) || String(e && e.message || e) }; }
        },
        /* Satu akun hanya boleh punya satu username. Klaim baru, update profil, dan pelepasan username lama
           dikirim sebagai satu batch atomik. Username lama dibaca dari server, bukan dari perangkat. */
        /* satu username = satu akun. Kunci dinormalisasi (huruf kecil, tanpa . _ -) sehingga Budi, budi, bu.di, budi_ dianggap sama.
           Seluruh pengecekan dan penulisan berjalan dalam SATU transaksi, jadi dua orang yang mendaftar bersamaan tidak bisa lolos keduanya. */
        async claimUsername(user, nick) {
            const uid = user.uid, low = String(nick).toLowerCase(), key = low.replace(/[._-]+/g, '');
            if (key.length < 3) return false;
            const refU = F.doc(db, 'usernames', key), refL = F.doc(db, 'usernames', low), refMe = F.doc(db, 'users', uid);
            try {
                return await F.runTransaction(db, async tx => {
                    const [sU, sL, sMe] = await Promise.all([tx.get(refU), tx.get(refL), tx.get(refMe)]);
                    if (sU.exists() && sU.data().uid !== uid) return false;
                    if (low !== key && sL.exists() && sL.data().uid !== uid) return false;
                    const old = sMe.exists() ? String(sMe.data().nickname || '') : '';
                    const oldLow = old.toLowerCase(), oldKey = oldLow.replace(/[._-]+/g, '');
                    const stale = [...new Set([oldKey, oldLow, low])].filter(k => old && k && k !== key);
                    const sOld = await Promise.all(stale.map(k => tx.get(F.doc(db, 'usernames', k))));
                    tx.set(refU, { uid: uid, name: String(nick) });
                    tx.set(refMe, Object.assign({ nickname: String(nick), lastLogin: F.serverTimestamp() }, user.name ? { name: String(user.name).slice(0, 60) } : {}, user.email ? { email: String(user.email).trim().toLowerCase() } : {}, user.photo ? { photo: user.photo } : {}), { merge: true });
                    sOld.forEach((d, i) => { if (d.exists() && d.data().uid === uid) tx.delete(F.doc(db, 'usernames', stale[i])); });
                    return true;
                });
            } catch (e) {
                if (e && e.code === 'permission-denied') { const again = await F.getDoc(refU); if (again.exists() && again.data().uid !== uid) return false; }
                throw e;
            }
        },
        /* baca saja: apakah username akun ini sudah tercatat atas namanya? 'ok' | 'missing' | 'taken' */
        async checkNick(uid, nick) {
            const low = String(nick || '').toLowerCase(), key = low.replace(/[._-]+/g, '');
            if (key.length < 3) return 'ok';
            const [a, b] = await Promise.all([F.getDoc(F.doc(db, 'usernames', key)), low !== key ? F.getDoc(F.doc(db, 'usernames', low)) : Promise.resolve(null)]);
            if (a.exists() && a.data().uid !== uid) return 'taken';
            if (b && b.exists() && b.data().uid !== uid) return 'taken';
            return a.exists() ? 'ok' : 'missing';
        },
        async listUsers() {
            const s = await F.getDocs(F.collection(db, 'users'));
            return s.docs.map(d => { const x = d.data(); return { id: d.id, ...x, lastLogin: x.lastLogin?.toMillis?.() || 0 }; });
        },
        async listScores() {
            const s = await F.getDocs(F.collection(db, 'leaderboard'));
            return s.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        async deleteScore(uid) {
            await F.deleteDoc(F.doc(db, 'leaderboard', uid));
        },
        async listQuestions() {
            const s = await F.getDocs(F.collection(db, 'questions'));
            return s.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        async saveQuestion(q, id) {
            if (id) await F.setDoc(F.doc(db, 'questions', id), { ...q, updatedAt: F.serverTimestamp() }, { merge: true });
            else await F.addDoc(F.collection(db, 'questions'), { ...q, createdAt: F.serverTimestamp() });
        },
        async deleteQuestion(id) {
            await F.deleteDoc(F.doc(db, 'questions', id));
        },
        async listAdmins() {
            const s = await F.getDocs(F.collection(db, 'admins'));
            return s.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        async isAdminDoc(email) {
            const s = await F.getDoc(F.doc(db, 'admins', String(email).toLowerCase()));
            return s.exists();
        },
        async addAdmin(email, by) {
            email = String(email).trim().toLowerCase();
            await F.setDoc(F.doc(db, 'admins', email), { email: email, addedBy: String(by || ''), addedAt: F.serverTimestamp() });
        },
        async removeAdmin(email) {
            await F.deleteDoc(F.doc(db, 'admins', String(email).toLowerCase()));
        },
        /* ID akun pendek (alias dari UID Firebase). Dokumen uids/<ID> menyimpan uid asli pemiliknya. */
        async ensureShortId(u, gen, prep) {
            const refMe = F.doc(db, 'users', u.uid);
            const s0 = await F.getDoc(refMe);
            const cur = s0.exists() ? String(s0.data().shortId || '') : '';
            if (cur) return cur;
            /* sisa dari percobaan sebelumnya (ID sudah dibuat tapi belum tercatat di akun): pakai lagi, jangan buat baru */
            try {
                const old = await F.getDocs(F.query(F.collection(db, 'uids'), F.where('uid', '==', u.uid), F.limit(1)));
                if (!old.empty) { await F.setDoc(refMe, { shortId: old.docs[0].id }, { merge: true }); return old.docs[0].id; }
            } catch (e) { console.warn('uids-cek', e); }
            if (prep) { try { await Promise.race([prep(), new Promise(r => setTimeout(r, 2500))]); } catch (e) { console.warn('idcfg', e); } }
            let netErr = 0;
            for (let i = 0; i < 24; i++) {
                const id = gen(i);
                try {
                    if ((await F.getDoc(F.doc(db, 'uids', id))).exists()) continue;
                    await F.setDoc(F.doc(db, 'uids', id), { uid: u.uid, createdAt: F.serverTimestamp() });
                    await F.setDoc(refMe, { shortId: id }, { merge: true });
                    return id;
                } catch (e) {
                    if (e && e.code === 'permission-denied') continue;
                    if (++netErr > 4) throw e;
                    await new Promise(r => setTimeout(r, 600 * netErr));
                }
            }
            return '';
        },
        async resolveShortId(id) {
            const d = await F.getDoc(F.doc(db, 'uids', id));
            return d.exists() ? String(d.data().uid || '') : '';
        },
        async addAdminUid(uid, shortId, by) {
            await F.setDoc(F.doc(db, 'admin_uids', uid), { shortId: String(shortId || ''), addedBy: String(by || ''), addedAt: F.serverTimestamp() });
        },
        async removeAdminUid(uid) {
            await F.deleteDoc(F.doc(db, 'admin_uids', uid));
        },
        async listAdminUids() {
            const s1 = await F.getDocs(F.collection(db, 'admin_uids'));
            return s1.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        /* pengaturan ID akun (diatur dari halaman Admin, tanpa mengubah kode) */
        async loadIdConfig(email) {
            const out = { domains: [], custom: '' };
            try { const sd = await F.getDocs(F.collection(db, 'id_domains')); out.domains = sd.docs.map(d => ({ domain: d.id, ...d.data() })); } catch (e) { }
            try { if (email) { const c = await F.getDoc(F.doc(db, 'id_custom', String(email).toLowerCase())); if (c.exists()) out.custom = String(c.data().code || ''); } } catch (e) { }
            return out;
        },
        async listIdDomains() {
            const sd = await F.getDocs(F.collection(db, 'id_domains'));
            return sd.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        async saveIdDomain(domain, suffix, pretty) {
            await F.setDoc(F.doc(db, 'id_domains', domain), { suffix: String(suffix), pretty: !!pretty });
        },
        async removeIdDomain(domain) {
            await F.deleteDoc(F.doc(db, 'id_domains', domain));
        },
        async listIdCustom() {
            const sc = await F.getDocs(F.collection(db, 'id_custom'));
            return sc.docs.map(d => ({ id: d.id, ...d.data() }));
        },
        async saveIdCustom(email, code) {
            await F.setDoc(F.doc(db, 'id_custom', String(email).toLowerCase()), { code: String(code) });
        },
        async removeIdCustom(email) {
            await F.deleteDoc(F.doc(db, 'id_custom', String(email).toLowerCase()));
        },
        async setUserShortId(uid, newId, oldId, extra) {
            await F.setDoc(F.doc(db, 'uids', newId), { uid: uid, createdAt: F.serverTimestamp() });
            const refMe = F.doc(db, 'users', uid), add = { shortId: newId };
            try {
                const cur = (await F.getDoc(refMe)).data() || {};
                ['name', 'photo', 'email'].forEach(k => { if (!cur[k] && extra && extra[k]) add[k] = extra[k]; });
            } catch (e) { }
            await F.setDoc(refMe, add, { merge: true });
            if (oldId && oldId !== newId) { try { await F.deleteDoc(F.doc(db, 'uids', oldId)); } catch (e) { } }
        },
        async listFeedback() {
            const sf = await F.getDocs(F.query(F.collection(db, 'feedback'), F.orderBy('createdAt', 'desc'), F.limit(100)));
            return sf.docs.map(d => { const x = d.data(); return { id: d.id, ...x, createdAt: x.createdAt?.toMillis?.() || 0 }; });
        },
        onAuth(cb) {
            return Au.onAuthStateChanged(auth, u => cb(toUser(u)));
        },
        async signIn() {
            const gp = new Au.GoogleAuthProvider();
            gp.addScope('email');
            gp.addScope('profile');
            gp.setCustomParameters({ prompt: 'select_account consent' });
            await Au.signInWithPopup(auth, gp);
        },
        async signOut() {
            await Au.signOut(auth);
        },
        /* Token ID Firebase: dikirim ke server PHP agar server bisa memastikan siapa pengirimnya (termasuk admin) */
        async getIdToken() {
            const u = auth.currentUser;
            return u ? await u.getIdToken() : null;
        },
        subMessages(cb, onErr) {
            const q = F.query(F.collection(db, 'forum_messages'), F.orderBy('createdAt', 'asc'), F.limitToLast(200));

            return F.onSnapshot(q, s => cb(s.docs.map(d => {
                const x = d.data();
                return { id: d.id, ...x, createdAt: x.createdAt?.toMillis?.() || Date.now() };
            })), onErr);
        },
        async send(m) {
            await F.addDoc(F.collection(db, 'forum_messages'), { ...m, createdAt: F.serverTimestamp() });
        },
        async remove(id) {
            await F.deleteDoc(F.doc(db, 'forum_messages', id));
        },
        async react(id, key, uid, on) {
            await F.updateDoc(F.doc(db, 'forum_messages', id), { ['reactions.' + key]: on ? F.arrayUnion(uid) : F.arrayRemove(uid) });
        },
        async ensureJoined(user) {
            const ref = F.doc(db, 'forum_members', user.uid);

            const snap = await F.getDoc(ref);

            if (!snap.exists()) {
                await F.setDoc(ref, { name: user.name, photo: user.photo, joinedAt: F.serverTimestamp() });

                await F.addDoc(F.collection(db, 'forum_messages'), {
                    type: 'system',
                    text: `@${user.name} telah join dengan forum chat`,
                    createdAt: F.serverTimestamp()
                });
            }
        },
        subLeaderboard(cb, onErr) {
            const q = F.query(F.collection(db, 'leaderboard'), F.orderBy('score', 'desc'), F.limit(50));

            return F.onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr);
        },
        async upsertScore(user, { score, subject }) {
            await F.setDoc(F.doc(db, 'leaderboard', user.uid), {
                uid: user.uid,
                name: user.name,
                photo: user.photo,
                score,
                subject,
                updatedAt: F.serverTimestamp()
            }, { merge: true });
        },
        subFeedback(cb, onErr) {
            const q = F.query(F.collection(db, 'feedback'), F.orderBy('createdAt', 'desc'), F.limit(100));

            return F.onSnapshot(q, s => cb(s.docs.map(d => {
                const x = d.data();
                return { id: d.id, ...x, createdAt: x.createdAt?.toMillis?.() || Date.now() };
            })), onErr);
        },
        async addFeedback(f) {
            await F.addDoc(F.collection(db, 'feedback'), { ...f, helpful: [], createdAt: F.serverTimestamp() });
        },
        async voteFeedback(id, uid, on) {
            await F.updateDoc(F.doc(db, 'feedback', id), { helpful: on ? F.arrayUnion(uid) : F.arrayRemove(uid) });
        },
        async removeFeedback(id) {
            await F.deleteDoc(F.doc(db, 'feedback', id));
        },
        async toggleLike(targetUid, uid, on) {
            await F.updateDoc(F.doc(db, 'leaderboard', targetUid), { likes: on ? F.arrayUnion(uid) : F.arrayRemove(uid) });
        },
        /* ---- Duel Soal: kehadiran online (presence/<uid>) dan tantangan (duels/<id>) ---- */
        async setPresence(uid, data) {
            await F.setDoc(F.doc(db, 'presence', uid), Object.assign({}, data, { uid: uid, ts: Date.now() }));
        },
        async dropPresence(uid) {
            await F.deleteDoc(F.doc(db, 'presence', uid));
        },
        subPresence(cb, onErr) {
            return F.onSnapshot(F.collection(db, 'presence'), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr);
        },
        async createDuel(d) {
            const r = await F.addDoc(F.collection(db, 'duels'), Object.assign({}, d, { createdAt: Date.now() }));
            return r.id;
        },
        subDuels(uid, cb, onErr) {
            const q = F.query(F.collection(db, 'duels'), F.where('players', 'array-contains', uid));
            return F.onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr);
        },
        async updateDuel(id, patch) {
            await F.updateDoc(F.doc(db, 'duels', id), patch);
        },
        async deleteDuel(id) {
            await F.deleteDoc(F.doc(db, 'duels', id));
        }
    };
}
