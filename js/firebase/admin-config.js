/* =====================================================================
   DAFTAR ADMIN. Isi dengan email lengkap, atau akhiran domain yang diawali @.
   WAJIB sama dengan daftar di firestore.rules (fungsi isAdmin), karena
   aturan server-lah yang benar-benar mengunci akses.
   ===================================================================== */
window.ADMIN_ALLOW = [
    'programmerterkeren@gmail.com'
];
/* Kunci UID: admin dikenali dari ID akun Firebase (tidak butuh email). Salin UID dari Pengaturan > "ID akun",
   tempel di sini DAN di fungsi isOwner() pada firestore.rules. */
window.ADMIN_UIDS = [
    /* 'TEMPEL_UID_DI_SINI' */
];
/* ===== ID AKUN PENDEK =====
   Setiap akun otomatis mendapat ID pendek (alias dari UID Firebase) saat pertama login.
   Semua akun memakai bentuk yang SAMA, apa pun domain emailnya: {3 angka}{4 huruf}@2903uid, mis. 482KQTR@2903uid.
   Admin bisa mengganti ID siapa saja (tab Pengguna > Ganti ID) atau menetapkan ID untuk email tertentu (tab ID).
   GZ_CUSTOM_IDS di bawah hanya untuk ID khusus lewat kode (3 angka + 4 huruf, tanpa akhiran). */
window.GZ_ID_RULES = [];
window.GZ_ID_DEFAULT = { suffix: '@2903uid', pretty: false };
window.GZ_CUSTOM_IDS = {
    /* 'budi@smp.belajar.id': '777JAYA' */
};
window.GZ_PRETTY_DIGITS = ['777', '888', '999', '111', '222', '333', '555', '666', '123', '321', '456', '789', '100', '200', '300', '500', '369', '168', '808', '212', '313', '707', '101', '202'];
window.GZ_PRETTY_LETTERS = ['JAYA', 'BEST', 'STAR', 'GOLD', 'TOPS', 'WINS', 'ACES', 'HERO', 'KING', 'PROS', 'ABCD', 'AAAA', 'ZZZZ', 'MAJU', 'SIAP', 'BAIK', 'KUAT'];
window.gzMakeId = function (email, attempt) {
    var e = String(email || '').trim().toLowerCase(), i;
    var rnd = function (n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
    var custom = (window.GZ_CUSTOM_IDS || {})[e];
    if (custom && attempt === 0 && /^[0-9]{3}[A-Za-z]{4}$/.test(custom)) return String(custom).toUpperCase() + '@2903uid';
    var digits = '', letters = '';
    for (i = 0; i < 3; i++) digits += rnd(10);
    for (i = 0; i < 4; i++) letters += String.fromCharCode(65 + rnd(26));
    return digits + letters + '@2903uid';
};
window.GZ_ID_RULES_BASE = window.GZ_ID_RULES.slice();
/* menggabungkan pengaturan dari server (halaman Admin > ID) dengan bawaan */
window.gzApplyIdConfig = function (c, email) {
    var map = {};
    (window.GZ_ID_RULES_BASE || []).forEach(function (r) { map[String(r.domain).toLowerCase()] = r; });
    ([]).forEach(function (d) {
        var k = '@' + String(d.domain).toLowerCase();
        map[k] = { domain: k, suffix: '@' + String(d.suffix) + 'uid', pretty: !!d.pretty };
    });
    window.GZ_ID_RULES = Object.keys(map).map(function (k) { return map[k]; });
    if (c && c.custom && email) window.GZ_CUSTOM_IDS[String(email).toLowerCase()] = String(c.custom);
};
