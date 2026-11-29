# Maruti Polymers — Port Assignments (PERMANENT — DO NOT CHANGE)

| Port | Service | URL | Command |
|------|---------|-----|---------|
| **5000** | Backend API (Express + SQLite) | http://localhost:5000 | `npm run dev:api` |
| **5173** | PolymerOS ERP (Manufacturing) | http://localhost:5173 | `npm run dev:erp` |
| **3000** | B2B Corporate Website | http://localhost:3000 | `npm run dev:web` |

## Start everything with one command

```bash
npm run dev
```

This runs all 3 services simultaneously using `concurrently`.

## How port routing works

`src/App.tsx` checks `window.location.port` at runtime:

- Port **5173** → renders `<ErpApp />` (full ERP, all manufacturing modules)
- Any other port → renders `<AppContent />` (corporate B2B website)

This is **hardcoded by port number** — not by URL path, not by env variable, not by query string.
It cannot accidentally swap.

## Environment

`.env` contains:
```
PORT=5000        ← backend API port — NEVER change to 3000 or 5173
NODE_ENV=development
```

## Rules for AI agents modifying this project

1. **NEVER** change `PORT` in `.env` away from `5000`
2. **NEVER** change the port-routing logic in `src/App.tsx` (`window.location.port === '5173'`)
3. **NEVER** change `dev:erp` script away from `--port 5173`
4. **NEVER** change `dev:web` script away from `--port 3000`
5. **NEVER** change `dev:api` to run on port 5173 or 3000
6. If you break port assignments, check `PORTS.md` first before touching anything else
</Parameter>
</invoke>