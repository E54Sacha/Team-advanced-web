# Dragon Black Market — design

## Intent
Final project for Advanced Web Programming (team: Sacha + Aaron). A complete web app
with a Vue.js front-end (components, routing, state management), a Node.js back-end
(API + data storage) and responsive HTML/CSS. Theme imposed by the team: How to Train
Your Dragon — a clandestine shop where Outcasts/hunters sell dragons.

## Goals
- Vue 3 SPA: catalog with search/filter/sort, dragon detail, cart, checkout, order
  history, dealer admin (CRUD), 404.
- Pinia stores: cart (persisted in localStorage), auth (dealer session).
- Express REST API: dragons CRUD, orders, login; input validation; JSON-file storage.
- Responsive dark "viking forge" design.
- `npm install` + `npm run dev` at the root starts everything.

## Non-goals
- Real payments, real accounts, deployment, automated test suite.

## Approaches
1. **Chosen — two folders (`client/` Vite+Vue, `server/` Express) as npm workspaces.**
   Clear front/back split for grading and for splitting work between members.
2. Nuxt full-stack — rejected: hides the Node back-end the brief wants visible.
3. Express serving the built Vue app only — rejected: harder to read and to split.

## Decisions
- Data: JSON files (`server/data/dragons.json`, `orders.json`) — team's choice.
- Images: hotlinked from the HTTYD fandom wiki (`referrerpolicy="no-referrer"`),
  not committed to the public repo; emoji fallback if a link breaks.
- Dealer login: single password from env (`DEALER_PASSWORD`, default `toothless`),
  server returns a random in-memory token used as `Authorization: Bearer`.
- Commits: front-end committed by Sacha on `main`; back-end prepared on branch
  `backend-api` for Aaron to push and merge from his own account.
