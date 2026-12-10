# 🐉 Dragon Black Market

> *The finest dragons. No questions asked.*

A full-stack web application themed on **How to Train Your Dragon**: a clandestine market where
Outcasts and dragon hunters sell "acquired" dragons and contraband (Gronckle iron, dragon root,
Hiccup's inventions…). Built for the **Advanced Web Programming** final project by **Sacha** and **Aaron**.

- **Front-end:** Vue 3 (Composition API) · Vue Router · Pinia · Vite
- **Back-end:** Node.js · Express REST API · JSON file storage
- **Design:** hand-written HTML & CSS, responsive (mobile → desktop), dark "smuggler's forge" theme

---

## Features

| Page | What it does |
|------|--------------|
| **Home** `/` | Hero, the rarest dragons, contraband of the week, shop by dragon class |
| **Dragons** `/dragons` | Search, filter by class, sort (price, name, danger), "in stock only". Filters live in the URL, so they can be bookmarked |
| **Contraband** `/goods` | Same catalog for goods (Gronckle iron, dragon root, Inferno, Dragon Eye…), filtered by category |
| **Product pages** `/dragons/:id`, `/goods/:id` | Picture, description, stats or legality, stock, add to cart with quantity |
| **Cart** `/cart` | Dragons and goods together; change quantities, remove, total — saved in the browser |
| **Checkout** `/checkout` | Delivery, **currency picker with live conversion**, **Smuggler's Guild card** form with a live card preview, "remember my details" |
| **My orders** `/orders` | Orders placed from this browser, amount paid in the chosen currency, delivery status |
| **Dealer den** `/dealer` | Password-protected admin: add / edit / delete dragons and goods, change order status |
| **404** | Any unknown URL |

Dealer password for the demo: **`toothless`** (change it with the `DEALER_PASSWORD` environment variable).

### Currencies

Prices are stored in gold. At checkout the buyer picks a currency and every amount is converted
(rounded up), both in the browser and again on the server:

| Currency | Worth |
|----------|-------|
| 💰 Gold coins | base |
| 🐟 Barrels of fish | 25 gold |
| 🐂 Yak furs | 60 gold |
| ⛓️ Gronckle iron ingots | 150 gold |
| 🐲 Dragon scales | 400 gold |

### Payment card (fake)

The Smuggler's Guild card form checks the holder name, a 16-digit number, a valid MM/YY expiry
and a 3-digit "secret rune" (CVV). No real payment happens. The server only keeps the holder,
the last 4 digits and the expiry; the rune is never stored. With "Remember my details", the
browser saves the name, island, currency and the masked card, so the next checkout is pre-filled
(the rune is asked again, like on real shops).

## How to run it

Requirements: **Node.js 18+** and npm.

```bash
git clone https://github.com/E54Sacha/Team-advanced-web.git
cd Team-advanced-web
npm install        # installs the root, client and server (npm workspaces)
npm run dev        # starts the API on :3001 and the Vue app on :5173
```

Then open **http://localhost:5173**.

Other scripts:

| Command | Effect |
|---------|--------|
| `npm run build` | Builds the Vue app into `client/dist` |
| `npm start` | Runs the API, which also serves the built app on http://localhost:3001 |
| `npm run reset-data` | Restores the original 16 dragons and 15 goods, and deletes all orders |

## Architecture

```
Browser (Vue 3 SPA)                          Node.js (Express)
┌──────────────────────────────┐   /api/*    ┌──────────────────────────┐
│ views/   pages (router)      │ ──────────▶ │ routes/dragons.js  CRUD  │
│ components/  reusable UI     │   JSON      │ routes/items.js    CRUD  │
│ stores/  Pinia state         │ ◀────────── │ routes/orders.js         │
│   cart · checkout · auth ·   │             │ routes/auth.js           │
│   dragons · items · orders · │             │ lib/catalogRouter.js     │
│   toast                      │             │ lib/validate.js          │
│                              │             │ lib/currencies.js        │
│                              │             │ lib/db.js ──▶ data/*.json│
└──────────────────────────────┘             └──────────────────────────┘
```

In development, Vite forwards every `/api` request to the Node server (see `client/vite.config.js`).

### Project structure

```
client/                 Vue.js front-end
  src/api/client.js       fetch wrapper (JSON, errors, auth token)
  src/router/index.js     routes + navigation guard for the dealer den
  src/stores/             Pinia stores (cart, checkout, auth, dragons, items, orders, toast)
  src/components/         ProductCard, GuildCard, DragonForm, ItemForm, QuantityStepper, ...
  src/views/              one component per page
  src/assets/main.css     design tokens and global styles
server/                 Node.js back-end
  src/index.js            Express app
  src/routes/             dragons, items, orders, auth
  src/lib/catalogRouter.js  shared CRUD routes for dragons and goods
  src/lib/currencies.js   currencies and conversion
  src/lib/db.js           JSON-file storage with safe, queued writes
  src/lib/validate.js     input validation (products, orders, card)
  data/                   dragons.json, items.json, orders.json (+ seed/ for reset)
docs/                   design notes
```

### State management (Pinia)

- **cart** — dragons and goods, count, total; persisted in `localStorage`; caps quantities to the stock.
- **checkout** — currencies from the API, selected currency, conversion, saved customer details.
- **auth** — dealer token, login / logout, token check used by the router guard.
- **dragons / items** — two catalog stores built by the same factory (`stores/catalog.js`):
  list, filters sent to the API, create / update / delete.
- **orders** — places orders, remembers this browser's order ids, dealer order list.
- **toast** — notifications shown by any page.

### REST API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dragons?search=&class=&sort=&inStock=` | — | List / filter / sort dragons |
| GET | `/api/dragons/meta` | — | Classes, danger levels, sort options |
| GET | `/api/dragons/:id` | — | One dragon |
| POST | `/api/dragons` | dealer | Create a dragon |
| PUT | `/api/dragons/:id` | dealer | Update a dragon |
| DELETE | `/api/dragons/:id` | dealer | Delete a dragon |
| GET / POST / PUT / DELETE | `/api/items…` | same as dragons | Contraband goods (`?category=` instead of `?class=`) |
| GET | `/api/currencies` | — | Accepted currencies and their rates |
| POST | `/api/orders` | — | Place an order: checks stock and the card, computes the total and converts it |
| GET | `/api/orders?ids=a,b` | — | Orders by id (customer view) |
| GET | `/api/orders` | dealer | All orders |
| PATCH | `/api/orders/:id` | dealer | Change order status |
| POST | `/api/auth/login` | — | `{ password }` → `{ token }` |
| POST | `/api/auth/logout` | dealer | End the session |
| GET | `/api/auth/me` | dealer | Check the session |

Errors are JSON: `{ "error": "message", "details": { "field": "problem" } }` with the right HTTP status
(400 invalid input, 401 not logged in, 404 not found, 409 not enough stock).

## Team

| Member | GitHub | Main contribution |
|--------|--------|-------------------|
| Sacha | [@E54Sacha](https://github.com/E54Sacha) | Vue front-end: pages, components, router, Pinia stores, CSS |
| Aaron | [@Joeeeemamaa](https://github.com/Joeeeemamaa) | Node.js back-end: Express API, validation, JSON storage |

## Credits

Fan-made school project, not affiliated with DreamWorks Animation. Dragon images are linked
(not copied) from the [How to Train Your Dragon Wiki](https://howtotrainyourdragon.fandom.com/).
Fonts: Pirata One and Source Sans 3 (Google Fonts).
