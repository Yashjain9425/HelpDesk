## Helpdesk Mini - Monorepo (Backend + Frontend)

Modern helpdesk demo with Node.js/Express/Knex backend and React + Vite frontend (Tailwind CSS).

### Requirements
- Node.js 18+ (tested on Node 22)
- npm

### Repository Structure
- `backend/`: Express API + SQLite (via Knex)
- `frontend/`: React (Vite) + Tailwind

---

## Backend

### Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (optional; defaults are fine):
```env
PORT=4000
JWT_SECRET=dev_secret_change_me
```

### Database
Run migrations and seed sample data (admin/agent/user with the same password):
```bash
npx knex migrate:latest
npx knex seed:run
```

Seeded users (password: `Password123`):
- admin: `admin@example.com`
- agent: `agent@example.com`
- user: `user@example.com`

### Start the API
```bash
npm start
# Server listens on http://localhost:4000
```

### Key Endpoints
- `POST /api/auth/login` → `{ token, user }`
- `POST /api/auth/register`
- `GET /api/tickets` (auth)
- `POST /api/tickets` (auth) — supports `Idempotency-Key`
- `GET /api/tickets/:id` (auth)
- `PATCH /api/tickets/:id` (auth)
- `POST /api/tickets/:id/comments` (auth) — supports `Idempotency-Key`

Attach the token in requests: `Authorization: Bearer <JWT>`

---

## Frontend

### Setup
```bash
cd frontend
npm install
```

Ensure Tailwind is wired up (already committed):
- `src/index.css` contains `@tailwind base; @tailwind components; @tailwind utilities;`
- `tailwind.config.js` has `content: ["./index.html","./src/**/*.{js,jsx,ts,tsx}"]`
- `postcss.config.cjs` contains Tailwind + Autoprefixer

If you see "Unknown at rule @tailwind":
```bash
cd frontend
npm i -D tailwindcss postcss autoprefixer
npm run dev
```
If it only appears in the editor, install the Tailwind CSS IntelliSense extension or set VSCode `"css.lint.unknownAtRules": "ignore"`.

### Configure API base (optional)
Create `frontend/.env` if backend runs elsewhere:
```env
VITE_API_BASE=http://localhost:4000
```

### Start the app
```bash
npm run dev
# Opens http://localhost:5173
```

### Login
Use the seeded users; after login, tickets load automatically.

---

## Development Notes
- Backend uses SQLite (file managed by Knex). Re-run seeds to reset sample data.
- Idempotency supported for ticket creation and comments via `Idempotency-Key` header.
- Frontend uses React Router v6; v7 future-flag warnings are expected and harmless.

---

## Scripts Quick Reference
- Backend
  - `npm start` — run API
  - `npx knex migrate:latest` — apply migrations
  - `npx knex seed:run` — seed data
- Frontend
  - `npm run dev` — start Vite dev server
  - `npm run build` — production build


