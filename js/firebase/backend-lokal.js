function makeLocal() {
    const KEY = 'tka_local_backend_v1', UKEY = 'tka_local_user_v1';

    const fresh = () => {
        try {
            return Object.assign({
                messages: [],
                members: {},
                leaderboard: {},
                feedback: []
            }, JSON.parse(localStorage.getItem(KEY)) || {});
        }
        catch (e) {
            return {
                messages: [],
                members: {},
                leaderboard: {},
                feedback: []
            };
        }
    };

    let db = fresh();

    /* own=true dipakai operasi presence/duel. Penulisan lain tidak boleh menimpa data duel yang lebih baru dari tab lain */
    const save = (own) => {
        try {
            if (!own) {
                const cur = JSON.parse(localStorage.getItem(KEY) || '{}');
                db.duels = cur.duels || {};
                db.presence = cur.presence || {};
            }

            localStorage.setItem(KEY, JSON.stringify(db));
        }
        catch (e) {
            toast('Penyimpanan browser penuh. Hapus pesan bergambar lama.', 'error');
        }
    };

    const subs = new Set(), authSubs = new Set();

    const notify = () => subs.forEach(f => f());

    const getU = () => {
        try {
            return JSON.parse(localStorage.getItem(UKEY));
        }
        catch (e) {
            return null;
        }
    };

    window.addEventListener('storage', e => {
        if (e.key === KEY) {
            db = fresh();
            notify();
        }

        if (e.key === UKEY)
            authSubs.forEach(f => f(getU()));
    });

    return {
        mode: 'local',
        onAuth(cb) {
            authSubs.add(cb);
            setTimeout(() => cb(getU()), 0);
            return () => authSubs.delete(cb);
        },
        async signIn() {
            let u = getU();

            if (!u)
                u = {
                    uid: rid('local'),
                    name: (appState.user && appState.user.nickname) || ('Siswa' + randInt(100, 999)),
                    photo: ''
                };

            localStorage.setItem(UKEY, JSON.stringify(u));
            authSubs.forEach(f => f(u));
        },
        async signOut() {
            localStorage.removeItem(UKEY);
            authSubs.forEach(f => f(null));
        },
        subMessages(cb) {
            const f = () => cb(db.messages.slice(-200));
            subs.add(f);
            f();
            return () => subs.delete(f);
        },
        async send(m) {
            db.messages.push({ id: rid('m'), ...m, createdAt: Date.now() });
            save();
            notify();
        },
        async remove(id) {
            db.messages = db.messages.filter(m => m.id !== id);
            save();
            notify();
        },
        async react(id, key, uid, on) {
            const m = db.messages.find(x => x.id === id);

            if (!m)
                return;

            m.reactions = m.reactions || {};
            const a = m.reactions[key] || [];

            m.reactions[key] = on ? Array.from(new Set([...a, uid])) : a.filter(x => x !== uid);

            save();
            notify();
        },
        async ensureJoined(user) {
            if (!db.members[user.uid]) {
                db.members[user.uid] = { name: user.name, joinedAt: Date.now() };

                db.messages.push({
                    id: rid('m'),
                    type: 'system',
                    text: `@${user.name} telah join dengan forum chat`,
                    createdAt: Date.now()
                });

                save();
                notify();
            }
        },
        subLeaderboard(cb) {
            const f = () => cb(Object.values(db.leaderboard).sort((a, b) => (b.score || 0) - (a.score || 0)));
            subs.add(f);
            f();
            return () => subs.delete(f);
        },
        async upsertScore(user, { score, subject }) {
            const cur = db.leaderboard[user.uid] || { likes: [] };

            db.leaderboard[user.uid] = {
                ...cur,
                id: user.uid,
                uid: user.uid,
                name: user.name,
                photo: user.photo,
                score,
                subject
            };

            save();
            notify();
        },
        subFeedback(cb) {
            const f = () => cb((db.feedback || []).slice().sort((a, b) => b.createdAt - a.createdAt));
            subs.add(f);
            f();
            return () => subs.delete(f);
        },
        async addFeedback(f) {
            db.feedback = db.feedback || [];
            db.feedback.push({ id: rid('f'), ...f, helpful: [], createdAt: Date.now() });
            save();
            notify();
        },
        async voteFeedback(id, uid, on) {
            const e = (db.feedback || []).find(x => x.id === id);

            if (!e)
                return;

            const a = e.helpful || [];
            e.helpful = on ? Array.from(new Set([...a, uid])) : a.filter(x => x !== uid);
            save();
            notify();
        },
        async removeFeedback(id) {
            db.feedback = (db.feedback || []).filter(x => x.id !== id);
            save();
            notify();
        },
        async toggleLike(targetUid, uid, on) {
            const e = db.leaderboard[targetUid];

            if (!e)
                return;

            const a = e.likes || [];
            e.likes = on ? Array.from(new Set([...a, uid])) : a.filter(x => x !== uid);

            save();
            notify();
        },
        /* ---- Duel Soal (mode demo: antar tab di browser yang sama) ---- */
        async getUserProgress() { return null; },
        async getIdToken() { return null; },
        async setPresence(uid, data) {
            db = fresh();
            db.presence = db.presence || {};
            db.presence[uid] = Object.assign({}, data, { id: uid, uid: uid, ts: Date.now() });
            save(true);
            notify();
        },
        async dropPresence(uid) {
            db = fresh();
            if (db.presence) delete db.presence[uid];
            save(true);
            notify();
        },
        subPresence(cb) {
            const f = () => cb(Object.values(db.presence || {}));
            subs.add(f);
            f();
            return () => subs.delete(f);
        },
        async createDuel(d) {
            db = fresh();
            db.duels = db.duels || {};
            const id = rid('duel');
            db.duels[id] = Object.assign({}, d, { id: id, createdAt: Date.now() });
            save(true);
            notify();
            return id;
        },
        subDuels(uid, cb) {
            const f = () => cb(Object.values(db.duels || {}).filter(x => (x.players || []).includes(uid)));
            subs.add(f);
            f();
            return () => subs.delete(f);
        },
        async updateDuel(id, patch) {
            db = fresh();
            const d = (db.duels || {})[id];
            if (!d) return;
            Object.keys(patch).forEach(k => {
                const parts = k.split('.');
                let o = d;
                for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]] = o[parts[i]] || {};
                o[parts[parts.length - 1]] = patch[k];
            });
            save(true);
            notify();
        },
        async deleteDuel(id) {
            db = fresh();
            if (db.duels) delete db.duels[id];
            save(true);
            notify();
        }
    };
}

let authUser = null;

const Backend = {
    _p: null,
    get() {
        if (!this._p)
            this._p = (FB_CONFIGURED ? (BACKEND === 'pocketbase' ? makePocketBase() : makeFirebase()).catch(err => {
                console.error(err);
                window.GZ_FB_ERR = String((err && (err.code || err.message)) || err).slice(0, 200);
                toast('Firebase gagal dimuat, memakai mode demo. Penyebab: ' + String((err && (err.code || err.message)) || err).slice(0, 140), 'warn', 15000);
                return makeLocal();
            }) : Promise.resolve(makeLocal())).then(be => { window.GZ_MODE = be.mode; return be; });

        return this._p;
    }
};

(async () => {
    const be = await Backend.get();

    be.onAuth(u => {
        const changed = (u && u.uid) !== (authUser && authUser.uid);

        authUser = u;

        if (changed) {
            if (u)
                publishScore(true);

            if (['chat', 'leaderboard'].includes(router.current))
                renderView();
        }
    });
})();
