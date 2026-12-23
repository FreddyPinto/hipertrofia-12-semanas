import React, { useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
	useLowerAExercisesState,
	useLowerBExercisesState,
	useTrainingWeeksState,
	useUpperAExercisesState,
	useUpperBExercisesState,
} from "../data";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { ExerciseList } from "../components/ExerciseList";
import { PageHeader } from "../components/PageHeader";
import {
	findCurrentWeek,
	isDeloadPhase,
	SESSION_CONFIGS,
	sortExercises,
	sortWeeks,
	type ExerciseRecord,
	type SessionKey,
} from "../utils/training";

type SessionFilter = "all" | SessionKey;

function isSessionKey(value: string | null): value is SessionKey {
	return (
		value === "upperA" ||
		value === "lowerA" ||
		value === "upperB" ||
		value === "lowerB"
	);
}

export default function RutinasPage() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const weeksState = useTrainingWeeksState();
	const upperAState = useUpperAExercisesState();
	const lowerAState = useLowerAExercisesState();
	const upperBState = useUpperBExercisesState();
	const lowerBState = useLowerBExercisesState();

	const orderedWeeks = useMemo(
		() => sortWeeks(weeksState.data),
		[weeksState.data],
	);

	const weekParam = searchParams.get("semana");
	const sessionParam = searchParams.get("sesion");

	const selectedWeek = useMemo(() => {
		if (orderedWeeks.length === 0) return undefined;
		if (weekParam) {
			const match = orderedWeeks.find(
				(week) => week.id === weekParam || week.semana === weekParam,
			);
			if (match) return match;
		}
		return findCurrentWeek(orderedWeeks) ?? orderedWeeks[0];
	}, [orderedWeeks, weekParam]);

	const sessionFilter: SessionFilter = isSessionKey(sessionParam)
		? sessionParam
		: "all";

	const selectedWeekIndex = useMemo(() => {
		if (!selectedWeek) return -1;
		return orderedWeeks.findIndex((week) => week.id === selectedWeek.id);
	}, [orderedWeeks, selectedWeek]);

	const weekButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

	useEffect(() => {
		if (!selectedWeek) return;
		const el = weekButtonRefs.current[selectedWeek.id];
		el?.scrollIntoView({
			behavior: "smooth",
			block: "nearest",
			inline: "center",
		});
	}, [selectedWeek?.id]);

	const selectWeek = (weekId: string) => {
		const next = new URLSearchParams(searchParams);
		next.set("semana", weekId);
		setSearchParams(next, { replace: true });
	};

	const selectSession = (nextFilter: SessionFilter) => {
		const next = new URLSearchParams(searchParams);
		if (nextFilter === "all") {
			next.delete("sesion");
		} else {
			next.set("sesion", nextFilter);
		}
		setSearchParams(next, { replace: true });
	};

	const sessionMap: Record<
		SessionKey,
		{ data: ExerciseRecord[]; isLoading: boolean }
	> = {
		upperA: upperAState,
		lowerA: lowerAState,
		upperB: upperBState,
		lowerB: lowerBState,
	};

	const visibleSessions =
		sessionFilter === "all"
			? SESSION_CONFIGS
			: SESSION_CONFIGS.filter((s) => s.key === sessionFilter);

	return (
		<div className="space-y-4 md:space-y-6">
			<PageHeader title="Rutinas" />

			<section aria-label="Seleccionar semana" className="space-y-3">
				{weeksState.isLoading && orderedWeeks.length === 0 ? (
					<div className="flex gap-2 overflow-hidden">
						{[0, 1, 2, 3, 4].map((slot) => (
							<div
								key={slot}
								className="h-14 w-28 shrink-0 animate-pulse rounded-xl border border-border bg-raised"
							/>
						))}
					</div>
				) : (
					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="secondary"
							size="icon"
							className="hidden size-10 shrink-0 sm:inline-flex"
							aria-label="Semana anterior"
							disabled={selectedWeekIndex <= 0}
							onClick={() => {
								const prev = orderedWeeks[selectedWeekIndex - 1];
								if (prev) selectWeek(prev.id);
							}}
						>
							<ChevronLeft className="size-4" />
						</Button>

						<div className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
							{orderedWeeks.map((week) => {
								const completed = SESSION_CONFIGS.filter(
									(session) => week[session.doneKey] === true,
								).length;
								const active = week.id === selectedWeek?.id;
								return (
									<button
										key={week.id}
										ref={(node) => {
											weekButtonRefs.current[week.id] = node;
										}}
										type="button"
										onClick={() => selectWeek(week.id)}
										aria-pressed={active}
										className={`min-h-14 shrink-0 snap-start rounded-xl border px-3.5 py-2 text-left transition-colors ${
											active
												? "border-accent-edge bg-accent-soft text-primary"
												: "border-border bg-surface text-secondary hover:bg-inset"
										}`}
									>
										<span className="block whitespace-nowrap text-sm font-medium text-primary">
											{week.semana ?? "Semana"}
										</span>
										<span className="mt-1 flex items-center gap-2 whitespace-nowrap text-xs">
											<span className="flex size-6 items-center justify-center rounded-full border-2 border-accent-edge text-[10px] font-semibold tabular-nums text-accent-ink">
												{completed}/4
											</span>
											sesiones
										</span>
									</button>
								);
							})}
						</div>

						<Button
							type="button"
							variant="secondary"
							size="icon"
							className="hidden size-10 shrink-0 sm:inline-flex"
							aria-label="Semana siguiente"
							disabled={
								selectedWeekIndex < 0 ||
								selectedWeekIndex >= orderedWeeks.length - 1
							}
							onClick={() => {
								const next = orderedWeeks[selectedWeekIndex + 1];
								if (next) selectWeek(next.id);
							}}
						>
							<ChevronRight className="size-4" />
						</Button>
					</div>
				)}

				{selectedWeek ? (
					<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3">
						<div className="flex min-w-0 flex-wrap items-center gap-2">
							<p className="font-semibold text-primary">
								{selectedWeek.semana}
							</p>
							{selectedWeek.fase ? (
								<Badge
									tone={
										isDeloadPhase(selectedWeek.fase) ? "info" : "identity-5"
									}
								>
									{selectedWeek.fase}
								</Badge>
							) : null}
						</div>
						<Link
							to={`/semanas/${selectedWeek.id}`}
							className="inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline"
						>
							Ver resumen semanal
							<ChevronRight className="size-4" />
						</Link>
					</div>
				) : null}

				<div
					role="group"
					aria-label="Filtrar por sesión"
					className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					<button
						type="button"
						aria-pressed={sessionFilter === "all"}
						onClick={() => selectSession("all")}
						className={`min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
							sessionFilter === "all"
								? "border-accent-edge bg-accent-soft text-accent-ink"
								: "border-border bg-raised text-secondary hover:bg-inset hover:text-primary"
						}`}
					>
						Todas
					</button>
					{SESSION_CONFIGS.map((session) => {
						const active = sessionFilter === session.key;
						return (
							<button
								key={session.key}
								type="button"
								aria-pressed={active}
								onClick={() => selectSession(session.key)}
								className={`min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
									active
										? "border-accent-edge bg-accent-soft text-accent-ink"
										: "border-border bg-raised text-secondary hover:bg-inset hover:text-primary"
								}`}
							>
								{session.title}
							</button>
						);
					})}
				</div>
			</section>

			<section
				className={
					sessionFilter === "all"
						? "grid grid-cols-1 gap-5 lg:grid-cols-2"
						: "grid max-w-3xl grid-cols-1 gap-5"
				}
			>
				{visibleSessions.map((session) => {
					const state = sessionMap[session.key];
					const weekExercises = sortExercises(
						state.data.filter(
							(exercise) => exercise.semana === selectedWeek?.semana,
						),
					);
					const sessionDone = selectedWeek
						? selectedWeek[session.doneKey] === true
						: false;

					return (
						<section key={session.key} className="min-w-0 space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="flex min-w-0 flex-wrap items-center gap-2">
									<h2 className="min-w-0 truncate text-base font-semibold text-primary">
										{session.title}
									</h2>
									{selectedWeek ? (
										<Badge tone={sessionDone ? "success" : "neutral"}>
											{sessionDone ? "Hecha" : "Pendiente"}
										</Badge>
									) : null}
								</div>
								<Button
									size="sm"
									variant="secondary"
									aria-label={session.createLabel}
									onClick={() =>
										navigate(
											`${session.basePath}/new?semana=${encodeURIComponent(selectedWeek?.semana ?? "")}`,
										)
									}
								>
									<Plus className="size-4" />
									Añadir
								</Button>
							</div>

							<ExerciseList
								exercises={weekExercises}
								basePath={session.basePath}
								isLoading={state.isLoading && state.data.length === 0}
								emptyMessage="Sin ejercicios para esta semana."
								onCreate={() =>
									navigate(
										`${session.basePath}/new?semana=${encodeURIComponent(selectedWeek?.semana ?? "")}`,
									)
								}
							/>
						</section>
					);
				})}
			</section>
		</div>
	);
}
