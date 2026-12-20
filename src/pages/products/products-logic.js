import { createCart, MAX_QTY } from './cart.js';
import { PRODUCTS, CATEGORIES, CAR_TYPES, filterProducts, termRepeatsCategory } from './catalog.js';

// ==========================================
// 1. INITIAL DATA (Array of Objects) [cite: 13, 36]
// ==========================================
// The list lives in catalog.js. Each page load works on its own copy, because
// Add/Edit/Delete change it (in memory only; a reload brings the list back).
let products = PRODUCTS.map(p => ({ ...p, fits: [...p.fits] }));

// ==========================================
// 2. THEME TOGGLE
// ==========================================
// Handled for every page by src/constants/themeconstants.js.
// Colours come from the design system (src/styles/design-system.css),
// so product cards no longer need separate dark/light classes.

// Small helper so names/descriptions typed into the Add/Edit form
// are shown as text and can't break the card HTML.
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

// ==========================================
// 3. STATS CALCULATION (Array Methods) 
// ==========================================
const updateStats = (data) => {
    // 1. Array Method: reduce() - Total Price calc
    const totalPrice = data.reduce((sum, item) => sum + Number(item.price), 0);
    const avgPrice = data.length ? (totalPrice / data.length).toFixed(2) : 0;

    // 2. Array Method: filter() - Count products that are in stock
    const inStockCount = data.filter(item => item.inStock).length;

    document.getElementById('statTotal').innerText = data.length;
    document.getElementById('statAvgPrice').innerText = `$${avgPrice}`;
    document.getElementById('statInStock').innerText = inStockCount;
};

// Small text for the card: which cars it fits, fitting time, stock.
const FIT_LABELS = { hatchback: 'Hatchback', sedan: 'Sedan', SUV: 'SUV' };
const fitsText = (fits) => fits.map(f => FIT_LABELS[f] || f).join(', ');
const fittingText = (product) => product.needsFitting
    ? `Needs fitting: about ${product.fittingHours} h`
    : 'No fitting needed';


// ==========================================
// 4. RENDER UI (Read - Array.map) [cite: 42, 56]
// ==========================================
const renderProducts = (data) => {
    const grid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('emptyState');
    
    grid.innerHTML = '';

    if (data.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');

        // 5. Array Method: map() - Create HTML for each product
        const htmlParts = data.map(product => {
            // --- String Methods Integration (10 Methods)  ---
            let pName = product.name.trim(); // 1. trim() - Clean spaces
            let pCat = product.category.toUpperCase(); // 2. toUpperCase() - Format category
            let pDesc = product.description.substring(0, 50); // 3. substring() - Truncate long descriptions
            if(product.description.length > 50) pDesc = pDesc.concat('...'); // 4. concat() - Add ellipses
            let badgeClass = pCat.includes('ENGINE') ? 'ar-pill-accent' : ''; // 5. includes() on string
            let priceStr = String(product.price).replace('', ''); // 6. replace() - simple string conversion helper
            let formattedId = product.id.split('-').join(' #'); // 7. split() and 8. join() - reformat ID (e.g., PRD #101)
            let firstLetter = pName.charAt(0); // 9. charAt() - get first letter for avatar maybe
            let searchIndex = pName.indexOf('Kit'); // 10. indexOf() - check if it's a kit (just for demo)
            
            const safeName = escapeHtml(pName);
            return `
                <article class="ar-card ar-card-hover reveal flex flex-col p-5">
                    <div class="flex justify-between items-start gap-3 mb-4">
                        <span class="ar-pill ${badgeClass}">${escapeHtml(pCat)}</span>
                        <span class="text-xs font-mono text-muted">${escapeHtml(formattedId)}</span>
                    </div>
                    <h3 class="text-lg font-bold leading-snug">${safeName}</h3>
                    <p class="text-muted text-sm mt-1 mb-5 min-h-[2.5rem]">${escapeHtml(pDesc)}</p>

                    <ul class="text-xs text-muted space-y-1 mb-4">
                        <li>Fits: ${escapeHtml(fitsText(product.fits))}</li>
                        <li>${escapeHtml(fittingText(product))}</li>
                    </ul>

                    <div class="mt-auto flex justify-between items-end mb-4">
                        <span class="text-2xl font-extrabold">$${escapeHtml(priceStr)}</span>
                        <span class="text-xs font-semibold ${product.inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                            ${product.inStock ? 'In stock' : 'Out of stock'}
                        </span>
                    </div>

                    ${product.inStock
                        ? `<button type="button" data-add-to-cart="${escapeHtml(product.id)}" class="ar-btn ar-btn-primary ar-btn-sm w-full mb-3" aria-label="Add ${safeName} to cart">Add to cart</button>`
                        : `<button type="button" disabled class="ar-btn ar-btn-ghost ar-btn-sm w-full mb-3">Out of stock</button>`}

                    <div class="flex gap-2 pt-4 border-t border-line">
                        <button type="button" onclick="window.openEditModal('${product.id}')" class="ar-btn ar-btn-ghost ar-btn-sm flex-1" aria-label="Edit ${safeName}">Edit</button>
                        <button type="button" onclick="window.deleteProduct('${product.id}')" class="ar-btn ar-btn-danger ar-btn-sm flex-1" aria-label="Delete ${safeName}">Delete</button>
                    </div>
                </article>
            `;
        });
        
        grid.innerHTML = htmlParts.join(''); // Combining array elements into HTML string
    }
    updateStats(data);
};


