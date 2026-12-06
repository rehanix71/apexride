// src/constants/password-toggle.js
//
// ApexRide - show/hide password button.
// Used on the Sign In and Sign Up pages. It finds every password field on the
// page and puts a small eye button inside its right edge.
//   - Click (or Enter / Space): switch between type="password" and type="text".
//   - aria-label and aria-pressed always tell screen readers the current state.
//   - When the form is submitted, every field goes back to type="password".
// Icons: Lucide "eye" and "eye-off" (lucide-static 1.88.0, ISC License).
// Styles: .ar-password-wrap / .ar-password-toggle in src/styles/design-system.css.

(function () {
    const ICON_ATTRS = 'xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';

    // Lucide "eye": shown while the password is hidden ("Show password")
    const EYE_ICON = `<svg ${ICON_ATTRS}><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`;

    // Lucide "eye-off": shown while the password is visible ("Hide password")
    const EYE_OFF_ICON = `<svg ${ICON_ATTRS}><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`;

    // Show the right icon and label for the field's current state
    function setVisible(input, button, visible) {
        input.type = visible ? 'text' : 'password';
        button.innerHTML = visible ? EYE_OFF_ICON : EYE_ICON;
        button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
        button.setAttribute('aria-pressed', visible ? 'true' : 'false');
    }

    function addToggle(input) {
        // Wrap the input so the button can sit inside its right edge
        const wrap = document.createElement('div');
        wrap.className = 'ar-password-wrap';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);

        // type="button" so it never submits the form
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ar-password-toggle';
        if (input.id) button.setAttribute('aria-controls', input.id);
        wrap.appendChild(button);
        setVisible(input, button, false);

        // A <button> already fires "click" for mouse, touch, Enter and Space
        button.addEventListener('click', () => {
            setVisible(input, button, input.type === 'password');
        });

        // Hide the password again when its form is submitted
        if (input.form) {
            input.form.addEventListener('submit', () => setVisible(input, button, false));
        }
    }

    function init() {
        document.querySelectorAll('input[type="password"]').forEach(addToggle);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
