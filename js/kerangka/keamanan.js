window.safeId = function (x) { return String(x == null ? '' : x).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); };
window.safeImg = function (u) { u = String(u || ''); return /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(u) && u.length < 600000 ? u : ''; };
