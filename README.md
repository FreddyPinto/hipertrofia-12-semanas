# Hipertrofia · 12 semanas (copia local) — Blueprint

## System Overview
Copia descargada desde GlideOS (`apps/hipertrofia-12-semanas`) preparada para ejecutarse y probarse en local con Vite + Tailwind CSS v4 + datos reales precargados en JSON (`local/db.json`), así como en Amplify Gen 3 (`@aws-amplifygen3/backend-client-js`) o con un backend Hono + Neon Postgres (`server.ts` y `migrations/`).

> **Nota para desarrolladores:** los cambios que hagas en esta copia local (código o datos en `local/db.json`) **no** modifican la app ni la base de datos en GlideOS.

### Requisitos y Arranque Rápido (Preserved Developer Guide)
- **Requisitos:** Node.js 18+ y npm
- **Arranque rápido:**
  ```bash
  cd hipertrofia-12-semanas
  npm install   # si aún no están instaladas las dependencias
  npm run dev
  ```
  Abre la URL que muestra Vite (por defecto `http://localhost:5173`, con `host: true` para probar desde el móvil en la misma red Wi-Fi).
- **Modo oscuro en consola (DevTools):** `document.documentElement.dataset.scheme = "dark";` (o `"light"` para volver a modo claro).
- **Otros comandos:** `npm run build` (compila a `dist/`), `npm run preview` (sirve `dist/` con la API local `/app-api/*`), `npm run typecheck` (`tsc --noEmit`).

## Local Interface & Invariants
- **Auth Declarations & Local/Amplify Shim (`auth.d.ts`, `auth.ts`)**:
  - `[auth.d.ts:AppUser]`, `[auth.d.ts:AuthClient]`, `[auth.d.ts:SessionState]`, `[auth.d.ts:SessionClient]`, `[auth.d.ts:auth]`, `[auth.d.ts:session]`, `[auth.d.ts:signOut]`, `[auth.d.ts:signIn]`.
  - `[auth.ts:auth]`, `[auth.ts:session]`, `[auth.ts:signOut]`, `[auth.ts:signIn]` — Returns `LOCAL_USER` (`id: "local-dev-user"`, `emailVerified: true`, `canSignIn: false`) when `!isAmplifyBackendConfigured()`; when Amplify is configured, `auth(_c).user()` returns `null`, `session.get()` / `session.state()` query `backend().auth.getSession()` (`canSignIn: true`), and `signIn()`/`signOut()` navigate to `"/"`.
  - **Invariant (`[auth.d.ts:AppUser]`)**: Matching email against an existing row requires `emailVerified === true` before keying on `user.id`; `auth(c).user()` and `session.get()` must not throw.
- **Hono + Neon Postgres Server (`server.ts`)**:
  - `[server.ts:app]` — Default-exported `Hono<{ Bindings: { DATABASE_URL: string } }>` exposing `GET`/`POST` and `PATCH`/`DELETE` `/:id` routes for `/app-api/training_weeks`, `/app-api/upper_a_exercises`, `/app-api/lower_a_exercises`, `/app-api/upper_b_exercises`, and `/app-api/lower_b_exercises`.
  - **Invariants (`[server.ts:types.setTypeParser]`, `[server.ts:/app-api/training_weeks]`)**: Parses `NUMERIC` and `INT8` to `Number(v)` and `DATE` to raw string `v`; casts `id::text AS "id"` in queries and `:id::bigint` in `WHERE`; returns bare array when `limit`, `offset`, and `q` are omitted else `{ rows, total }` with `take` clamped to `[1, 500]` (default `50`) and `skip >= 0`; `POST`/`PATCH` coerce `""` to `null` for date/numeric/boolean fields and `PATCH` returns `404 { error: "not found" }` if no row matches.
