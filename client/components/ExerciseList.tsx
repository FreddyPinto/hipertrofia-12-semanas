import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Plus } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { getExerciseMetrics, type ExerciseRecord } from "../utils/training";

export interface ExerciseListProps {
	exercises: ExerciseRecord[];
	basePath: string;
	isLoading?: boolean;
	emptyMessage?: string;
	onCreate?: () => void;
	createActionLabel?: string;
}

export function ExerciseList({
	exercises,
	basePath,
	isLoading = false,
	emptyMessage = "Sin ejercicios registrados para esta semana.",
	onCreate,
	createActionLabel = "Añadir ejercicio",
}: ExerciseListProps) {
	if (isLoading) {
		return (
			<div
				aria-busy="true"
				className="overflow-hidden rounded-xl border border-border bg-raised divide-y divide-border-weak"
			>
				{[0, 1, 2].map((row) => (
					<div key={row} className="space-y-2 px-3.5 py-3.5 sm:px-4">
						<div className="h-4 w-3/5 animate-pulse rounded bg-inset" />
						<div className="h-3 w-4/5 animate-pulse rounded bg-inset" />
					</div>
				))}
			</div>
		);
	}

	if (exercises.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-raised px-4 py-8 text-center">
				<p className="text-sm text-secondary">{emptyMessage}</p>
				{onCreate ? (
					<Button size="sm" variant="secondary" onClick={onCreate}>
						<Plus className="size-4" />
						{createActionLabel}
					</Button>
				) : null}
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-xl border border-border bg-raised divide-y divide-border-weak">
			{exercises.map((exercise) => {
				const metrics = getExerciseMetrics(exercise);
				const repsDisplay =
					metrics.activeSlots.length > 0
						? metrics.activeSlots
								.map((value) => (value && value.trim() !== "-" ? value.trim() : "·"))
								.join(" / ")
						: "—";

				return (
					<Link
						key={exercise.id}
						to={`${basePath}/${exercise.id}`}
						className="flex min-h-14 w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring sm:px-4"
					>
						<div className="min-w-0 flex-1 space-y-1.5">
							<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
								<span className="break-words text-sm font-medium leading-snug text-primary">
									{exercise.ejercicio ?? "Ejercicio"}
								</span>
								{metrics.allAtTarget && !metrics.isDeload ? (
									<Badge tone="success">Subir carga</Badge>
								) : null}
							</div>
							<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-secondary">
								<span>
									{exercise.series ?? "—"} × {exercise.rangoReps || "—"}
								</span>
								<span>
									{repsDisplay} ({metrics.totalReps} reps)
								</span>
								<span>
									{exercise.cargaKg !== null && exercise.cargaKg !== undefined
										? `${exercise.cargaKg} kg`
										: "Sin carga"}
								</span>
								{exercise.descanso !== null && exercise.descanso !== undefined ? (
									<span>Desc. {exercise.descanso} s</span>
								) : null}
								{exercise.rir !== null && exercise.rir !== undefined ? (
									<span>RIR {exercise.rir}</span>
								) : null}
							</div>
							{exercise.notas ? (
								<p className="line-clamp-2 break-words text-xs text-tertiary">
									{exercise.notas}
								</p>
							) : null}
						</div>
						<ChevronRight
							aria-hidden="true"
							className="size-4 shrink-0 text-tertiary"
						/>
					</Link>
				);
			})}
		</div>
	);
}
