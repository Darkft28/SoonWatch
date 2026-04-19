# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All development runs through Docker. The frontend and backend source folders are volume-mounted, so file edits are picked up without rebuilding.

```bash
# Start everything
docker compose up -d

# Rebuild after adding/changing dependencies or Dockerfiles
docker compose up --build

# Rebuild a single service
docker compose up --build backend
docker compose up --build frontend

# Run a Prisma migration after schema changes
docker compose exec backend npx prisma migrate dev --name <migration_name>

# Open Prisma Studio (DB GUI)
docker compose exec backend npx prisma studio

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop
docker compose down

# Stop + wipe DB volume
docker compose down -v
```

Frontend lint (no test suite exists):
```bash
docker compose exec frontend npm run lint
```

**Windows + Docker file watching**: Vite uses polling (`usePolling: true, interval: 300`) in `frontend/vite.config.ts` because Windows NTFS does not propagate inotify events to Linux containers. Backend uses `tsx watch`. Both pick up changes automatically without rebuild.

## Architecture

### Infrastructure
- **docker-compose.yml** at root orchestrates: `mysql` (3306), `phpmyadmin` (8080), `backend` (3001), `frontend` (3000).
- Frontend Vite dev server proxies `/api/*` to `http://backend:3001` (Docker service hostname).
- `VITE_API_URL=http://localhost:3001` is set as a Docker env var — this causes the browser to call port 3001 directly (bypassing the proxy), which works because CORS allows `localhost:3000` and `localhost:5173`.

### Authentication
JWT stored in an **HttpOnly cookie** named `token` (7-day expiry). The backend reads it via `cookie-parser`. The middleware `backend/src/middleware/auth.ts` exports `requireAuth` (Express middleware) and `AuthRequest` (typed request with `req.userId`). Every protected router starts with `router.use(requireAuth)`.

**All data is scoped to `userId`** — every Prisma query on `WatchlistItem`, `Folder`, and `SwipedItem` includes `where: { userId: req.userId }`. The schema enforces `@@unique([tmdbId, mediaType, userId])` on both `WatchlistItem` and `SwipedItem`.

### Backend (`backend/src/`)
- **`routes/`** — one file per resource: `auth`, `watchlist`, `folders`, `swipe`, `tmdb`. Each instantiates its own `PrismaClient`.
- **`routes/tmdb.ts`** — proxy to TMDB API via `tmdbService`. Rate-limited to 100 req/min. Passes through: search, trending, discover, popular, top_rated, upcoming, movie detail, TV detail, genres.
- **`routes/swipe.ts`** — persists swipe actions (`LIKED`/`PASSED`). `GET /passed` returns all PASSED tmdbIds for the current user so the frontend can filter the feed.
- **`middleware/errorHandler.ts`** — catches all thrown errors and formats the JSON response.
- **No test suite**.

### Frontend (`frontend/src/`)
- **`api/`** — thin wrappers over axios (`client.ts` has `withCredentials: true`). One file per domain: `auth`, `watchlist`, `folders`, `tmdb`, `swipe`.
- **`store/watchlistStore.ts`** — Zustand store. Holds `items`, `folders`, active filters, and `activeTMDBDetail` (controls the detail modal). `isInWatchlist(tmdbId, mediaType)` is used across multiple components.
- **`contexts/AuthContext.tsx`** — calls `GET /auth/me` on mount. 401 is caught and returns `null` (expected when not logged in — browser always logs 4xx, this is not a bug).
- **`components/layout/`** — `Layout.tsx` manages sidebar collapse state and the mobile bottom nav. `Sidebar.tsx` contains the nav items array — add new pages here and in `Layout.tsx` bottom nav simultaneously.
- **`components/dnd/AppDndContext.tsx`** — wraps the app with dnd-kit context. Drag state (`activeDragItem`) is consumed in Sidebar folder drop targets and WatchlistCard.
- **`pages/ScrollPage.tsx`** (route `/pour-toi`) — the swipe feed. Fetches random pages from TMDB `discover` endpoint (movie pages 1–300, TV 1–150), shuffles results with Fisher-Yates, filters out passed and already-added items. Prefetches when ≤3 cards remain.

### Adding a new page
1. Create `frontend/src/pages/MyPage.tsx`
2. Add route in `frontend/src/App.tsx` inside the protected `<Layout />` route
3. Add nav entry in `Sidebar.tsx` (`navItems` array) and `Layout.tsx` (bottom nav `<NavLink>`)

### Adding a new API resource
1. Create `backend/src/routes/myresource.ts` with `router.use(requireAuth)` and scoped `where: { userId: req.userId }`
2. Register in `backend/src/index.ts`: `app.use('/api/myresource', myresourceRouter)`
3. Add Prisma model if needed → run migration
4. Create `frontend/src/api/myresource.ts` using `apiClient`

### TMDB `discover` query params forwarded by the backend
`page`, `sort_by`, `with_genres`, `vote_average.gte`, `primary_release_date.gte`. Add others in `backend/src/routes/tmdb.ts` discover handler if needed.
