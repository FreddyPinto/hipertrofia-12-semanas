import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Minus, Pencil, Plus } from "lucide-react";
import { useTrainingWeeks } from "../data";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { DetailItem, DetailList } from "./DetailList";
import { Input } from "./Input";
import { PageHeader } from "./PageHeader";
import { toast } from "./Toast";
import {
	formatShortDate,
	getExerciseMetrics,
	getSessionConfig,
	hasSetValue,
	parseRepsValue,
	sortExercises,
	type ExerciseRecord,
	type SessionKey,
} from "../utils/training";

export interface ExerciseDetailViewProps<T extends ExerciseRecord> {
	sessionKey: SessionKey;
	exercises: T[];
	isLoading: boolean;
	updateExercise: (id: string, changes: Partial<T>) => Promise<void>;
}

type SetTuple = [string, string, string, string];
type SaveState = "idle" | "saving" | "saved" | "error";

const SET_KEYS = ["serie1", "serie2", "serie3", "serie4"] as const;

function toDraftValue(value: string | null | undefined): string {
	if (!value) return "";
	const trimmed = value.trim();
	return trimmed === "-" ? "" : trimmed;
}

function toStorageValue(value: string): string {
	const trimmed = value.trim();
	return trimmed === "" ? "-" : trimmed;
}

