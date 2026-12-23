import type {
	LowerAExercise,
	LowerBExercise,
	TrainingWeek,
	UpperAExercise,
	UpperBExercise,
} from "../data";

export type ExerciseRecord =
	| UpperAExercise
	| LowerAExercise
	| UpperBExercise
	| LowerBExercise;

export type SessionKey = "upperA" | "lowerA" | "upperB" | "lowerB";

export type WeekDoneKey =
	| "lunesUpperA"
	| "martesLowerA"
	| "juevesUpperB"
	| "viernesLowerB";

export const PHASES = [
	"Bloque 1: Base",
	"Bloque 2: Progresión",
	"Bloque 3: Intensificación",
	"Descarga 1 (Deload)",
	"Descarga 2 (Deload)",
	"Evaluación Final",
] as const;

export interface SessionConfig {
	key: SessionKey;
	doneKey: WeekDoneKey;
	shortDay: string;
	dayLabel: string;
	workout: string;
	title: string;
	basePath: string;
	createLabel: string;
}

export const SESSION_CONFIGS: readonly SessionConfig[] = [
	{
		key: "upperA",
		doneKey: "lunesUpperA",
		shortDay: "Lun",
		dayLabel: "Lunes",
		workout: "Upper A",
		title: "Lunes · Upper A",
		basePath: "/upper-a",
		createLabel: "Nuevo ejercicio Upper A",
	},
	{
		key: "lowerA",
		doneKey: "martesLowerA",
		shortDay: "Mar",
		dayLabel: "Martes",
		workout: "Lower A",
		title: "Martes · Lower A",
		basePath: "/lower-a",
		createLabel: "Nuevo ejercicio Lower A",
	},
	{
		key: "upperB",
		doneKey: "juevesUpperB",
		shortDay: "Jue",
		dayLabel: "Jueves",
		workout: "Upper B",
		title: "Jueves · Upper B",
		basePath: "/upper-b",
		createLabel: "Nuevo ejercicio Upper B",
	},
	{
		key: "lowerB",
		doneKey: "viernesLowerB",
		shortDay: "Vie",
		dayLabel: "Viernes",
		workout: "Lower B",
		title: "Viernes · Lower B",
		basePath: "/lower-b",
		createLabel: "Nuevo ejercicio Lower B",
	},
] as const;

export function getSessionConfig(key: SessionKey): SessionConfig {
	return (
		SESSION_CONFIGS.find((config) => config.key === key) ?? SESSION_CONFIGS[0]
	);
}

export function parseWeekNumber(semana: string | null | undefined): number {
	const digits = semana?.replace(/\D/g, "") ?? "";
	if (!digits) return Number.MAX_SAFE_INTEGER;
	const parsed = Number(digits);
	return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

function compareNumericId(aId: string, bId: string): number {
	const aNum = Number(aId);
	const bNum = Number(bId);
	if (Number.isFinite(aNum) && Number.isFinite(bNum)) {
		return aNum - bNum;
	}
	return aId.localeCompare(bId);
}

export function sortWeeks(weeks: TrainingWeek[]): TrainingWeek[] {
	return [...weeks].sort((a, b) => {
		const numDiff = parseWeekNumber(a.semana) - parseWeekNumber(b.semana);
		if (numDiff !== 0) return numDiff;
		return compareNumericId(a.id, b.id);
	});
}

export function sortExercises<T extends ExerciseRecord>(exercises: T[]): T[] {
	return [...exercises].sort((a, b) => compareNumericId(a.id, b.id));
}

export function isDeloadPhase(fase: string | null | undefined): boolean {
	const lower = (fase ?? "").toLowerCase();
	return lower.includes("deload") || lower.includes("descarga");
}

export function parseRepsValue(value: string | null | undefined): number {
	const trimmed = (value ?? "").trim();
	if (!trimmed || trimmed === "-") return 0;
	const parsed = Number(trimmed);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function hasSetValue(value: string | null | undefined): boolean {
	const trimmed = (value ?? "").trim();
	return trimmed !== "" && trimmed !== "-";
}

export interface ExerciseMetrics {
	prescribedSets: number;
	activeSlots: (string | null)[];
	totalReps: number;
	completedSets: number;
	lowerTarget: number | null;
	upperTarget: number | null;
	allAtTarget: boolean;
	isDeload: boolean;
}

export function getExerciseMetrics(exercise: ExerciseRecord): ExerciseMetrics {
	const allSlots = [
		exercise.serie1,
		exercise.serie2,
		exercise.serie3,
		exercise.serie4,
	];
	const prescribedSets = Math.max(0, Math.min(4, exercise.series ?? 0));
	const activeSlots = allSlots.slice(0, prescribedSets);
	const totalReps = activeSlots.reduce(
		(sum, value) => sum + parseRepsValue(value),
		0,
	);
	const completedSets = activeSlots.filter((value) =>
		hasSetValue(value),
	).length;

	const rangeMatch = exercise.rangoReps?.match(/^\s*(\d+)\s*[-–]\s*(\d+)/);
	const lowerTarget = rangeMatch ? Number(rangeMatch[1]) : null;
	const upperTarget = rangeMatch ? Number(rangeMatch[2]) : null;
	const deload = isDeloadPhase(exercise.fase);

	const allAtTarget =
		upperTarget !== null &&
		prescribedSets > 0 &&
		activeSlots.length === prescribedSets &&
		activeSlots.every((value) => parseRepsValue(value) >= upperTarget);

	return {
		prescribedSets,
		activeSlots,
		totalReps,
		completedSets,
		lowerTarget,
		upperTarget,
		allAtTarget,
		isDeload: deload,
	};
}

export function formatShortDate(value: string | null | undefined): string {
	if (!value) return "—";
	const normalized = value.length === 10 ? `${value}T00:00:00` : value;
	const date = new Date(normalized);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleDateString("es-ES", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

export function findCurrentWeek(
	orderedWeeks: TrainingWeek[],
): TrainingWeek | undefined {
	if (orderedWeeks.length === 0) return undefined;
	return (
		orderedWeeks.find((week) => {
			const doneCount = SESSION_CONFIGS.filter(
				(s) => week[s.doneKey] === true,
			).length;
			return doneCount < SESSION_CONFIGS.length;
		}) ?? orderedWeeks[orderedWeeks.length - 1]
	);
}
