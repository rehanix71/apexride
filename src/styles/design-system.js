// src/styles/design-system.js
//
// ApexRide design system - part 1 of 2 (part 2 is design-system.css).
// Load this right AFTER the Tailwind CDN script and BEFORE the CSS file on every page.
//
// 1. Applies the saved theme before the page paints (no white flash).
//    Dark is the default; "light" is only used if the user picked it.
// 2. Tells Tailwind about our design tokens, so classes like
//    bg-canvas, bg-card, text-fg, text-muted, text-accent, border-line work.
//    The actual colour values live in design-system.css as CSS variables,
//    so light/dark switching is done in ONE place.

(function () {
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
    document.documentElement.classList.toggle('dark', stored !== 'light');

    window.tailwind = window.tailwind || {};
    window.tailwind.config = {
        darkMode: 'class',
        theme: {
            extend: {
                fontFamily: {
                    sans: ['Archivo', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
                },
                colors: {
                    canvas: 'rgb(var(--ar-canvas) / <alpha-value>)', // page background (#0D0F12 in dark)
                    card: 'rgb(var(--ar-card) / <alpha-value>)',     // cards (zinc-900 in dark)
                    field: 'rgb(var(--ar-field) / <alpha-value>)',   // inputs
                    fg: 'rgb(var(--ar-fg) / <alpha-value>)',         // main text (white in dark)
                    muted: 'rgb(var(--ar-muted) / <alpha-value>)',   // secondary text (zinc-400 in dark)
                    accent: 'rgb(var(--ar-accent) / <alpha-value>)', // accent text (rose-500 in dark)
                    line: 'var(--ar-line)',                          // borders (white/10 in dark)
                },
            },
        },
    };
})();
