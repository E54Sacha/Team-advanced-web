// /api/items — contraband goods: Gronckle iron, dragon root, Hiccup's inventions...
import { createCatalogRouter } from '../lib/catalogRouter.js';
import { validateItem, ITEM_CATEGORIES } from '../lib/validate.js';

export default createCatalogRouter({
  collection: 'items',
  idPrefix: 'itm',
  label: 'Item',
  validate: validateItem,
  defaults: { origin: '', imageUrl: '', emoji: '📦' },
  filterField: 'category',
  filterParam: 'category',
  searchFields: ['name', 'category', 'origin', 'description'],
  meta: { categories: ITEM_CATEGORIES },
});
