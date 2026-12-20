// ==========================================
// AI-POWERED NATURAL LANGUAGE PRODUCT SEARCH
// ==========================================
// Sends the user's free-text query to our own /api/ai-search serverless
// endpoint, which calls the LLM using a server-side key. No API key is
// ever needed in the browser — works for any visitor automatically.

function showStatus(message, isError = false) {
    const el = document.getElementById('aiSearchStatus');
    el.classList.remove('hidden');
    el.className = `mt-3 px-1 text-sm font-medium ${isError ? 'text-red-600 dark:text-red-400' : 'text-muted'}`;
    el.innerText = message;
}

const VALID_CATEGORIES = ["All", "Engine", "Exhaust", "Lighting", "Body", "Brakes", "Suspension"];
const VALID_CAR_TYPES = ["All", "hatchback", "sedan", "SUV"];

async function interpretQuery(query) {
    const response = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data?.error || `Server error (${response.status})`);
    }
    return data;
}

function applyAiFilters(filters) {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const maxPriceFilter = document.getElementById('maxPriceFilter');
    const fitsFilter = document.getElementById('fitsFilter');
    const sortFilter = document.getElementById('sortFilter');

    const category = VALID_CATEGORIES.includes(filters.category) ? filters.category : 'All';
    // "cheap brakes" gives category Brakes and the word "brakes"; the word adds
    // nothing, so leave the search box empty.
    const repeats = typeof window.termRepeatsCategory === 'function'
        && window.termRepeatsCategory(filters.searchTerm, category);
    searchInput.value = repeats ? '' : (filters.searchTerm || '');
    categoryFilter.value = category;
    maxPriceFilter.value = (filters.maxPrice === null || filters.maxPrice === undefined) ? '' : filters.maxPrice;

    fitsFilter.value = VALID_CAR_TYPES.includes(filters.carType) ? filters.carType : 'All';

    const validSorts = ["default", "priceLowHigh", "priceHighLow", "nameAZ"];
    sortFilter.value = validSorts.includes(filters.sortBy) ? filters.sortBy : 'default';

    window.applyFilters();
}

async function handleAiSearch() {
    const query = document.getElementById('aiSearchInput').value.trim();
    if (!query) return;

    const btn = document.getElementById('aiSearchBtn');
    const originalLabel = btn.innerText;
    btn.disabled = true;
    btn.innerText = "Thinking...";
    showStatus("🤖 Interpreting your request...");

    try {
        const filters = await interpretQuery(query);
        applyAiFilters(filters);

        const parts = [];
        const usedTerm = document.getElementById('searchInput').value;
        if (usedTerm) parts.push(`matching "${usedTerm}"`);
        if (filters.category && filters.category !== 'All') parts.push(`in ${filters.category}`);
        if (filters.maxPrice) parts.push(`under $${filters.maxPrice}`);
        if (VALID_CAR_TYPES.includes(filters.carType) && filters.carType !== 'All') parts.push(`that fit a ${filters.carType}`);
        showStatus(`✅ Showing products ${parts.join(', ') || 'matching your request'}.`);
    } catch (err) {
        console.error(err);
        showStatus(`Couldn't process that request: ${err.message}`, true);
    } finally {
        btn.disabled = false;
        btn.innerText = originalLabel;
    }
}

document.getElementById('aiSearchBtn').addEventListener('click', handleAiSearch);
document.getElementById('aiSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAiSearch();
});
