// Hipertrofia · 12 semanas data: reads/writes via Amplify Gen 3 backend when configured,
// or via the local /app-api/* Vite dev middleware when running standalone without Amplify.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { backend, isAmplifyBackendConfigured } from "./backend";
import {
	DEFAULT_LOWER_A_EXERCISES,
	DEFAULT_LOWER_B_EXERCISES,
	DEFAULT_TRAINING_WEEKS,
	DEFAULT_UPPER_A_EXERCISES,
	DEFAULT_UPPER_B_EXERCISES,
} from "./utils/defaultProgram";

export const TODAY = new Date().toISOString().slice(0, 10);

export interface TrainingWeek {
	id: string;
	semana: string | null;
	fase: string | null;
	fechaInicio: string | null;
	lunesUpperA: boolean | null;
	martesLowerA: boolean | null;
	juevesUpperB: boolean | null;
	viernesLowerB: boolean | null;
	observaciones: string | null;
}
export interface UpperAExercise {
	id: string;
	semana: string | null;
	fase: string | null;
	fecha: string | null;
	ejercicio: string | null;
	series: number | null;
	rangoReps: string | null;
	cargaKg: number | null;
	serie1: string | null;
	serie2: string | null;
	serie3: string | null;
	serie4: string | null;
	descanso: number | null;
	rir: number | null;
	notas: string | null;
}
export interface LowerAExercise extends UpperAExercise {}
export interface UpperBExercise extends UpperAExercise {}
export interface LowerBExercise extends UpperAExercise {}

type TableName =
	| "training_weeks"
	| "upper_a_exercises"
	| "lower_a_exercises"
	| "upper_b_exercises"
	| "lower_b_exercises";

const ALL_TABLES: readonly TableName[] = [
	"training_weeks",
	"upper_a_exercises",
	"lower_a_exercises",
	"upper_b_exercises",
	"lower_b_exercises",
];

const WEEK_COLUMNS =
	"id,semana,fase,fecha_inicio,lunes_upper_a,martes_lower_a,jueves_upper_b,viernes_lower_b,observaciones";
const EXERCISE_COLUMNS =
	"id,semana,fase,fecha,ejercicio,series,rango_reps,carga_kg,serie_1,serie_2,serie_3,serie_4,descanso,rir,notas";

const SEARCH_COLUMNS: Record<TableName, string[]> = {
	training_weeks: ["semana", "fase", "observaciones"],
	upper_a_exercises: [
		"semana",
		"fase",
		"ejercicio",
		"rango_reps",
		"serie_1",
		"serie_2",
		"serie_3",
		"serie_4",
		"notas",
	],
	lower_a_exercises: [
		"semana",
		"fase",
		"ejercicio",
		"rango_reps",
		"serie_1",
		"serie_2",
		"serie_3",
		"serie_4",
		"notas",
	],
	upper_b_exercises: [
		"semana",
		"fase",
		"ejercicio",
		"rango_reps",
		"serie_1",
		"serie_2",
		"serie_3",
		"serie_4",
		"notas",
	],
	lower_b_exercises: [
		"semana",
		"fase",
		"ejercicio",
		"rango_reps",
		"serie_1",
		"serie_2",
		"serie_3",
		"serie_4",
		"notas",
	],
};

function toNum(value: unknown): number | null {
	if (value === null || value === undefined || value === "") return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
}

function toNullableDate(value: unknown): string | null {
	if (value === null || value === undefined || value === "") return null;
	return String(value);
}

function toNullableText(value: unknown): string | null {
	if (value === null || value === undefined) return null;
	return String(value);
}