// ==========================================
// 5. SEARCH, FILTER & SORT (Task 3) [cite: 50, 56]
// ==========================================
// The filter bar's current values, in the shape filterProducts() takes.
const readFilterInputs = () => {
    const maxPrice = document.getElementById('maxPriceFilter').value;
    return {
        searchTerm: document.getElementById('searchInput').value,
        category: document.getElementById('categoryFilter').value,
        maxPrice: maxPrice === '' ? null : Number(maxPrice),
        carType: document.getElementById('fitsFilter').value,
        sortBy: document.getElementById('sortFilter').value
    };
};

let shownOnPage = [];   // the products the grid shows right now

// ai-search.js is a plain script, so it reads this rule from window.
window.termRepeatsCategory = termRepeatsCategory;

window.applyFilters = () => {
    const filters = readFilterInputs();
    const category = filters.category;
    // The rules live in catalog.js, so the agent's search uses the same ones.
    const filteredData = filterProducts(products, filters);
    shownOnPage = filteredData;

    syncCategoryChips(category); // highlight the matching quick-category button
    renderProducts(filteredData);
    renderCart(); // edits and deletes can change what the cart shows
};


// ==========================================
// 6. CRUD: CREATE [cite: 40, 41]
// ==========================================
const addModal = document.getElementById('addModal');
const addForm = document.getElementById('addForm');

window.openAddModal = () => {
    addForm.reset();
    document.querySelectorAll('input[name="addFits"]').forEach(box => box.setCustomValidity(''));
    document.getElementById('addFittingHours').setCustomValidity('');
    addModal.classList.remove('hidden');
    document.getElementById('addName').focus();
};

document.getElementById('closeAddModalBtn').addEventListener('click', () => addModal.classList.add('hidden'));
document.getElementById('cancelAddBtn').addEventListener('click', () => addModal.classList.add('hidden'));

// Reads fits / needsFitting / fittingHours / inStock from the Add or Edit form.
// prefix is 'add' or 'edit'. Returns null (and shows the browser's message)
// when the input is not valid.
const readFittingFields = (prefix) => {
    const fitBoxes = [...document.querySelectorAll(`input[name="${prefix}Fits"]`)];
    const fits = fitBoxes.filter(box => box.checked).map(box => box.value);
    const needsFitting = document.getElementById(`${prefix}NeedsFitting`).checked;
    const hoursInput = document.getElementById(`${prefix}FittingHours`);
    const fittingHours = needsFitting ? Number(hoursInput.value) : 0;

    fitBoxes[0].setCustomValidity(fits.length ? '' : 'Pick at least one car type.');
    hoursInput.setCustomValidity(needsFitting && !(fittingHours > 0)
        ? 'Enter the fitting time in hours (more than 0).' : '');
    if (!fits.length) { fitBoxes[0].reportValidity(); return null; }
    if (needsFitting && !(fittingHours > 0)) { hoursInput.reportValidity(); return null; }

    return {
        fits,
        needsFitting,
        fittingHours,
        inStock: document.getElementById(`${prefix}InStock`).checked
    };
};

