# migrations

## Overview
PostgreSQL schema migration defining the five user-scoped training tables, owner indexes, foreign-key cascades, and Row-Level Security (RLS) policies for the Amplify Gen 3 / Postgres backend.

## Interface
- `[20261220204707_create_training_tables.sql:public.training_weeks]` — Weekly progress table (`id` identity PK, `owner_id`, `semana`, `fase`, `fecha_inicio`, `lunes_upper_a`, `martes_lower_a`, `jueves_upper_b`, `viernes_lower_b`, `observaciones`, `created_at`), index `training_weeks_owner_id_idx`, and owner-scoped RLS policies (`training_weeks_select_own`, `training_weeks_insert_own`, `training_weeks_update_own`, `training_weeks_delete_own`).
- `[20261220204707_create_training_tables.sql:public.upper_a_exercises]` — Upper A exercises table (`id`, `owner_id`, `semana`, `fase`, `fecha`, `ejercicio`, `series`, `rango_reps`, `carga_kg`, `serie_1`..`serie_4`, `descanso`, `rir`, `notas`, `created_at`), index `upper_a_exercises_owner_id_idx`, and owner-scoped RLS policies.
- `[20261220204707_create_training_tables.sql:public.lower_a_exercises]` — Lower A exercises table (matching exercise schema), index `lower_a_exercises_owner_id_idx`, and owner-scoped RLS policies.
- `[20261220204707_create_training_tables.sql:public.upper_b_exercises]` — Upper B exercises table (matching exercise schema), index `upper_b_exercises_owner_id_idx`, and owner-scoped RLS policies.
- `[20261220204707_create_training_tables.sql:public.lower_b_exercises]` — Lower B exercises table (matching exercise schema), index `lower_b_exercises_owner_id_idx`, and owner-scoped RLS policies.

## Invariants
- `[20261220204707_create_training_tables.sql:generated always as identity primary key]` Every table defines `id bigint generated always as identity primary key`.
- `[20261220204707_create_training_tables.sql:owner_id]` Every table enforces `owner_id text not null default auth.uid()` referencing `auth."user"(id) on delete cascade`.
- `[20261220204707_create_training_tables.sql:created_at]` Every table enforces `created_at timestamptz not null default now()`.
- `[20261220204707_create_training_tables.sql:public.training_weeks]` Enforces `NOT NULL DEFAULT false` on `lunes_upper_a`, `martes_lower_a`, `jueves_upper_b`, and `viernes_lower_b`.
- `[20261220204707_create_training_tables.sql:enable row level security]` Enables RLS on all 5 tables restricting `SELECT`, `INSERT`, `UPDATE`, and `DELETE` for role `authenticated` to `(select auth.uid()) = owner_id`.
- `[20261220204707_create_training_tables.sql:public.training_weeks]` Defines no SQL triggers.

## Side Effects
- `[20261220204707_create_training_tables.sql:public.training_weeks]` Creates 5 tables, 5 `owner_id` indexes, 20 RLS policies, and grants `SELECT, INSERT, UPDATE, DELETE` to role `authenticated`.
- `[20261220204707_create_training_tables.sql:on delete cascade]` Deleting a user in `auth."user"` cascades to delete all owned rows across all 5 training tables.

## Verification
- Run: `npm run typecheck && npm run build`
