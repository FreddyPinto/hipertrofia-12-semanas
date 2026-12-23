import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronRight, Plus } from "lucide-react";
import {
	useSeedDefaultProgram,
	useTrainingWeeksState,
	useUpdateTrainingWeek,
	type TrainingWeek,
} from "../data";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Gauge } from "../components/Gauge";
import { PageHeader } from "../components/PageHeader";
import { toast } from "../components/Toast";
import {
	findCurrentWeek,
	isDeloadPhase,
	SESSION_CONFIGS,
	sortWeeks,
	type WeekDoneKey,
} from "../utils/training";

type PhaseFilter = "all" | "b1" | "b2" | "b3" | "deload" | "eval";

const PHASE_FILTERS: readonly { key: PhaseFilter; label: string }[] = [
	{ key: "all", label: "Todas" },
	{ key: "b1", label: "Bloque 1" },
	{ key: "b2", label: "Bloque 2" },
	{ key: "b3", label: "Bloque 3" },
	{ key: "deload", label: "Descarga" },
	{ key: "eval", label: "Evaluación" },
];

function matchesPhaseFilter(
	week: TrainingWeek,
	filter: PhaseFilter,
): boolean {
	if (filter === "all") return true;
	const fase = (week.fase ?? "").toLowerCase();
	if (filter === "b1") return fase.includes("bloque 1");
	if (filter === "b2") return fase.includes("bloque 2");
	if (filter === "b3") return fase.includes("bloque 3");
	if (filter === "deload") return isDeloadPhase(week.fase);
	if (filter === "eval") return fase.includes("evaluación");
	return true;
}

