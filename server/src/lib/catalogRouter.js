// Builds the REST routes of a catalog collection (dragons, contraband goods).
// GET is public; POST/PUT/DELETE need a smuggler account.
import { Router } from 'express';
import { readAll, update, newId } from './db.js';
import { hasErrors } from './validate.js';
import { requireSmuggler } from '../middleware/auth.js';
import { HttpError, asyncRoute } from '../middleware/errors.js';

const BASE_SORTS = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

/**
 * @param {object} options
 * @param {string} options.collection   JSON file name in server/data
 * @param {string} options.idPrefix     prefix of generated ids
 * @param {Function} options.validate   (body, { partial }) => { value, errors }
 * @param {object} options.defaults     default fields for a new record
 * @param {string} options.filterField  record field filtered by ?<filterParam>=
 * @param {string} options.filterParam  query string parameter name
 * @param {string[]} options.searchFields fields searched by ?search=
 * @param {object} options.meta         returned by GET /meta (lists for forms and filters)
 * @param {object} [options.extraSorts] additional sort functions
 * @param {string} options.label        human name used in error messages
 */
export function createCatalogRouter(options) {
  const router = Router();
  const sorts = { ...BASE_SORTS, ...(options.extraSorts || {}) };
  const { collection, label } = options;

  // GET /?search=&<filterParam>=&sort=&inStock=true
  router.get('/', asyncRoute(async (req, res) => {
    let records = await readAll(collection);
    const { search, sort, inStock } = req.query;
    const filter = req.query[options.filterParam];

    if (search) {
      const q = String(search).toLowerCase();
      records = records.filter((r) => options.searchFields.some((f) => r[f]?.toLowerCase().includes(q)));
    }
    if (filter && filter !== 'all') records = records.filter((r) => r[options.filterField] === filter);
    if (inStock === 'true') records = records.filter((r) => r.stock > 0);
    if (sort && sorts[sort]) records = [...records].sort(sorts[sort]);

    res.json(records);
  }));

  router.get('/meta', (_req, res) => {
    res.json({ ...options.meta, sorts: Object.keys(sorts) });
  });

  router.get('/:id', asyncRoute(async (req, res) => {
    const record = (await readAll(collection)).find((r) => r.id === req.params.id);
    if (!record) throw new HttpError(404, `${label} not found — maybe it was seized?`);
    res.json(record);
  }));

  router.post('/', requireSmuggler, asyncRoute(async (req, res) => {
    const { value, errors } = options.validate(req.body);
    if (hasErrors(errors)) throw new HttpError(400, `Invalid ${label.toLowerCase()}`, errors);

    const record = {
      id: newId(options.idPrefix),
      ...options.defaults,
      ...value,
      createdAt: new Date().toISOString(),
    };
    await update(collection, (items) => ({ items: [...items, record] }));
    res.status(201).json(record);
  }));

  router.put('/:id', requireSmuggler, asyncRoute(async (req, res) => {
    const { value, errors } = options.validate(req.body, { partial: true });
    if (hasErrors(errors)) throw new HttpError(400, `Invalid ${label.toLowerCase()}`, errors);

    const updated = await update(collection, (items) => {
      const index = items.findIndex((r) => r.id === req.params.id);
      if (index === -1) throw new HttpError(404, `${label} not found`);
      const merged = { ...items[index], ...value, id: items[index].id, updatedAt: new Date().toISOString() };
      const copy = [...items];
      copy[index] = merged;
      return { items: copy, result: merged };
    });
    res.json(updated);
  }));

  router.delete('/:id', requireSmuggler, asyncRoute(async (req, res) => {
    await update(collection, (items) => {
      if (!items.some((r) => r.id === req.params.id)) throw new HttpError(404, `${label} not found`);
      return { items: items.filter((r) => r.id !== req.params.id) };
    });
    res.status(204).end();
  }));

  return router;
}
