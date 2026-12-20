// Tests for the search rules in src/pages/products/catalog.js and for
// applyAiFilters in src/pages/products/ai-search.js (Quick AI search).
// Run: node --test "tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import {
    PRODUCTS, filterProducts, matchesSearchTerm, singularize, termRepeatsCategory,
} from '../src/pages/products/catalog.js';

// ---------- singular / plural name search ----------
test('singularize: plural words lose their s, others stay', () => {
    assert.equal(singularize('Brakes'), 'brake');
    assert.equal(singularize('brake pads'), 'brake pad');
    assert.equal(singularize('batteries'), 'battery');
    assert.equal(singularize('glass'), 'glass');
    assert.equal(singularize('  LED  Lights '), 'led light');
    assert.equal(singularize(''), '');
});

test('matchesSearchTerm: plural finds singular, singular finds plural, any case', () => {
    assert.equal(matchesSearchTerm('Racing Brake Pads', 'brakes'), true);
    assert.equal(matchesSearchTerm('Racing Brake Pads', 'BRAKE PADS'), true);
    assert.equal(matchesSearchTerm('Racing Brake Pads', 'brake pad'), true);
    assert.equal(matchesSearchTerm('Racing Brake Pads', 'turbo'), false);
    assert.equal(matchesSearchTerm('Racing Brake Pads', ''), true);
});

test('filterProducts: "brakes" finds the brake parts', () => {
    const found = filterProducts(PRODUCTS, { searchTerm: 'brakes', category: 'Brakes' });
    const allBrakes = PRODUCTS.filter((p) => p.category === 'Brakes');
    assert.ok(found.length > 0, 'no products for "brakes"');
    assert.ok(found.some((p) => /brake/i.test(p.name)));
    assert.ok(found.every((p) => allBrakes.includes(p)));
});

// ---------- search text that only repeats the category ----------
test('termRepeatsCategory: singular or plural, any case', () => {
    assert.equal(termRepeatsCategory('brakes', 'Brakes'), true);
    assert.equal(termRepeatsCategory('Brake', 'Brakes'), true);
    assert.equal(termRepeatsCategory(' BRAKES ', 'Brakes'), true);
    assert.equal(termRepeatsCategory('engine', 'Engine'), true);
    assert.equal(termRepeatsCategory('brake pads', 'Brakes'), false);
    assert.equal(termRepeatsCategory('brakes', 'All'), false);
    assert.equal(termRepeatsCategory('brakes', 'Engine'), false);
    assert.equal(termRepeatsCategory('', 'Brakes'), false);
});

// Runs ai-search.js (a plain script) with just the page elements it uses.
const loadAiSearch = async () => {
    const code = await readFile(new URL('../src/pages/products/ai-search.js', import.meta.url), 'utf8');
    const elements = {};
    const element = (id) => (elements[id] ??= { id, value: '', addEventListener() {} });
    let filterRuns = 0;
    const context = {
        document: { getElementById: element },
        applyFilters: () => { filterRuns += 1; },
        termRepeatsCategory,
    };
    context.window = context;
    vm.runInNewContext(code, context);
    return { applyAiFilters: context.applyAiFilters, elements, filterRuns: () => filterRuns };
};

test('applyAiFilters: "cheap brakes for my hatchback" leaves the search box empty', async () => {
    const page = await loadAiSearch();
    page.applyAiFilters({ searchTerm: 'brakes', category: 'Brakes', carType: 'hatchback', sortBy: 'priceLowHigh', maxPrice: null });
    assert.equal(page.elements.searchInput.value, '');
    assert.equal(page.elements.categoryFilter.value, 'Brakes');
    assert.equal(page.elements.fitsFilter.value, 'hatchback');
    assert.equal(page.elements.sortFilter.value, 'priceLowHigh');
    assert.equal(page.filterRuns(), 1);
    // And the page then finds brake parts for a hatchback.
    const found = filterProducts(PRODUCTS, {
        searchTerm: page.elements.searchInput.value, category: 'Brakes', carType: 'hatchback',
    });
    assert.ok(found.length > 0);
});

test('applyAiFilters: other search text stays', async () => {
    const page = await loadAiSearch();
    page.applyAiFilters({ searchTerm: 'Brake', category: 'Brakes' });
    assert.equal(page.elements.searchInput.value, '');
    page.applyAiFilters({ searchTerm: 'pads', category: 'Brakes' });
    assert.equal(page.elements.searchInput.value, 'pads');
    page.applyAiFilters({ searchTerm: 'brakes', category: 'All' });
    assert.equal(page.elements.searchInput.value, 'brakes');
    page.applyAiFilters({ searchTerm: 'brakes', category: 'NotACategory' });
    assert.equal(page.elements.categoryFilter.value, 'All');
    assert.equal(page.elements.searchInput.value, 'brakes');
});
