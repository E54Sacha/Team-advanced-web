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
| **My orders** `/orders` | Logged in: every order of the account, on any device. Guest: orders placed from this browser. Amount paid in the chosen currency, delivery status |
| **Log in / Sign up** `/login`, `/register` | Customer or smuggler accounts; demo accounts one click away |
| **Smuggler den** `/dealer` | Smugglers only: add / edit / delete dragons and goods, see every order (with the customer's account or "guest") and change its status |
| **404** | Any unknown URL |

### Accounts and roles

| Role | Can do | Demo account |
|------|--------|--------------|
| Guest | Browse, buy; orders are remembered by the browser | — |
| 🧔 Customer | Buy; orders are saved in the account and visible on any device | `snotlout` / `hookfang123` (has 2 orders) |
| 🏴‍☠️ Smuggler | Everything a customer can do + the smuggler den (catalog and all orders) | `alvin` / `outcast123` |

Anyone can sign up as a customer. Signing up as a smuggler needs the secret **guild code**
(`toothless` in the demo; change it with the `GUILD_CODE` environment variable).
Passwords are hashed with scrypt (Node's `crypto`), never stored in plain text.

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
| `npm run reset-data` | Restores the 16 dragons, 15 goods, the 2 demo accounts and the 3 demo orders |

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
  src/router/index.js     routes + navigation guard (smuggler-only den, guest-only login pages)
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
  src/lib/passwords.js    password hashing (scrypt)
  src/middleware/auth.js  sessions, requireLogin / requireSmuggler
  src/lib/validate.js     input validation (products, orders, card)
  data/                   dragons.json, items.json, users.json, orders.json (+ seed/ for reset)
docs/                   design notes
```

### State management (Pinia)

- **cart** — dragons and goods, count, total; persisted in `localStorage`; caps quantities to the stock.
- **checkout** — currencies from the API, selected currency, conversion, saved customer details.
- **auth** — logged-in user and role, sign up / log in / log out, session restore used by the router guard.
- **dragons / items** — two catalog stores built by the same factory (`stores/catalog.js`):
  list, filters sent to the API, create / update / delete.
- **orders** — places orders, loads the account's orders (or the guest's remembered ids), smuggler order list.
- **toast** — notifications shown by any page.

### REST API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dragons?search=&class=&sort=&inStock=` | — | List / filter / sort dragons |
| GET | `/api/dragons/meta` | — | Classes, danger levels, sort options |
| GET | `/api/dragons/:id` | — | One dragon |
| POST | `/api/dragons` | smuggler | Create a dragon |
| PUT | `/api/dragons/:id` | smuggler | Update a dragon |
| DELETE | `/api/dragons/:id` | smuggler | Delete a dragon |
| GET / POST / PUT / DELETE | `/api/items…` | same as dragons | Contraband goods (`?category=` instead of `?class=`) |
| GET | `/api/currencies` | — | Accepted currencies and their rates |
| POST | `/api/orders` | optional | Place an order (linked to the account when logged in): checks stock and the card, computes and converts the total |
| GET | `/api/orders?mine=true` | logged in | The account's orders |
| GET | `/api/orders?ids=a,b` | — | Guest orders remembered by the browser |
| GET | `/api/orders` | smuggler | All orders |
| PATCH | `/api/orders/:id` | smuggler | Change order status |
| POST | `/api/auth/register` | — | `{ username, displayName, password, role, guildCode? }` → `{ token, user }` |
| POST | `/api/auth/login` | — | `{ username, password }` → `{ token, user }` |
| POST | `/api/auth/logout` | logged in | End the session |
| GET | `/api/auth/me` | logged in | Who is logged in |

The token is sent as `Authorization: Bearer <token>`.
Errors are JSON: `{ "error": "message", "details": { "field": "problem" } }` with the right HTTP status
(400 invalid input, 401 not logged in, 403 wrong role, 404 not found, 409 not enough stock or username taken).

## Team

| Member | GitHub | Main contribution |
|--------|--------|-------------------|
| Sacha | [@E54Sacha](https://github.com/E54Sacha) | Vue front-end: pages, components, router, Pinia stores, CSS |
| Aaron | [@Joeeeemamaa](https://github.com/Joeeeemamaa) | Node.js back-end: Express API, validation, JSON storage |

## Credits

Fan-made school project, not affiliated with DreamWorks Animation. Dragon images are linked
(not copied) from the [How to Train Your Dragon Wiki](https://howtotrainyourdragon.fandom.com/).
Fonts: Pirata One and Source Sans 3 (Google Fonts).