function fromDbRow<T>(table: TableName, row: Record<string, unknown>): T {
	if (table === "training_weeks") {
		const mapped: TrainingWeek = {
			id: String(row.id),
			semana: toNullableText(row.semana),
			fase: toNullableText(row.fase),
			fechaInicio: toNullableDate(row.fecha_inicio),
			lunesUpperA:
				row.lunes_upper_a === null || row.lunes_upper_a === undefined
					? null
					: Boolean(row.lunes_upper_a),
			martesLowerA:
				row.martes_lower_a === null || row.martes_lower_a === undefined
					? null
					: Boolean(row.martes_lower_a),
			juevesUpperB:
				row.jueves_upper_b === null || row.jueves_upper_b === undefined
					? null
					: Boolean(row.jueves_upper_b),
			viernesLowerB:
				row.viernes_lower_b === null || row.viernes_lower_b === undefined
					? null
					: Boolean(row.viernes_lower_b),
			observaciones: toNullableText(row.observaciones),
		};
		return mapped as T;
	}

	const mapped: UpperAExercise = {
		id: String(row.id),
		semana: toNullableText(row.semana),
		fase: toNullableText(row.fase),
		fecha: toNullableDate(row.fecha),
		ejercicio: toNullableText(row.ejercicio),
		series: toNum(row.series),
		rangoReps: toNullableText(row.rango_reps),
		cargaKg: toNum(row.carga_kg),
		serie1: toNullableText(row.serie_1),
		serie2: toNullableText(row.serie_2),
		serie3: toNullableText(row.serie_3),
		serie4: toNullableText(row.serie_4),
		descanso: toNum(row.descanso),
		rir: toNum(row.rir),
		notas: toNullableText(row.notas),
	};
	return mapped as T;
}

function toDbPayload(
	table: TableName,
	input: Record<string, unknown>,
): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	if (table === "training_weeks") {
		if ("semana" in input) out.semana = input.semana ?? null;
		if ("fase" in input) out.fase = input.fase ?? null;
		if ("fechaInicio" in input) out.fecha_inicio = toNullableDate(input.fechaInicio);
		if ("lunesUpperA" in input) out.lunes_upper_a = Boolean(input.lunesUpperA);
		if ("martesLowerA" in input) out.martes_lower_a = Boolean(input.martesLowerA);
		if ("juevesUpperB" in input) out.jueves_upper_b = Boolean(input.juevesUpperB);
		if ("viernesLowerB" in input) out.viernes_lower_b = Boolean(input.viernesLowerB);
		if ("observaciones" in input) out.observaciones = input.observaciones ?? null;
		return out;
	}

	if ("semana" in input) out.semana = input.semana ?? null;
	if ("fase" in input) out.fase = input.fase ?? null;
	if ("fecha" in input) out.fecha = toNullableDate(input.fecha);
	if ("ejercicio" in input) out.ejercicio = input.ejercicio ?? null;
	if ("series" in input) out.series = toNum(input.series);
	if ("rangoReps" in input) out.rango_reps = input.rangoReps ?? null;
	if ("cargaKg" in input) out.carga_kg = toNum(input.cargaKg);
	if ("serie1" in input) out.serie_1 = input.serie1 ?? null;
	if ("serie2" in input) out.serie_2 = input.serie2 ?? null;
	if ("serie3" in input) out.serie_3 = input.serie3 ?? null;
	if ("serie4" in input) out.serie_4 = input.serie4 ?? null;
	if ("descanso" in input) out.descanso = toNum(input.descanso);
	if ("rir" in input) out.rir = toNum(input.rir);
	if ("notas" in input) out.notas = input.notas ?? null;
	return out;
}

function selectColumnsFor(table: TableName): string {
	return table === "training_weeks" ? WEEK_COLUMNS : EXERCISE_COLUMNS;
}

function routePageSize(size: number): number {
	return Math.min(Math.max(Math.floor(Number(size)) || 50, 1), 500);
}

async function readRoute<T>(url: string): Promise<T> {
	const r = await fetch(url);
	if (!r.ok) throw new Error(`GET ${url} failed: ${r.status}`);
	return r.json();
}

