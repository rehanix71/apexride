# ApexRide: How the code works

Four flows on the Products page, drawn with Mermaid (GitHub shows them as diagrams). Every box names a real file or function.

For an animated, step-by-step version, open [docs/flow-live.html](docs/flow-live.html). It also has two extra tabs: Login and Products CRUD. It works offline: double-click it.

1. [Page load](#1-page-load)
2. [Quick AI search](#2-quick-ai-search)
3. [Assistant question → website_* tool → answer](#3-assistant-question--website_-tool--answer)
4. [Demo order with the confirm dialog](#4-demo-order-with-the-confirm-dialog)

---

## 1. Page load

`src/pages/products/products.html` loads its scripts in this order. Plain scripts run first, while the page is read. Module scripts (`type="module"`) wait until the page is read, then run in order. `site.js` is last, so the page never waits for the assistant.

```mermaid
flowchart TD
    A["Browser opens products.html"] --> B["Tailwind CDN<br/>class names become CSS"]
    B --> C["design-system.js<br/>saved theme before drawing"]
    C --> D["reveal.js<br/>scroll reveal (off for reduced motion)"]
    D --> E["firebase-config.js, auth-nav.js,<br/>themeconstants.js, nav-menu.js"]
    E --> F["ai-search.js<br/>wires the Quick AI search button"]
    F --> G["products-logic.js (module)<br/>imports catalog.js and cart.js"]
    G --> H["window.applyFilters()<br/>first draw of the grid and cart"]
    H --> I["site.js (module)<br/>AssistantMount.start()"]
    I --> J["useGoogleModel()<br/>Google AI Studio gets the lite model"]
    J --> K["runtime/index.js boot()<br/>reads agent-manifest.json"]
    K --> L["loadActionModule()<br/>site-actions.js registerActions"]
    L --> M["runtime/ui.js mountApp()<br/>chat and AI model settings"]
    M --> N["site.js: protectFields, hideSetupRepeat,<br/>review dialog, status line"]
```

---

## 2. Quick AI search

Free for everyone: the server's Groq key is used, not the visitor's.

```mermaid
sequenceDiagram
    actor V as Visitor
    participant AS as ai-search.js
    participant API as api/ai-search.js (Vercel)
    participant G as Groq API
    participant PL as products-logic.js
    participant CAT as catalog.js

    V->>AS: types "cheap brakes for my hatchback", clicks Quick AI search (or Enter)
    AS->>AS: handleAiSearch(): button shows "Thinking..."
    AS->>API: interpretQuery(): POST /api/ai-search { query }
    API->>G: SYSTEM_PROMPT + query, model openai/gpt-oss-120b, temperature 0, JSON only
    G-->>API: { searchTerm, category, maxPrice, carType, sortBy }
    API-->>AS: JSON.parse(raw), status 200
    AS->>AS: applyAiFilters(): keep only valid values
    AS->>CAT: window.termRepeatsCategory("brakes", "Brakes")
    CAT-->>AS: true, so the search box stays empty
    AS->>PL: window.applyFilters()
    PL->>CAT: filterProducts(products, readFilterInputs())
    CAT-->>PL: matching parts (matchesSearchTerm matches singular and plural)
    PL->>PL: syncCategoryChips, renderProducts, renderCart
    AS->>V: showStatus("Showing products ...")
```

---

## 3. Assistant question → website_* tool → answer

The visitor's own key is used. The request goes from the visitor's browser to the AI provider they picked.

```mermaid
sequenceDiagram
    actor V as Visitor
    participant UI as runtime/ui.js
    participant EN as runtime/engine.js
    participant RN as runtime/runner.js
    participant LLM as runtime/llm.js (AI provider)
    participant REG as runtime/actions.js
    participant SA as site-actions.js
    participant PL as products-logic.js (App.page)

    V->>UI: "Which brake parts fit an SUV, and are they in stock?"
    UI->>EN: engine.streamTurn(text)
    EN->>RN: runAgent(ctx, "apexride_assistant", text)
    RN->>RN: buildToolTable(): website_search_products, website_add_to_cart, ...
    RN->>LLM: chat({ model, messages, tools })
    LLM-->>RN: tool call website_search_products { category: "Brakes", carType: "SUV" }
    RN->>RN: executeToolCalls() → dispatchToolCall(): entry.kind "website"
    RN->>REG: ctx.actions.execute(plan, confirm): read only, so no dialog
    REG->>SA: SiteActions.searchProducts(args)
    SA->>PL: App.page.searchProducts(filters) → filterProducts()
    PL-->>RN: { ok, count, products }
    RN->>LLM: tool result (facts come only from here)
    LLM-->>UI: answer, streamed into the chat
    UI-->>V: brake parts that fit an SUV, with stock
```

---

## 4. Demo order with the confirm dialog

`place_demo_order` is marked `effect: "irreversible"` in `site-actions.js`, so the runtime always asks the page to confirm first. The AI model cannot change that.

```mermaid
sequenceDiagram
    actor V as Visitor
    participant LLM as Model (runtime/llm.js)
    participant RN as runtime/runner.js
    participant EN as runtime/engine.js
    participant S as site.js (AssistantMount)
    participant REG as runtime/actions.js
    participant SA as site-actions.js
    participant PL as products-logic.js
    participant C as cart.js

    V->>LLM: "Add one Cold Air Intake System and place a demo order in the name Sam Lee."
    LLM->>RN: website_add_to_cart (no dialog), then website_get_store_state (cart version)
    LLM->>RN: website_place_demo_order { name, expectedVersion }
    RN->>EN: irreversible and this page: ctx.confirmWebsiteActions(items)
    EN->>S: engine.onActionConfirm = AssistantMount.review(items)
    S->>PL: reviewDetails() → App.page.checkDemoOrder(args) (read only)
    alt the check refuses (empty cart, old version, no name)
        S-->>RN: Error with the reason, no dialog, nothing runs
    else the check passes
        S->>V: openDialog(): items, quantity, total, name, "Payment: None"
        alt Keep shopping
            V-->>S: closes the dialog
            S-->>REG: false
            REG-->>RN: null → "Customer declined; nothing was submitted."
        else Place demo order
            V-->>S: confirms
            S-->>REG: true
            REG->>SA: SiteActions.placeDemoOrder(args)
            SA->>PL: App.page.placeDemoOrder({ name, expectedVersion })
            PL->>C: cart.placeDemoOrder(name): stores the order, empties the cart
            PL-->>RN: { ok: true, order, cart }
        end
    end
    RN->>LLM: tool result
    LLM-->>V: order number and total, "no payment was taken"
```