// Fills the Add or Edit form's new fields from a product.
const fillFittingFields = (prefix, product) => {
    document.querySelectorAll(`input[name="${prefix}Fits"]`).forEach(box => {
        box.checked = product.fits.includes(box.value);
        box.setCustomValidity('');
    });
    document.getElementById(`${prefix}NeedsFitting`).checked = product.needsFitting;
    const hoursInput = document.getElementById(`${prefix}FittingHours`);
    hoursInput.value = product.fittingHours;
    hoursInput.setCustomValidity('');
    document.getElementById(`${prefix}InStock`).checked = product.inStock;
};

// A custom message blocks the next submit, so clear it as soon as the
// visitor changes anything; readFittingFields checks again on submit.
[['add', 'addForm'], ['edit', 'updateForm']].forEach(([prefix, formId]) => {
    const clear = () => {
        document.querySelectorAll(`input[name="${prefix}Fits"]`).forEach(box => box.setCustomValidity(''));
        document.getElementById(`${prefix}FittingHours`).setCustomValidity('');
    };
    document.getElementById(formId).addEventListener('input', clear);
    document.getElementById(formId).addEventListener('change', clear);
});

addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fitting = readFittingFields('add');
    if (!fitting) return;

    // Generate a random ID that no other product already uses
    let newId;
    do {
        newId = "PRD-" + Math.floor(Math.random() * 900 + 100);
    } while (products.some(p => p.id === newId));

    const newProduct = {
        id: newId,
        name: document.getElementById('addName').value.trim(),
        category: document.getElementById('addCategory').value,
        price: Number(document.getElementById('addPrice').value),
        description: document.getElementById('addDescription').value.trim(),
        ...fitting
    };

    products.push(newProduct); // Array Push
    addModal.classList.add('hidden');
    window.applyFilters(); // Re-render immediately
});


// ==========================================
// 7. CRUD: UPDATE [cite: 40, 43]
// ==========================================
const updateModal = document.getElementById('updateModal');
const updateForm = document.getElementById('updateForm');

window.openEditModal = (id) => {
    // 8. Array Method: find() - Locate specific object
    const productToEdit = products.find(p => p.id === id);
    
    if(productToEdit) {
        document.getElementById('editId').value = productToEdit.id;
        document.getElementById('editName').value = productToEdit.name;
        document.getElementById('editCategory').value = productToEdit.category;
        document.getElementById('editPrice').value = productToEdit.price;
        document.getElementById('editDescription').value = productToEdit.description;
        fillFittingFields('edit', productToEdit);
        
        updateModal.classList.remove('hidden');
        document.getElementById('editName').focus();
    }
};

document.getElementById('closeEditModalBtn').addEventListener('click', () => updateModal.classList.add('hidden'));
document.getElementById('cancelEditBtn').addEventListener('click', () => updateModal.classList.add('hidden'));

updateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const fitting = readFittingFields('edit');
    if (!fitting) return;

    // Update object directly
    products = products.map(p => {
        if (p.id === id) {
            return {
                ...p, // Spread Operator (Object Manipulation)
                name: document.getElementById('editName').value.trim(),
                category: document.getElementById('editCategory').value,
                price: Number(document.getElementById('editPrice').value),
                description: document.getElementById('editDescription').value.trim(),
                ...fitting
            };
        }
        return p;
    });

    updateModal.classList.add('hidden');
    window.applyFilters();
});


// ==========================================
// 8. CRUD: DELETE [cite: 40, 44]
// ==========================================
window.deleteProduct = (id) => {
    if(confirm("Are you sure you want to delete this product?")) {
        // 9. Array Method: filter() - Remove object from array
        products = products.filter(p => p.id !== id);
        window.applyFilters(); // Update DOM
    }
};

// ==========================================
// 9. KEYBOARD: Escape closes any open modal
// ==========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        addModal.classList.add('hidden');
        updateModal.classList.add('hidden');
    }
});

// ==========================================
// 10. QUICK CATEGORY BUTTONS + ?category= LINKS
// ==========================================
// The photo buttons above the search bar set the Category filter.
// Home page category cards link here as products.html?category=Engine etc.
const categoryChips = document.querySelectorAll('[data-category-chip]');

