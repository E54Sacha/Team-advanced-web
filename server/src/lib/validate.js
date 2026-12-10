// Input validation helpers (no external library, kept readable on purpose).
import { CURRENCY_CODES } from './currencies.js';

export const DRAGON_CLASSES = ['Strike', 'Stoker', 'Boulder', 'Tidal', 'Mystery', 'Sharp', 'Tracker', 'Fear'];
export const DANGER_LEVELS = ['Low', 'Medium', 'High', 'Extreme'];
export const ITEM_CATEGORIES = ['Materials', 'Herbs & Bait', 'Inventions', 'Weapons', 'Relics'];
export const PRODUCT_KINDS = ['dragon', 'item'];

const isNonEmptyString = (v, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;
const isIntInRange = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

/**
 * Fields shared by dragons and items: name, price, stock, description, origin, imageUrl, emoji.
 * With `partial` (PUT) missing fields are allowed.
 */
function validateProductBase(body, partial, errors, value) {
  const has = (k) => body && Object.prototype.hasOwnProperty.call(body, k);
  const need = (k) => !partial || has(k);

  if (need('name')) {
    if (!isNonEmptyString(body?.name, 60)) errors.name = 'Name is required (max 60 characters)';
    else value.name = body.name.trim();
  }
  if (need('price')) {
    const price = Number(body?.price);
    if (!isIntInRange(price, 1, 1_000_000)) errors.price = 'Price must be a whole number of gold between 1 and 1,000,000';
    else value.price = price;
  }
  if (need('stock')) {
    const stock = Number(body?.stock);
    if (!isIntInRange(stock, 0, 999)) errors.stock = 'Stock must be a whole number between 0 and 999';
    else value.stock = stock;
  }
  if (need('description')) {
    if (!isNonEmptyString(body?.description, 1000)) errors.description = 'Description is required (max 1000 characters)';
    else value.description = body.description.trim();
  }
  if (has('origin')) {
    if (body.origin !== '' && !isNonEmptyString(body.origin, 80)) errors.origin = 'Origin must be text (max 80 characters)';
    else value.origin = String(body.origin).trim();
  }
  if (has('imageUrl')) {
    const url = String(body.imageUrl || '').trim();
    if (url && !/^https?:\/\/\S+$/i.test(url)) errors.imageUrl = 'Image URL must start with http:// or https://';
    else value.imageUrl = url;
  }
  if (has('emoji')) {
    if (typeof body.emoji !== 'string' || body.emoji.length > 8) errors.emoji = 'Emoji must be a short text';
    else value.emoji = body.emoji;
  }
  return has;
}

/** Validate a dragon payload. Returns { value, errors } where value only contains known, cleaned fields. */
export function validateDragon(body, { partial = false } = {}) {
  const errors = {};
  const value = {};
  const has = validateProductBase(body, partial, errors, value);
  const need = (k) => !partial || has(k);

  if (need('species')) {
    if (!isNonEmptyString(body?.species, 60)) errors.species = 'Species is required (max 60 characters)';
    else value.species = body.species.trim();
  }
  if (need('dragonClass')) {
    if (!DRAGON_CLASSES.includes(body?.dragonClass)) errors.dragonClass = `Class must be one of: ${DRAGON_CLASSES.join(', ')}`;
    else value.dragonClass = body.dragonClass;
  }
  if (need('danger')) {
    if (!DANGER_LEVELS.includes(body?.danger)) errors.danger = `Danger must be one of: ${DANGER_LEVELS.join(', ')}`;
    else value.danger = body.danger;
  }
  if (has('stats')) {
    const stats = body.stats || {};
    const clean = {};
    for (const key of ['speed', 'firepower', 'armor', 'stealth']) {
      const n = Number(stats[key]);
      if (!isIntInRange(n, 0, 10)) errors[`stats.${key}`] = `${key} must be between 0 and 10`;
      else clean[key] = n;
    }
    value.stats = clean;
  }
  return { value, errors };
}

/** Validate a contraband item payload. */
export function validateItem(body, { partial = false } = {}) {
  const errors = {};
  const value = {};
  const has = validateProductBase(body, partial, errors, value);
  const need = (k) => !partial || has(k);

  if (need('category')) {
    if (!ITEM_CATEGORIES.includes(body?.category)) errors.category = `Category must be one of: ${ITEM_CATEGORIES.join(', ')}`;
    else value.category = body.category;
  }
  if (has('legality')) {
    if (!isNonEmptyString(body.legality, 80)) errors.legality = 'Legality must be text (max 80 characters)';
    else value.legality = body.legality.trim();
  }
  return { value, errors };
}

/**
 * Validate the Smuggler's Guild card. Two shapes are accepted:
 * - a new card:   { holder, number, expiry: "MM/YY", rune }
 * - a saved card: { holder, last4, expiry, rune, saved: true }  (the browser never keeps the full number)
 * The rune (CVV) is always required and is never stored.
 */
export function validateCard(card, errors) {
  if (!card || typeof card !== 'object') {
    errors.card = 'Card details are required';
    return null;
  }
  const clean = {};

  const holder = typeof card.holder === 'string' ? card.holder.trim() : '';
  if (!/^[\p{L}][\p{L} .'-]{1,39}$/u.test(holder)) errors['card.holder'] = 'Enter the name on the card (letters only)';
  else clean.holder = holder;

  if (card.saved) {
    if (!/^\d{4}$/.test(String(card.last4 || ''))) errors['card.number'] = 'Saved card is invalid, enter a new one';
    else clean.last4 = String(card.last4);
  } else {
    const digits = String(card.number || '').replace(/[\s-]/g, '');
    if (!/^\d{16}$/.test(digits)) errors['card.number'] = 'Card number must have 16 digits';
    else clean.last4 = digits.slice(-4);
  }

  const match = /^(\d{2})\/(\d{2})$/.exec(String(card.expiry || '').trim());
  if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) {
    errors['card.expiry'] = 'Expiry must look like MM/YY';
  } else {
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);
    if (expired) errors['card.expiry'] = 'This card has expired';
    else clean.expiry = `${match[1]}/${match[2]}`;
  }

  if (!/^\d{3}$/.test(String(card.rune || ''))) errors['card.rune'] = 'Secret rune must be 3 digits';

  return clean;
}

export function validateOrder(body) {
  const errors = {};
  const value = {};

  if (!isNonEmptyString(body?.customerName, 60)) errors.customerName = 'Your (fake) name is required';
  else value.customerName = body.customerName.trim();

  if (!isNonEmptyString(body?.island, 60)) errors.island = 'Delivery island is required';
  else value.island = body.island.trim();

  if (!CURRENCY_CODES.includes(body?.currency)) errors.currency = `Currency must be one of: ${CURRENCY_CODES.join(', ')}`;
  else value.currency = body.currency;

  if (body?.note !== undefined && body.note !== '') {
    if (!isNonEmptyString(body.note, 300)) errors.note = 'Note is too long (max 300 characters)';
    else value.note = body.note.trim();
  }

  value.card = validateCard(body?.card, errors);

  if (!Array.isArray(body?.items) || body.items.length === 0) {
    errors.items = 'Your cart is empty';
  } else if (body.items.length > 50) {
    errors.items = 'Too many items';
  } else {
    const items = [];
    for (const item of body.items) {
      const qty = Number(item?.quantity);
      if (!PRODUCT_KINDS.includes(item?.kind) || typeof item?.id !== 'string' || !isIntInRange(qty, 1, 20)) {
        errors.items = 'Each line needs a kind (dragon or item), an id and a quantity between 1 and 20';
        break;
      }
      items.push({ kind: item.kind, id: item.id, quantity: qty });
    }
    value.items = items;
  }
  return { value, errors };
}

export const ROLES = ['customer', 'smuggler'];

/** Validate a sign-up. The username is stored in lower case. */
export function validateRegistration(body) {
  const errors = {};
  const value = {};

  const username = String(body?.username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) errors.username = 'Username: 3 to 20 letters, digits or _';
  else value.username = username;

  const displayName = String(body?.displayName || '').trim();
  if (displayName && !isNonEmptyString(displayName, 40)) errors.displayName = 'Display name is too long (max 40 characters)';
  else value.displayName = displayName || username;

  const password = String(body?.password || '');
  if (password.length < 6 || password.length > 100) errors.password = 'Password must have at least 6 characters';
  else value.password = password;

  if (!ROLES.includes(body?.role)) errors.role = 'Choose customer or smuggler';
  else value.role = body.role;

  return { value, errors };
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
