// Entry point of the Dragon Black Market API (Express).
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import dragonsRouter from './routes/dragons.js';
import itemsRouter from './routes/items.js';
import ordersRouter from './routes/orders.js';
import authRouter from './routes/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { attachUser } from './middleware/auth.js';
import { CURRENCIES } from './lib/currencies.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(attachUser); // req.user = the logged-in customer/smuggler, or null for guests

// Tiny request logger so we can see the front-end talking to the back-end.
app.use((req, _res, next) => {
  if (req.path.startsWith('/api')) console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.get('/api/currencies', (_req, res) => res.json(Object.values(CURRENCIES)));
app.use('/api/dragons', dragonsRouter);
app.use('/api/items', itemsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);

// In production (`npm run build` then `npm start`) the API also serves the built Vue app.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use('/api', notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🐉 Dragon Black Market API listening on http://localhost:${PORT}`);
});
