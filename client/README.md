# client

## Overview
Frontend application shell, routing, Amplify Gen 3 / local REST backend adapter, React Query CRUD hooks, and seed orchestration for the 12-week hypertrophy tracker.

## Interface
- **Application Router (`App.tsx`)**:
  - `[App.tsx:App]` — Root component wrapping `BrowserRouter`, `AuthGate`, `Nav` (`/` -> `Semanas`, `/rutinas` -> `Rutinas`), `Toaster`, `ProfileMenu`, main view routes (`/`, `/rutinas`, `/semanas/:id`, `/upper-a/:id`, `/lower-a/:id`, `/upper-b/:id`, `/lower-b/:id`, plus `/new` and `/:id/edit` routes and `*` fallback), and secondary overlay form `Routes` (`/semanas/new`, `/semanas/:id/edit`, `/upper-a/new`, `/upper-a/:id/edit`, `/lower-a/new`, `/lower-a/:id/edit`, `/upper-b/new`, `/upper-b/:id/edit`, `/lower-b/new`, `/lower-b/:id/edit`).
- **Backend Client (`backend.ts`, `vite-env.d.ts`)**:
  - `[backend.ts:isAmplifyBackendConfigured]` — Returns whether both `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` are configured.
  - `[backend.ts:backend]` — Returns cached `@aws-amplifygen3/backend-client-js` client instance.
  - `[vite-env.d.ts:ImportMetaEnv]` — Vite `ImportMetaEnv` typing for `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`.
- **Data Models & Hooks (`data.ts`)**:
  - `[data.ts:TODAY]` — Module-load `YYYY-MM-DD` date string.
  - `[data.ts:TrainingWeek]`, `[data.ts:UpperAExercise]`, `[data.ts:LowerAExercise]`, `[data.ts:UpperBExercise]`, `[data.ts:LowerBExercise]` — Domain record interfaces.
  - `[data.ts:useSeedDefaultProgram]` — Returns `() => Promise<boolean>` to seed default weeks and exercises across all five tables (`training_weeks`, `upper_a_exercises`, `lower_a_exercises`, `upper_b_exercises`, `lower_b_exercises`).
  - `[data.ts:useTrainingWeeks]` (plus `State`, `Page`, `Search`, `Create`, `Update`, `Delete` hooks for `training_weeks`, `upper_a_exercises`, `lower_a_exercises`, `upper_b_exercises`, `lower_b_exercises`) — Exported table hooks backed by internal helpers `useRecords`/`useRecordsState` (query key `[table]`), `useRecordPage` (`[table, "page", at, n]`), `useRecordSearch` (`[table, "search", q, limit]`), and `useWrite` (`POST`, `PATCH`, `DELETE`), using Amplify or `/app-api/${table}` REST endpoints (`GET`, `POST`, `PATCH`, `DELETE`).
- **Subdirectories**:
  - [./components/README.md](./components/README.md) — Reusable UI primitives, adaptive overlays, navigation, auth gate, and exercise detail/form components.
  - [./pages/README.md](./pages/README.md) — Route-level pages (`SemanasPage`, `SemanaPage`, `RutinasPage`, `TrainingWeekForm`, session detail wrappers, and exercise form wrappers).
  - [./utils/README.md](./utils/README.md) — Training phase/session constants, sorting/metrics helpers, and 12-week default program seed arrays.

## Invariants
- `[backend.ts:isAmplifyBackendConfigured]` Returns `true` only when both `import.meta.env.AMPLIFY_BACKEND_URL` and `import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY` are truthy; `[backend.ts:backend]` throws if either is missing.
- `[data.ts:routePageSize]` Defaults falsy/`NaN`/`0` size to `50` and clamps integer page size to `[1, 500]`; `useRecordPage` clamps page index `at` to `>= 0`. `useRecordSearch` applies `routePageSize(limit)` on the Amplify path only and sends raw `limit=${limit}` on the local `/app-api/${table}` path (where `local/api-plugin.ts` and `server.ts` clamp `take` to `[1, 500]`).
- `[data.ts:useRecordSearch]` On the Amplify path, strips `%`, `_`, and `,` from trimmed search text before building `.ilike` OR filters across `SEARCH_COLUMNS[table]`.
- `[data.ts:useWrite]` Requires `id !== null` for Amplify `PATCH`/`DELETE` (throwing otherwise) and converts `id` via `Number(id)` for `.eq("id", Number(id))`.
- `[data.ts:fromDbRow]` Maps camelCase TypeScript fields to snake_case DB columns (`WEEK_COLUMNS` / `EXERCISE_COLUMNS`), converting empty/non-finite numbers and empty dates to `null`, preserving `""` in nullable text unless nullish, and coercing `training_weeks` booleans via `Boolean(...)`.
- `[data.ts:listAllRows]` Orders Amplify queries by `id` descending with explicit column projections and throws on non-OK HTTP status or backend error.
- `[data.ts:useSeedDefaultProgram]` Aborts and returns `false` if `listAllRows("training_weeks")` is non-empty, and skips empty batches on Amplify.

## Side Effects
- `[backend.ts:backend]` Lazily instantiates and caches a module-level `@aws-amplifygen3/backend-client-js` client with `{ auth: { locale: "es" } }`.
- `[data.ts:TODAY]` Evaluates `new Date().toISOString().slice(0, 10)` once at module load.
- `[data.ts:listAllRows]`, `[data.ts:useWrite]` Execute network queries/mutations via `backend().from(table)` or `fetch("/app-api/...")` and invalidate `[table]` React Query caches on mutation.
- `[data.ts:useSeedDefaultProgram]` Inserts `DEFAULT_TRAINING_WEEKS` and all 4 exercise seed arrays across the five tables (batch insert on Amplify, sequential `POST /app-api/${table}` locally) and invalidates all table query caches.

## Verification
- Run: `npm run typecheck && npm run build`