function syncCategoryChips(category) {
    categoryChips.forEach(chip => {
        chip.setAttribute('aria-pressed', String(chip.dataset.categoryChip === category));
    });
}

categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
        document.getElementById('categoryFilter').value = chip.dataset.categoryChip;
        window.applyFilters();
    });
});

const urlCategory = new URLSearchParams(window.location.search).get('category');
const categorySelect = document.getElementById('categoryFilter');
if (urlCategory && [...categorySelect.options].some(o => o.value === urlCategory)) {
    categorySelect.value = urlCategory;
}

// ==========================================
// 11. CART + DEMO ORDER (rules live in cart.js)
// ==========================================
// getProducts is a function because Edit/Delete replace the products array.
const cart = createCart(() => products);

const cartLinesEl = document.getElementById('cartLines');
const cartStatus = document.getElementById('cartStatus');
const demoOrderForm = document.getElementById('demoOrderForm');
const demoOrderResult = document.getElementById('demoOrderResult');

const announce = (message) => { cartStatus.textContent = message; };
const itemsText = (n) => `${n} ${n === 1 ? 'item' : 'items'}`;
const money = (n) => `$${n}`;

// Goes up by one on every cart change and every demo order. A demo order must
// name the version it was made for, so nobody confirms one cart and orders
// another (the assistant may change the cart while the visitor looks at it).
let cartVersion = 0;
let latestOrder = null;

function renderCart() {
    const { lines, itemCount, total } = cart.getCart();
    document.getElementById('cartCount').textContent = itemsText(itemCount);
    document.getElementById('cartTotal').textContent = money(total);
    document.getElementById('cartEmpty').classList.toggle('hidden', lines.length > 0);
    demoOrderForm.classList.toggle('hidden', lines.length === 0);

    cartLinesEl.innerHTML = lines.map(line => {
        const id = escapeHtml(line.id);
        const name = escapeHtml(line.name);
        return `
            <li class="py-3 flex flex-wrap items-center gap-3">
                <div class="flex-1 min-w-[10rem]">
                    <p class="font-semibold text-sm">${name}</p>
                    <p class="text-xs text-muted">$${line.price} each · $${line.lineTotal}</p>
                    ${line.problem ? `<p class="text-xs text-red-600 dark:text-red-400 mt-1">${escapeHtml(line.problem)}</p>` : ''}
                </div>
                <div class="flex items-center gap-1" role="group" aria-label="Quantity of ${name}">
                    <button type="button" class="ar-icon-btn" data-cart-action="minus" data-id="${id}"
                        aria-label="One less ${name}" ${line.qty <= 1 ? 'disabled' : ''}>&minus;</button>
                    <span class="w-8 text-center font-semibold">${line.qty}</span>
                    <button type="button" class="ar-icon-btn" data-cart-action="plus" data-id="${id}"
                        aria-label="One more ${name}" ${line.qty >= MAX_QTY ? 'disabled' : ''}>+</button>
                </div>
                <button type="button" class="ar-btn ar-btn-ghost ar-btn-sm" data-cart-action="remove" data-id="${id}"
                    aria-label="Remove ${name} from cart">Remove</button>
            </li>`;
    }).join('');
}

// ---------- Plain-data views (copies, never live objects) ----------
const productView = (p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: money(p.price),
    description: p.description,
    fits: [...p.fits],
    needsFitting: p.needsFitting,
    fittingHours: p.fittingHours,
    inStock: p.inStock
});

const cartView = () => {
    const { lines, itemCount, total } = cart.getCart();
    return {
        version: cartVersion,
        lines: lines.map(l => ({
            id: l.id, name: l.name, price: money(l.price), qty: l.qty,
            lineTotal: money(l.lineTotal), problem: l.problem
        })),
        itemCount,
        total: money(total),
        readyToOrder: cart.checkDemoOrder().ok
    };
};

const orderView = (order) => ({
    orderId: order.orderId,
    name: order.name,
    lines: order.lines.map(l => ({ id: l.id, name: l.name, price: money(l.price), qty: l.qty, lineTotal: money(l.lineTotal) })),
    itemCount: order.itemCount,
    total: money(order.total),
    note: 'Demo order: no payment was taken and no order was sent anywhere.'
});

// Text that only the page's HTML holds.
const pageFacts = () => ({
    demoNotice: document.getElementById('demoNotice').textContent.replace(/\s+/g, ' ').trim()
});

