-- Create training tables with owner-scoped row level security and grants

create table public.training_weeks (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  semana text,
  fase text,
  fecha_inicio date,
  lunes_upper_a boolean not null default false,
  martes_lower_a boolean not null default false,
  jueves_upper_b boolean not null default false,
  viernes_lower_b boolean not null default false,
  observaciones text,
  created_at timestamptz not null default now()
);

create index training_weeks_owner_id_idx on public.training_weeks (owner_id);

alter table public.training_weeks enable row level security;

create policy "training_weeks_select_own" on public.training_weeks for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "training_weeks_insert_own" on public.training_weeks for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "training_weeks_update_own" on public.training_weeks for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "training_weeks_delete_own" on public.training_weeks for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.training_weeks to authenticated;

create table public.upper_a_exercises (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  semana text,
  fase text,
  fecha date,
  ejercicio text,
  series integer,
  rango_reps text,
  carga_kg numeric,
  serie_1 text,
  serie_2 text,
  serie_3 text,
  serie_4 text,
  descanso integer,
  rir integer,
  notas text,
  created_at timestamptz not null default now()
);

create index upper_a_exercises_owner_id_idx on public.upper_a_exercises (owner_id);

alter table public.upper_a_exercises enable row level security;

create policy "upper_a_exercises_select_own" on public.upper_a_exercises for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "upper_a_exercises_insert_own" on public.upper_a_exercises for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "upper_a_exercises_update_own" on public.upper_a_exercises for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "upper_a_exercises_delete_own" on public.upper_a_exercises for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.upper_a_exercises to authenticated;

create table public.lower_a_exercises (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  semana text,
  fase text,
  fecha date,
  ejercicio text,
  series integer,
  rango_reps text,
  carga_kg numeric,
  serie_1 text,
  serie_2 text,
  serie_3 text,
  serie_4 text,
  descanso integer,
  rir integer,
  notas text,
  created_at timestamptz not null default now()
);

create index lower_a_exercises_owner_id_idx on public.lower_a_exercises (owner_id);

alter table public.lower_a_exercises enable row level security;

create policy "lower_a_exercises_select_own" on public.lower_a_exercises for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "lower_a_exercises_insert_own" on public.lower_a_exercises for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "lower_a_exercises_update_own" on public.lower_a_exercises for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "lower_a_exercises_delete_own" on public.lower_a_exercises for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.lower_a_exercises to authenticated;

create table public.upper_b_exercises (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  semana text,
  fase text,
  fecha date,
  ejercicio text,
  series integer,
  rango_reps text,
  carga_kg numeric,
  serie_1 text,
  serie_2 text,
  serie_3 text,
  serie_4 text,
  descanso integer,
  rir integer,
  notas text,
  created_at timestamptz not null default now()
);

create index upper_b_exercises_owner_id_idx on public.upper_b_exercises (owner_id);

alter table public.upper_b_exercises enable row level security;

create policy "upper_b_exercises_select_own" on public.upper_b_exercises for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "upper_b_exercises_insert_own" on public.upper_b_exercises for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "upper_b_exercises_update_own" on public.upper_b_exercises for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "upper_b_exercises_delete_own" on public.upper_b_exercises for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.upper_b_exercises to authenticated;

create table public.lower_b_exercises (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  semana text,
  fase text,
  fecha date,
  ejercicio text,
  series integer,
  rango_reps text,
  carga_kg numeric,
  serie_1 text,
  serie_2 text,
  serie_3 text,
  serie_4 text,
  descanso integer,
  rir integer,
  notas text,
  created_at timestamptz not null default now()
);

create index lower_b_exercises_owner_id_idx on public.lower_b_exercises (owner_id);

alter table public.lower_b_exercises enable row level security;

create policy "lower_b_exercises_select_own" on public.lower_b_exercises for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "lower_b_exercises_insert_own" on public.lower_b_exercises for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "lower_b_exercises_update_own" on public.lower_b_exercises for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "lower_b_exercises_delete_own" on public.lower_b_exercises for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.lower_b_exercises to authenticated;
