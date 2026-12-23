# client/pages

## Overview
Route-level React page components for the 12-week hypertrophy tracker: overview of all training weeks, individual week progress/notes, routine browser filtered by week and session, per-session exercise detail views, and create/edit forms for weeks and exercises.

## Interface
- **Week Management**:
  - `[Semanas.tsx:SemanasPage]` — Program overview listing training weeks, adherence summary, phase filters, session completion toggles, and default program seeding; links to `/semanas/${week.id}` and `/rutinas?semana=...&sesion=...`, and navigates to `/semanas/new`.
  - `[Semana.tsx:SemanaPage]` — Single-week detail view reading route param `id` (`useParams()`), toggling session completion, editing debounced `observaciones`, linking to `/` and `/rutinas?semana=...&sesion=...`, and navigating to `/semanas/${id}/edit`.
  - `[TrainingWeekForm.tsx:TrainingWeekForm]` — Create/edit training week form reading optional route param `id` (`useParams()`) and navigating to `/semanas/${id}`, `/semanas/${created.id}`, or `/`.
- **Routines & Session Views**:
  - `[Rutinas.tsx:RutinasPage]` — Routine view reading query params `semana` and `sesion` (`useSearchParams()`), linking to `/semanas/${selectedWeek.id}`, and navigating to `${session.basePath}/new?semana=...`.
  - `[UpperA.tsx:UpperAPage]`, `[LowerA.tsx:LowerAPage]`, `[UpperB.tsx:UpperBPage]`, `[LowerB.tsx:LowerBPage]` — Thin session wrappers binding `ExerciseDetailView` to the corresponding session state and update mutation hooks (`upperA`, `lowerA`, `upperB`, `lowerB`).
- **Exercise Forms**:
  - `[UpperAExerciseForm.tsx:UpperAExerciseForm]`, `[LowerAExerciseForm.tsx:LowerAExerciseForm]`, `[UpperBExerciseForm.tsx:UpperBExerciseForm]`, `[LowerBExerciseForm.tsx:LowerBExerciseForm]` — Thin wrappers binding `ExerciseFormSheet` to each session's query/create/update hooks and `SUGGESTED_EXERCISES`.

## Invariants
- `[Rutinas.tsx:isSessionKey]` Restricts the `sesion` query param to `"upperA" | "lowerA" | "upperB" | "lowerB"`, falling back to `"all"` in `sessionFilter`.
- `[Rutinas.tsx:selectedWeek]` Matches the `semana` query param against `week.id === weekParam || week.semana === weekParam`, falling back to `findCurrentWeek(orderedWeeks) ?? orderedWeeks[0]`.
- `[Rutinas.tsx:selectedWeekIndex]` Disables previous-week navigation when `selectedWeekIndex <= 0` and next-week navigation when `selectedWeekIndex < 0 || selectedWeekIndex >= orderedWeeks.length - 1`.
- `[Semana.tsx:flushNotes]` Skips `updateWeek` and sets `saveState` to `"idle"` when `nextValue === (targetWeek.observaciones ?? "")`.
- `[Semana.tsx:lastWeekIdRef]` Resets `notesPendingRef`, `saveState`, and pending debounce timers when `week.id` changes, and suppresses overwriting local notes from server updates while `notesPendingRef.current` is true.
- `[Semanas.tsx:handleSeedProgram]` Prevents concurrent seeding via `if (seeding) return`.
- `[Semanas.tsx:summary]` Guards `adherencePercent` against zero division via `totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0`.
- `[TrainingWeekForm.tsx:DEFAULT_PHASE]` Defaults `fields.fase` to `PHASES[0]`, appends non-standard existing `fields.fase` values to `phaseOptions`, and disables submission while `!loaded`.
- `[TrainingWeekForm.tsx:handleSubmit]` Prevents duplicate submissions via `if (saving) return`.

## Side Effects
- `[Rutinas.tsx:useEffect]` Calls `el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })` when `selectedWeek?.id` changes.
- `[Rutinas.tsx:selectWeek]`, `[Rutinas.tsx:selectSession]` Mutate URL search params via `setSearchParams(next, { replace: true })`; `[Rutinas.tsx:RutinasPage]` navigates to `${session.basePath}/new?semana=...`.
- `[Semana.tsx:handleNotesChange]` Schedules a 600 ms `window.setTimeout` to call `flushNotes(week, value)` and clears prior timers; `[Semana.tsx:flushNotes]` and `[Semana.tsx:handleToggleSession]` invoke `updateWeek` and trigger `toast.error` on failure.
- `[Semanas.tsx:handleSeedProgram]`, `[Semanas.tsx:handleToggleSession]` Invoke `seedDefaultProgram()` and `updateWeek(...)`, triggering `toast.success` / `toast.error` and navigating to `/semanas/new`.
- `[TrainingWeekForm.tsx:handleSubmit]` Invokes `update(id, fields)` or `create(fields)`, triggers `toast.success` / `toast.error`, and navigates on save or close.

## Verification
- Run: `npm run typecheck && npm run build`
