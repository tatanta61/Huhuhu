/* TAMBAHAN: beri tooltip pada menu navbar versi ikon (laptop) tanpa mengubah markup */
window.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('header nav > button[data-nav]').forEach(function (b) {
        if (b.getAttribute('title'))
            return;

        var s = b.querySelector('span:not(.sr-only)');

        if (s && s.textContent.trim())
            b.setAttribute('title', s.textContent.trim());
    });
});
    
