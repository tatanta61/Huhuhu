/* ===== Adapter PocketBase (belum aktif; lihat BACKEND di atas) ===== */
async function makePocketBase() {
    const mod = await import('https://cdn.jsdelivr.net/npm/pocketbase@0.25.2/dist/pocketbase.es.mjs');
    const pb = new mod.default(PB_URL);
    pb.autoCancellation(false);

    const col = n => pb.collection(n);
    const ms = s => Date.parse(String(s || '').replace(' ', 'T')) || 0;
    const find = async (c, k) => {
        try { return await col(c).getFirstListItem(pb.filter('k = {:k}', { k: String(k) })); }
        catch (e) { if (e && e.status === 404) return null; throw e; }
    };
    const put = async (c, k, data, extra) => {
        const r = await find(c, k);
        return r ? col(c).update(r.id, { data, ...(extra || {}) }) : col(c).create({ k: String(k), data, ...(extra || {}) });
    };
    const drop = async (c, k) => { const r = await find(c, k); if (r) await col(c).delete(r.id); };
    const rowK = r => ({ ...(r.data || {}), id: r.k });
    const rowId = r => ({ ...(r.data || {}), id: r.id, createdAt: ms(r.created) });
    const toUser = m => m ? {
        uid: m.id,
        name: m.name || (m.email || 'pengguna').split('@')[0],
        photo: m.photo || '',
        email: m.email || '',
        providers: 'google.com',
        anon: false,
        verified: true
    } : null;
    const live = (c, load, cb, onErr) => {
        let off = null, dead = false, t = 0;
        const run = async () => { try { cb(await load()); } catch (e) { if (onErr) onErr(e); } };
        const soon = () => { clearTimeout(t); t = setTimeout(run, 120); };
        run();
        col(c).subscribe('*', soon).then(u => { if (dead) u(); else off = u; }).catch(e => { if (onErr) onErr(e); });
        return () => { dead = true; clearTimeout(t); if (off) off(); };
    };
    const toggle = (arr, uid, on) => {
        const s = new Set(Array.isArray(arr) ? arr : []);
        on ? s.add(uid) : s.delete(uid);
        return Array.from(s);
    };

    if (pb.authStore.isValid) { try { await col('users').authRefresh(); } catch (e) { pb.authStore.clear(); } }

    const be = {
        mode: 'pocketbase',
        async upsertUser(u) {
            const d = { name: String(u.name || '').slice(0, 60), photo: u.photo || '', lastLogin: new Date().toISOString() };
            if (u.subject) d.subject = String(u.subject).slice(0, 30);
            await col('users').update(u.uid, d);
        },
        async getAccount(uid) {
            const errs = [];
            let nickname = '', subject = '', progress = null;
            try {
                const m = await col('users').getOne(uid);
                nickname = String(m.nickname || ''); subject = String(m.subject || '');
                progress = (m.progress && typeof m.progress === 'object' && Object.keys(m.progress).length) ? m.progress : null;
            } catch (e) { errs.push('users:' + (e.status || e.message)); }
            if (!nickname) {
                try { const r = await col('usernames').getFirstListItem(pb.filter('uid = {:u}', { u: uid })); nickname = String(r.name || ''); }
                catch (e) { if (!e || e.status !== 404) errs.push('usernames:' + (e.status || e.message)); }
            }
            return { nickname, subject, progress, errs };
        },
        async saveProgress(uid, json) { await col('users').update(uid, { progress: JSON.parse(String(json)) }); },
        async deleteProgress(uid) { await col('users').update(uid, { progress: null }); },
        async probeAdmin() {
            const m = pb.authStore.record;
            if (!m) return { ok: false, code: 'permission-denied' };
            const a = await col('admin_uids').getFullList({ filter: pb.filter('k = {:k}', { k: m.id }) });
            let b = [];
            if (m.email) b = await col('admins').getFullList({ filter: pb.filter('k = {:k}', { k: String(m.email).toLowerCase() }) });
            return (a.length || b.length) ? { ok: true, code: 'ok' } : { ok: false, code: 'permission-denied' };
        },
        /* satu akun = satu username; kunci unik ada di koleksi usernames */
        async claimUsername(user, nick) {
            const uid = user.uid, key = String(nick).toLowerCase();
            const hit = await find('usernames', key);
            if (hit && hit.uid !== uid) return false;
            const me = await col('users').getOne(uid);
            const old = String(me.nickname || '');
            if (!hit) {
                try { await col('usernames').create({ k: key, uid: uid, name: String(nick) }); }
                catch (e) { const again = await find('usernames', key); if (again && again.uid !== uid) return false; if (!again) throw e; }
            } else if (hit.name !== String(nick)) {
                await col('usernames').delete(hit.id);
                await col('usernames').create({ k: key, uid: uid, name: String(nick) });
            }
            await col('users').update(uid, { nickname: String(nick), name: String(user.name || '').slice(0, 60), photo: user.photo || '' });
            if (old && old.toLowerCase() !== key) { try { await drop('usernames', old.toLowerCase()); } catch (e) { } }
            return true;
        },
        async listUsers() {
            const s = await col('users').getFullList();
            return s.map(m => ({ id: m.id, name: m.name, email: m.email, photo: m.photo, nickname: m.nickname, subject: m.subject, shortId: m.shortId, lastLogin: ms(m.lastLogin) }));
        },
        async listScores() { return (await col('leaderboard').getFullList()).map(rowK); },
        async deleteScore(uid) { await drop('leaderboard', uid); },
        async listQuestions() { return (await col('questions').getFullList()).map(r => ({ ...(r.data || {}), id: r.id })); },
        async saveQuestion(q, id) {
            if (id) { const r = await col('questions').getOne(id); await col('questions').update(id, { data: { ...(r.data || {}), ...q } }); }
            else await col('questions').create({ data: q });
        },
        async deleteQuestion(id) { await col('questions').delete(id); },
        async listAdmins() { return (await col('admins').getFullList()).map(rowK); },
        async isAdminDoc(email) { return !!(await find('admins', String(email).toLowerCase())); },
        async addAdmin(email, by) {
            email = String(email).trim().toLowerCase();
            await put('admins', email, { email: email, addedBy: String(by || ''), addedAt: Date.now() });
        },
        async removeAdmin(email) { await drop('admins', String(email).toLowerCase()); },
        /* ID akun pendek: baris uids menyimpan pemilik aslinya */
        async ensureShortId(u, gen, prep) {
            const me = await col('users').getOne(u.uid);
            if (me.shortId) return String(me.shortId);
            try {
                const old = await col('uids').getFirstListItem(pb.filter('uid = {:u}', { u: u.uid }));
                await col('users').update(u.uid, { shortId: old.k });
                return old.k;
            } catch (e) { if (!e || e.status !== 404) console.warn('uids-cek', e); }
            if (prep) { try { await Promise.race([prep(), new Promise(r => setTimeout(r, 2500))]); } catch (e) { console.warn('idcfg', e); } }
            let netErr = 0;
            for (let i = 0; i < 24; i++) {
                const id = gen(i);
                try {
                    if (await find('uids', id)) continue;
                    await col('uids').create({ k: id, uid: u.uid });
                    await col('users').update(u.uid, { shortId: id });
                    return id;
                } catch (e) {
                    if (e && (e.status === 400 || e.status === 403)) continue;
                    if (++netErr > 4) throw e;
                    await new Promise(r => setTimeout(r, 600 * netErr));
                }
            }
            return '';
        },
        async resolveShortId(id) { const r = await find('uids', id); return r ? String(r.uid || '') : ''; },
        async addAdminUid(uid, shortId, by) { await put('admin_uids', uid, { shortId: String(shortId || ''), addedBy: String(by || ''), addedAt: Date.now() }); },
        async removeAdminUid(uid) { await drop('admin_uids', uid); },
        async listAdminUids() { return (await col('admin_uids').getFullList()).map(rowK); },
        async loadIdConfig(email) {
            const out = { domains: [], custom: '' };
            try { out.domains = (await col('id_domains').getFullList()).map(r => ({ domain: r.k, ...(r.data || {}) })); } catch (e) { }
            try { if (email) { const c = await find('id_custom', String(email).toLowerCase()); if (c) out.custom = String((c.data || {}).code || ''); } } catch (e) { }
            return out;
        },
        async listIdDomains() { return (await col('id_domains').getFullList()).map(rowK); },
        async saveIdDomain(domain, suffix, pretty) { await put('id_domains', domain, { suffix: String(suffix), pretty: !!pretty }); },
        async removeIdDomain(domain) { await drop('id_domains', domain); },
        async listIdCustom() { return (await col('id_custom').getFullList()).map(rowK); },
        async saveIdCustom(email, code) { await put('id_custom', String(email).toLowerCase(), { code: String(code) }); },
        async removeIdCustom(email) { await drop('id_custom', String(email).toLowerCase()); },
        async setUserShortId(uid, newId, oldId) {
            await col('uids').create({ k: newId, uid: uid });
            await col('users').update(uid, { shortId: newId });
            if (oldId && oldId !== newId) { try { await drop('uids', oldId); } catch (e) { } }
        },
        async listFeedback() {
            return (await col('feedback').getList(1, 100, { sort: '-created' })).items.map(rowId);
        },
        onAuth(cb) {
            const fire = () => cb(pb.authStore.isValid ? toUser(pb.authStore.record) : null);
            fire();
            return pb.authStore.onChange(fire);
        },
        async signIn() {
            const w = window.open('', 'pb_oauth', 'width=520,height=680');
            const a = await col('users').authWithOAuth2({
                provider: 'google',
                urlCallback: url => { if (w) w.location.href = url; else window.open(url, '_blank'); }
            });
            const meta = a.meta || {};
            try { await col('users').update(a.record.id, { photo: meta.avatarUrl || a.record.photo || '', name: a.record.name || meta.name || '' }); } catch (e) { }
        },
        async signOut() { pb.authStore.clear(); },
        async getIdToken() { return null; },
        subMessages(cb, onErr) {
            return live('forum_messages', async () => (await col('forum_messages').getList(1, 200, { sort: '-created' })).items.reverse().map(rowId), cb, onErr);
        },
        async send(m) { await col('forum_messages').create({ uid: String(m.uid || ''), data: m }); },
        async remove(id) { await col('forum_messages').delete(id); },
        async react(id, key, uid, on) {
            const r = await col('forum_messages').getOne(id);
            const d = r.data || {};
            d.reactions = d.reactions || {};
            d.reactions[key] = toggle(d.reactions[key], uid, on);
            await col('forum_messages').update(id, { data: d });
        },
        async ensureJoined(user) {
            if (await find('forum_members', user.uid)) return;
            await col('forum_members').create({ k: user.uid, data: { name: user.name, photo: user.photo } });
            await col('forum_messages').create({ uid: '', data: { type: 'system', text: `@${user.name} telah join dengan forum chat` } });
        },
        subLeaderboard(cb, onErr) {
            return live('leaderboard', async () => (await col('leaderboard').getList(1, 50, { sort: '-score' })).items.map(rowK), cb, onErr);
        },
        async upsertScore(user, { score, subject }) {
            const r = await find('leaderboard', user.uid);
            const d = { ...((r && r.data) || {}), uid: user.uid, name: user.name, photo: user.photo, score, subject };
            await put('leaderboard', user.uid, d, { score: Number(score) || 0 });
        },
        subFeedback(cb, onErr) {
            return live('feedback', async () => (await col('feedback').getList(1, 100, { sort: '-created' })).items.map(rowId), cb, onErr);
        },
        async addFeedback(f) { await col('feedback').create({ uid: String(f.uid || ''), data: { ...f, helpful: [] } }); },
        async voteFeedback(id, uid, on) {
            const r = await col('feedback').getOne(id);
            await col('feedback').update(id, { data: { ...(r.data || {}), helpful: toggle((r.data || {}).helpful, uid, on) } });
        },
        async removeFeedback(id) { await col('feedback').delete(id); },
        async toggleLike(targetUid, uid, on) {
            const r = await find('leaderboard', targetUid);
            if (!r) return;
            await col('leaderboard').update(r.id, { data: { ...(r.data || {}), likes: toggle((r.data || {}).likes, uid, on) } });
        },
        /* Duel Soal belum tersedia untuk PocketBase */
        async getUserProgress() { return null; },
        async setPresence() { throw new Error('Duel belum didukung di PocketBase'); },
        async dropPresence() { },
        subPresence(cb, onErr) { if (onErr) onErr(new Error('Duel belum didukung di PocketBase')); return () => { }; },
        async createDuel() { throw new Error('Duel belum didukung di PocketBase'); },
        subDuels(uid, cb, onErr) { if (onErr) onErr(new Error('Duel belum didukung di PocketBase')); return () => { }; },
        async updateDuel() { },
        async deleteDuel() { }
    };

    /* PocketBase memberi status 401/403 saat aturan menolak; beri kode yang dipahami panel Admin */
    Object.keys(be).forEach(k => {
        if (typeof be[k] !== 'function' || /^(onAuth|sub)/.test(k)) return;
        const f = be[k];
        be[k] = async (...a) => {
            try { return await f(...a); }
            catch (e) { if (e && (e.status === 401 || e.status === 403)) e.code = 'permission-denied'; throw e; }
        };
    });
    return be;
}