async function listAllRows<T>(table: TableName): Promise<T[]> {
	if (isAmplifyBackendConfigured()) {
		const { data, error } = await backend()
			.from(table)
			.select(selectColumnsFor(table))
			.order("id", { ascending: false });
		if (error) throw new Error(error.message ?? `Error reading ${table}`);
		return ((data ?? []) as unknown as Record<string, unknown>[]).map((row) =>
			fromDbRow<T>(table, row),
		);
	}
	return readRoute<T[]>(`/app-api/${table}`);
}

function useRecords<T>(table: TableName): T[] {
	const { data } = useQuery<T[]>({
		queryKey: [table],
		queryFn: () => listAllRows<T>(table),
	});
	return data ?? [];
}

function useRecordsState<T>(table: TableName): {
	data: T[];
	isLoading: boolean;
	isError: boolean;
} {
	const { data, isLoading, isError } = useQuery<T[]>({
		queryKey: [table],
		queryFn: () => listAllRows<T>(table),
	});
	return { data: data ?? [], isLoading, isError };
}

function useRecordPage<T>(
	table: TableName,
	page: number,
	size: number,
): { rows: T[]; total: number } {
	const n = routePageSize(size);
	const at = Math.max(Math.floor(Number(page)) || 0, 0);
	const { data } = useQuery({
		queryKey: [table, "page", at, n],
		queryFn: async (): Promise<{ rows: T[]; total: number }> => {
			if (isAmplifyBackendConfigured()) {
				const from = at * n;
				const to = from + n - 1;
				const { data: rows, count, error } = await backend()
					.from(table)
					.select(selectColumnsFor(table), { count: "exact" })
					.order("id", { ascending: false })
					.range(from, to);
				if (error) throw new Error(error.message ?? `Error reading ${table}`);
				return {
					rows: ((rows ?? []) as unknown as Record<string, unknown>[]).map((row) =>
						fromDbRow<T>(table, row),
					),
					total: count ?? 0,
				};
			}
			return readRoute<{ rows: T[]; total: number }>(
				`/app-api/${table}?limit=${n}&offset=${at * n}`,
			);
		},
		placeholderData: (previous) => previous,
	});
	return data ?? { rows: [], total: 0 };
}

function useRecordSearch<T>(table: TableName, q: string, limit: number): T[] {
	const { data } = useQuery({
		queryKey: [table, "search", q, limit],
		queryFn: async (): Promise<{ rows: T[] }> => {
			if (isAmplifyBackendConfigured()) {
				const find = q.trim();
				let query = backend()
					.from(table)
					.select(selectColumnsFor(table))
					.order("id", { ascending: false })
					.limit(routePageSize(limit));
				if (find) {
					const pattern = `%${find.replace(/[%_,]/g, "")}%`;
					const orFilter = SEARCH_COLUMNS[table]
						.map((col) => `${col}.ilike.${pattern}`)
						.join(",");
					query = query.or(orFilter);
				}
				const { data: rows, error } = await query;
				if (error) throw new Error(error.message ?? `Error searching ${table}`);
				return {
					rows: ((rows ?? []) as unknown as Record<string, unknown>[]).map((row) =>
						fromDbRow<T>(table, row),
					),
				};
			}
			return readRoute<{ rows: T[] }>(
				`/app-api/${table}?limit=${limit}&q=${encodeURIComponent(q)}`,
			);
		},
		placeholderData: (previous) => previous,
	});
	return data?.rows ?? [];
}