export default function SemanasPage() {
	const { data: weeks, isLoading } = useTrainingWeeksState();
	const updateWeek = useUpdateTrainingWeek();
	const seedDefaultProgram = useSeedDefaultProgram();
	const navigate = useNavigate();
	const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
	const [seeding, setSeeding] = useState(false);

	const handleSeedProgram = async () => {
		if (seeding) return;
		setSeeding(true);
		try {
			const seeded = await seedDefaultProgram();
			if (seeded) {
				toast.success("Programa de 12 semanas cargado");
			}
		} catch {
			toast.error("No se pudo cargar el programa inicial");
		} finally {
			setSeeding(false);
		}
	};

	const orderedWeeks = useMemo(() => sortWeeks(weeks), [weeks]);
	const activeWeek = useMemo(
		() => findCurrentWeek(orderedWeeks),
		[orderedWeeks],
	);

	const filteredWeeks = useMemo(
		() => orderedWeeks.filter((week) => matchesPhaseFilter(week, phaseFilter)),
		[orderedWeeks, phaseFilter],
	);

	const summary = useMemo(() => {
		const totalPossible = orderedWeeks.length * SESSION_CONFIGS.length;
		let totalDone = 0;
		let completedWeeks = 0;

		for (const week of orderedWeeks) {
			const doneInWeek = SESSION_CONFIGS.filter(
				(session) => week[session.doneKey] === true,
			).length;
			totalDone += doneInWeek;
			if (doneInWeek === SESSION_CONFIGS.length) {
				completedWeeks += 1;
			}
		}

		const adherencePercent =
			totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

		return {
			totalDone,
			totalPossible,
			completedWeeks,
			adherencePercent,
		};
	}, [orderedWeeks]);

	const handleToggleSession = async (
		week: TrainingWeek,
		doneKey: WeekDoneKey,
		currentlyDone: boolean,
	) => {
		try {
			await updateWeek(week.id, { [doneKey]: !currentlyDone });
		} catch {
			toast.error("No se pudo actualizar la sesión");
		}
	};

	return (
		<div className="space-y-5">
			<PageHeader
				title="Semanas"
				actions={
					<Button
						variant="primary"
						size="sm"
						onClick={() => navigate("/semanas/new")}
					>
						<Plus className="size-4" />
						Nueva semana
					</Button>
				}
			/>

			{isLoading && weeks.length === 0 ? (
				<div aria-busy="true" className="space-y-4">
					<div className="h-24 animate-pulse rounded-xl border border-border bg-raised" />
					<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
						{[0, 1, 2, 3].map((item) => (
							<div
								key={item}
								className="h-52 animate-pulse rounded-xl border border-border bg-raised"
							/>
						))}
					</div>
				</div>
			) : (
				<>
					<Card className="overflow-hidden p-0">
						<div className="grid grid-cols-2 md:grid-cols-4">
							<div className="min-w-0 p-[var(--panel-pad,1rem)] shadow-[-1px_-1px_0_0_var(--color-border-weak)]">
								<p className="truncate text-sm text-secondary">
									Sesiones completadas
								</p>
								<p className="mt-1 text-[length:var(--type-stat,1.5rem)] [font-weight:var(--weight-stat,600)] tabular-nums text-primary">
									{summary.totalDone}/{summary.totalPossible}
								</p>
							</div>
							<div className="min-w-0 p-[var(--panel-pad,1rem)] shadow-[-1px_-1px_0_0_var(--color-border-weak)]">
								<p className="truncate text-sm text-secondary">
									Semanas completadas
								</p>
								<p className="mt-1 text-[length:var(--type-stat,1.5rem)] [font-weight:var(--weight-stat,600)] tabular-nums text-primary">
									{summary.completedWeeks}/{orderedWeeks.length}
								</p>
							</div>
							<div className="min-w-0 p-[var(--panel-pad,1rem)] shadow-[-1px_-1px_0_0_var(--color-border-weak)]">
								<p className="truncate text-sm text-secondary">Adherencia</p>
								<p className="mt-1 text-[length:var(--type-stat,1.5rem)] [font-weight:var(--weight-stat,600)] tabular-nums text-primary">
									{summary.adherencePercent}%
								</p>
							</div>
							<div className="min-w-0 p-[var(--panel-pad,1rem)] shadow-[-1px_-1px_0_0_var(--color-border-weak)]">
								<p className="truncate text-sm text-secondary">Semana activa</p>
								<p className="mt-1 truncate text-[length:var(--type-stat,1.5rem)] [font-weight:var(--weight-stat,600)] tabular-nums text-primary">
									{activeWeek?.semana ?? "—"}
								</p>
							</div>
						</div>
					</Card>

					<div
						role="group"
						aria-label="Filtrar semanas por fase"
						className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
					>
						{PHASE_FILTERS.map((filter) => {
							const selected = phaseFilter === filter.key;
							return (
								<button
									key={filter.key}
									type="button"
									aria-pressed={selected}
									onClick={() => setPhaseFilter(filter.key)}
									className={`min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
										selected
											? "border-accent-edge bg-accent-soft text-accent-ink"
											: "border-border bg-raised text-secondary hover:bg-inset hover:text-primary"
									}`}
								>
									{filter.label}
								</button>
							);
						})}
					</div>

					{orderedWeeks.length === 0 ? (
						<div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-raised px-5 py-12 text-center">
							<div className="max-w-md space-y-1.5">
								<h2 className="text-base font-semibold text-primary">
									Todavía no tienes semanas registradas
								</h2>
								<p className="text-sm text-secondary">
									Carga el programa completo de hipertrofia de 12 semanas (Upper/Lower A y B) o crea tu primera semana manualmente.
								</p>
							</div>
							<div className="flex flex-wrap items-center justify-center gap-2.5">
								<Button
									variant="primary"
									isLoading={seeding}
									onClick={() => void handleSeedProgram()}
								>
									Cargar programa de 12 semanas
								</Button>
								<Button
									variant="secondary"
									onClick={() => navigate("/semanas/new")}
								>
									<Plus className="size-4" />
									Nueva semana
								</Button>
							</div>
						</div>
					) : filteredWeeks.length === 0 ? (
						<div className="rounded-xl border border-border bg-raised px-4 py-10 text-center">
							<p className="text-sm text-secondary">
								No hay semanas para esta fase.
							</p>
						</div>
					) : (
						<section
							aria-label="Calendario de entrenamiento"
							className="grid grid-cols-1 gap-4 xl:grid-cols-2"
						>
							{filteredWeeks.map((week) => {
								const completedCount = SESSION_CONFIGS.filter(
									(session) => week[session.doneKey] === true,
								).length;
								const highlighted = week.id === activeWeek?.id;
								const deload = isDeloadPhase(week.fase);

								return (
									<article
										key={week.id}
										className={`min-w-0 rounded-xl border p-4 sm:p-5 ${
											highlighted
												? "border-accent-edge bg-accent-soft"
												: "border-border bg-surface"
										}`}
									>
										<div className="flex min-w-0 items-start justify-between gap-3">
											<Link
												to={`/semanas/${week.id}`}
												className="group min-w-0 flex-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
											>
												<h2 className="truncate text-base font-semibold text-primary group-hover:text-accent-ink">
													{week.semana ?? "Semana"}
												</h2>
												<div className="mt-1 flex flex-wrap items-center gap-2">
													<span className="truncate text-sm text-secondary">
														{week.fase ?? "Fase sin asignar"}
													</span>
													{deload ? (
														<Badge tone="info">Descarga</Badge>
													) : null}
												</div>
											</Link>
											<Gauge
												value={completedCount}
												max={4}
												className="size-11 shrink-0"
											>
												<span className="text-xs font-medium tabular-nums">
													{completedCount}/4
												</span>
											</Gauge>
										</div>

										<div className="mt-4 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 md:grid-cols-4 xl:grid-cols-2">
											{SESSION_CONFIGS.map((session) => {
												const done = week[session.doneKey] === true;
												return (
													<div
														key={session.key}
														className={`flex min-w-0 flex-col justify-between gap-2.5 rounded-lg border p-3 ${
															done
																? "border-accent-edge bg-accent-soft"
																: "border-border bg-raised"
														}`}
													>
														<Link
															to={`/rutinas?semana=${encodeURIComponent(week.id)}&sesion=${session.key}`}
															className="group min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
														>
															<span className="block text-xs font-medium text-secondary">
																{session.shortDay}
															</span>
															<span className="mt-0.5 flex items-center justify-between gap-1 text-sm font-semibold text-primary group-hover:text-accent-ink">
																<span className="truncate">
																	{session.workout}
																</span>
																<ChevronRight
																	aria-hidden="true"
																	className="size-3.5 shrink-0 text-tertiary"
																/>
															</span>
														</Link>
														<Button
															type="button"
															variant={done ? "secondary" : "tertiary"}
															size="sm"
															className="min-h-9 w-full justify-center"
															aria-pressed={done}
															aria-label={`${done ? "Desmarcar" : "Marcar"} ${session.workout} ${week.semana ?? ""}`}
															onClick={() =>
																void handleToggleSession(
																	week,
																	session.doneKey,
																	done,
																)
															}
														>
															{done ? (
																<>
																	<Check className="size-3.5" />
																	Hecho
																</>
															) : (
																"Pendiente"
															)}
														</Button>
													</div>
												);
											})}
										</div>
									</article>
								);
							})}
						</section>
					)}
				</>
			)}
		</div>
	);
}
