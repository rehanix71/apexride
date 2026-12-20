// ==========================================
// PRODUCT CATALOG + FILTER RULES (no DOM)
// ==========================================
// The one source of the 35 demo products. The products page copies this list
// (products-logic.js), and the agent's bridge reads it (bridge/bridge-actions.js),
// so neither keeps its own copy. Prices, fitting and stock values are SAMPLE
// data, as the banner on the page says.

// 1. INITIAL DATA (Array of Objects)
export const PRODUCTS = [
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

export const CATEGORIES = ["Engine", "Exhaust", "Lighting", "Body", "Brakes", "Suspension"];
export const CAR_TYPES = ["hatchback", "sedan", "SUV"];
export const SORT_OPTIONS = ["default", "priceLowHigh", "priceHighLow", "nameAZ"];

/**
 * The singular form of each word in a search: "brakes" -> "brake",
 * "batteries" -> "battery". Words ending in "ss" ("glass") and short words keep
 * their "s". Lowercased and trimmed.
 */
export function singularize(text) {
    return String(text || '').toLowerCase().trim().split(/\s+/).map(word => {
        if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
        if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
        return word;
    }).join(' ');
}

/**
 * True when the text contains the search term, in singular or plural:
 * "brakes" finds "Racing Brake Pads". An empty term matches everything.
 */
export function matchesSearchTerm(text, term) {
    const haystack = String(text || '').toLowerCase();
    const needle = String(term || '').toLowerCase().trim();
    if (!needle) return true;
    return haystack.includes(needle) || haystack.includes(singularize(needle));
}

/**
 * True when the search term only repeats the category, in singular or plural and
 * any case: "brakes", "Brake" and "BRAKES" all repeat "Brakes".
 */
export function termRepeatsCategory(term, category) {
    const t = singularize(term);
    return t !== '' && !!category && category !== 'All' && t === singularize(category);
}

/**
 * Filter and sort products with the same rules as the page's filter bar.
 *
 * filters: { searchTerm, category ("All" or a category), maxPrice (number or
 * null for no limit), carType ("All" or a car type), sortBy (a SORT_OPTIONS value) }.
 * Missing fields mean "any". Returns a new array; the input is not changed.
 */
export function filterProducts(list, filters = {}) {
    const searchTerm = String(filters.searchTerm || '').toLowerCase().trim();
    const category = filters.category || 'All';
    const maxPrice = filters.maxPrice === undefined || filters.maxPrice === null || filters.maxPrice === ''
        ? null : Number(filters.maxPrice);
    const carType = filters.carType || 'All';
    const sortBy = filters.sortBy || 'default';

    // 6. Array Method: filter() - Chaining multiple conditions
    const filteredData = list.filter(item => {
        // String searching
        // Singular or plural: "brakes" finds "Brake Pads".
        const matchesSearch = matchesSearchTerm(item.name, searchTerm) ||
                              matchesSearchTerm(item.description, searchTerm);

        const matchesCategory = category === 'All' || item.category === category;
        const matchesPrice = maxPrice === null || item.price <= maxPrice;
        const matchesCar = carType === 'All' || item.fits.includes(carType);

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
    return filteredData;
}