function useWrite(
	table: TableName,
): (
	method: "POST" | "PATCH" | "DELETE",
	id: string | null,
	body?: unknown,
) => Promise<unknown> {
	const client = useQueryClient();
	return async (method, id, body) => {
		if (isAmplifyBackendConfigured()) {
			const db = backend();
			if (method === "POST") {
				const payload = toDbPayload(
					table,
					(body ?? {}) as Record<string, unknown>,
				);
				const { data, error } = await db
					.from(table)
					.insert(payload)
					.select(selectColumnsFor(table))
					.single();
				if (error) throw new Error(error.message ?? `POST ${table} failed`);
				await client.invalidateQueries({ queryKey: [table] });
				return fromDbRow(table, data as unknown as Record<string, unknown>);
			}
			if (method === "PATCH") {
				if (id === null) throw new Error(`PATCH ${table} requires id`);
				const payload = toDbPayload(
					table,
					(body ?? {}) as Record<string, unknown>,
				);
				const { data, error } = await db
					.from(table)
					.update(payload)
					.eq("id", Number(id))
					.select(selectColumnsFor(table))
					.single();
				if (error) throw new Error(error.message ?? `PATCH ${table} failed`);
				await client.invalidateQueries({ queryKey: [table] });
				return fromDbRow(table, data as unknown as Record<string, unknown>);
			}
			if (id === null) throw new Error(`DELETE ${table} requires id`);
			const { error } = await db.from(table).delete().eq("id", Number(id));
			if (error) throw new Error(error.message ?? `DELETE ${table} failed`);
			await client.invalidateQueries({ queryKey: [table] });
			return null;
		}

		const r = await fetch(
			`/app-api/${table}${id === null ? "" : `/${encodeURIComponent(id)}`}`,
			{
				method,
				...(body === undefined
					? {}
					: {
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify(body),
						}),
			},
		);
		if (!r.ok) throw new Error(`${method} /app-api/${table} failed: ${r.status}`);
		await client.invalidateQueries({ queryKey: [table] });
		return r.status === 204 ? null : r.json();
	};
}

/** Inserts the 12-week default routine template for the signed-in user when empty. */
export function useSeedDefaultProgram(): () => Promise<boolean> {
	const client = useQueryClient();
	return async () => {
		const existing = await listAllRows<TrainingWeek>("training_weeks");
		if (existing.length > 0) {
			return false;
		}

		if (isAmplifyBackendConfigured()) {
			const db = backend();
			const batches: { table: TableName; rows: Record<string, unknown>[] }[] = [
				{
					table: "training_weeks",
					rows: DEFAULT_TRAINING_WEEKS.map((r) =>
						toDbPayload("training_weeks", r as unknown as Record<string, unknown>),
					),
				},
				{
					table: "upper_a_exercises",
					rows: DEFAULT_UPPER_A_EXERCISES.map((r) =>
						toDbPayload("upper_a_exercises", r as unknown as Record<string, unknown>),
					),
				},
				{
					table: "lower_a_exercises",
					rows: DEFAULT_LOWER_A_EXERCISES.map((r) =>
						toDbPayload("lower_a_exercises", r as unknown as Record<string, unknown>),
					),
				},
				{
					table: "upper_b_exercises",
					rows: DEFAULT_UPPER_B_EXERCISES.map((r) =>
						toDbPayload("upper_b_exercises", r as unknown as Record<string, unknown>),
					),
				},
				{
					table: "lower_b_exercises",
					rows: DEFAULT_LOWER_B_EXERCISES.map((r) =>
						toDbPayload("lower_b_exercises", r as unknown as Record<string, unknown>),
					),
				},
			];

			for (const batch of batches) {
				if (batch.rows.length === 0) continue;
				const { error } = await db.from(batch.table).insert(batch.rows);
				if (error) {
					throw new Error(error.message ?? `Error seeding ${batch.table}`);
				}
			}
		} else {
			const batches: { table: TableName; rows: unknown[] }[] = [
				{ table: "training_weeks", rows: DEFAULT_TRAINING_WEEKS },
				{ table: "upper_a_exercises", rows: DEFAULT_UPPER_A_EXERCISES },
				{ table: "lower_a_exercises", rows: DEFAULT_LOWER_A_EXERCISES },
				{ table: "upper_b_exercises", rows: DEFAULT_UPPER_B_EXERCISES },
				{ table: "lower_b_exercises", rows: DEFAULT_LOWER_B_EXERCISES },
			];
			for (const batch of batches) {
				for (const row of batch.rows) {
					const r = await fetch(`/app-api/${batch.table}`, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(row),
					});
					if (!r.ok) {
						throw new Error(`POST /app-api/${batch.table} failed: ${r.status}`);
					}
				}
			}
		}

		await Promise.all(
			ALL_TABLES.map((table) => client.invalidateQueries({ queryKey: [table] })),
		);
		return true;
	};
}

