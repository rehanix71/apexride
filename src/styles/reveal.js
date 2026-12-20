// ==========================================
// SCROLL REVEAL (used with src/styles/reveal.css)
// ==========================================
// Load in <head> WITHOUT defer, so "reveal-ready" is on <html> before the
// first paint (no flash of content that then hides).
//
// - Elements with class "reveal" fade and slide in once, when they enter
//   the screen (IntersectionObserver).
// - Siblings that enter together (cards in a grid) get 0, 80, 160 ... ms
//   delay, at most 6 steps (0-400 ms).
// - Elements added LATER (product cards re-drawn by the filters) show at
//   once: they never wait for the observer, so none get stuck invisible.
// - Nothing is hidden if: JavaScript fails, IntersectionObserver is
//   missing, or the visitor prefers reduced motion.
(function () {
    var root = document.documentElement;
    var STEP_MS = 80;
    var MAX_STEPS = 6;

    var reducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window) || !('MutationObserver' in window)) {
        return; // never hide anything
    }

    root.classList.add('reveal-ready');

    // If anything below fails, show everything rather than leave it hidden.
    function showAll() {
        root.classList.remove('reveal-ready');
    }

    // After the animation, drop the reveal classes so the element is back
    // to its own styles (for example the cards' hover lift).
    function finish(el) {
        el.classList.remove('reveal', 'is-revealed');
        el.style.removeProperty('--reveal-delay');
    }

    function reveal(el, delayMs) {
        el.style.setProperty('--reveal-delay', delayMs + 'ms');
        el.classList.add('is-revealed');
        var done = false;
        var end = function (e) {
            if (e && (e.target !== el || e.propertyName !== 'opacity')) return;
            if (done) return;
            done = true;
            el.removeEventListener('transitionend', end);
            finish(el);
        };
        el.addEventListener('transitionend', end);
        // Backup in case transitionend never fires (tab in background, etc.)
        setTimeout(end, delayMs + 800);
    }

    // Siblings that start revealing within this time count as one group,
    // even when the browser reports them in two batches (two grid rows).
    var GROUP_MS = 150;
    var groups = new Map(); // parent element -> { step, time }

    function nextStep(parent) {
        var now = Date.now();
        var group = groups.get(parent);
        if (!group || now - group.time > GROUP_MS) group = { step: 0 };
        var step = group.step;
        groups.set(parent, { step: step + 1, time: now });
        return Math.min(step, MAX_STEPS - 1);
    }

    function start() {
        try {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el = entry.target;
                    observer.unobserve(el); // animate each element once
                    reveal(el, nextStep(el.parentElement) * STEP_MS);
                });
            }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });

            document.querySelectorAll('.reveal').forEach(function (el) {
                observer.observe(el);
            });

            // Elements added after page load (re-drawn product cards) show at
            // once. MutationObserver runs before the browser paints, so they
            // are never drawn invisible.
            new MutationObserver(function (records) {
                records.forEach(function (record) {
                    record.addedNodes.forEach(function (node) {
                        if (node.nodeType !== 1) return;
                        if (node.classList.contains('reveal')) finish(node);
                        node.querySelectorAll('.reveal').forEach(finish);
                    });
                });
            }).observe(document.body, { childList: true, subtree: true });
        } catch (err) {
            showAll();
            if (window.console) console.error('reveal.js:', err);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