const cleanFilters = (f = {}) => ({
    searchTerm: f.searchTerm || '',
    category: f.category || 'All',
    maxPrice: f.maxPrice === undefined || f.maxPrice === null ? null : f.maxPrice,
    carType: f.carType || 'All',
    sortBy: f.sortBy || 'default'
});

const linesSummary = (c) => `Cart: ${itemsText(c.itemCount)}, ${c.total}.`;

// ---------- The page object ----------
// The page's own buttons and the assistant (site-actions.js) call these same
// methods, so both follow one set of rules. Each method checks its input first
// and returns { ok: false, reason } without changing anything when it refuses.
// Focus moves and form resets stay in the page's handlers below.
const page = {
    /** Product ids when the page loaded (for the assistant's argument lists). */
    catalogIds() {
        return PRODUCTS.map(p => p.id);
    },

    /** Everything the page shows: catalog, filters, cart and latest demo order. */
    getState() {
        return {
            ok: true,
            store: 'ApexRide',
            pageFacts: pageFacts(),
            catalog: products.map(productView),
            categories: [...CATEGORIES],
            carTypes: [...CAR_TYPES],
            filtersOnPage: readFilterInputs(),
            shownOnPage: shownOnPage.map(p => p.id),
            cart: cartView(),
            maxQtyPerLine: MAX_QTY,
            latestDemoOrder: latestOrder
        };
    },

    /** Read only: the products the filter bar would show for these filters. */
    searchProducts(filters) {
        const used = cleanFilters(filters);
        const found = filterProducts(products, used);
        return { ok: true, filters: used, count: found.length, products: found.map(productView) };
    },

    /** Sets all five filters on the page (missing ones go back to "any") and shows the result. */
    showProducts(filters) {
        const used = cleanFilters(filters);
        document.getElementById('searchInput').value = used.searchTerm;
        document.getElementById('categoryFilter').value = used.category;
        document.getElementById('maxPriceFilter').value = used.maxPrice === null ? '' : String(used.maxPrice);
        document.getElementById('fitsFilter').value = used.carType;
        document.getElementById('sortFilter').value = used.sortBy;
        window.applyFilters();
        return {
            ok: true,
            filtersOnPage: readFilterInputs(),
            count: shownOnPage.length,
            shownOnPage: shownOnPage.map(p => ({ id: p.id, name: p.name }))
        };
    },

    addToCart(id, qty = 1) {
        const result = cart.addToCart(id, qty);
        if (!result.ok) {
            announce(result.reason);
            return { ok: false, reason: result.reason };
        }
        cartVersion += 1;
        demoOrderResult.classList.add('hidden');
        renderCart();
        const c = cartView();
        const line = c.lines.find(l => l.id === id);
        announce(`Added ${line.name} to the cart (${line.qty} in cart). ${linesSummary(c)}`);
        return { ok: true, cart: c };
    },

    /**
     * Sets exact quantities: [{ id, qty }]. qty 0 removes the line.
     * Checks every line before changing any.
     */
    setCartQuantities(lines) {
        if (!Array.isArray(lines) || lines.length === 0) {
            return { ok: false, reason: 'No quantities were given.' };
        }
        const ids = lines.map(l => l && l.id);
        if (new Set(ids).size !== ids.length) {
            return { ok: false, reason: 'Each product may appear only once.' };
        }
        const inCart = new Set(cart.getCart().lines.map(l => l.id));
        const removals = lines.filter(l => l.qty === 0).map(l => l.id);
        const missing = removals.find(id => !inCart.has(id));
        if (missing !== undefined) {
            const reason = `${missing} is not in the cart.`;
            announce(reason);
            return { ok: false, reason };
        }
        const sets = lines.filter(l => l.qty !== 0);
        if (sets.length) {
            // cart.js checks every line before it changes any.
            const result = cart.setCartQuantities(Object.fromEntries(sets.map(l => [l.id, l.qty])));
            if (!result.ok) {
                announce(result.reason);
                return { ok: false, reason: result.reason };
            }
        }
        removals.forEach(id => cart.removeFromCart(id));   // checked above, cannot fail
        cartVersion += 1;
        demoOrderResult.classList.add('hidden');
        renderCart();
        const c = cartView();
        const said = lines.map(l => {
            if (l.qty === 0) return `Removed ${l.id}.`;
            const line = c.lines.find(x => x.id === l.id);
            return `${line.name}: ${line.qty} in cart.`;
        });
        announce(`${said.join(' ')} ${linesSummary(c)}`);
        return { ok: true, cart: c };
    },

    removeFromCart(id) {
        const before = cart.getCart().lines.find(l => l.id === id);
        const result = cart.removeFromCart(id);
        if (!result.ok) {
            announce(result.reason);
            return { ok: false, reason: result.reason };
        }
        cartVersion += 1;
        demoOrderResult.classList.add('hidden');
        renderCart();
        const c = cartView();
        announce(`Removed ${before.name}. ${linesSummary(c)}`);
        return { ok: true, cart: c };
    },

    /**
     * Read only: would placeDemoOrder({ name, expectedVersion }) go through now?
     * The confirmation dialog calls it first, so a refused order opens no dialog.
     */
    checkDemoOrder({ name, expectedVersion } = {}) {
        if (expectedVersion !== cartVersion) {
            return {
                ok: false,
                field: 'expectedVersion',
                reason: `The cart changed since it was read (version ${expectedVersion}, now ${cartVersion}). Read the cart again.`
            };
        }
        const cleanName = typeof name === 'string' ? name.trim() : '';
        if (!cleanName) return { ok: false, field: 'name', reason: 'Please enter your name.' };
        const check = cart.checkDemoOrder();
        if (!check.ok) return { ok: false, reason: check.reason };
        return { ok: true, name: cleanName, cart: cartView() };
    },

    /** Stores a demo order for the current cart and empties it. No payment is taken and no order is sent anywhere. */
    placeDemoOrder({ name, expectedVersion } = {}) {
        const check = page.checkDemoOrder({ name, expectedVersion });
        if (!check.ok) {
            announce(check.reason);
            renderCart();
            return check;
        }
        const result = cart.placeDemoOrder(name);
        if (!result.ok) {
            announce(result.reason);
            return { ok: false, reason: result.reason };
        }
        cartVersion += 1;
        latestOrder = orderView(result.order);
        renderCart();
        demoOrderResult.textContent =
            `Demo order ${latestOrder.orderId} for ${latestOrder.name}: ${itemsText(latestOrder.itemCount)}, total ${latestOrder.total}. ` +
            'This is a demo: no payment was taken and no order was sent anywhere.';
        demoOrderResult.classList.remove('hidden');
        announce(`Demo order ${latestOrder.orderId} placed. The cart is now empty.`);
        return { ok: true, order: latestOrder, cart: cartView() };
    },

    /** The version the page's own order form passes. */
    cartVersion() {
        return cartVersion;
    }
};