export function ExerciseDetailView<T extends ExerciseRecord>({
	sessionKey,
	exercises,
	isLoading,
	updateExercise,
}: ExerciseDetailViewProps<T>) {
	const { id } = useParams();
	const navigate = useNavigate();
	const weeks = useTrainingWeeks();
	const config = getSessionConfig(sessionKey);

	const exercise = useMemo(
		() => exercises.find((item) => item.id === id),
		[exercises, id],
	);

	const [draftSets, setDraftSets] = useState<SetTuple>(["", "", "", ""]);
	const [saveState, setSaveState] = useState<SaveState>("idle");
	const pendingRef = useRef(false);
	const timerRef = useRef<number | null>(null);
	const lastExerciseIdRef = useRef<string | undefined>(undefined);
	const draftRef = useRef<SetTuple>(["", "", "", ""]);

	const clearPendingTimer = useCallback(() => {
		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	useEffect(() => {
		return () => {
			clearPendingTimer();
		};
	}, [clearPendingTimer]);

	useEffect(() => {
		if (!exercise) return;
		const nextTuple: SetTuple = [
			toDraftValue(exercise.serie1),
			toDraftValue(exercise.serie2),
			toDraftValue(exercise.serie3),
			toDraftValue(exercise.serie4),
		];
		const idChanged = lastExerciseIdRef.current !== exercise.id;
		if (idChanged) {
			clearPendingTimer();
			pendingRef.current = false;
			lastExerciseIdRef.current = exercise.id;
			setSaveState("idle");
			draftRef.current = nextTuple;
			setDraftSets(nextTuple);
			return;
		}
		if (!pendingRef.current) {
			draftRef.current = nextTuple;
			setDraftSets(nextTuple);
		}
	}, [exercise, clearPendingTimer]);

	const flushSets = useCallback(
		async (targetExercise: T, tupleToSave: SetTuple) => {
			clearPendingTimer();
			const payload: Partial<T> = {};
			let hasChanges = false;
			SET_KEYS.forEach((key, index) => {
				const nextStored = toStorageValue(tupleToSave[index]);
				const prevStored = toStorageValue(toDraftValue(targetExercise[key]));
				if (nextStored !== prevStored) {
					(payload as Record<string, string>)[key] = nextStored;
					hasChanges = true;
				}
			});
			pendingRef.current = false;
			if (!hasChanges) {
				setSaveState("idle");
				return;
			}
			setSaveState("saving");
			try {
				await updateExercise(targetExercise.id, payload);
				setSaveState("saved");
			} catch {
				setSaveState("error");
				toast.error("No se pudieron guardar las repeticiones");
			}
		},
		[clearPendingTimer, updateExercise],
	);

	const scheduleSave = useCallback(
		(targetExercise: T, nextTuple: SetTuple) => {
			pendingRef.current = true;
			setSaveState("saving");
			clearPendingTimer();
			timerRef.current = window.setTimeout(() => {
				void flushSets(targetExercise, nextTuple);
			}, 450);
		},
		[clearPendingTimer, flushSets],
	);

	const siblings = useMemo(() => {
		if (!exercise) return [] as T[];
		return sortExercises(
			exercises.filter((item) => item.semana === exercise.semana),
		);
	}, [exercises, exercise]);

	const currentIndex = useMemo(
		() => (exercise ? siblings.findIndex((item) => item.id === exercise.id) : -1),
		[siblings, exercise],
	);
	const prevExercise = currentIndex > 0 ? siblings[currentIndex - 1] : null;
	const nextExercise =
		currentIndex >= 0 && currentIndex < siblings.length - 1
			? siblings[currentIndex + 1]
			: null;

	const matchedWeek = useMemo(
		() => weeks.find((week) => week.semana === exercise?.semana),
		[weeks, exercise?.semana],
	);

	const breadcrumbs = useMemo(() => {
		if (matchedWeek) {
			return [
				{ label: "Semanas", to: "/" },
				{ label: matchedWeek.semana ?? "Semana", to: `/semanas/${matchedWeek.id}` },
				{
					label: config.workout,
					to: `/rutinas?semana=${encodeURIComponent(matchedWeek.id)}&sesion=${config.key}`,
				},
			];
		}
		return [{ label: "Rutinas", to: `/rutinas?sesion=${config.key}` }];
	}, [matchedWeek, config.workout, config.key]);

	if (isLoading && !exercise) {
		return (
			<div aria-busy="true" className="space-y-5">
				<div className="space-y-2">
					<div className="h-4 w-44 animate-pulse rounded bg-inset" />
					<div className="h-8 w-64 animate-pulse rounded bg-inset" />
				</div>
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
					<div className="h-80 animate-pulse rounded-xl border border-border bg-raised" />
					<div className="h-80 animate-pulse rounded-xl border border-border bg-raised" />
				</div>
			</div>
		);
	}

	if (!exercise) {
		return (
			<div className="space-y-4">
				<PageHeader
					title="Ejercicio no encontrado"
					breadcrumbs={[{ label: "Rutinas", to: `/rutinas?sesion=${config.key}` }]}
				/>
				<p className="text-sm text-secondary">
					No se encontró este registro o ya no está disponible.
				</p>
			</div>
		);
	}

	const liveExercise: T = {
		...exercise,
		serie1: toStorageValue(draftSets[0]),
		serie2: toStorageValue(draftSets[1]),
		serie3: toStorageValue(draftSets[2]),
		serie4: toStorageValue(draftSets[3]),
	};
	const metrics = getExerciseMetrics(liveExercise);

	const visibleSetCount = Math.max(
		metrics.prescribedSets,
		SET_KEYS.reduce((highest, _key, index) => {
			return hasSetValue(draftSets[index]) ? index + 1 : highest;
		}, 0),
		1,
	);

	const statusTone = metrics.allAtTarget
		? metrics.isDeload
			? "info"
			: "success"
		: metrics.isDeload
			? "warning"
			: "neutral";

	const statusLabel = metrics.allAtTarget
		? metrics.isDeload
			? "Objetivo cumplido"
			: "Listo para subir carga"
		: metrics.isDeload
			? "Descarga"
			: metrics.prescribedSets > 0 && metrics.completedSets >= metrics.prescribedSets
				? "Completado"
				: "En curso";

	const handleSetChange = (index: number, nextValue: string) => {
		const nextTuple: SetTuple = [...draftRef.current] as SetTuple;
		nextTuple[index] = nextValue;
		draftRef.current = nextTuple;
		setDraftSets(nextTuple);
		scheduleSave(exercise, nextTuple);
	};

	const handleStep = (index: number, delta: number) => {
		const current = parseRepsValue(draftRef.current[index]);
		const next = Math.max(0, current + delta);
		handleSetChange(index, String(next));
	};

	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader
				title={exercise.ejercicio ?? config.workout}
				breadcrumbs={breadcrumbs}
				actions={
					<Button
						variant="secondary"
						onClick={() => navigate(`${config.basePath}/${exercise.id}/edit`)}
					>
						<Pencil className="size-4" />
						Editar
					</Button>
				}
			/>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
				<section className="min-w-0 space-y-5 rounded-xl border border-border bg-raised p-4 sm:p-5 md:p-6">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div className="min-w-0 space-y-1">
							<p className="text-xs text-secondary">
								{exercise.semana ?? "Sin semana"} · {exercise.fase ?? "Sin fase"}
							</p>
							<h2 className="text-lg font-semibold text-primary">
								{exercise.series ?? "—"} × {exercise.rangoReps || "—"} reps
							</h2>
						</div>
						<div className="flex flex-wrap items-center gap-2">
							<Badge tone={statusTone}>{statusLabel}</Badge>
						</div>
					</div>

					<div className="grid grid-cols-3 gap-2 sm:gap-3">
						<div className="min-w-0 rounded-lg bg-inset p-2.5 sm:p-3">
							<p className="truncate text-xs text-secondary">Reps totales</p>
							<p className="mt-1 text-xl font-semibold tabular-nums text-primary sm:text-2xl">
								{metrics.totalReps}
							</p>
						</div>
						<div className="min-w-0 rounded-lg bg-inset p-2.5 sm:p-3">
							<p className="truncate text-xs text-secondary">Series</p>
							<p className="mt-1 text-xl font-semibold tabular-nums text-primary sm:text-2xl">
								{metrics.completedSets}/{metrics.prescribedSets || "—"}
							</p>
						</div>
						<div className="min-w-0 rounded-lg bg-inset p-2.5 sm:p-3">
							<p className="truncate text-xs text-secondary">Carga</p>
							<p className="mt-1 truncate text-xl font-semibold tabular-nums text-primary sm:text-2xl">
								{exercise.cargaKg !== null && exercise.cargaKg !== undefined
									? `${exercise.cargaKg} kg`
									: "—"}
							</p>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
						{SET_KEYS.slice(0, visibleSetCount).map((key, index) => {
							const value = draftSets[index];
							const numeric = parseRepsValue(value);
							const isActiveSet = index < metrics.prescribedSets;
							const reached =
								metrics.upperTarget !== null && numeric >= metrics.upperTarget;
							const filled = hasSetValue(value);

							return (
								<div
									key={key}
									className={`min-w-0 space-y-2.5 rounded-xl border p-3 ${
										reached
											? "border-accent-edge bg-accent-soft"
											: "border-border bg-surface"
									}`}
								>
									<div className="flex items-center justify-between gap-2">
										<label
											htmlFor={`set-input-${index}`}
											className="text-sm font-medium text-primary"
										>
											Serie {index + 1}
											{!isActiveSet ? (
												<span className="ml-1.5 text-xs font-normal text-tertiary">
													(extra)
												</span>
											) : null}
										</label>
										<span
											aria-hidden="true"
											className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums ${
												reached
													? "border-accent-edge bg-accent text-accent-fg"
													: filled
														? "border-accent-edge bg-accent-soft text-accent-ink"
														: "border-border-strong text-tertiary"
											}`}
										>
											{reached || filled ? <Check className="size-3.5" /> : index + 1}
										</span>
									</div>

									<div className="flex items-center gap-1.5">
										<Button
											type="button"
											variant="secondary"
											size="icon"
											className="size-10 shrink-0 sm:size-9"
											aria-label={`Restar repetición a serie ${index + 1}`}
											onClick={() => handleStep(index, -1)}
										>
											<Minus className="size-4" />
										</Button>
										<Input
											id={`set-input-${index}`}
											inputMode="numeric"
											aria-label={`Repeticiones de la serie ${index + 1}`}
											value={value}
											placeholder="—"
											className="min-w-0 text-center tabular-nums"
											onChange={(event) => handleSetChange(index, event.target.value)}
											onBlur={() => {
												if (pendingRef.current) {
													void flushSets(exercise, draftRef.current);
												}
											}}
										/>
										<Button
											type="button"
											variant="secondary"
											size="icon"
											className="size-10 shrink-0 sm:size-9"
											aria-label={`Sumar repetición a serie ${index + 1}`}
											onClick={() => handleStep(index, 1)}
										>
											<Plus className="size-4" />
										</Button>
									</div>
								</div>
							);
						})}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-inset px-3.5 py-2.5 text-sm text-secondary">
						<p className="min-w-0 flex-1">
							{metrics.isDeload
								? "Semana de descarga: mantén cargas ligeras y prioriza la recuperación."
								: metrics.allAtTarget
									? "Todas las series alcanzaron el límite superior. Considera aumentar la carga en la próxima sesión."
									: metrics.upperTarget !== null
										? `Progresión doble: alcanza ${metrics.upperTarget} repeticiones en todas las series antes de subir la carga.`
										: "Registra tus repeticiones y sensaciones para seguir tu progresión."}
						</p>
						{saveState !== "idle" ? (
							<span className="shrink-0 text-xs text-tertiary" aria-live="polite">
								{saveState === "saving"
									? "Guardando…"
									: saveState === "saved"
										? "Guardado"
										: "Error al guardar"}
							</span>
						) : null}
					</div>
				</section>

				<div className="min-w-0 space-y-5">
					<DetailList title="Detalles">
						<DetailItem label="Sesión">{config.title}</DetailItem>
						<DetailItem label="Semana">{exercise.semana ?? "—"}</DetailItem>
						<DetailItem label="Fase">{exercise.fase ?? "—"}</DetailItem>
						<DetailItem label="Fecha">{formatShortDate(exercise.fecha)}</DetailItem>
						<DetailItem label="Carga">
							{exercise.cargaKg !== null && exercise.cargaKg !== undefined
								? `${exercise.cargaKg} kg`
								: "—"}
						</DetailItem>
						<DetailItem label="Descanso">
							{exercise.descanso !== null && exercise.descanso !== undefined
								? `${exercise.descanso} s`
								: "—"}
						</DetailItem>
						<DetailItem label="RIR">{exercise.rir ?? "—"}</DetailItem>
					</DetailList>

					<section className="min-w-0 space-y-2 rounded-xl border border-border bg-raised p-4 sm:p-5">
						<h2 className="text-base font-semibold text-primary">
							Notas técnicas y sensaciones
						</h2>
						<p className="whitespace-pre-wrap break-words text-sm text-secondary">
							{exercise.notas || "Sin notas registradas."}
						</p>
					</section>
				</div>
			</div>

			{siblings.length > 1 ? (
				<nav
					aria-label="Navegación entre ejercicios de la sesión"
					className="flex flex-wrap items-center justify-between gap-3 border-t border-border-weak pt-4"
				>
					{prevExercise ? (
						<Link
							to={`${config.basePath}/${prevExercise.id}`}
							className="inline-flex min-h-11 max-w-[12rem] items-center gap-2 rounded-lg border border-border bg-raised px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-inset sm:max-w-[16rem]"
						>
							<ChevronLeft className="size-4 shrink-0 text-secondary" />
							<span className="truncate">{prevExercise.ejercicio ?? "Anterior"}</span>
						</Link>
					) : (
						<span />
					)}

					<span className="text-xs tabular-nums text-secondary">
						{currentIndex + 1} / {siblings.length}
					</span>

					{nextExercise ? (
						<Link
							to={`${config.basePath}/${nextExercise.id}`}
							className="inline-flex min-h-11 max-w-[12rem] items-center gap-2 rounded-lg border border-border bg-raised px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-inset sm:max-w-[16rem]"
						>
							<span className="truncate">{nextExercise.ejercicio ?? "Siguiente"}</span>
							<ChevronRight className="size-4 shrink-0 text-secondary" />
						</Link>
					) : (
						<span />
					)}
				</nav>
			) : null}
		</div>
	);
}
