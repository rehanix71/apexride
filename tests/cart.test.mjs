// Tests for src/pages/products/cart.js
// Run: node --test "tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCart, MAX_QTY } from '../src/pages/products/cart.js';

// A small catalog shaped like the real one in products-logic.js.
const makeProducts = () => [
    { id: 'PRD-101', name: 'Turbo Boost Kit V2', price: 350, inStock: true },
    { id: 'PRD-204', name: 'Dual Exhaust Tips', price: 85, inStock: true },
    { id: 'PRD-502', name: 'Racing Brake Pads', price: 95, inStock: true },
    { id: 'PRD-104', name: 'Supercharger Pulley Kit', price: 620, inStock: false }
];

// The page replaces its products array on edit/delete, so the cart reads
// it through a function. Tests do the same.
const setup = () => {
    let products = makeProducts();
    const cart = createCart(() => products);
    return {
        cart,
        setProducts: (fn) => { products = fn(products); }
    };
};

// A refused call must return {ok:false, reason} and change nothing.
const assertRefused = (cart, call, reasonPart) => {
    const before = cart.getCart();
    const result = call();
    assert.equal(result.ok, false);
    assert.equal(typeof result.reason, 'string');
    if (reasonPart) assert.match(result.reason, reasonPart);
    assert.deepEqual(cart.getCart(), before, 'cart changed after a refusal');
};

// ---------- getCart ----------
test('getCart: empty cart', () => {
    const { cart } = setup();
    assert.deepEqual(cart.getCart(), { ok: true, lines: [], itemCount: 0, total: 0 });
});

test('getCart: lines and total worked out by hand', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 2);   // 2 x 350 = 700
    cart.addToCart('PRD-204', 3);   // 3 x 85  = 255
    const c = cart.getCart();
    assert.equal(c.ok, true);
    assert.deepEqual(c.lines, [
        { id: 'PRD-101', name: 'Turbo Boost Kit V2', price: 350, qty: 2, lineTotal: 700, problem: null },
        { id: 'PRD-204', name: 'Dual Exhaust Tips', price: 85, qty: 3, lineTotal: 255, problem: null }
    ]);
    assert.equal(c.itemCount, 5);
    assert.equal(c.total, 955);
});

test('getCart returns a copy, not the live cart', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    const c = cart.getCart();
    c.lines[0].qty = 9;
    c.lines.push({ id: 'X' });
    assert.equal(cart.getCart().lines.length, 1);
    assert.equal(cart.getCart().lines[0].qty, 1);
});

// ---------- addToCart ----------
test('addToCart: adds a new line, default qty is 1', () => {
    const { cart } = setup();
    const r = cart.addToCart('PRD-502');
    assert.equal(r.ok, true);
    assert.equal(r.itemCount, 1);
    assert.equal(r.total, 95);
});

test('addToCart: adding again adds to the same line', () => {
    const { cart } = setup();
    cart.addToCart('PRD-502', 2);
    const r = cart.addToCart('PRD-502', 3);
    assert.equal(r.ok, true);
    assert.equal(r.lines.length, 1);
    assert.equal(r.lines[0].qty, 5);
});

test('addToCart: accepts qty 1 and qty 10 (the limits)', () => {
    const { cart } = setup();
    assert.equal(cart.addToCart('PRD-101', 1).ok, true);
    assert.equal(cart.addToCart('PRD-204', MAX_QTY).ok, true);
    assert.equal(cart.getCart().lines[1].qty, 10);
});

test('addToCart refuses an unknown id', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    assertRefused(cart, () => cart.addToCart('PRD-999', 1), /no product/i);
    assertRefused(cart, () => cart.addToCart('', 1), /no product/i);
    assertRefused(cart, () => cart.addToCart(101, 1), /no product/i);
    assertRefused(cart, () => cart.addToCart(undefined, 1), /no product/i);
});

test('addToCart refuses an out-of-stock product', () => {
    const { cart } = setup();
    assertRefused(cart, () => cart.addToCart('PRD-104', 1), /out of stock/i);
});

test('addToCart refuses a qty that is not a whole number from 1 to 10', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    for (const bad of [0, -1, 11, 1.5, NaN, Infinity, '2', null]) {
        assertRefused(cart, () => cart.addToCart('PRD-204', bad), /whole number from 1 to 10/);
    }
});

test('addToCart refuses going over 10 in one line', () => {
    const { cart } = setup();
    cart.addToCart('PRD-204', 8);
    assertRefused(cart, () => cart.addToCart('PRD-204', 3), /at most 10/);
    assert.equal(cart.addToCart('PRD-204', 2).ok, true); // exactly 10 is fine
});

