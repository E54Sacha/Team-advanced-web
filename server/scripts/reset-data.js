// Restores every data file (dragons, goods, demo accounts, demo orders) from data/seed.
// Usage: npm run reset-data
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');

for (const collection of ['dragons', 'items', 'users', 'orders']) {
  await fs.copyFile(path.join(dataDir, `seed/${collection}.json`), path.join(dataDir, `${collection}.json`));
}
console.log('Data reset: catalog, demo accounts and demo orders restored from seed.');
