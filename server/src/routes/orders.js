// /api/orders — place an order and read orders.
// - Logged-in customers see the orders of their account.
// - Guests see the orders whose ids their browser remembered.
// - Smugglers see every order and change their status.
import { Router } from 'express';
import { readAll, update, newId } from '../lib/db.js';
import { validateOrder, hasErrors } from '../lib/validate.js';
import { CURRENCIES, convertFromGold } from '../lib/currencies.js';
import { requireSmuggler } from '../middleware/auth.js';
import { HttpError, asyncRoute } from '../middleware/errors.js';

const router = Router();

// GET /api/orders?mine=true   -> the logged-in user's orders
// GET /api/orders?ids=a,b,c   -> guest orders remembered by the browser (only orders without an account)
// GET /api/orders             -> all orders (smugglers only)
router.get('/', asyncRoute(async (req, res) => {
  const orders = await readAll('orders');
  if (req.query.mine === 'true') {
    if (!req.user) throw new HttpError(401, 'Please log in first');
    return res.json(orders.filter((o) => o.userId === req.user.id).reverse());
  }
  if (req.query.ids !== undefined) {
    const ids = new Set(String(req.query.ids).split(',').filter(Boolean));
    return res.json(orders.filter((o) => ids.has(o.id) && !o.userId).reverse());
  }
  if (!req.user) throw new HttpError(401, 'Smuggler login required');
  if (req.user.role !== 'smuggler') throw new HttpError(403, 'Only smugglers can see every order');
  res.json([...orders].reverse());
}));

// An account's order is only visible to its owner and to smugglers.
router.get('/:id', asyncRoute(async (req, res) => {
  const order = (await readAll('orders')).find((o) => o.id === req.params.id);
  const allowed = order && (!order.userId || order.userId === req.user?.id || req.user?.role === 'smuggler');
  if (!allowed) throw new HttpError(404, 'Order not found');
  res.json(order);
}));

/**
 * Checks stock and reserves the wanted quantities inside one collection.
 * Returns the copied collection (stock decremented) and the order lines.
 */
function reserve(records, wanted, kind, subtitleField) {
  const copy = records.map((r) => ({ ...r }));
  const lines = [];
  for (const [id, quantity] of wanted) {
    const record = copy.find((r) => r.id === id);
    if (!record) throw new HttpError(400, `This ${kind} no longer exists (${id})`);
    if (record.stock < quantity) throw new HttpError(409, `Only ${record.stock} × ${record.name} left in the hideout`);
    record.stock -= quantity;
    lines.push({ kind, productId: id, name: record.name, subtitle: record[subtitleField], unitPrice: record.price, quantity });
  }
  return { copy, lines };
}

// POST /api/orders — checks stock, computes the total on the server (never trust the client's prices),
// converts it into the chosen currency, then decrements stock and saves the order.
router.post('/', asyncRoute(async (req, res) => {
  const { value, errors } = validateOrder(req.body);
  if (hasErrors(errors)) throw new HttpError(400, 'Invalid order', errors);

  // Merge duplicate lines, separated by kind.
  const wanted = { dragon: new Map(), item: new Map() };
  for (const line of value.items) {
    wanted[line.kind].set(line.id, (wanted[line.kind].get(line.id) || 0) + line.quantity);
  }

  // Lock dragons, then items. If anything fails, an error is thrown before any file is written.
  const lines = await update('dragons', async (dragons) => {
    const dragonPart = reserve(dragons, wanted.dragon, 'dragon', 'species');
    const itemLines = await update('items', (items) => {
      const itemPart = reserve(items, wanted.item, 'item', 'category');
      return { items: wanted.item.size ? itemPart.copy : null, result: itemPart.lines };
    });
    return { items: wanted.dragon.size ? dragonPart.copy : null, result: [...dragonPart.lines, ...itemLines] };
  });

  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const currency = CURRENCIES[value.currency];
  const order = {
    id: newId('ord'),
    // Linked to the account when logged in; guests have no userId.
    userId: req.user?.id || null,
    username: req.user?.username || null,
    customerName: value.customerName,
    island: value.island,
    note: value.note || '',
    items: lines,
    total, // in gold
    currency: currency.code,
    rate: currency.rate,
    totalInCurrency: convertFromGold(total, currency.code),
    card: value.card, // holder, last 4 digits and expiry only — never the full number or the rune
    status: 'Smuggling in progress',
    createdAt: new Date().toISOString(),
  };
  await update('orders', (orders) => ({ items: [...orders, order] }));
  res.status(201).json(order);
}));

// PATCH /api/orders/:id — a smuggler updates the status.
const STATUSES = ['Smuggling in progress', 'Shipped by night', 'Delivered', 'Seized by Berk'];
router.patch('/:id', requireSmuggler, asyncRoute(async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const order = await update('orders', (orders) => {
    const index = orders.findIndex((o) => o.id === req.params.id);
    if (index === -1) throw new HttpError(404, 'Order not found');
    const copy = [...orders];
    copy[index] = { ...copy[index], status };
    return { items: copy, result: copy[index] };
  });
  res.json(order);
}));

export default router;
