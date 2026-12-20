# ApexRide: Car Modification Parts Store

A demo shop for car tuning parts, with two AI helpers: a free search box that turns your sentence into filters, and a shopping assistant that can answer questions, fill your cart and place a demo order.

**Live demo:** [apexride-store.vercel.app](https://apexride-store.vercel.app)
**Repository:** [github.com/rehanix71/apexride](https://github.com/rehanix71/apexride)
**How it works:** [Flow Live (animated diagrams)](docs/flow-live.html) · [FLOW.md](FLOW.md) · [PROGRESS.md](PROGRESS.md)

This is a demo store. Products, prices, fitting times and stock are sample data. No payment is taken and no order is sent anywhere.

---

## Screenshots

**Home page**
![Home page with the hero photo and the demo store banner](docs/screenshots/01-home.jpg)

**Quick AI search:** "cheap brakes for my hatchback" becomes Brakes, Hatchback, Price: Low to High.
![Quick AI search filling in the filters for cheap brakes for a hatchback](docs/screenshots/02-quick-ai-search.jpg)

**Ask ApexRide in Roman Urdu:** the assistant treats a Civic as a sedan and lists the brake parts that fit.
![Ask ApexRide answering a Roman Urdu question about brakes for a Civic](docs/screenshots/03-assistant-roman-urdu.jpg)

**Demo order confirm dialog:** nothing happens until the visitor clicks "Place demo order".
![The page's own dialog asking to confirm a demo order, with items, total, name and no payment](docs/screenshots/04-demo-order-dialog.jpg)

---

## Features

### Quick AI search (free for everyone)
- Type a sentence such as "cheap brakes for my hatchback". The site turns it into filters: category, max price, car type and sort order.
- It uses the site's own server key, so visitors need no key.
- If the AI repeats the category as search text ("brakes" with category Brakes), the search box is left empty, so the results are not filtered twice.
- Name search matches singular and plural: "brakes" finds "Racing Brake Pads".

### Ask ApexRide assistant (needs the visitor's own free AI key)
- **Search:** "Show me engine parts under $300, cheapest first." It can also show the results on the page.
- **Fit:** says which parts fit a hatchback, sedan or SUV, and whether a part needs fitting and how many hours it takes.
- **Cart:** adds parts, changes quantities and removes lines.
- **Demo order with a confirm dialog:** before an order is placed, the page opens its own dialog with the items, quantity, total and name. Nothing happens until the visitor clicks "Place demo order". "Keep shopping" cancels it.
- **Roman Urdu:** you can ask in Roman Urdu. The code has no special Roman Urdu support; the AI model answers in the same language. Tested 20 Dec 2026 (local and Vercel preview): "mera pass civic hai brakes kon se fit hongi" got a Roman Urdu answer that treated the Civic as a sedan.
- It answers only from the page's data. It says so when it does not know, and it never asks for passwords or card details.

### Store
- 35 sample parts in 6 categories: Engine, Exhaust, Lighting, Body, Brakes, Suspension.
- Filters: name search, category, max price, car type (hatchback, sedan, SUV) and sort (price, name).
- Quick category photo buttons, kept in step with the Category filter.
- Cart and a demo order form on the page itself (works without the assistant).
- Add, edit and delete products (kept in memory only).

### Accounts and look
- Firebase login: email and password, Google sign-in, "Forgot password" email, logout.
- The navbar shows "Hi, name" when you are logged in.
- Dark and light theme, saved in the browser.
- Responsive layout, labels on every field, visible focus, and motion turned off for people who ask for reduced motion.

---

## How it works

**Quick AI search.** `src/pages/products/ai-search.js` sends your sentence to `api/ai-search.js`, a Vercel serverless function. It asks the Groq API (model `openai/gpt-oss-120b`) to reply with a JSON filter object. The key stays on the server. The browser then fills in the filter bar (`applyAiFilters`) and redraws the products.

**Ask ApexRide assistant.** The site follows the [Open Agentic Web](https://worldwideagenticweb.org) spec from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web):

- `agent-manifest.json` describes the site's agent network (front agent `apexride_assistant`), and `.well-known/nsdeploy.json` lets other agents find it.
- `apexride.hocon` holds the agent's instructions. A build script turns it into `apexride.network.json`.
- `site-actions.js` lists the page's own functions as actions: `get_store_state`, `search_products`, `show_products`, `add_to_cart`, `set_cart_quantities` and `place_demo_order`. The runtime gives these to the agent as `website_*` tools.
- `runtime/` runs the agent network in the visitor's browser. `site.js` starts it (`AssistantMount.start`) and plugs in the page's own confirm dialog (`AssistantMount.review`).
- `place_demo_order` is marked `irreversible`, so it always waits for the visitor to confirm. The AI model cannot change that.
- `bridge/` shares only the read-only product search with other sites.

**The visitor's own free key.** The assistant calls the AI provider straight from the visitor's browser, with the visitor's own key. The key is saved in that browser only. The easiest free key is from [Google AI Studio](https://aistudio.google.com/apikey). Other provider buttons are also offered in ⚙ AI model settings.

**Google AI Studio lite model.** When a visitor picks Google AI Studio (by clicking its button or by pasting an AI Studio key), `site.js` sets the model to `models/gemini-flash-lite-latest`. The runtime's default Gemini model was often busy (503 errors or 90-second timeouts).

See [FLOW.md](FLOW.md) for diagrams, or open [docs/flow-live.html](docs/flow-live.html) to watch each flow step by step.

---

## Tech stack

| Part | Technology |
|---|---|
| Pages | HTML, Tailwind CSS (CDN), plain JavaScript (ES modules) |
| Quick AI search | Vercel serverless function + Groq API (`openai/gpt-oss-120b`) |
| Assistant | Open Agentic Web browser runtime (`runtime/`), visitor's own AI key |
| Login | Firebase Authentication |
| Storage | Browser `localStorage` (theme, the visitor's saved AI settings) |
| Tests | Node's built-in test runner (`node --test`) |
| Hosting | Vercel |

---

## Project structure

```
apexride/
├── index.html                  # Home page
├── agent-manifest.json         # The site's agent network, for the runtime and other agents
├── apexride.hocon              # Agent instructions (source)
├── apexride.network.json       # Built from apexride.hocon (do not edit by hand)
├── site-actions.js             # Page actions the assistant can use
├── site.js                     # Starts the assistant, confirm dialog, chat sizing
├── runtime/                    # Browser runtime (Apache-2.0, not my code)
├── bridge/                     # Shares the read-only product search with other sites
├── .well-known/                # Lets other agents find this site
├── api/ai-search.js            # Vercel function for Quick AI search (calls Groq)
├── assets/                     # Logo, hero photo, category photos
├── docs/flow-live.html         # Animated diagrams
├── src/
│   ├── constants/              # Firebase, navbar, theme, mobile menu, password toggle
│   ├── styles/                 # Design system, scroll reveal, assistant styles
│   └── pages/
│       ├── products/
│       │   ├── products.html
│       │   ├── catalog.js          # The 35 products + filter rules
│       │   ├── cart.js             # Cart and demo order rules
│       │   ├── products-logic.js   # The page: grid, filters, CRUD, cart, App.page
│       │   └── ai-search.js        # Quick AI search box
│       ├── about/, contact/
│       ├── sign in/, sign up/
├── tests/                      # node --test tests
├── LICENSE
├── PROGRESS.md
└── FLOW.md
```

---

## Run it locally

1. Clone the repository: `git clone https://github.com/rehanix71/apexride.git`
2. Serve the folder with any static server, because the pages use ES modules (opening the file by double-click does not load them). For example:
   ```
   cd apexride
   python3 -m http.server 8080
   ```
   Then open http://localhost:8080/.
3. **Assistant:** open Products, go to Ask ApexRide, and add your own key in ⚙ AI model settings.
4. **Quick AI search** needs the Vercel function. Run `vercel dev` with a `GROQ_API_KEY` environment variable, or use the live site.

### Tests

Needs Node.js 22 or newer. No packages to install.

```
node --test tests/*.test.mjs
```

The tests cover the cart, the demo order rules, the site actions and the confirm dialog, the search rules and Quick AI search's filter step.

To check that `apexride.network.json` and the other built files are up to date, run the build script from the agentify-website skill of [agentic-web](https://github.com/cognizant-ai-labs/agentic-web):

```
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs apexride.hocon --manifest agent-manifest.json --check
```

---

## What changed during the hackathon (from 18 Dec 2026)

Before the hackathon, ApexRide was a store with Quick AI search, Firebase login and CRUD. During the [Open Agentic Web hackathon](https://cognizant-agenticweb.devpost.com/) I added:

- **Honest demo data:** removed the made-up ratings, added sample fitting data (fits, needs fitting, hours) and a demo banner.
- **Cart and demo order** on the page, with tests. No payment.
- **Scroll reveal animation** that respects reduced motion.
- **The agentic site:** site actions, the agent network, the manifest and the browser runtime.
- **Ask ApexRide assistant** on the Products page, with the page's own demo order confirm dialog, shorter AI calls, and chat fields that password managers do not fill in.
- **Chat that grows** with its content, and a request box that grows up to five lines.
- **Clear labels** for the two AI features, and the "add a key" help shown only once.
- **Google AI Studio lite model** by default, because the default model was often busy.
- **Search fixes:** singular and plural matching, and no repeated category in the search box.

---

## Known limits

- Products are not saved. Add, edit and delete change a list in memory; reloading brings back the 35 sample parts.
- Anyone can add, edit or delete products. There is no login check.
- The cart and demo orders are lost on reload.
- The assistant needs the visitor's own AI key. Free tiers have usage limits.
- Quick AI search only works on Vercel (or `vercel dev`), because it needs the server function.
- The contact form does not send anything.
- Roman Urdu was tested on 20 Dec 2026 with one question. The reply depends on the AI model, so other models may answer less well.
- The Google AI Studio model is set by changing the runtime's provider list from `site.js`. A runtime update could undo it (a test catches a rename).
- Tailwind is loaded from its CDN, which is slower than a built CSS file.

More detail: [PROGRESS.md](PROGRESS.md).

---

## Credits

### Agentic web
- [Open Agentic Web](https://worldwideagenticweb.org) spec and the agentify-website skill from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0).
- The browser runtime in `runtime/` is based on [nsdeploy](https://github.com/cognizant-ai-lab/nsdeploy) (Apache-2.0).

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
- Engine, Exhaust, Lighting, Body and Brakes icons: [Material Design Icons](https://pictogrammers.com/library/mdi/) (`@mdi/js`: mdiEngine, mdiSmoke, mdiCarLightHigh, mdiCarSide, mdiCarBrakeAbs), [Apache License 2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE).
- Suspension icon: [Tabler Icons](https://tabler.io/icons) (`car-suspension`), [MIT License](https://github.com/tabler/tabler-icons/blob/main/LICENSE).
- Show/hide password icons: [Lucide](https://lucide.dev) (`eye`, `eye-off`, from `lucide-static` 1.88.0), [ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

### Font
- [Archivo](https://fonts.google.com/specimen/Archivo) by The Archivo Project Authors ([Omnibus-Type](https://github.com/Omnibus-Type/Archivo)), [SIL Open Font License 1.1](https://openfontlicense.org). The logo wordmark is Archivo (weight 900) converted to outlines.

---

## License

- My code is under the [MIT License](LICENSE). Copyright 2026 Muhammad Rehan Hanif.
- `runtime/` is **not** under MIT. It is Apache-2.0 code from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (based on [nsdeploy](https://github.com/cognizant-ai-lab/nsdeploy)). As Apache-2.0 requires, its license text is kept in [runtime/LICENSE.txt](runtime/LICENSE.txt), and [runtime/README.md](runtime/README.md) says where it comes from and lists the changes made to it. Neither project has a NOTICE file to carry over.
- Photos, icons and the font keep their own licenses (see Credits).

---

## Author

Muhammad Rehan Hanif · GitHub: [rehanix71](https://github.com/rehanix71)
