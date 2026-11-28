/* GEALDO · Service worker. Dua tugas: (1) membuat muat ulang halaman cepat dan mulus
   (cache per versi, "stale-while-revalidate"), (2) menampilkan notifikasi sistem.
   Versi diambil dari sw.js?v=<versi> (diatur js/sistem/pembaruan.js dari version.json). */
var VER = (new URL(self.location.href).searchParams.get('v')) || '0';
var CACHE = 'gealdo-' + VER, FONT = 'gealdo-font-v1';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== FONT; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

function isStatic(u) { return /\.(js|css|json|svg|png|jpg|jpeg|webp|gif|woff2?|ico|mp3|wav)$/i.test(u.pathname); }

self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var u = new URL(req.url);
    /* font Google: cache pertama */
    if (u.hostname === 'fonts.gstatic.com') {
        e.respondWith(caches.open(FONT).then(function (c) { return c.match(req).then(function (h) { return h || fetch(req).then(function (r) { c.put(req, r.clone()); return r; }); }); }));
        return;
    }
    if (u.origin !== self.location.origin) return;
    if (u.pathname.endsWith('/version.json') || u.pathname.endsWith('/sw.js')) return;   /* selalu segar */
    /* halaman: jaringan dulu, cadangan cache saat offline */
    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); return r; })
            .catch(function () { return caches.match(req).then(function (h) { return h || caches.match('gogo.html'); }); }));
        return;
    }
    if (!isStatic(u)) return;
    /* berkas statis: tampilkan cache seketika, perbarui diam-diam di latar */
    e.respondWith(caches.open(CACHE).then(function (c) {
        return c.match(req).then(function (h) {
            var net = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return h; });
            return h || net;
        });
    }));
});

self.addEventListener('notificationclick', function (e) {
    e.notification.close();
    var aksi = e.notification.data && e.notification.data.aksi;
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
        var c = cs[0];
        if (c) { c.postMessage({ tipe: 'klik-notif', aksi: aksi }); return c.focus(); }
        return self.clients.openWindow('gogo.html');
    }));
});