test('addToCart takes the current price after a price edit', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 1);
    setProducts(ps => ps.map(p => p.id === 'PRD-101' ? { ...p, price: 400 } : p));
    const r = cart.addToCart('PRD-101', 1);
    assert.equal(r.lines[0].price, 400);
    assert.equal(r.lines[0].problem, null);
    assert.equal(r.total, 800);
});

// ---------- setCartQuantities ----------
test('setCartQuantities: sets exact quantities, adds new lines', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 4);
    const r = cart.setCartQuantities({ 'PRD-101': 1, 'PRD-502': 2 });
    assert.equal(r.ok, true);
    assert.deepEqual(r.lines.map(l => [l.id, l.qty]), [['PRD-101', 1], ['PRD-502', 2]]);
    assert.equal(r.total, 350 + 190);
});

test('setCartQuantities: one bad line refuses all lines', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 2);
    assertRefused(cart, () => cart.setCartQuantities({ 'PRD-101': 5, 'PRD-999': 1 }), /no product/i);
    assertRefused(cart, () => cart.setCartQuantities({ 'PRD-101': 5, 'PRD-104': 1 }), /out of stock/i);
    assertRefused(cart, () => cart.setCartQuantities({ 'PRD-101': 5, 'PRD-204': 11 }), /whole number/);
    assert.equal(cart.getCart().lines[0].qty, 2);
});

test('setCartQuantities refuses each bad qty', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 2);
    for (const bad of [0, -3, 11, 2.5, '3', null, undefined]) {
        assertRefused(cart, () => cart.setCartQuantities({ 'PRD-101': bad }), /whole number from 1 to 10/);
    }
});

test('setCartQuantities refuses bad or empty input', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 2);
    assertRefused(cart, () => cart.setCartQuantities({}), /no quantities/i);
    assertRefused(cart, () => cart.setCartQuantities(null), /productId/);
    assertRefused(cart, () => cart.setCartQuantities([['PRD-101', 1]]), /productId/);
    assertRefused(cart, () => cart.setCartQuantities('PRD-101'), /productId/);
});

// ---------- removeFromCart ----------
test('removeFromCart removes one line and keeps the rest', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    cart.addToCart('PRD-204', 2);
    const r = cart.removeFromCart('PRD-101');
    assert.equal(r.ok, true);
    assert.deepEqual(r.lines.map(l => l.id), ['PRD-204']);
    assert.equal(r.total, 170);
});

test('removeFromCart refuses an id that is not in the cart', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    assertRefused(cart, () => cart.removeFromCart('PRD-204'), /not in the cart/);
    assertRefused(cart, () => cart.removeFromCart('PRD-999'), /not in the cart/);
});

test('removeFromCart works for a product deleted from the catalog', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 1);
    setProducts(ps => ps.filter(p => p.id !== 'PRD-101'));
    assert.equal(cart.removeFromCart('PRD-101').ok, true);
    assert.equal(cart.getCart().lines.length, 0);
});

// ---------- checkDemoOrder ----------
test('checkDemoOrder: ok for a good cart, and changes nothing', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    cart.addToCart('PRD-502', 2);
    const before = cart.getCart();
    const r = cart.checkDemoOrder();
    assert.equal(r.ok, true);
    assert.equal(r.total, 350 + 190);
    assert.deepEqual(cart.getCart(), before);
});

test('checkDemoOrder refuses an empty cart', () => {
    const { cart } = setup();
    assertRefused(cart, () => cart.checkDemoOrder(), /empty/);
});

test('checkDemoOrder refuses a product deleted after it went in the cart', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 1);
    setProducts(ps => ps.filter(p => p.id !== 'PRD-101'));
    assertRefused(cart, () => cart.checkDemoOrder(), /no longer sold/);
    const line = cart.getCart().lines[0];
    assert.equal(line.name, 'Turbo Boost Kit V2'); // name kept after delete
    assert.match(line.problem, /Turbo Boost Kit V2 is no longer sold/);
});

test('checkDemoOrder refuses an edited price', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 1);
    setProducts(ps => ps.map(p => p.id === 'PRD-101' ? { ...p, price: 300 } : p));
    assertRefused(cart, () => cart.checkDemoOrder(), /changed from \$350 to \$300/);
});

