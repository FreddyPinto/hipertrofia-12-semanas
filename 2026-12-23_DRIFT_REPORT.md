# EGM Drift Report — 2026-12-23

Scope: Post-correction audit of all 7 EGM contract `README.md` files in `/home/freddyp/Documents/web-projects/glide/hipertrofia-12-semanas` (all 7 findings from the prior report verified resolved).

## README.md

*   **[Low] Unexplained deviation**: `Global Invariants` cites non-exported internal declarations and a route path using `[file:symbol]` notation, and does not mention the client-side `useRecordSearch` local-path clamping exception.
    *   Design: `README.md:41` cites `[client/data.ts:ALL_TABLES]` and `[local/api-plugin.ts:TABLES]`; `README.md:44` and `README.md:47` cite `[local/api-plugin.ts:createMiddleware]` and `[server.ts:/app-api/training_weeks]` and state `routePageSize`, `createMiddleware`, and `server.ts` all clamp `limit` to `[1, 500]`.
    *   Code: `client/data.ts:54` (`const ALL_TABLES`), `local/api-plugin.ts:9` (`const TABLES`), and `local/api-plugin.ts:96` (`function createMiddleware()`) are non-exported module-private declarations; `server.ts:11` is a route path rather than a named symbol; `client/data.ts:323` sends raw `limit=${limit}` on the local `/app-api/${table}` search URL (while server/middleware clamps `take` in `local/api-plugin.ts:150` and `server.ts:15,46,77,108,139`).
    *   Priority: Runtime behavior and server-side clamping match the documented invariants; only symbol-export notation and parity with `client/README.md:25` differ slightly.
    *   Proposed action: Design correction

## client/README.md

*   **[Low] Unexplained deviation**: The `[data.ts:fromDbRow]` invariant conflates `fromDbRow` (DB -> TS) with `toDbPayload` (TS -> DB) and misstates boolean nullability for `fromDbRow`.
    *   Design: `client/README.md:28` states `[data.ts:fromDbRow] Maps camelCase TypeScript fields to snake_case DB columns (WEEK_COLUMNS / EXERCISE_COLUMNS), converting empty/non-finite numbers and empty dates to null, preserving "" in nullable text unless nullish, and coercing training_weeks booleans via Boolean(...).`
    *   Code: `client/data.ts:131-177` (`fromDbRow`) maps snake_case DB rows to camelCase TypeScript objects (`toNullableText`, `toNullableDate`, `toNum`) and preserves `null`/`undefined` on `training_weeks` booleans (`row.lunes_upper_a === null || row.lunes_upper_a === undefined ? null : Boolean(...)`). Mapping camelCase TypeScript fields to snake_case DB columns and unconditionally coercing `training_weeks` booleans via `Boolean(...)` occurs in `client/data.ts:179-211` (`toDbPayload`), which passes string fields (`semana`, `fase`, `rangoReps`, `serie1`..`serie4`, `notas`) through with `?? null` rather than `toNum`/`toNullableDate`.
    *   Priority: Both functions work as intended, but conflating `fromDbRow` and `toDbPayload` reverses mapping direction and misstates null handling for `training_weeks` flags on read.
    *   Proposed action: Design correction

## client/components/README.md

*   **[Low] Unexplained deviation**: The desktop `sheet=true` invariant attributes `modal: false` to `DialogContent` rather than `Dialog`.
    *   Design: `client/components/README.md:45` states `[Dialog.tsx:DialogContent] omits overlay and sets modal: false in desktop sheet=true mode.`
    *   Code: `client/components/Dialog.tsx:69` sets `modal: false` on `DialogPrimitive.Root` inside `Dialog` (when `sheet` is true and not overridden by caller props), while `DialogContent` (`client/components/Dialog.tsx:172-209`) omits `<DialogOverlay />` and runs `keepSheetOpen` on `onInteractOutside`.
    *   Priority: Minor subcomponent attribution mismatch within `Dialog.tsx`; runtime behavior matches the contract.
    *   Proposed action: Design correction

## client/utils/README.md

*   **[Low] Unexplained deviation**: The `parseWeekNumber` invariant double-escapes the regex backslash inside a Markdown code span.
    *   Design: `client/utils/README.md:25` writes `` `/\\D/g` ``.
    *   Code: `client/utils/training.ts:93` uses `/\D/g` (`semana?.replace(/\D/g, "") ?? ""`).
    *   Priority: Escaping typo only; copying the documented literal verbatim would match `\D` instead of non-digits.
    *   Proposed action: Design correction

## local/README.md

*   **[Low] Unexplained deviation**: `## Side Effects` cites `[main.tsx:createRoot]` as if `createRoot` were defined in `local/main.tsx`, and `## Invariants` / `## Side Effects` cite module-private identifiers from `local/api-plugin.ts` (`createMiddleware`, `TABLES`, `SEARCH_FIELDS`, `NULLABLE_DATE_FIELDS`, `NUMERIC_FIELDS`, `sortDescById`, `dbPath`, `readDb`, `writeDb`, `normalizeValue`) with `[file:symbol]` notation.
    *   Design: `local/README.md:22-27` and `local/README.md:31-34` reference those names using `[api-plugin.ts:...]` and `[main.tsx:createRoot]`.
    *   Code: `local/main.tsx:2,22` imports `createRoot` from `"react-dom/client"` rather than declaring it; `local/api-plugin.ts:9,17,25,26,28,32,46,52,61,96` are non-exported internal declarations (only `localApiPlugin` at line 233 is exported).
    *   Priority: All documented runtime invariants and side effects match the implementation; only source-symbol attribution precision differs.
    *   Proposed action: Design correction

## client/pages/README.md

No drift detected.

## migrations/README.md

No drift detected.
