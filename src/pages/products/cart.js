// ==========================================
// CART + DEMO ORDER (no DOM, kept in memory)
// ==========================================
// createCart(getProducts) makes one cart. getProducts() must return the
// CURRENT products array, because Add/Edit/Delete replace that array.
//
// Every function returns { ok: true, ... } or { ok: false, reason }.
// A refused call changes nothing. Results are copies, never live objects.
// A demo order is only stored here: no payment is taken and no order is sent anywhere.

export const MAX_QTY = 10;

const formatPrice = (n) => `$${n}`;

export function createCart(getProducts) {
    // id -> { qty, price, name }   price and name = what the visitor saw when
    // they last added or set this line. An edited price shows up as a problem;
    // the name is kept so a deleted product still shows its name.
    const lines = new Map();
    let orderCount = 0;

    const findProduct = (id) => getProducts().find(p => p.id === id);

    const checkQty = (qty) => (Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY)
        ? null
        : `Quantity must be a whole number from 1 to ${MAX_QTY}.`;

    // Can this product go into the cart right now?
    const checkProduct = (id) => {
        const product = typeof id === 'string' ? findProduct(id) : undefined;
        if (!product) return { reason: `There is no product with id "${id}".` };
        if (!product.inStock) return { reason: `${product.name} is out of stock.` };
        return { product };
    };

    // What is wrong with a cart line today (null if nothing).
    const lineProblem = (id, line) => {
        const product = findProduct(id);
        if (!product) return `${line.name} is no longer sold. Remove it from the cart.`;
        if (!product.inStock) return `${product.name} is now out of stock. Remove it from the cart.`;
        if (product.price !== line.price) {
            return `The price of ${product.name} changed from ${formatPrice(line.price)} to ${formatPrice(product.price)}. Change the quantity or add it again to accept the new price.`;
        }
        return null;
    };

    const snapshot = () => {
        const out = [];
        for (const [id, line] of lines) {
            const product = findProduct(id);
            out.push({
                id,
                name: product ? product.name : line.name,
                price: line.price,
                qty: line.qty,
                lineTotal: line.price * line.qty,
                problem: lineProblem(id, line)
            });
        }
        return {
            lines: out,
            itemCount: out.reduce((sum, l) => sum + l.qty, 0),
            total: out.reduce((sum, l) => sum + l.lineTotal, 0)
        };
    };

    function getCart() {
        return { ok: true, ...snapshot() };
    }

    // Adds qty to the line (or makes a new one). The line takes today's price.
    function addToCart(id, qty = 1) {
        const qtyError = checkQty(qty);
        if (qtyError) return { ok: false, reason: qtyError };
        const { product, reason } = checkProduct(id);
        if (reason) return { ok: false, reason };

        const newQty = (lines.get(id)?.qty || 0) + qty;
        if (newQty > MAX_QTY) {
            return { ok: false, reason: `You can have at most ${MAX_QTY} of ${product.name} in the cart.` };
        }
        lines.set(id, { qty: newQty, price: product.price, name: product.name });
        return { ok: true, ...snapshot() };
    }

    // Sets exact quantities, e.g. { "PRD-101": 2, "PRD-502": 1 }.
    // Checks every line first; changes none if one is refused.
    function setCartQuantities(quantities) {
        if (!quantities || typeof quantities !== 'object' || Array.isArray(quantities)) {
            return { ok: false, reason: 'Give the quantities as { productId: quantity }.' };
        }
        const entries = Object.entries(quantities);
        if (entries.length === 0) return { ok: false, reason: 'No quantities were given.' };

        const updates = [];
        for (const [id, qty] of entries) {
            const qtyError = checkQty(qty);
            if (qtyError) return { ok: false, reason: qtyError };
            const { product, reason } = checkProduct(id);
            if (reason) return { ok: false, reason };
            updates.push([id, { qty, price: product.price, name: product.name }]);
        }
        for (const [id, line] of updates) lines.set(id, line);
        return { ok: true, ...snapshot() };
    }

    // Works even if the product was deleted from the catalog.
    function removeFromCart(id) {
        if (!lines.has(id)) return { ok: false, reason: `${id} is not in the cart.` };
        lines.delete(id);
        return { ok: true, ...snapshot() };
    }

    // Read-only: would a demo order go through right now?
    function checkDemoOrder() {
        if (lines.size === 0) return { ok: false, reason: 'The cart is empty.' };
        const cart = snapshot();
        const problems = cart.lines.filter(l => l.problem).map(l => l.problem);
        if (problems.length) return { ok: false, reason: problems.join(' ') };
        return { ok: true, ...cart };
    }

    // Stores a demo order and empties the cart. No order is sent anywhere.
    function placeDemoOrder(name) {
        const cleanName = typeof name === 'string' ? name.trim() : '';
        if (!cleanName) return { ok: false, reason: 'Please enter your name.' };
        const check = checkDemoOrder();
        if (!check.ok) return check;

        orderCount += 1;
        const order = {
            orderId: `DEMO-${String(orderCount).padStart(4, '0')}`,
            name: cleanName,
            lines: check.lines.map(({ problem, ...line }) => line),
            itemCount: check.itemCount,
            total: check.total,
            demo: true
        };
        lines.clear();
        return { ok: true, order };
    }

    return { addToCart, setCartQuantities, removeFromCart, getCart, checkDemoOrder, placeDemoOrder };
}