test('checkDemoOrder refuses a product that went out of stock', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-204', 1);
    setProducts(ps => ps.map(p => p.id === 'PRD-204' ? { ...p, inStock: false } : p));
    assertRefused(cart, () => cart.checkDemoOrder(), /out of stock/);
});

test('checkDemoOrder lists every problem line, not only the first', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 1);
    cart.addToCart('PRD-204', 1);
    cart.addToCart('PRD-502', 1);
    setProducts(ps => ps
        .filter(p => p.id !== 'PRD-101')
        .map(p => p.id === 'PRD-204' ? { ...p, inStock: false } : p)
        .map(p => p.id === 'PRD-502' ? { ...p, price: 99 } : p));
    const r = cart.checkDemoOrder();
    assert.equal(r.ok, false);
    assert.match(r.reason, /Turbo Boost Kit V2 is no longer sold/);
    assert.match(r.reason, /Dual Exhaust Tips is now out of stock/);
    assert.match(r.reason, /Racing Brake Pads changed from \$95 to \$99/);
});

test('setting the qty again accepts the new price, then the order check passes', () => {
    const { cart, setProducts } = setup();
    cart.addToCart('PRD-101', 2);
    setProducts(ps => ps.map(p => p.id === 'PRD-101' ? { ...p, price: 300 } : p));
    assert.equal(cart.checkDemoOrder().ok, false);
    cart.setCartQuantities({ 'PRD-101': 2 });
    const r = cart.checkDemoOrder();
    assert.equal(r.ok, true);
    assert.equal(r.total, 600);
});

// ---------- placeDemoOrder ----------
test('placeDemoOrder: makes DEMO-0001, stores the trimmed name, empties the cart', () => {
    const { cart } = setup();
    cart.addToCart('PRD-502', 1);
    cart.addToCart('PRD-101', 2);
    cart.addToCart('PRD-204', 3);
    const r = cart.placeDemoOrder('  Ali Khan  ');
    assert.equal(r.ok, true);
    assert.deepEqual(r.order, {
        orderId: 'DEMO-0001',
        name: 'Ali Khan',
        lines: [
            { id: 'PRD-502', name: 'Racing Brake Pads', price: 95, qty: 1, lineTotal: 95 },
            { id: 'PRD-101', name: 'Turbo Boost Kit V2', price: 350, qty: 2, lineTotal: 700 },
            { id: 'PRD-204', name: 'Dual Exhaust Tips', price: 85, qty: 3, lineTotal: 255 }
        ],
        itemCount: 6,
        total: 1050,
        demo: true
    });
    assert.deepEqual(cart.getCart(), { ok: true, lines: [], itemCount: 0, total: 0 });
});

test('placeDemoOrder: IDs count up (DEMO-0001, DEMO-0002)', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    assert.equal(cart.placeDemoOrder('A').order.orderId, 'DEMO-0001');
    cart.addToCart('PRD-204', 1);
    assert.equal(cart.placeDemoOrder('B').order.orderId, 'DEMO-0002');
});

test('placeDemoOrder refuses an empty name', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    for (const bad of ['', '   ', '\n\t', undefined, null, 42]) {
        assertRefused(cart, () => cart.placeDemoOrder(bad), /enter your name/i);
    }
});

test('placeDemoOrder refuses an empty cart', () => {
    const { cart } = setup();
    assertRefused(cart, () => cart.placeDemoOrder('Ali'), /empty/);
});

test('placeDemoOrder refuses each stale line and keeps the cart', () => {
    const cases = [
        ['deleted', ps => ps.filter(p => p.id !== 'PRD-101'), /no longer sold/],
        ['price edited', ps => ps.map(p => p.id === 'PRD-101' ? { ...p, price: 1 } : p), /price/],
        ['out of stock', ps => ps.map(p => p.id === 'PRD-101' ? { ...p, inStock: false } : p), /out of stock/]
    ];
    for (const [, change, reason] of cases) {
        const { cart, setProducts } = setup();
        cart.addToCart('PRD-101', 1);
        setProducts(change);
        assertRefused(cart, () => cart.placeDemoOrder('Ali'), reason);
    }
});

test('a refused order does not use up an order number', () => {
    const { cart } = setup();
    cart.addToCart('PRD-101', 1);
    cart.placeDemoOrder('');
    assert.equal(cart.placeDemoOrder('Ali').order.orderId, 'DEMO-0001');
});

test('two carts do not share state', () => {
    const a = setup().cart;
    const b = setup().cart;
    a.addToCart('PRD-101', 1);
    assert.equal(b.getCart().lines.length, 0);
});
