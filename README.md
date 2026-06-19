# ContextGraph

ContextGraph is a local full-stack project context manager for developers moving between AI coding tools. It stores projects, implementation nodes, dependency edges, and session summaries in SQLite, then exports clean Markdown handoff prompts.

## Stack

- Frontend: React 18, Vite, Tailwind CSS, shadcn-style local UI components, React Flow, Zustand
- Backend: Node.js, Express, better-sqlite3, Drizzle ORM
- Storage: local SQLite database and browser-downloaded Markdown exports

## Run Locally

Install backend dependencies:

```bash
cd backend
npm install
npm run seed
npm run dev
```

Install frontend dependencies in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:3001/api/health

## Environment

Backend `.env`:

```text
PORT=3001
DB_PATH=./data/contextgraph.db
```

Frontend `.env`:

```text
VITE_API_URL=http://localhost:3001/api
```

## Export Routes

- `GET /api/export/:projectId`
- `GET /api/export/:projectId/active`
- `GET /api/export/:projectId/handoff`
- `POST /api/export/:projectId/session-end`

Exports are returned as Markdown/plain text and can be copied, downloaded, or shared as a direct local URL.