export function useTrainingWeeks(): TrainingWeek[] {
	return useRecords<TrainingWeek>("training_weeks");
}
export function useTrainingWeeksState(): {
	data: TrainingWeek[];
	isLoading: boolean;
	isError: boolean;
} {
	return useRecordsState<TrainingWeek>("training_weeks");
}
export function useTrainingWeeksPage(
	page = 0,
	size = 50,
): { rows: TrainingWeek[]; total: number } {
	return useRecordPage<TrainingWeek>("training_weeks", page, size);
}
export function useTrainingWeeksSearch(q: string, limit = 50): TrainingWeek[] {
	return useRecordSearch<TrainingWeek>("training_weeks", q, limit);
}
export function useCreateTrainingWeek(): (
	input: Omit<TrainingWeek, "id">,
) => Promise<TrainingWeek> {
	const write = useWrite("training_weeks");
	return (input) => write("POST", null, input) as Promise<TrainingWeek>;
}
export function useUpdateTrainingWeek(): (
	id: string,
	changes: Partial<TrainingWeek>,
) => Promise<void> {
	const write = useWrite("training_weeks");
	return async (id, changes) => {
		await write("PATCH", id, changes);
	};
}
export function useDeleteTrainingWeek(): (id: string) => Promise<void> {
	const write = useWrite("training_weeks");
	return async (id) => {
		await write("DELETE", id);
	};
}

export function useUpperAExercises(): UpperAExercise[] {
	return useRecords<UpperAExercise>("upper_a_exercises");
}
export function useUpperAExercisesState(): {
	data: UpperAExercise[];
	isLoading: boolean;
	isError: boolean;
} {
	return useRecordsState<UpperAExercise>("upper_a_exercises");
}
export function useUpperAExercisesPage(
	page = 0,
	size = 50,
): { rows: UpperAExercise[]; total: number } {
	return useRecordPage<UpperAExercise>("upper_a_exercises", page, size);
}
export function useUpperAExercisesSearch(
	q: string,
	limit = 50,
): UpperAExercise[] {
	return useRecordSearch<UpperAExercise>("upper_a_exercises", q, limit);
}
export function useCreateUpperAExercise(): (
	input: Omit<UpperAExercise, "id">,
) => Promise<UpperAExercise> {
	const write = useWrite("upper_a_exercises");
	return (input) => write("POST", null, input) as Promise<UpperAExercise>;
}
export function useUpdateUpperAExercise(): (
	id: string,
	changes: Partial<UpperAExercise>,
) => Promise<void> {
	const write = useWrite("upper_a_exercises");
	return async (id, changes) => {
		await write("PATCH", id, changes);
	};
}
export function useDeleteUpperAExercise(): (id: string) => Promise<void> {
	const write = useWrite("upper_a_exercises");
	return async (id) => {
		await write("DELETE", id);
	};
}

