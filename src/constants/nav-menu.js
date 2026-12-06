// src/constants/nav-menu.js
//
// Mobile menu button for the navbar (shown below the md breakpoint).
// Opens/closes #navMenu, keeps aria-expanded in sync, closes on Escape
// and when the screen grows to desktop size.

(function () {
    const init = () => {
        const btn = document.getElementById('navMenuBtn');
        const menu = document.getElementById('navMenu');
        if (!btn || !menu) return;

        const setOpen = (open) => {
            menu.classList.toggle('hidden', !open);
            btn.setAttribute('aria-expanded', String(open));
            btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        };

        btn.addEventListener('click', () => {
            setOpen(btn.getAttribute('aria-expanded') !== 'true');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                btn.focus();
            }
        });

        const desktop = window.matchMedia('(min-width: 768px)');
        const onChange = (e) => { if (e.matches) setOpen(false); };
        if (desktop.addEventListener) desktop.addEventListener('change', onChange);
        else if (desktop.addListener) desktop.addListener(onChange);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
