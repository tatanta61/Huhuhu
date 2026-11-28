/* =====================================================================
   Navigation Drawer
   ===================================================================== */

function toggleNavDrawer() {
    const drawer = document.getElementById('nav-drawer');

    const backdrop = document.getElementById('drawer-backdrop');

    const content = document.getElementById('drawer-content');

    const isOpen = drawer.classList.contains('pointer-events-auto');

    if (!isOpen) {
        drawer.classList.remove('pointer-events-none');
        drawer.classList.add('pointer-events-auto');

        backdrop.classList.remove('opacity-0');
        backdrop.classList.add('opacity-100');

        content.classList.remove('-translate-x-full');
    }
    else {
        backdrop.classList.remove('opacity-100');
        backdrop.classList.add('opacity-0');

        content.classList.add('-translate-x-full');

        setTimeout(() => {
            drawer.classList.remove('pointer-events-auto');
            drawer.classList.add('pointer-events-none');
        }, 300);
    }
}

function drawerNavigate(view) {
    toggleNavDrawer();
    router.navigate(view);
}
