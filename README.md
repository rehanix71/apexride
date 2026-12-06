# ApexRide — Car Modification Parts Store

ApexRide is a full-featured e-commerce style web application built for car enthusiasts who want to browse, filter, and manage automotive tuning and modification parts. The project started as a university web development assignment and has since been extended with a working AI search feature, a full product catalog, and a polished, responsive interface.

**Live Demo:** [apexride-github-io.vercel.app](https://apexride-github-io.vercel.app)
**Repository:** [View on GitHub](https://github.com/rehanix71/apexride)
**How it works:** [Flow Live (animated diagrams)](docs/flow-live.html) · [FLOW.md](FLOW.md) · [PROGRESS.md](PROGRESS.md)

---

## Overview

The application lets users browse a catalog of 35+ car modification products across six categories, search and filter them using traditional controls or natural language, and manage the catalog with full create, read, update, and delete functionality. A dark/light theme toggle persists across every page, and the whole site is fully responsive across desktop, tablet, and mobile.

---

## Features

### Product Catalog and Management
- Full CRUD operations: add, edit, delete, and view products
- 35+ products spread across six categories: Engine, Exhaust, Lighting, Body, Brakes, and Suspension
- Filter by category, maximum price, and minimum rating
- Sort products by price (low to high, high to low) or by rating
- Live search by product name

### User Authentication (Firebase)
- Sign up and sign in with email and password
- One-click sign-in with Google
- "Forgot password" flow that sends a password reset email
- Auth-aware navbar on every page: when a user is logged in, it shows "Hi, <name>" and a Logout button instead of the Sign In / Sign Up links

### AI-Powered Natural Language Search
Instead of manually setting filters, users can type a plain-English request such as:

"cheap engine parts under 200 dollars with good rating"

The request is sent to a Vercel serverless function, which calls the Groq API (GPT-OSS 120B, `openai/gpt-oss-120b`) with a structured prompt that converts the query into a JSON filter object. The frontend then applies these filters automatically. Because the API key lives on the server rather than in the browser, this works for any visitor without requiring them to supply their own key.

### Theming and UI
- Dark and light mode toggle, with the preference saved in the browser and applied consistently across every page
- Custom hero sections with background imagery on the homepage, About, Contact, and Products pages
- Responsive layout built with Tailwind CSS, tested across mobile, tablet, and desktop breakpoints

### Additional Pages
- Home — landing page with a hero banner, key stats, and a category showcase
- About — information about the store
- Contact — a contact form for user inquiries
- Sign In / Sign Up — authentication pages powered by Firebase Authentication

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, Tailwind CSS, Vanilla JavaScript |
| AI Integration | Groq API (GPT-OSS 120B), called via a Vercel serverless function |
| Authentication | Firebase Authentication (email/password, Google sign-in, password reset) |
| Storage | Browser LocalStorage (theme preference) |
| Deployment | Vercel |

---

## Project Structure

```
apexride/
├── index.html                      # Home page
├── PROGRESS.md                     # Done / left / known limits / concepts
├── FLOW.md                         # Mermaid diagrams of how the code works
├── docs/
│   └── flow-live.html              # Animated version of FLOW.md
├── favicon.svg                     # Apex Peak mark (vector favicon)
├── favicon.png                     # 32px favicon fallback
├── assets/
│   ├── logo.svg                    # Apex Peak logo for dark mode
│   ├── logo-light.svg              # Same logo for light mode
│   ├── hero.webp                   # Home/About hero photo (1600px WebP)
│   └── categories/                 # Category photos (800px WebP)
├── api/
│   └── ai-search.js                # Serverless function that calls the Groq API
├── src/
│   ├── styles/
│   │   ├── design-system.js        # Tailwind config + design tokens, applies saved theme
│   │   └── design-system.css       # Colours, buttons, cards, inputs (one place for the look)
│   ├── constants/
│   │   ├── themeconstants.js       # Global dark/light theme logic
│   │   ├── nav-menu.js             # Mobile menu button
│   │   ├── firebase-config.js      # Firebase project config and auth setup
│   │   └── auth-nav.js             # Updates the navbar based on login state
│   ├── database/
│   │   └── products-database.js    # Product catalog data
│   └── pages/
│       ├── about/about.html
│       ├── contact/contact.html
│       ├── products/
│       │   ├── products.html
│       │   ├── products-logic.js   # CRUD and filtering logic
│       │   └── ai-search.js        # Frontend AI search logic
│       ├── sign in/
│       │   ├── signin.html
│       │   └── signin.js           # Email/Google sign-in and password reset
│       └── sign up/
│           ├── signup.html
│           └── signup.js           # Email/Google sign-up
└── .gitignore
```

---

## Documentation

- **[docs/flow-live.html](docs/flow-live.html):** an animated, step-by-step page that shows how the code works (page load, login, products, AI search, file map). Double-click the file to open it in a browser (it works offline: no internet, no server, everything is inside the one file) and press Play. Each step names the real file and function. On the live site it is at `/docs/flow-live.html`.
- **[FLOW.md](FLOW.md):** the same flows as Mermaid diagrams (GitHub draws them automatically).
- **[PROGRESS.md](PROGRESS.md):** what is done, what is left, known limits, and a table of concepts with the file where each one is used.

---

## JavaScript Concepts Demonstrated

Array methods: map(), filter(), reduce(), sort(), find(), every(), some(), push()

String methods: trim(), toUpperCase(), substring(), concat(), includes(), replace(), split(), join(), charAt(), indexOf()

---

## Getting Started

1. Clone the repository: git clone https://github.com/rehanix71/apexride.git
2. Open index.html directly in a browser. No build step or package installation is required for the core site.
3. The AI search feature works immediately on the deployed version, since the API key is configured server-side. To run it locally with your own key, set a GROQ_API_KEY environment variable and deploy the api/ folder as a Vercel serverless function.

---

## Possible Future Improvements

- Persist product data in a real database instead of an in-memory array
- Add a shopping cart and checkout flow
- Write automated tests for the filtering and CRUD logic

---

## Credits

### Photos
All photos come from [Unsplash](https://unsplash.com) and are used under the free [Unsplash License](https://unsplash.com/license). They were cropped, resized (hero 1600px wide, categories 800px wide) and converted to WebP.

| Used for | Photo | Photographer |
|---|---|---|
| Home & About hero | [Lowered Nissan 240SX on gravel](https://unsplash.com/photos/Ew0KEc7qBas) | [Chris Demers](https://unsplash.com/@vizls) |
| Engine | [Close-up of a car engine](https://unsplash.com/photos/6zYQ4Fuvc1s) | [Tiago Ferreira](https://unsplash.com/@tiago_f_ferreira) |
| Exhaust | [Red car exhaust pipe](https://unsplash.com/photos/uoMRXrDu4gQ) | [Koons Automotive](https://unsplash.com/@koons) |
| Lighting | [Headlights of a green car](https://unsplash.com/photos/YWl9W8iBiUk) | [Denin Lawley](https://unsplash.com/@deninlawley) |
| Body | [White sports car with a large rear spoiler](https://unsplash.com/photos/fTE08YgAdjQ) | [Steven Council](https://unsplash.com/@stevencouncilphotography) |
| Brakes | [Black wheel with yellow brake caliper](https://unsplash.com/photos/ISfRSbfqHBA) | [Luke Miller](https://unsplash.com/@bylukemiller) |
| Suspension | [Red coil spring and black shock absorber](https://unsplash.com/photos/Fnm148JkxsM) | [Deepak Singh](https://unsplash.com/@123sani_qwe) |

### Icons
- Engine, Exhaust, Lighting, Body and Brakes icons: [Material Design Icons](https://pictogrammers.com/library/mdi/) (`@mdi/js`: mdiEngine, mdiSmoke, mdiCarLightHigh, mdiCarSide, mdiCarBrakeAbs), licensed under [Apache License 2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE).
- Suspension icon: [Tabler Icons](https://tabler.io/icons) (`car-suspension`), licensed under the [MIT License](https://github.com/tabler/tabler-icons/blob/main/LICENSE).
- Show/hide password icons (Sign In and Sign Up): [Lucide](https://lucide.dev) (`eye`, `eye-off`, from `lucide-static` 1.88.0), licensed under the [ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

### Font
- [Archivo](https://fonts.google.com/specimen/Archivo) by The Archivo Project Authors ([Omnibus-Type](https://github.com/Omnibus-Type/Archivo)), licensed under the [SIL Open Font License 1.1](https://openfontlicense.org). The logo wordmark is Archivo (weight 900) converted to outlines.

---

## Author

Muhammad Rehan Hanif
GitHub: https://github.com/rehanix71
