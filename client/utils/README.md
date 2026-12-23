# client/utils

## Overview
Domain logic, session configuration metadata, sorting/metric helpers, and the 12-week default hypertrophy program seed dataset.

## Interface
- **Training Helpers & Types (`training.ts`)**:
  - `[training.ts:ExerciseRecord]` — Union `UpperAExercise | LowerAExercise | UpperBExercise | LowerBExercise`.
  - `[training.ts:SessionKey]` — `"upperA" | "lowerA" | "upperB" | "lowerB"`.
  - `[training.ts:WeekDoneKey]` — `"lunesUpperA" | "martesLowerA" | "juevesUpperB" | "viernesLowerB"`.
  - `[training.ts:PHASES]` — Readonly 6-element tuple of training phase names.
  - `[training.ts:SessionConfig]`, `[training.ts:SESSION_CONFIGS]`, `[training.ts:getSessionConfig]` — Metadata and lookup for the 4 sessions (`upperA`, `lowerA`, `upperB`, `lowerB`).
  - `[training.ts:parseWeekNumber]`, `[training.ts:sortWeeks]`, `[training.ts:sortExercises]` — Non-mutating week and exercise sorting helpers.
  - `[training.ts:isDeloadPhase]`, `[training.ts:parseRepsValue]`, `[training.ts:hasSetValue]`, `[training.ts:ExerciseMetrics]`, `[training.ts:getExerciseMetrics]` — Set parsing and target progression metrics.
  - `[training.ts:formatShortDate]`, `[training.ts:findCurrentWeek]` — Date formatting and active-week selection.
- **Seed Data (`defaultProgram.ts`)**:
  - `[defaultProgram.ts:DEFAULT_TRAINING_WEEKS]` — `Omit<TrainingWeek, "id">[]` (12 weeks: `"Semana 1"` through `"Semana 12"`).
  - `[defaultProgram.ts:DEFAULT_UPPER_A_EXERCISES]` — `Omit<UpperAExercise, "id">[]` (72 entries across 12 weeks).
  - `[defaultProgram.ts:DEFAULT_LOWER_A_EXERCISES]` — `Omit<LowerAExercise, "id">[]` (72 entries: 6 exercises per week across 12 weeks).
  - `[defaultProgram.ts:DEFAULT_UPPER_B_EXERCISES]` — `Omit<UpperBExercise, "id">[]` (84 entries: 7 exercises per week across 12 weeks).
  - `[defaultProgram.ts:DEFAULT_LOWER_B_EXERCISES]` — `Omit<LowerBExercise, "id">[]` (72 entries: 6 exercises per week across 12 weeks).

## Invariants
- `[training.ts:getSessionConfig]` Falls back to `SESSION_CONFIGS[0]` (`upperA`) if `key` is unmatched.
- `[training.ts:parseWeekNumber]` Strips non-digits (`/\\D/g`) and returns `Number.MAX_SAFE_INTEGER` when no digits exist or the parsed number is not finite; `[training.ts:sortWeeks]` and `[training.ts:sortExercises]` return non-mutating sorted copies using numeric ID or `localeCompare` tie-breakers.
- `[training.ts:isDeloadPhase]` Returns `true` when lowercased `fase` includes `"deload"` or `"descarga"`.
- `[training.ts:parseRepsValue]` Returns `0` for nullish, empty, `"-"`, non-finite, or `<= 0` inputs; `[training.ts:hasSetValue]` returns `true` only when trimmed string is non-empty and `!== "-"`.
- `[training.ts:getExerciseMetrics]` Clamps `prescribedSets` to `[0, 4]` across `[serie1, serie2, serie3, serie4]`, parses `lowerTarget`/`upperTarget` from `rangoReps` (`/^\s*(\d+)\s*[-–]\s*(\d+)/`), and sets `allAtTarget` iff `upperTarget !== null`, `prescribedSets > 0`, `activeSlots.length === prescribedSets`, and every active slot satisfies `parseRepsValue(value) >= upperTarget`.
- `[training.ts:formatShortDate]` Returns `"—"` for falsy input, appends `"T00:00:00"` for 10-character date strings, and returns the original string if the parsed `Date` is invalid.
- `[training.ts:findCurrentWeek]` Returns `undefined` for an empty list, otherwise the first week with fewer than 4 `doneKey` booleans set to `true`, falling back to the last element.
- `[defaultProgram.ts:DEFAULT_TRAINING_WEEKS]` Covers 12 weeks (`Semana 1`..`Semana 12`) with deloads at `Semana 4` (`"Descarga 1 (Deload)"`) and `Semana 8` (`"Descarga 2 (Deload)"`), and `"Evaluación Final"` at `Semana 12`.
- `[defaultProgram.ts:DEFAULT_UPPER_A_EXERCISES]`, `[defaultProgram.ts:DEFAULT_LOWER_A_EXERCISES]`, `[defaultProgram.ts:DEFAULT_UPPER_B_EXERCISES]`, `[defaultProgram.ts:DEFAULT_LOWER_B_EXERCISES]` Use the 14-field exercise schema (omitting `id`), mark unused set slots beyond `series` with sentinel `"-"`, reduce `series` in deload weeks (`Semana 4`, `Semana 8`), and pre-populate logged session data only in `Semana 1` (except `Semana 2` `"Sentadillas búlgaras"` in `DEFAULT_LOWER_A_EXERCISES` with `serie1: "0"`). In `DEFAULT_UPPER_B_EXERCISES`, `rangoReps` transitions from hyphenated ranges to 5-digit strings starting at `"Flexiones diamante"` in `Semana 5`.

## Side Effects
- None.

## Verification
- Run: `npm run typecheck && npm run build`
