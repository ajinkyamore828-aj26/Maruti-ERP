# AGENTS.md — AI Agent Rules for Maruti Polymers Project

> **READ THIS FIRST BEFORE TOUCHING ANYTHING IN THIS PROJECT.**
> These rules are permanent and non-negotiable. Breaking them has been a repeated source of frustration.

---

## Port Assignments — NEVER CHANGE

| Port | Service |
|------|---------|
| `5000` | Express backend API |
| `5173` | PolymerOS ERP (Vite) |
| `3000` | B2B Corporate Website (Vite) |

**See `PORTS.md` for full details.**

---

## Critical Rules

### 1. PORT in `.env` is ALWAYS 5000
```
PORT=5000
NODE_ENV=development
```
Never change PORT to 3000, 5173, or anything else. The backend must run on 5000.

### 2. App.tsx routing is port-based — NEVER change it
```ts
const isErpPort = window.location.port === '5173';
if (isErpPort) return <ErpApp />;   // ERP on 5173
return <AppContent />;               // Corporate site on 3000
```
Do NOT replace this with path-based routing. Do NOT use `/erp` prefix. Do NOT use env vars.
The port check is the single source of truth.

### 3. npm scripts — NEVER change port numbers
```json
"dev:api": "tsx watch server/index.ts"       ← backend on PORT from .env (5000)
"dev:erp": "vite --port 5173 ..."            ← ERP frontend
"dev:web": "vite --port 3000 ..."            ← corporate website
```

### 4. Start everything with `npm run dev`
This uses `concurrently` to run all 3 services. Do NOT start them separately with wrong ports.

### 5. Never auto-commit or auto-push
- Do NOT run `git commit`, `git add`, or `git push` automatically.
- Only commit when the user explicitly says "commit".

### 6. Never invent business data
- Do NOT hardcode customer names, prices, product specs, GST numbers, machine data, or supplier records.
- Real data is entered by the client through the ERP UI.

### 7. Preserve working features
- Before editing any file, read it first.
- Do NOT overwrite working authentication, working DB schema, or working API routes.
- Do NOT introduce new npm packages without checking if the need already exists in the codebase.

---

## Architecture Summary

```
maruti-polymers/
├── server/          ← Express API (port 5000)
│   ├── index.ts     ← Entry point, DO NOT change PORT logic
│   ├── db/          ← SQLite schema + seed
│   └── routes/      ← API route handlers
├── src/             ← React frontend (shared by ERP + corporate)
│   ├── App.tsx      ← PORT-BASED routing — DO NOT CHANGE
│   ├── components/
│   │   ├── erp/     ← All ERP modules (served on port 5173)
│   │   └── corporate/ ← Corporate website components (served on port 3000)
│   └── pages/       ← Corporate website pages
├── .env             ← PORT=5000 always
├── PORTS.md         ← Port documentation
├── AGENTS.md        ← This file
└── package.json     ← Scripts with locked port numbers
```
