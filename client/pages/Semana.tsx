import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, ChevronRight, Pencil } from "lucide-react";
import {
	useLowerAExercisesState,
	useLowerBExercisesState,
	useTrainingWeeksState,
	useUpdateTrainingWeek,
	useUpperAExercisesState,
	useUpperBExercisesState,
	type TrainingWeek,
} from "../data";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { DetailItem, DetailList } from "../components/DetailList";
import { ExerciseList } from "../components/ExerciseList";
import { Gauge } from "../components/Gauge";
import { PageHeader } from "../components/PageHeader";
import { Textarea } from "../components/Textarea";
import { toast } from "../components/Toast";
import {
	formatShortDate,
	isDeloadPhase,
	SESSION_CONFIGS,
	sortExercises,
	type ExerciseRecord,
	type SessionKey,
} from "../utils/training";

type SaveState = "idle" | "saving" | "saved" | "error";

export default function SemanaPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const weeksState = useTrainingWeeksState();
	const upperAState = useUpperAExercisesState();
	const lowerAState = useLowerAExercisesState();
	const upperBState = useUpperBExercisesState();
	const lowerBState = useLowerBExercisesState();
	const updateWeek = useUpdateTrainingWeek();

	const week = useMemo(
		() => weeksState.data.find((item) => item.id === id),
		[weeksState.data, id],
	);

	const [notes, setNotes] = useState("");
	const [saveState, setSaveState] = useState<SaveState>("idle");
	const notesPendingRef = useRef(false);
	const timerRef = useRef<number | null>(null);
	const lastWeekIdRef = useRef<string | undefined>(undefined);
	const latestNotesRef = useRef("");

	const clearNotesTimer = useCallback(() => {
		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	useEffect(() => {
		return () => {
			clearNotesTimer();
		};
	}, [clearNotesTimer]);

	useEffect(() => {
		if (!week) return;
		const serverNotes = week.observaciones ?? "";
		if (lastWeekIdRef.current !== week.id) {
			clearNotesTimer();
			notesPendingRef.current = false;
			lastWeekIdRef.current = week.id;
			setSaveState("idle");
			latestNotesRef.current = serverNotes;
			setNotes(serverNotes);
			return;
		}
		if (!notesPendingRef.current) {
			latestNotesRef.current = serverNotes;
			setNotes(serverNotes);
		}
	}, [week, clearNotesTimer]);

	const flushNotes = useCallback(
		async (targetWeek: TrainingWeek, nextValue: string) => {
			clearNotesTimer();
			notesPendingRef.current = false;
			if (nextValue === (targetWeek.observaciones ?? "")) {
				setSaveState("idle");
				return;
			}
			setSaveState("saving");
			try {
				await updateWeek(targetWeek.id, { observaciones: nextValue });
				setSaveState("saved");
			} catch {
				setSaveState("error");
				toast.error("No se pudieron guardar las observaciones");
			}
		},
		[clearNotesTimer, updateWeek],
	);

	const handleNotesChange = (value: string) => {
		if (!week) return;
		latestNotesRef.current = value;
		setNotes(value);
		notesPendingRef.current = true;
		setSaveState("saving");
		clearNotesTimer();
		timerRef.current = window.setTimeout(() => {
			void flushNotes(week, value);
		}, 600);
	};

	if (weeksState.isLoading && !week) {
		return (
			<div aria-busy="true" className="space-y-5">
				<div className="h-9 w-48 animate-pulse rounded bg-inset" />
				<div className="h-72 animate-pulse rounded-xl border border-border bg-raised" />
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
					<div className="h-56 animate-pulse rounded-xl border border-border bg-raised" />
					<div className="h-56 animate-pulse rounded-xl border border-border bg-raised" />
				</div>
			</div>
		);
	}

	if (!week) {
		return (
			<div className="space-y-4">
				<PageHeader
					title="Semana no encontrada"
					breadcrumbs={[{ label: "Semanas", to: "/" }]}
				/>
				<p className="text-sm text-secondary">
					No se encontró esta semana de entrenamiento.
				</p>
			</div>
		);
	}

	const sessionRecords: Record<
		SessionKey,
		{ data: ExerciseRecord[]; isLoading: boolean }
	> = {
		upperA: upperAState,
		lowerA: lowerAState,
		upperB: upperBState,
		lowerB: lowerBState,
	};

	const completed = SESSION_CONFIGS.filter(
		(session) => week[session.doneKey] === true,
	).length;
	const deload = isDeloadPhase(week.fase);

	const handleToggleSession = async (
		doneKey: (typeof SESSION_CONFIGS)[number]["doneKey"],
		checked: boolean,
	) => {
		try {
			await updateWeek(week.id, {
				[doneKey]: !checked,
			} as Partial<TrainingWeek>);
		} catch {
			toast.error("No se pudo actualizar la sesión");
		}
	};

	return (
		<div className="space-y-5">
			<PageHeader
				title={week.semana ?? "Semana"}
				breadcrumbs={[{ label: "Semanas", to: "/" }]}
				actions={
					<Button
						variant="secondary"
						onClick={() => navigate(`/semanas/${id}/edit`)}
					>
						<Pencil className="size-4" />
						Editar
					</Button>
				}
			/>

			<Card className="space-y-5">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0">
						<p className="text-sm text-secondary">Fase</p>
						<div className="mt-1 flex flex-wrap items-center gap-2">
							<h2 className="text-lg font-semibold text-primary">
								{week.fase ?? "Sin fase"}
							</h2>
							{deload ? <Badge tone="info">Descarga</Badge> : null}
						</div>
					</div>
					<div className="flex items-center gap-3">
						<Gauge value={completed} max={4} className="size-14 shrink-0">
							<span className="text-sm font-semibold tabular-nums">
								{completed}/4
							</span>
						</Gauge>
						<p className="text-sm text-secondary">sesiones completadas</p>
					</div>
				</div>

				<div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
					{SESSION_CONFIGS.map((session) => {
						const checked = week[session.doneKey] === true;
						return (
							<button
								key={session.key}
								type="button"
								aria-pressed={checked}
								onClick={() =>
									void handleToggleSession(session.doneKey, checked)
								}
								className={`flex min-h-28 min-w-0 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center transition-colors hover:bg-inset ${
									checked
										? "border-accent-edge bg-accent-soft"
										: "border-border bg-raised"
								}`}
							>
								<Gauge value={checked ? 1 : 0} max={1} className="size-10">
									{checked ? (
										<Check className="size-4 text-accent-ink" />
									) : (
										<span className="text-xs font-semibold text-secondary">
											·
										</span>
									)}
								</Gauge>
								<span className="break-words text-xs font-medium text-primary sm:text-sm">
									{session.title}
								</span>
							</button>
						);
					})}
				</div>

				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<label
							htmlFor="observaciones"
							className="text-sm font-medium text-primary"
						>
							Observaciones
						</label>
						{saveState !== "idle" ? (
							<span className="text-xs text-tertiary" aria-live="polite">
								{saveState === "saving"
									? "Guardando…"
									: saveState === "saved"
										? "Guardado"
										: "Error al guardar"}
							</span>
						) : null}
					</div>
					<Textarea
						id="observaciones"
						value={notes}
						onChange={(event) => handleNotesChange(event.target.value)}
						onBlur={() => {
							if (notesPendingRef.current) {
								void flushNotes(week, latestNotesRef.current);
							}
						}}
						placeholder="Añadir observaciones…"
						className="min-h-24"
					/>
				</div>
			</Card>

			<DetailList title="Detalles de la semana">
				<DetailItem label="Fase">{week.fase ?? "—"}</DetailItem>
				<DetailItem label="Fecha de inicio">
					{week.fechaInicio ? formatShortDate(week.fechaInicio) : "Sin fecha"}
				</DetailItem>
			</DetailList>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
				{SESSION_CONFIGS.map((session) => {
					const state = sessionRecords[session.key];
					const exercises = sortExercises(
						state.data.filter((item) => item.semana === week.semana),
					);
					return (
						<section key={session.key} className="min-w-0 space-y-2.5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h2 className="text-base font-semibold text-primary">
									{session.title}
								</h2>
								<Link
									to={`/rutinas?semana=${encodeURIComponent(week.id)}&sesion=${session.key}`}
									className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink hover:underline sm:text-sm"
								>
									Ver en Rutinas
									<ChevronRight className="size-3.5" />
								</Link>
							</div>
							<ExerciseList
								exercises={exercises}
								basePath={session.basePath}
								isLoading={state.isLoading && state.data.length === 0}
							/>
						</section>
					);
				})}
			</div>
		</div>
	);
}
