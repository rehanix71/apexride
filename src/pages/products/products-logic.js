import { createCart, MAX_QTY } from './cart.js';

// ==========================================
// 1. INITIAL DATA (Array of Objects) [cite: 13, 36]
// ==========================================
let products = [
    // ---------------- ENGINE ----------------
    { id: "PRD-101", name: "Turbo Boost Kit V2", category: "Engine", price: 350, description: "High performance turbo kit for extra horsepower.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 8, inStock: true },
    { id: "PRD-102", name: "Cold Air Intake System", category: "Engine", price: 210, description: "Increases airflow for better throttle response.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 1.5, inStock: true },
    { id: "PRD-103", name: "ECU Performance Chip", category: "Engine", price: 180, description: "Remaps engine parameters for optimized power.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },
    { id: "PRD-104", name: "Supercharger Pulley Kit", category: "Engine", price: 620, description: "Boosts supercharger RPM for more horsepower.", fits: ["sedan", "SUV"], needsFitting: true, fittingHours: 3, inStock: false },
    { id: "PRD-105", name: "High-Flow Fuel Injectors", category: "Engine", price: 340, description: "Precision injectors for consistent fueling.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 2.5, inStock: true },
    { id: "PRD-106", name: "Performance Radiator", category: "Engine", price: 275, description: "Aluminum radiator with improved cooling.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 3, inStock: true },
    { id: "PRD-107", name: "Racing Spark Plug Set", category: "Engine", price: 65, description: "Iridium spark plugs for efficient combustion.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },

    // ---------------- EXHAUST ----------------
    { id: "PRD-201", name: "Sport Exhaust System", category: "Exhaust", price: 450, description: "Deep aggressive sound with better flow.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 3, inStock: true },
    { id: "PRD-202", name: "Cat-Back Exhaust Kit", category: "Exhaust", price: 480, description: "Full cat-back setup for improved flow.", fits: ["sedan", "SUV"], needsFitting: true, fittingHours: 2.5, inStock: false },
    { id: "PRD-203", name: "Titanium Muffler", category: "Exhaust", price: 390, description: "Lightweight titanium muffler, deep tone.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 2, inStock: true },
    { id: "PRD-204", name: "Dual Exhaust Tips", category: "Exhaust", price: 85, description: "Chrome dual-tip finish, sportier rear look.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },
    { id: "PRD-205", name: "Headers & Manifold Kit", category: "Exhaust", price: 410, description: "Equal-length headers for better scavenging.", fits: ["sedan"], needsFitting: true, fittingHours: 6, inStock: false },
    { id: "PRD-206", name: "Exhaust Valve Controller", category: "Exhaust", price: 150, description: "Electronic valve control, switchable modes.", fits: ["sedan", "SUV"], needsFitting: true, fittingHours: 2, inStock: true },

    // ---------------- LIGHTING ----------------
    { id: "PRD-301", name: "LED Headlights Pro", category: "Lighting", price: 120, description: "Ultra bright LED conversion kit.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },
    { id: "PRD-302", name: "Underglow LED Kit", category: "Lighting", price: 95, description: "App-controlled RGB underglow lighting.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 2, inStock: true },
    { id: "PRD-303", name: "Sequential Tail Lights", category: "Lighting", price: 220, description: "Smooth sequential turn signal tail lights.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 1, inStock: true },
    { id: "PRD-304", name: "Fog Light Upgrade Kit", category: "Lighting", price: 110, description: "High-visibility fog lights for low-light driving.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 1.5, inStock: false },
    { id: "PRD-305", name: "Interior Ambient Lighting", category: "Lighting", price: 60, description: "Customizable multi-color interior light strips.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },
    { id: "PRD-306", name: "HID Xenon Conversion Kit", category: "Lighting", price: 140, description: "Bright xenon output, daylight-white tone.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 1.5, inStock: true },

    // ---------------- BODY ----------------
    { id: "PRD-401", name: "Carbon Fiber Spoiler", category: "Body", price: 299, description: "Aerodynamic lightweight rear spoiler.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 1.5, inStock: true },
    { id: "PRD-402", name: "Carbon Fiber Hood", category: "Body", price: 750, description: "Lightweight carbon fiber hood, reduces weight.", fits: ["sedan"], needsFitting: true, fittingHours: 2, inStock: false },
    { id: "PRD-403", name: "Front Splitter Kit", category: "Body", price: 260, description: "Aggressive front splitter improves aero.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 1, inStock: true },
    { id: "PRD-404", name: "Side Skirt Extensions", category: "Body", price: 190, description: "Sleek side skirts, lowers visual stance.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 2, inStock: true },
    { id: "PRD-405", name: "Widebody Fender Flares", category: "Body", price: 420, description: "Bolt-on flares, wider aggressive stance.", fits: ["sedan", "SUV"], needsFitting: true, fittingHours: 4, inStock: false },
    { id: "PRD-406", name: "Custom Grille Insert", category: "Body", price: 130, description: "Mesh grille insert, sportier front-end look.", fits: ["hatchback", "sedan", "SUV"], needsFitting: false, fittingHours: 0, inStock: true },

    // ---------------- BRAKES ----------------
    { id: "PRD-501", name: "Ceramic Brake Pads", category: "Brakes", price: 85, description: "Low dust, noise-free stopping power.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 1.5, inStock: true },
    { id: "PRD-502", name: "Racing Brake Pads", category: "Brakes", price: 95, description: "High-heat racing pads, superior stopping.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 1.5, inStock: true },
    { id: "PRD-503", name: "Slotted Brake Rotors", category: "Brakes", price: 220, description: "Slotted rotors improve heat dissipation.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 2, inStock: true },
    { id: "PRD-504", name: "Big Brake Caliper Kit", category: "Brakes", price: 890, description: "6-piston caliper upgrade for track days.", fits: ["sedan", "SUV"], needsFitting: true, fittingHours: 5, inStock: false },
    { id: "PRD-505", name: "Stainless Brake Lines", category: "Brakes", price: 75, description: "Braided steel lines, firmer pedal feel.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 2, inStock: true },

    // ---------------- SUSPENSION ----------------
    { id: "PRD-601", name: "Coilover Suspension Kit", category: "Suspension", price: 680, description: "Fully adjustable coilovers, precise handling.", fits: ["hatchback", "sedan"], needsFitting: true, fittingHours: 5, inStock: true },
    { id: "PRD-602", name: "Sport Lowering Springs", category: "Suspension", price: 240, description: "Lowers center of gravity, sharper handling.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 4, inStock: true },
    { id: "PRD-603", name: "Adjustable Sway Bar Kit", category: "Suspension", price: 195, description: "Reduces body roll, confident cornering.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 2.5, inStock: false },
    { id: "PRD-604", name: "Strut Tower Brace", category: "Suspension", price: 130, description: "Adds chassis rigidity, precise steering.", fits: ["hatchback", "sedan"], needsFitting: false, fittingHours: 0, inStock: true },
    { id: "PRD-605", name: "Performance Bushings Set", category: "Suspension", price: 85, description: "Polyurethane bushings, tighter response.", fits: ["hatchback", "sedan", "SUV"], needsFitting: true, fittingHours: 6, inStock: true },
];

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
window.applyFilters = () => {
    let searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    let category = document.getElementById('categoryFilter').value;
    let maxPrice = document.getElementById('maxPriceFilter').value;
    let carType = document.getElementById('fitsFilter').value;
    let sortBy = document.getElementById('sortFilter').value;

    // 6. Array Method: filter() - Chaining multiple conditions
    let filteredData = products.filter(item => {
        // String searching
        let matchesSearch = item.name.toLowerCase().includes(searchTerm) || 
                            item.description.toLowerCase().includes(searchTerm);
        
        let matchesCategory = category === 'All' || item.category === category;
        let matchesPrice = maxPrice === '' || item.price <= Number(maxPrice);
        let matchesCar = carType === 'All' || item.fits.includes(carType);

        return matchesSearch && matchesCategory && matchesPrice && matchesCar;
    });

    // 7. Array Method: sort() - Sorting by different parameters
    if (sortBy === 'priceLowHigh') {
        filteredData.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceHighLow') {
        filteredData.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'nameAZ') {
        filteredData.sort((a, b) => a.name.localeCompare(b.name));
    }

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

function renderCart() {
    const { lines, itemCount, total } = cart.getCart();
    document.getElementById('cartCount').textContent = itemsText(itemCount);
    document.getElementById('cartTotal').textContent = `$${total}`;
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
    const result = cart.addToCart(btn.dataset.addToCart, 1);
    demoOrderResult.classList.add('hidden');
    renderCart();
    if (result.ok) {
        const line = result.lines.find(l => l.id === btn.dataset.addToCart);
        announce(`Added ${line.name} to the cart (${line.qty} in cart). Cart: ${itemsText(result.itemCount)}, $${result.total}.`);
    } else {
        announce(result.reason);
    }
});

// +/- and Remove inside the cart
cartLinesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const { cartAction: action, id } = btn.dataset;
    const line = cart.getCart().lines.find(l => l.id === id);
    if (!line) return;

    let result;
    if (action === 'remove') result = cart.removeFromCart(id);
    else result = cart.setCartQuantities({ [id]: line.qty + (action === 'plus' ? 1 : -1) });

    renderCart();
    if (!result.ok) announce(result.reason);
    else if (action === 'remove') announce(`Removed ${line.name}. Cart: ${itemsText(result.itemCount)}, $${result.total}.`);
    else announce(`${line.name}: ${result.lines.find(l => l.id === id).qty} in cart. Cart: ${itemsText(result.itemCount)}, $${result.total}.`);
    restoreFocus(action, id);
});

// Demo order: nothing is charged, nothing is sent
demoOrderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('demoOrderName');
    const result = cart.placeDemoOrder(nameInput.value);
    if (!result.ok) {
        announce(result.reason);
        renderCart();
        return;
    }
    const { order } = result;
    nameInput.value = '';
    renderCart();
    demoOrderResult.textContent =
        `Demo order ${order.orderId} for ${order.name}: ${itemsText(order.itemCount)}, total $${order.total}. ` +
        'This is a demo: no payment was taken and nothing was sent.';
    demoOrderResult.classList.remove('hidden');
    announce(`Demo order ${order.orderId} placed. The cart is now empty.`);
    document.getElementById('cartHeading').focus();
});

// Initial Render
window.applyFilters();