- **Build, Spec & TypeScript Config (`vite.config.ts`, `index.html`, `amplify.jsonc`, `spec.json`, `tsconfig.json`, `package.json`)**:
  - `[vite.config.ts:default]` — Default-exported `defineConfig({...})` configuring `plugins` (`react()`, `tailwindcss()`, and `localApiPlugin()` only when `!process.env.AMPLIFY_BACKEND_URL`), `resolve.alias` (`@glide/cn` -> `./local/cn.ts`), `define` (`import.meta.env.AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`), `server.host: true`, and `preview: { port: 4173, host: true }`.
  - `[index.html:root]` — Sets `lang="es"`, `data-scheme="light"`, `<meta name="glide-profile-menu" content="on">`, and loads `/local/main.tsx`.
  - `[amplify.jsonc:deploy, backend.auth]` — Configures `hipertrofia-12-semanas` build (`npm ci`, `npm run build`, output `dist`, `spa_fallback: "/index.html"`) and Amplify email/password auth.
  - `spec.json` manifest — Defines app metadata fields (`kind: "spec"`, `version: 1`, `"Hipertrofia · 12 semanas"`, `theme: "modern"`, `formFactor: "both"`) and `plannedPages` routes `/`, `/rutinas`, `/semanas/:id`, `/upper-a/:id`, `/lower-a/:id`, `/upper-b/:id`, `/lower-b/:id`.
  - `[tsconfig.json:include]` — Strict bundler TypeScript config (`noEmit: true`, `@glide/cn` path alias) covering `client`, `local`, `auth.ts`, `auth.d.ts`, `vite.config.ts` (note: `server.ts` is excluded from `tsconfig.json`).

## Subdirectories & System Boundaries
- **client**: [./client/README.md](./client/README.md) — Frontend React application shell (`App.tsx`), Amplify Gen 3 / `/app-api/*` REST data layer (`data.ts`, `backend.ts`), UI primitives ([./client/components/README.md](./client/components/README.md)), route pages ([./client/pages/README.md](./client/pages/README.md)), and domain utilities/seed data ([./client/utils/README.md](./client/utils/README.md)).
- **local**: [./local/README.md](./local/README.md) — Local Vite middleware (`api-plugin.ts`) emulating `/app-api/*` over `local/db.json`, browser React Query mount (`main.tsx`), and Tailwind `cn` helper (`cn.ts`).
- **migrations**: [./migrations/README.md](./migrations/README.md) — PostgreSQL DDL (`20261220204707_create_training_tables.sql`) creating the 5 `owner_id`-indexed, RLS-protected training tables.

## Global Invariants
- **Shared 5-Table Domain Model**: Across `[migrations/20261220204707_create_training_tables.sql:public.training_weeks]`, `[server.ts:app]`, `[local/api-plugin.ts:TABLES]`, and `[client/data.ts:ALL_TABLES]`, persistence is fixed to `training_weeks`, `upper_a_exercises`, `lower_a_exercises`, `upper_b_exercises`, and `lower_b_exercises`.
- **Dual-Mode Backend Switching**: `[client/backend.ts:isAmplifyBackendConfigured]` and `[vite.config.ts:hasAmplifyBackend]` gate Amplify Gen 3 (`backend().from(table)` + `AuthGate`) vs. local REST (`/app-api/${table}` served by `localApiPlugin()` or `server.ts` + local dev session). Note: `local/api-plugin.ts` additionally exposes `GET /app-api/:table/by/:column/:value`, which `server.ts` does not implement (currently unused by `client/data.ts`).
- **4-Set Exercise Schema & Deload Sentinel**: `[client/utils/training.ts:getExerciseMetrics]`, `[client/components/ExerciseDetailView.tsx:SET_KEYS]`, `[client/components/ExerciseFormSheet.tsx:handleSubmit]`, and `[client/utils/defaultProgram.ts:DEFAULT_UPPER_A_EXERCISES]` represent sets across `serie1`..`serie4` and mark unused slots as `"-"`.
- **Pagination & Ordering Consistency**: `[client/data.ts:routePageSize]`, `[local/api-plugin.ts:createMiddleware]`, and `[server.ts:/app-api/training_weeks]` all clamp `limit` to `[1, 500]` (default `50`), sort descending by `id`, and return bare arrays only when pagination/search params (`limit`, `offset`, `q`) are absent.

## Global Side Effects
- **Local JSON Store (`local/db.json`)**: In local mode, `[local/api-plugin.ts:createMiddleware]` synchronously reads and overwrites `local/db.json` on `/app-api/*` requests.
- **Neon Postgres (`server.ts`) & Amplify Gen 3 (`client/backend.ts`)**: `[server.ts:types.setTypeParser]` mutates global `@neondatabase/serverless` type parsers and executes SQL against `DATABASE_URL`; `[client/backend.ts:backend]` and `[client/components/AuthGate.tsx:AuthGate]` perform network auth and table mutations against Amplify when configured.
- **Browser DOM & External Image Host**: `[client/components/Toast.tsx:Toaster]` and `[client/components/Nav.tsx:Nav]` attach DOM observers/listeners; `[client/components/Media.tsx:Media]` requests prompt-generated images from `https://glide-os.imagegpt.host/image`; `[client/components/Haptic.tsx:haptic]` invokes native haptics, `navigator.vibrate`, or hidden switch clicks.

## System Verification
- Run: `npm run typecheck && npm run build`
