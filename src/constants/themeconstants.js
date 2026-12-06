// src/constants/themeconstants.js
//
// Dark / light theme toggle. Dark is the default.
// The saved theme is applied early by src/styles/design-system.js (no flash);
// this file only wires up the #themeToggleBtn button.
// All colours come from CSS variables in src/styles/design-system.css,
// so we only need to add/remove the "dark" class on <html>.

(function () {
    const root = document.documentElement;

    const updateButton = (btn) => {
        const label = root.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
    };

    const init = () => {
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (!themeToggleBtn) return;

        updateButton(themeToggleBtn);

        themeToggleBtn.addEventListener('click', () => {
            const isDarkMode = !root.classList.contains('dark');
            root.classList.toggle('dark', isDarkMode);
            try {
                localStorage.setItem('theme', isDarkMode ? 'dark' : 'light'); // Save setting
            } catch (e) { /* storage blocked - theme still changes for this page */ }
            updateButton(themeToggleBtn);
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
