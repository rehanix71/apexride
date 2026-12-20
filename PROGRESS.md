# ApexRide: Progress

Last updated: 6 December 2026. Branch: `main` (fresh repo history). Live site: [apexride-store.vercel.app](https://apexride-store.vercel.app).

See also: [FLOW.md](FLOW.md) (diagrams) and [docs/flow-live.html](docs/flow-live.html) (animated, step-by-step version).

---

## Done

### Features
- **Product catalog:** 35 parts in 6 categories (Engine, Exhaust, Lighting, Body, Brakes, Suspension). The list lives in the `products` array in `src/pages/products/products-logic.js`.
- **Search, filter, sort:** search by name or description, filter by category, max price and min rating, sort by price or rating (`window.applyFilters`).
- **Add / edit / delete (CRUD):** pop-up forms for add and edit, a confirm box for delete (`window.openAddModal`, `window.openEditModal`, `window.deleteProduct`).
- **AI search:** type a request in plain English. The browser sends it to `api/ai-search.js` (a Vercel serverless function), which asks the Groq API (model `openai/gpt-oss-120b`, can be changed with the `GROQ_MODEL` env var) to turn it into filters. The Groq key stays on the server.
- **Firebase login:** sign up with email and password, sign in, Google sign-in, "Forgot password" email, and logout from the navbar.
- **Auth-aware navbar:** on every page, `src/constants/auth-nav.js` shows "Hi, name" and "Logout" when you are logged in.
- **Theme:** dark by default, light mode with the toggle button, saved in `localStorage`.

### Redesign (dark rose style)
- One design system for every page: `src/styles/design-system.js` (Tailwind settings, applies the saved theme before the page shows) and `src/styles/design-system.css` (colours, cards, buttons, inputs).
- Sticky blurred navbar with a mobile menu button (`src/constants/nav-menu.js`).
- New layouts for all 6 pages: Home, Products, About, Contact, Sign In, Sign Up.
- AI search box and filters merged into one search-bar card on the Products page.
- Accessibility: labels on every field, visible focus outlines, skip link, `aria-expanded` and `aria-pressed` on buttons, screen-reader status messages, hover animations turned off for `prefers-reduced-motion`.
- Primary button hover changed to rose-700 so white text keeps good contrast (6.29:1).
- Font: Archivo.

### Logo
- "Apex Peak" logo: `assets/logo.svg` (dark mode) and `assets/logo-light.svg` (light mode). The wordmark letters are outlines, so the logo looks the same in every browser.
- Favicons: `favicon.svg` and a 32px `favicon.png`, linked on every page.

### Photos and icons
- 6 category photos from Unsplash in `assets/categories/` (800px WebP), plus the hero photo `assets/hero.webp` (1600px WebP). All credited in the README.
- Real category icons: Material Design Icons (`@mdi/js`) and Tabler `car-suspension`.
- Home page photo cards link to `products.html?category=...`, which opens Products already filtered.
- Quick category photo buttons on the Products page, kept in sync with the Category dropdown (`syncCategoryChips`).

### Documentation
- `PROGRESS.md` (this file), `FLOW.md` (Mermaid diagrams) and `docs/flow-live.html` (animated diagrams, works offline by double-click), all linked from the README.
- A private `ACCOUNTS.md` lists the outside services. It is in `.gitignore`, so it is never committed.

### Accounts and deployment
- **New Firebase project:** `apexride-570de` (Spark, free); the config is in `src/constants/firebase-config.js`.
- **New Vercel project:** `apexride`, live at [apexride-store.vercel.app](https://apexride-store.vercel.app) (also `apexride-puce.vercel.app`), Hobby plan (free).
- **New Groq key:** set as the `GROQ_API_KEY` environment variable in Vercel.
- **AI model switch:** Groq shut down `llama-3.3-70b-versatile`; AI search now uses `openai/gpt-oss-120b`, set in one `MODEL` constant in `api/ai-search.js` (can be changed with the `GROQ_MODEL` env var).
- **Fresh repo history:** the GitHub repo was restarted on `main`, so the redesign is now on `main` and no old keys are in the history.

### Bug fixes
- **Theme fought itself on Products:** two scripts both toggled the theme. Now only `themeconstants.js` does it.
- **Duplicate product IDs:** "Add Product" could pick an ID that already existed (for example PRD-503), so Edit and Delete hit the wrong product. It now keeps picking until the ID is unused.
- **Broken card HTML:** a product name typed with `<` or `"` could break the card. Names and descriptions now go through `escapeHtml`.
- **Contact form reloaded the page:** it now stops the reload and says honestly that it is not connected to email yet.
- **Mixed Tailwind versions:** About and Contact loaded Tailwind v4 while the other pages used v3. All pages now use the same one.

---

## Left to do

- [ ] **Test sign-in for real:** sign up, sign in, Google sign-in, forgot password and logout with a real account on the deployed site. (Local tests only covered the error message path.)
- [ ] **Test AI search for real:** local tests used a fake server answer, because `/api/ai-search` only runs on Vercel.

---

## Known limits

- **Products are not saved.** Add, edit and delete change an array in memory. Reloading the page brings back the original 35 parts.
- **Anyone can edit the catalog.** Add, edit and delete do not check if you are logged in.
- **`src/database/products-database.js` is not used.** Nothing imports it, and its data differs a little from the array in `products-logic.js`.
- **AI search only works on Vercel.** Opening the HTML files directly gives an error message in the search box.
- **The AI answer is trusted as-is.** `api/ai-search.js` parses the model's JSON but does not check each field; `applyAiFilters` in the browser does clamp category, rating and sort to valid values.
- **Contact form does not send anything.** There is no email backend.
- **Ratings are demo data.** They come from the product list, not from real customers.
- **The Google AI Studio model is set by an override.** `site.js` changes the runtime's exported `API_KEY_PROVIDERS` list to `models/gemini-flash-lite-latest` before boot, because the runtime has no setting for it. A runtime update that copies or renames that list would undo it (a test catches a rename).
- **Tailwind is loaded from its CDN.** That is fine for a student project but is slower than a built CSS file, and Tailwind prints a warning about it in the console.

---

## Concepts I can explain

| Concept | File | Function / where |
|---|---|---|
| Array `map` | `src/pages/products/products-logic.js` | `renderProducts` (`data.map`), `updateForm` submit (`products.map`) |
| Array `filter` | `src/pages/products/products-logic.js` | `window.applyFilters` (`products.filter`), `window.deleteProduct` |
| Array `reduce`, `every`, `some` | `src/pages/products/products-logic.js` | `updateStats` |
| Array `sort` | `src/pages/products/products-logic.js` | `window.applyFilters` (`filteredData.sort`) |
| Array `find`, `push`, `some` | `src/pages/products/products-logic.js` | `window.openEditModal` (`find`), `addForm` submit (`push`, unique ID check with `some`) |
| String methods (`trim`, `toUpperCase`, `substring`, `concat`, `includes`, `replace`, `split`, `join`, `charAt`, `indexOf`) | `src/pages/products/products-logic.js` | `renderProducts` |
| Spread operator to copy an object | `src/pages/products/products-logic.js` | `updateForm` submit handler (`...p`) |
| Building HTML from data (template strings, `innerHTML`) | `src/pages/products/products-logic.js` | `renderProducts` |
| Escaping user text (XSS safety) | `src/pages/products/products-logic.js` | `escapeHtml` |
| ES module + exposing functions on `window` for `onclick` | `src/pages/products/products.html`, `products-logic.js` | `window.applyFilters`, `window.openAddModal`, `window.openEditModal`, `window.deleteProduct` |
| Reading the URL (`URLSearchParams`) | `src/pages/products/products-logic.js` | section 10 (`urlCategory`) |
| Events: `click`, `submit`, `input`, `change`, `keydown` | `products-logic.js`, `ai-search.js`, `nav-menu.js`, `signin.js`, `signup.js` | e.g. `addForm` submit, `handleAiSearch`, `setOpen` |
| `async` / `await` and `fetch` | `src/pages/products/ai-search.js` | `interpretQuery`, `handleAiSearch` |
| `try` / `catch` / `finally` | `src/pages/products/ai-search.js` | `handleAiSearch` |
| Serverless function, secret key in an environment variable | `api/ai-search.js` | `handler` (`process.env.GROQ_API_KEY`) |
| Asking an LLM for strict JSON | `api/ai-search.js` | `handler` (`SYSTEM_PROMPT`, `temperature: 0`, `response_format`) |
| Checking and cleaning outside data | `src/pages/products/ai-search.js` | `applyAiFilters` (`VALID_CATEGORIES`, `closestRating`, `validSorts`) |
| Promises with `.then` / `.catch` | `src/pages/sign in/signin.js`, `src/pages/sign up/signup.js` | form submit handlers |
| Firebase: create account, sign in, Google popup, reset email | `signup.js`, `signin.js`, `src/constants/firebase-config.js` | `auth.createUserWithEmailAndPassword`, `auth.signInWithEmailAndPassword`, `auth.signInWithPopup`, `auth.sendPasswordResetEmail` |
| Listening for login changes | `src/constants/auth-nav.js` | `auth.onAuthStateChanged`, `auth.signOut` |
| Error codes to friendly messages | `signin.js`, `signup.js` | `friendlyError`, `showError` |
| `localStorage` | `src/styles/design-system.js`, `src/constants/themeconstants.js` | IIFE in design-system.js, theme button click in `init` |
| IIFE (run once, keep variables private) | `design-system.js`, `themeconstants.js`, `nav-menu.js` | whole file |
| Waiting for the DOM (`DOMContentLoaded`, `readyState`) | `themeconstants.js`, `nav-menu.js`, `auth-nav.js` | `init` (themeconstants, nav-menu); `DOMContentLoaded` listener (auth-nav) |
| CSS variables as design tokens, dark and light | `src/styles/design-system.css` | `:root`, `html.dark` |
| Tailwind config, `darkMode: 'class'` | `src/styles/design-system.js` | `window.tailwind.config` |
| `matchMedia` (react to screen size / motion setting) | `src/constants/nav-menu.js`, `docs/flow-live.html` | `onChange` in nav-menu.js, `reduceMotion` in flow-live |
| Accessibility (`aria-expanded`, `aria-pressed`, `aria-live`, labels, focus) | `nav-menu.js`, `products-logic.js`, page HTML | `setOpen`, `syncCategoryChips` |
| `prefers-reduced-motion` | `src/styles/design-system.css`, `docs/flow-live.html` | media query; `go` skips `moveDot` |
| Animation with `requestAnimationFrame` | `docs/flow-live.html` | `moveDot` |
| SVG drawn by JavaScript | `docs/flow-live.html` | `buildDiagram`, `edgeLine`, `borderPoint` |
| Mobile-first responsive layout | every page | `sm:`, `md:`, `lg:` classes |
