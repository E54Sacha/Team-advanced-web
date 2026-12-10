// Minimal JSON-file "database".
// Each collection is one JSON file in server/data. Writes are serialized through a
// promise chain so two requests never write the same file at the same time.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');

const queues = new Map();

function fileFor(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

export async function readAll(collection) {
  try {
    const raw = await fs.readFile(fileFor(collection), 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeAll(collection, items) {
  const file = fileFor(collection);
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items, null, 2) + '\n', 'utf8');
  await fs.rename(tmp, file); // atomic replace: no half-written file if the server crashes
}

/**
 * Read-modify-write a collection safely.
 * `mutator` receives the current array and returns { items, result }.
 */
export function update(collection, mutator) {
  const previous = queues.get(collection) || Promise.resolve();
  const next = previous.then(async () => {
    const items = await readAll(collection);
    const { items: newItems, result } = await mutator(items);
    if (newItems) await writeAll(collection, newItems);
    return result;
  });
  // Keep the chain alive even if this operation fails.
  queues.set(collection, next.catch(() => {}));
  return next;
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
