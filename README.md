# 🐉 Dragon Black Market

> *The finest dragons. No questions asked.*

A full-stack web application themed on **How to Train Your Dragon**: a clandestine market where
Outcasts and dragon hunters sell "acquired" dragons. Built for the **Advanced Web Programming**
final project by **Sacha** and **Aaron**.

- **Front-end:** Vue 3 (Composition API) · Vue Router · Pinia · Vite
- **Back-end:** Node.js · Express REST API · JSON file storage
- **Design:** hand-written HTML & CSS, responsive (mobile → desktop), dark "smuggler's forge" theme

---

## Features

| Page | What it does |
|------|--------------|
| **Home** `/` | Hero, the 4 rarest dragons in stock, shop by dragon class |
| **Catalog** `/dragons` | Search, filter by class, sort (price, name, danger), "in stock only". Filters live in the URL, so they can be bookmarked |
| **Dragon page** `/dragons/:id` | Picture, description, Dragon Manual stats, stock, add to cart with quantity |
| **Cart** `/cart` | Change quantities, remove, total — saved in the browser |
| **Checkout** `/checkout` | Alias, delivery island, payment (gold / fish / barter), note — validated on both sides |
| **My orders** `/orders` | Orders placed from this browser and their delivery status |
| **Dealer den** `/dealer` | Password-protected admin: add / edit / delete dragons, change order status |
| **404** | Any unknown URL |

Dealer password for the demo: **`toothless`** (change it with the `DEALER_PASSWORD` environment variable).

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
| `npm run reset-data` | Restores the original 16 dragons and deletes all orders |

## Architecture

```
Browser (Vue 3 SPA)                          Node.js (Express)
┌──────────────────────────────┐   /api/*    ┌──────────────────────────┐
│ views/   pages (router)      │ ──────────▶ │ routes/dragons.js  CRUD  │
│ components/  reusable UI     │   JSON      │ routes/orders.js         │
│ stores/  Pinia state         │ ◀────────── │ routes/auth.js           │
│   cart · auth · dragons ·    │             │ lib/validate.js          │
│   orders · toast             │             │ lib/db.js ──▶ data/*.json│
└──────────────────────────────┘             └──────────────────────────┘
```

In development, Vite forwards every `/api` request to the Node server (see `client/vite.config.js`).

### Project structure

```
client/                 Vue.js front-end
  src/api/client.js       fetch wrapper (JSON, errors, auth token)
  src/router/index.js     routes + navigation guard for the dealer den
  src/stores/             Pinia stores (cart, auth, dragons, orders, toast)
  src/components/         DragonCard, DragonImage, DragonForm, QuantityStepper, ...
  src/views/              one component per page
  src/assets/main.css     design tokens and global styles
server/                 Node.js back-end
  src/index.js            Express app
  src/routes/             dragons, orders, auth
  src/lib/db.js           JSON-file storage with safe, queued writes
  src/lib/validate.js     input validation
  data/                   dragons.json, orders.json (+ seed/ for reset)
docs/                   design notes
```

### State management (Pinia)

- **cart** — lines, count, total; persisted in `localStorage`; caps quantities to the stock.
- **auth** — dealer token, login / logout, token check used by the router guard.
- **dragons** — catalog list, filters sent to the API, create / update / delete.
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
| POST | `/api/orders` | — | Place an order (server checks stock and computes the total) |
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
