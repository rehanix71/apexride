# ApexRide: Progress

Last updated: 20 December 2026. Branch: `agentic-web`. Live site: [apexride-store.vercel.app](https://apexride-store.vercel.app).

See also: [README.md](README.md), [FLOW.md](FLOW.md) (diagrams) and [docs/flow-live.html](docs/flow-live.html) (animated, step-by-step version).

---

## Done

### Store (before the hackathon)
- **Catalog:** 35 sample parts in 6 categories. The list is `PRODUCTS` in `src/pages/products/catalog.js`; the page works on a copy (`products` in `products-logic.js`).
- **Filters:** name search, category, max price, car type and sort (`window.applyFilters` → `filterProducts`).
- **Add / edit / delete:** pop-up forms and a confirm box (`window.openAddModal`, `window.openEditModal`, `window.deleteProduct`).
- **Quick AI search:** `src/pages/products/ai-search.js` sends the sentence to `api/ai-search.js`, which asks Groq (`openai/gpt-oss-120b`, can be changed with the `GROQ_MODEL` env var) for a JSON filter object. The key stays on the server.
- **Firebase login:** sign up, sign in, Google sign-in, "Forgot password" email, logout (`signin.js`, `signup.js`, `auth-nav.js`).
- **Design:** one design system (`design-system.js`, `design-system.css`), dark and light theme, Apex Peak logo, Unsplash photos, Archivo font.

### Hackathon (from 18 December 2026)
- **Honest demo data:** made-up ratings removed; sample fitting data added (`fits`, `needsFitting`, `fittingHours`); a demo banner on Products.
- **Cart and demo order:** `src/pages/products/cart.js` (`createCart`, `checkDemoOrder`, `placeDemoOrder`), shown on the page by `renderCart`. No payment.
- **Scroll reveal:** `src/styles/reveal.js` and `reveal.css`; nothing moves for reduced-motion users.
- **Agentic site:** `site-actions.js` (6 actions), `apexride.hocon` → `apexride.network.json`, `agent-manifest.json`, `.well-known/`, `bridge/`, and the browser runtime in `runtime/`.
- **Ask ApexRide assistant:** started by `AssistantMount.start` in `site.js`. The demo order uses the page's own dialog (`AssistantMount.review`, `openDialog`). Chat fields are marked so password managers do not fill them (`protectFields`, `watchNewFields`).
- **Chat sizing:** the chat grows with its content and the request box grows up to five lines (`ChatSizing`).
- **Clear labels:** "Quick AI search" (free) and "Ask ApexRide" (needs your own free key, with a Google AI Studio link). The "add a key" help shows once, in the chat (`hideSetupRepeat`).
- **Google AI Studio lite model:** `AssistantMount.useGoogleModel` sets `models/gemini-flash-lite-latest` for the button and for pasted AI Studio keys.
- **Search fixes:** `matchesSearchTerm` matches singular and plural; `termRepeatsCategory` keeps "brakes" out of the search box when the category is already Brakes.
- **Tests:** 64 tests in `tests/` (`node --test tests/*.test.mjs`), all passing.
- **Docs:** README, this file, FLOW.md, docs/flow-live.html and an MIT LICENSE (runtime/ stays Apache-2.0).

---

## Left to do

- [x] Add the screenshots to `docs/screenshots/` and link them in the README (4 screenshots, 20 Dec 2026).
- [ ] Test sign-in for real on the live site: sign up, sign in, Google, forgot password, logout.
- [ ] Test Quick AI search on the live site ("cheap brakes for my hatchback" should show brake parts).
- [ ] Test the assistant on the live site with a Google AI Studio key: a question, add to cart, a demo order with the dialog (both buttons).
- [x] Try questions in Roman Urdu. Tested 20 Dec 2026 (local and Vercel preview): "mera pass civic hai brakes kon se fit hongi" was answered in Roman Urdu, with the Civic treated as a sedan.

---

## Known limits

- **Products are not saved.** Add, edit and delete change a list in memory. Reloading brings back the 35 sample parts.
- **Anyone can edit the catalog.** Add, edit and delete do not check if you are logged in.
- **Cart and demo orders are lost on reload.** They live in memory only.
- **The assistant needs the visitor's own AI key.** Free tiers have usage limits, so a busy provider can answer with a rate-limit error.
- **Quick AI search only works on Vercel.** Opening the site from a local static server gives an error message under the search box.
- **The AI search answer is only partly checked.** `api/ai-search.js` parses the model's JSON but does not check each field; `applyAiFilters` in the browser keeps category, car type and sort to valid values.
- **Roman Urdu: tested 20 Dec 2026, one question.** Nothing in the code asks for it; the reply depends on the model, so other models may answer less well.
- **Contact form does not send anything.** There is no email backend.
- **The Google AI Studio model is set by an override.** `site.js` changes the runtime's exported `API_KEY_PROVIDERS` list to `models/gemini-flash-lite-latest` before boot, because the runtime has no setting for it. A runtime update that copies or renames that list would undo it (a test catches a rename).
- **Tailwind is loaded from its CDN.** That is slower than a built CSS file, and Tailwind prints a warning about it in the console.

---

## Concepts I can explain

| Concept | File | Function / where |
|---|---|---|
| Array `map` | `src/pages/products/products-logic.js` | `renderProducts` (`data.map`), `fitsText` |
| Array `filter` and `sort` | `src/pages/products/catalog.js` | `filterProducts` (`list.filter`, `filteredData.sort`) |
| Array `reduce` | `src/pages/products/products-logic.js`, `cart.js` | `updateStats` (total price), `snapshot` in cart.js (item count, total) |
| Array `find`, `push`, `some` | `src/pages/products/products-logic.js` | `window.openEditModal` (`find`), `addForm` submit (`push`, unique ID with `some`) |
| String methods (`trim`, `toUpperCase`, `substring`, `concat`, `includes`, `replace`, `split`, `join`, `charAt`, `indexOf`) | `src/pages/products/products-logic.js` | `renderProducts` |
| Singular / plural matching | `src/pages/products/catalog.js` | `singularize`, `matchesSearchTerm`, `termRepeatsCategory` |
| Spread operator to copy | `src/pages/products/products-logic.js` | `products` copy at the top, `updateForm` submit (`...p`) |
| Building HTML from data (template strings, `innerHTML`) | `src/pages/products/products-logic.js` | `renderProducts`, `renderCart` |
| Escaping user text (XSS safety) | `src/pages/products/products-logic.js` | `escapeHtml` |
| ES modules, `import` / `export` | `catalog.js`, `cart.js`, `products-logic.js`, `site.js`, `site-actions.js` | `export const PRODUCTS`, `export const App`, `export class AssistantMount` |
| Exposing functions on `window` for a plain script | `src/pages/products/products-logic.js` | `window.applyFilters`, `window.termRepeatsCategory` |
| Closures (private state) | `src/pages/products/cart.js` | `createCart` |
| Reading the URL (`URLSearchParams`) | `src/pages/products/products-logic.js` | `urlCategory` |
| Events (`click`, `submit`, `input`, `change`, `keydown`) | `products-logic.js`, `ai-search.js`, `nav-menu.js`, `signin.js` | `addForm` submit, `handleAiSearch`, `setOpen` |
| `async` / `await` and `fetch` | `src/pages/products/ai-search.js` | `interpretQuery`, `handleAiSearch` |
| `try` / `catch` / `finally` | `src/pages/products/ai-search.js`, `site.js` | `handleAiSearch`, `AssistantMount.start` |
| Dynamic `import()` | `site.js` | `AssistantMount.start` (loads `runtime/index.js` and `runtime/ui.js`) |
| Serverless function, secret key in an env variable | `api/ai-search.js` | `handler` (`process.env.GROQ_API_KEY`) |
| Asking an LLM for strict JSON | `api/ai-search.js` | `SYSTEM_PROMPT`, `temperature: 0`, `response_format` |
| Checking outside data | `src/pages/products/ai-search.js` | `applyAiFilters` (`VALID_CATEGORIES`, `VALID_CAR_TYPES`, `validSorts`) |
| Tools for an AI agent (name, description, JSON schema) | `site-actions.js` | `searchProductsAction`, `placeDemoOrderAction` (`effect: "irreversible"`) |
| Human confirm before an irreversible action | `site.js` | `AssistantMount.review`, `reviewDetails`, `openDialog` |
| Stale data check (version number) | `src/pages/products/products-logic.js` | `checkDemoOrder` (`expectedVersion` vs `cartVersion`) |
| Native `<dialog>` and focus | `site.js` | `openDialog` (`showModal`), `finishDialog`, `keepFocusInChat` |
| `MutationObserver` | `site.js` | `watchNewFields`, `hideSetupRepeat`, `ChatSizing.followNewest` |
| `IntersectionObserver` | `src/styles/reveal.js` | scroll reveal |
| Promises with `.then` / `.catch` | `src/pages/sign in/signin.js`, `src/pages/sign up/signup.js` | form submit handlers |
| Firebase: account, sign in, Google popup, reset email | `signup.js`, `signin.js`, `firebase-config.js` | `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signInWithPopup`, `sendPasswordResetEmail` |
| Listening for login changes | `src/constants/auth-nav.js` | `auth.onAuthStateChanged`, `auth.signOut` |
| Error codes to friendly messages | `signin.js`, `signup.js` | `friendlyError`, `showError` |
| `localStorage` | `src/styles/design-system.js`, `src/constants/themeconstants.js` | saved theme |
| IIFE (run once, keep variables private) | `design-system.js`, `themeconstants.js`, `nav-menu.js` | whole file |
| Waiting for the DOM (`DOMContentLoaded`, `readyState`) | `themeconstants.js`, `nav-menu.js`, `auth-nav.js` | `init`, `DOMContentLoaded` listener |
| CSS variables as design tokens | `src/styles/design-system.css` | `:root`, `html.dark` |
| `matchMedia` and `prefers-reduced-motion` | `nav-menu.js`, `reveal.js`, `design-system.css`, `docs/flow-live.html` | `onChange`, `reducedMotion`, media query, `reduceMotion` |
| Animation with `requestAnimationFrame` | `docs/flow-live.html` | `moveDot` |
| SVG drawn by JavaScript | `docs/flow-live.html` | `buildDiagram`, `edgeLine`, `borderPoint` |
| Unit tests with stubs | `tests/` | `node:test`, `StubDocument`, `vm.runInNewContext` (search.test.mjs) |
