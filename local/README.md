# local

## Overview
Local development runtime harness: Vite middleware emulating `/app-api/*` REST endpoints over `local/db.json`, React entrypoint mounting the application with `QueryClientProvider`, and Tailwind class-merging helper (`cn`).

## Interface
- **Exported Module Symbols**:
  - `[api-plugin.ts:localApiPlugin]` — Exported Vite plugin factory (`"glide-local-api"`) registering Connect middleware (internal `createMiddleware`) on `configureServer` and `configurePreviewServer` to serve the emulated `/app-api/*` HTTP endpoints:
    - `OPTIONS /app-api/:table*` -> `204`
    - `GET /app-api/:table/by/:column/:value` -> `200` `Row[]` filtered by `String(row[column] ?? "") === value`
    - `GET /app-api/:table` (without `limit`, `offset`, `q`) -> `200` `Row[]`
    - `GET /app-api/:table` (with `limit`, `offset`, or `q`) -> `200` `{ rows: Row[], total: number }`
    - `POST /app-api/:table` -> `201` created `Row` or `400` `{ error: "invalid json body" }`
    - `PATCH /app-api/:table/:id` -> `200` updated `Row`, `404` `{ error: "not found" }`, or `400` `{ error: "invalid json body" }`
    - `DELETE /app-api/:table/:id` -> `204`
    - Error responses: `404` `{ error: "table not found" }` for disallowed tables; `405` `{ error: "method not allowed" }` for unsupported routes/methods.
  - `[cn.ts:cn]` — `cn(...inputs: ClassValue[])` helper combining `clsx` and `tailwind-merge`.
- **Runtime Entrypoints (no module exports)**:
  - `local/main.tsx` — Browser entry script mounting `<App />` inside `React.StrictMode` and `QueryClientProvider`.

## Invariants
- `[api-plugin.ts:TABLES, createMiddleware]` Restricts `/app-api/` access to `training_weeks`, `upper_a_exercises`, `lower_a_exercises`, `upper_b_exercises`, and `lower_b_exercises`; non-`/app-api/` requests pass through via `next()`.
- `[api-plugin.ts:SEARCH_FIELDS, createMiddleware]` Filters `q` only across table-specific columns in `SEARCH_FIELDS`.
- `[api-plugin.ts:createMiddleware]` Clamps pagination `take` to `[1, 500]` (default `50`) and `skip` to `>= 0` (default `0`).
- `[api-plugin.ts:sortDescById]` Sorts numerically descending when both IDs convert to finite numbers, falling back to `String(b.id).localeCompare(String(a.id))`.
- `[api-plugin.ts:createMiddleware]` Ignores client-supplied `id` in `POST`/`PATCH` bodies and assigns `id = String(maxId + 1)` across existing finite numeric IDs on `POST`.
- `[api-plugin.ts:NULLABLE_DATE_FIELDS, NUMERIC_FIELDS, normalizeValue]` Coerces `""` or `undefined` in `fecha` / `fechaInicio` to `null`, coerces `series` / `cargaKg` / `descanso` / `rir` to finite `Number` or `null`, and maps `undefined` on any field to `null`.
- `local/main.tsx` configures its internal `QueryClient` with `staleTime: 30000` ms and `refetchOnWindowFocus: false`, and throws `Error("No se encontró el elemento #root en index.html")` if `#root` is missing from `index.html`.

## Side Effects
- `[api-plugin.ts:dbPath, readDb]` Reads `local/db.json` synchronously from `process.cwd()` on API requests.
- `[api-plugin.ts:dbPath, writeDb, createMiddleware]` Creates parent directories (`fs.mkdirSync` recursive) and writes `local/db.json` synchronously via `fs.writeFileSync` on `POST`, `PATCH`, and `DELETE`.
- `[api-plugin.ts:localApiPlugin]` Registers HTTP middleware on Vite dev and preview servers.
- `[main.tsx:createRoot]` Imports `./glide-tokens.css` and `../theme.css` side-effectfully and mounts the React tree into `#root`.

## Verification
- Run: `npm run typecheck && npm run build`