/** The page object the assistant's actions wrap (site-actions.js). */
export const App = { page };

// ---------- The page's own buttons and form ----------

// Re-rendering replaces the buttons, so put focus back on the same one
// (or the cart heading if that button is gone or disabled).
function restoreFocus(action, id) {
    const same = [...cartLinesEl.querySelectorAll('[data-cart-action]')]
        .find(b => b.dataset.cartAction === action && b.dataset.id === id && !b.disabled);
    const other = [...cartLinesEl.querySelectorAll('[data-cart-action]')]
        .find(b => b.dataset.id === id && !b.disabled);
    (same || other || document.getElementById('cartHeading')).focus();
}

// "Add to cart" buttons on the cards
document.getElementById('productsGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    page.addToCart(btn.dataset.addToCart, 1);
});

// +/- and Remove inside the cart
cartLinesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const { cartAction: action, id } = btn.dataset;
    const line = cart.getCart().lines.find(l => l.id === id);
    if (!line) return;

    if (action === 'remove') page.removeFromCart(id);
    else page.setCartQuantities([{ id, qty: line.qty + (action === 'plus' ? 1 : -1) }]);
    restoreFocus(action, id);
});

// Demo order: no payment is taken and no order is sent anywhere
demoOrderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('demoOrderName');
    const result = page.placeDemoOrder({ name: nameInput.value, expectedVersion: cartVersion });
    if (!result.ok) return;
    nameInput.value = '';
    document.getElementById('cartHeading').focus();
});

// Initial Render
window.applyFilters();
