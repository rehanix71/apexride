# ApexRide: How It Works

These diagrams follow the real code. File and function names match the source files.
For an animated, step-by-step version, open [docs/flow-live.html](docs/flow-live.html) in a browser.

Contents:
1. [Main flow](#1-main-flow)
2. [Page load](#2-page-load)
3. [Sign up, sign in, Google, logout](#3-sign-up-sign-in-google-logout)
4. [Products: load, filter, sort, search, add, edit, delete](#4-products)
5. [AI search](#5-ai-search)
6. [Components (files and their functions)](#6-components)
7. [File and folder map](#7-file-and-folder-map)

---

## 1. Main flow

The big picture: how a visitor moves through the site and which code runs at each point.

```mermaid
flowchart LR
    H["Home<br/>index.html"] -->|"category card or Shop Parts"| P["Products<br/>products.html?category=..."]
    P -->|"filters, quick category buttons"| F["window.applyFilters()<br/>products-logic.js"]
    P -->|"Ask AI"| AI["handleAiSearch()<br/>ai-search.js"]
    AI -->|"POST /api/ai-search"| API["handler()<br/>api/ai-search.js (Vercel)"]
    API -->|"Groq answers with JSON"| AF["applyAiFilters()"]
    AF --> F
    P -->|"Add, Edit, Delete"| CRUD["openAddModal, openEditModal,<br/>deleteProduct"]
    CRUD --> F
    F --> R["renderProducts()<br/>cards on screen"]
    H -->|"Create Account"| SU["Sign Up<br/>signup.js"]
    SI["Sign In<br/>signin.js"] --> FB["Firebase Auth"]
    SU --> FB
    FB -->|"success: back to Home"| H
    FB -.->|"onAuthStateChanged"| NAV["auth-nav.js<br/>Hi, name + Logout"]
    C["Contact<br/>contact.html"] -->|"submit on contactForm"| MSG["Message: form not connected to email yet"]
```

---

## 2. Page load

Every page loads the same shared files in the same order. The theme is applied **before** the page is drawn, so there is no white flash.

```mermaid
flowchart TD
    A["Browser opens a page<br/>(index.html, products.html, ...)"] --> B["Tailwind CDN script loads"]
    B --> C["src/styles/design-system.js<br/>localStorage.getItem('theme')"]
    C --> D{"Saved theme is 'light'?"}
    D -- "yes" --> E["Remove class 'dark' from html"]
    D -- "no or nothing saved" --> F["Keep class 'dark'<br/>(dark is the default)"]
    E --> G["design-system.js sets tailwind.config<br/>(colour tokens: canvas, card, fg, muted, accent, line)"]
    F --> G
    G --> H["src/styles/design-system.css<br/>CSS variables for dark and light, .ar-card, .ar-btn, ..."]
    H --> I["Page HTML is drawn"]
    I --> J["Firebase SDK + src/constants/firebase-config.js<br/>firebase.initializeApp, auth, googleProvider"]
    J --> K["src/constants/auth-nav.js<br/>auth.onAuthStateChanged"]
    K --> L{"User logged in?"}
    L -- "yes" --> M["navSignIn shows 'Hi, name'<br/>navSignUp becomes 'Logout'"]
    L -- "no" --> N["Show Sign In and Sign Up links"]
    J --> O["src/constants/themeconstants.js<br/>init: wires themeToggleBtn"]
    O --> P["src/constants/nav-menu.js<br/>init: wires navMenuBtn (mobile menu)"]
    P --> Q{"Which page?"}
    Q -- "products.html" --> R["products-logic.js (module)<br/>+ ai-search.js"]
    Q -- "signin.html / signup.html" --> S["signin.js / signup.js"]
    Q -- "other pages" --> T["Done"]
```

**Theme button click** (`themeconstants.js`): toggle the `dark` class on `<html>`, save `localStorage.setItem('theme', ...)`, and update the button's `aria-label` with `updateButton`.

**Mobile menu click** (`nav-menu.js`): `setOpen` shows or hides `#navMenu` and sets `aria-expanded`. Escape closes it, and so does growing the window to desktop width (`matchMedia`).

---

## 3. Sign up, sign in, Google, logout

All login work is done by Firebase Authentication. `firebase-config.js` creates the shared `auth` and `googleProvider` objects.

### Sign up (`src/pages/sign up/signup.js`)

```mermaid
sequenceDiagram
    actor U as User
    participant P as signup.html
    participant JS as signup.js
    participant FB as Firebase Auth
    U->>P: Fills name, email, password, confirm password
    U->>P: Clicks Create Account
    P->>JS: submit event on signupForm
    JS->>JS: hideError, check passwords match and are at least 8 characters
    alt Check fails
        JS-->>U: showError message in authError box
    else Check passes
        JS->>FB: auth.createUserWithEmailAndPassword(email, password)
        alt Firebase accepts
            FB-->>JS: userCredential
            JS->>FB: userCredential.user.updateProfile with displayName
            FB-->>JS: OK
            JS-->>U: Redirect to index.html
        else Firebase error, for example auth/email-already-in-use
            FB--xJS: error.code
            JS-->>U: friendlyError(code) then showError, button enabled again
        end
    end
```

### Sign in, Google, forgot password (`src/pages/sign in/signin.js`)

```mermaid
flowchart TD
    U["User on signin.html"] --> C{"What did the user click?"}
    C -- "Sign In button" --> S["submit on signinForm<br/>auth.signInWithEmailAndPassword(email, password)"]
    C -- "Continue with Google" --> G["auth.signInWithPopup(googleProvider)"]
    C -- "Forgot password?" --> F{"Email field filled?"}
    F -- "no" --> FE["showError: enter your email first"]
    F -- "yes" --> FR["auth.sendPasswordResetEmail(email)"]
    FR -- "OK" --> FS["showSuccess: reset link sent"]
    S -- "OK" --> H["Redirect to index.html"]
    G -- "OK" --> H
    S -- "error" --> E["friendlyError(error.code)<br/>showError in authError box"]
    G -- "error" --> E
    FR -- "error" --> E
```

Sign Up's "Continue with Google" button (`googleSignUpBtn` in `signup.js`) does the same `auth.signInWithPopup(googleProvider)` call.

### Navbar and logout (`src/constants/auth-nav.js`)

```mermaid
sequenceDiagram
    participant NAV as auth-nav.js
    participant FB as Firebase Auth
    actor U as User
    NAV->>FB: auth.onAuthStateChanged(callback)
    FB-->>NAV: user (logged in)
    NAV->>NAV: navSignIn text = "Hi, name", add class is-static
    NAV->>NAV: navSignUp text = "Logout", set onclick
    U->>NAV: Clicks Logout
    NAV->>FB: auth.signOut()
    FB-->>NAV: done
    NAV->>NAV: window.location.reload()
    FB-->>NAV: user is null
    NAV->>NAV: Restore Sign In and Sign Up links (from data-original-href)
```

---

## 4. Products

All of this is in `src/pages/products/products-logic.js`, loaded as a module by `products.html`.

### Load, filter, sort, render

```mermaid
flowchart TD
    A["products-logic.js loads<br/>let products = [ 35 parts ]"] --> B["Read ?category= from the URL<br/>(URLSearchParams)"]
    B --> C["window.applyFilters()"]
    I1["Typing or choosing in a filter<br/>(oninput / onchange in products.html)"] --> C
    I2["Clicking a quick category button<br/>(data-category-chip)"] --> C
    I3["AI search: applyAiFilters<br/>(ai-search.js)"] --> C
    C --> D["Read searchInput, categoryFilter,<br/>maxPriceFilter, ratingFilter, sortFilter"]
    D --> E["products.filter():<br/>name or description, category, max price, min rating"]
    E --> F{"sortFilter value"}
    F -- "priceLowHigh" --> G["sort by price, low to high"]
    F -- "priceHighLow" --> G2["sort by price, high to low"]
    F -- "ratingHighLow" --> G3["sort by rating"]
    F -- "default" --> H
    G --> H["syncCategoryChips(category)<br/>sets aria-pressed"]
    G2 --> H
    G3 --> H
    H --> R["renderProducts(data)"]
    R --> R1{"Any results?"}
    R1 -- "no" --> R2["Show emptyState"]
    R1 -- "yes" --> R3["data.map: string methods + escapeHtml<br/>build cards, productsGrid.innerHTML"]
    R2 --> S["updateStats(data)<br/>reduce: average price and rating"]
    R3 --> S
```

### Add, edit, delete

```mermaid
flowchart LR
    subgraph Add
        A1["+ Add New Product<br/>window.openAddModal()"] --> A2["addForm.reset, show addModal,<br/>focus addName"]
        A2 --> A3["submit on addForm"]
        A3 --> A4["Pick random PRD-xxx ID<br/>until no product uses it"]
        A4 --> A5["products.push(newProduct)"]
    end
    subgraph Edit
        E1["Edit button<br/>window.openEditModal(id)"] --> E2["products.find(id),<br/>fill the edit form, show updateModal"]
        E2 --> E3["submit on updateForm"]
        E3 --> E4["products.map with spread:<br/>replace the matching product"]
    end
    subgraph Delete
        D1["Delete button<br/>window.deleteProduct(id)"] --> D2{"confirm()?"}
        D2 -- "yes" --> D3["products.filter: remove it"]
    end
    A5 --> R["window.applyFilters()<br/>re-render the grid"]
    E4 --> R
    D3 --> R
    K["Escape key<br/>(keydown listener)"] --> X["Hide addModal and updateModal"]
```

Changes are kept only in memory. A page reload brings back the original list.

---

## 5. AI search

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser: ai-search.js
    participant V as Vercel: api/ai-search.js
    participant G as Groq API (llama-3.3-70b-versatile)
    participant L as products-logic.js
    U->>B: Types a request, clicks Ask AI or presses Enter
    B->>B: handleAiSearch: disable aiSearchBtn, showStatus "Interpreting your request"
    B->>V: interpretQuery: fetch POST /api/ai-search with JSON query
    V->>V: handler: 405 if not POST, 400 if query is missing
    V->>V: Build SYSTEM_PROMPT with VALID_CATEGORIES
    V->>G: POST chat/completions, Bearer GROQ_API_KEY, temperature 0, response_format json_object
    G-->>V: choices[0].message.content (JSON text)
    V->>V: JSON.parse(raw)
    V-->>B: 200 with searchTerm, category, maxPrice, minRating, sortBy
    B->>B: applyAiFilters: fill searchInput, categoryFilter, maxPriceFilter, ratingFilter, sortFilter
    B->>L: window.applyFilters()
    L-->>U: Filtered product cards
    B-->>U: showStatus "Showing products ..." and re-enable the button
    alt Any error (Groq error, bad JSON, no server)
        V-->>B: error status with an error message
        B-->>U: showStatus(message, true) in red
    end
```

The Groq key (`GROQ_API_KEY`) is read only on the server (`process.env.GROQ_API_KEY`), so visitors never see it.

---

## 6. Components

The project has no JavaScript classes. Each script file works like a component: it owns some data and functions. This class diagram shows each file as a box with its real functions (`+name()`) and data, and the arrows show who uses whom.

```mermaid
classDiagram
    direction LR
    class DesignSystemJS["design-system.js"] {
        +localStorage theme
        +window.tailwind.config
    }
    class ThemeConstants["themeconstants.js"] {
        +init()
        +updateButton(btn)
    }
    class NavMenu["nav-menu.js"] {
        +init()
        +setOpen(open)
        +onChange(e)
    }
    class FirebaseConfig["firebase-config.js"] {
        +firebaseConfig
        +auth
        +googleProvider
    }
    class AuthNav["auth-nav.js"] {
        +auth.onAuthStateChanged(user)
        +auth.signOut()
    }
    class SignIn["signin.js"] {
        +showError(message)
        +showSuccess(message)
        +hideMessages()
        +friendlyError(code)
    }
    class SignUp["signup.js"] {
        +showError(message)
        +hideError()
        +friendlyError(code)
    }
    class ProductsLogic["products-logic.js"] {
        +Array products
        +escapeHtml(value)
        +updateStats(data)
        +renderProducts(data)
        +applyFilters()
        +openAddModal()
        +openEditModal(id)
        +deleteProduct(id)
        +syncCategoryChips(category)
    }
    class AiSearchClient["ai-search.js"] {
        +VALID_CATEGORIES
        +showStatus(message, isError)
        +interpretQuery(query)
        +applyAiFilters(filters)
        +handleAiSearch()
    }
    class AiSearchApi["api/ai-search.js"] {
        +VALID_CATEGORIES
        +SYSTEM_PROMPT
        +handler(req, res)
    }
    AuthNav ..> FirebaseConfig : uses auth
    SignIn ..> FirebaseConfig : uses auth and googleProvider
    SignUp ..> FirebaseConfig : uses auth and googleProvider
    AiSearchClient ..> AiSearchApi : POST /api/ai-search
    AiSearchClient ..> ProductsLogic : calls window.applyFilters
    ThemeConstants ..> DesignSystemJS : shares the theme key in localStorage
```

The box names (`DesignSystemJS`, `ProductsLogic`, ...) are only labels for the diagram. The real file name is shown in each box title.

---

## 7. File and folder map

```mermaid
flowchart LR
    subgraph Pages["Pages (HTML)"]
        IDX["index.html<br/>Home"]
        PRD["src/pages/products/products.html"]
        ABT["src/pages/about/about.html"]
        CON["src/pages/contact/contact.html"]
        SIN["src/pages/sign in/signin.html"]
        SUP["src/pages/sign up/signup.html"]
    end
    subgraph Shared["Shared on every page"]
        DSJ["src/styles/design-system.js<br/>theme + Tailwind tokens"]
        DSC["src/styles/design-system.css<br/>colours + components"]
        FBC["src/constants/firebase-config.js<br/>initializeApp, auth"]
        AUN["src/constants/auth-nav.js<br/>navbar login state"]
        THM["src/constants/themeconstants.js<br/>theme button"]
        NAV["src/constants/nav-menu.js<br/>mobile menu"]
    end
    subgraph PageJS["Page scripts"]
        PL["products-logic.js<br/>catalog, filters, CRUD"]
        AIS["ai-search.js<br/>AI search box"]
        SIJ["signin.js"]
        SUJ["signup.js"]
    end
    subgraph Server["Server (Vercel)"]
        API["api/ai-search.js<br/>handler calls Groq"]
    end
    subgraph Assets["Assets"]
        LOGO["assets/logo.svg, logo-light.svg"]
        IMG["assets/hero.webp,<br/>assets/categories/*.webp"]
        FAV["favicon.svg, favicon.png"]
    end
    Pages --> Shared
    PRD --> PL
    PRD --> AIS
    AIS --> API
    SIN --> SIJ
    SUP --> SUJ
    SIJ --> FBC
    SUJ --> FBC
    AUN --> FBC
    Pages --> Assets
```

| File | What it does |
|---|---|
| `index.html` | Home page: hero, category photo cards, features, sign-up box. |
| `src/pages/products/products.html` | Products page: quick category buttons, AI search, filters, product grid, add and edit pop-ups. |
| `src/pages/about/about.html` | About page: mission, categories, team. |
| `src/pages/contact/contact.html` | Contact page: tips and a contact form (not connected to email). |
| `src/pages/sign in/signin.html` + `signin.js` | Sign in with email, Google, or reset the password. |
| `src/pages/sign up/signup.html` + `signup.js` | Create an account with email or Google. |
| `src/styles/design-system.js` | Applies the saved theme early and sets the Tailwind colour tokens. |
| `src/styles/design-system.css` | All colours (dark and light), cards, buttons, inputs, chips, alerts, reduced motion. |
| `src/constants/firebase-config.js` | Starts Firebase and creates `auth` and `googleProvider`. |
| `src/constants/auth-nav.js` | Shows "Hi, name" and Logout in the navbar when logged in. |
| `src/constants/themeconstants.js` | Theme toggle button. |
| `src/constants/nav-menu.js` | Mobile menu button. |
| `src/pages/products/products-logic.js` | Product list, filter, sort, render, stats, add, edit, delete, quick category buttons. |
| `src/pages/products/ai-search.js` | Sends the AI request and applies the returned filters. |
| `api/ai-search.js` | Vercel serverless function that calls the Groq API. |
| `src/database/products-database.js` | An older copy of the product list. **Not used** by any page. |
| `assets/` | Logos, hero photo and category photos. |
| `docs/flow-live.html` | Animated version of these diagrams. |