export function useLowerAExercises(): LowerAExercise[] {
	return useRecords<LowerAExercise>("lower_a_exercises");
}
export function useLowerAExercisesState(): {
	data: LowerAExercise[];
	isLoading: boolean;
	isError: boolean;
} {
	return useRecordsState<LowerAExercise>("lower_a_exercises");
}
export function useLowerAExercisesPage(
	page = 0,
	size = 50,
): { rows: LowerAExercise[]; total: number } {
	return useRecordPage<LowerAExercise>("lower_a_exercises", page, size);
}
export function useLowerAExercisesSearch(
	q: string,
	limit = 50,
): LowerAExercise[] {
	return useRecordSearch<LowerAExercise>("lower_a_exercises", q, limit);
}
export function useCreateLowerAExercise(): (
	input: Omit<LowerAExercise, "id">,
) => Promise<LowerAExercise> {
	const write = useWrite("lower_a_exercises");
	return (input) => write("POST", null, input) as Promise<LowerAExercise>;
}
export function useUpdateLowerAExercise(): (
	id: string,
	changes: Partial<LowerAExercise>,
) => Promise<void> {
	const write = useWrite("lower_a_exercises");
	return async (id, changes) => {
		await write("PATCH", id, changes);
	};
}
export function useDeleteLowerAExercise(): (id: string) => Promise<void> {
	const write = useWrite("lower_a_exercises");
	return async (id) => {
		await write("DELETE", id);
	};
}

export function useUpperBExercises(): UpperBExercise[] {
	return useRecords<UpperBExercise>("upper_b_exercises");
}
export function useUpperBExercisesState(): {
	data: UpperBExercise[];
	isLoading: boolean;
	isError: boolean;
} {
	return useRecordsState<UpperBExercise>("upper_b_exercises");
}
export function useUpperBExercisesPage(
	page = 0,
	size = 50,
): { rows: UpperBExercise[]; total: number } {
	return useRecordPage<UpperBExercise>("upper_b_exercises", page, size);
}
export function useUpperBExercisesSearch(
	q: string,
	limit = 50,
): UpperBExercise[] {
	return useRecordSearch<UpperBExercise>("upper_b_exercises", q, limit);
}
export function useCreateUpperBExercise(): (
	input: Omit<UpperBExercise, "id">,
) => Promise<UpperBExercise> {
	const write = useWrite("upper_b_exercises");
	return (input) => write("POST", null, input) as Promise<UpperBExercise>;
}
export function useUpdateUpperBExercise(): (
	id: string,
	changes: Partial<UpperBExercise>,
) => Promise<void> {
	const write = useWrite("upper_b_exercises");
	return async (id, changes) => {
		await write("PATCH", id, changes);
	};
}
export function useDeleteUpperBExercise(): (id: string) => Promise<void> {
	const write = useWrite("upper_b_exercises");
	return async (id) => {
		await write("DELETE", id);
	};
}

export function useLowerBExercises(): LowerBExercise[] {
	return useRecords<LowerBExercise>("lower_b_exercises");
}
export function useLowerBExercisesState(): {
	data: LowerBExercise[];
	isLoading: boolean;
	isError: boolean;
} {
	return useRecordsState<LowerBExercise>("lower_b_exercises");
}
export function useLowerBExercisesPage(
	page = 0,
	size = 50,
): { rows: LowerBExercise[]; total: number } {
	return useRecordPage<LowerBExercise>("lower_b_exercises", page, size);
}
export function useLowerBExercisesSearch(
	q: string,
	limit = 50,
): LowerBExercise[] {
	return useRecordSearch<LowerBExercise>("lower_b_exercises", q, limit);
}
export function useCreateLowerBExercise(): (
	input: Omit<LowerBExercise, "id">,
) => Promise<LowerBExercise> {
	const write = useWrite("lower_b_exercises");
	return (input) => write("POST", null, input) as Promise<LowerBExercise>;
}
export function useUpdateLowerBExercise(): (
	id: string,
	changes: Partial<LowerBExercise>,
) => Promise<void> {
	const write = useWrite("lower_b_exercises");
	return async (id, changes) => {
		await write("PATCH", id, changes);
	};
}
export function useDeleteLowerBExercise(): (id: string) => Promise<void> {
	const write = useWrite("lower_b_exercises");
	return async (id) => {
		await write("DELETE", id);
	};
}
