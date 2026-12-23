import React, { useEffect, useId, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTrainingWeeks } from "../data";
import { Button } from "./Button";
import { DatePicker } from "./DatePicker";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "./Dialog";
import { FormControl, FormItem, FormLabel } from "./Form";
import { Input } from "./Input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./Select";
import { Textarea } from "./Textarea";
import { toast } from "./Toast";
import {
	getSessionConfig,
	isDeloadPhase,
	parseRepsValue,
	PHASES,
	sortWeeks,
	type ExerciseRecord,
	type SessionKey,
} from "../utils/training";

export interface ExerciseFormSheetProps<T extends ExerciseRecord> {
	sessionKey: SessionKey;
	exercises: T[];
	create: (input: Omit<T, "id">) => Promise<T>;
	update: (id: string, changes: Partial<T>) => Promise<void>;
	suggestedExercises: string[];
}

interface FormFields {
	semana: string;
	fase: string;
	fecha: string;
	ejercicio: string;
	series: number;
	rangoReps: string;
	cargaKg: number;
	serie1: string;
	serie2: string;
	serie3: string;
	serie4: string;
	descanso: number;
	rir: number;
	notas: string;
}

const DEFAULT_PHASE: string = PHASES[0];

function buildInitialFields(
	defaultSemana: string,
	defaultFase: string,
	defaultExercise: string,
): FormFields {
	return {
		semana: defaultSemana,
		fase: defaultFase || DEFAULT_PHASE,
		fecha: "",
		ejercicio: defaultExercise,
		series: 3,
		rangoReps: "8-12",
		cargaKg: 0,
		serie1: "",
		serie2: "",
		serie3: "",
		serie4: "",
		descanso: 90,
		rir: 2,
		notas: "",
	};
}

export function ExerciseFormSheet<T extends ExerciseRecord>({
	sessionKey,
	exercises,
	create,
	update,
	suggestedExercises,
}: ExerciseFormSheetProps<T>) {
	const { id } = useParams();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const weeks = useTrainingWeeks();
	const config = getSessionConfig(sessionKey);
	const weekListId = useId();
	const exerciseListId = useId();

	const orderedWeeks = useMemo(() => sortWeeks(weeks), [weeks]);
	const preselectedWeekName = searchParams.get("semana") ?? "";
	const matchedPreselectedWeek = useMemo(
		() =>
			orderedWeeks.find(
				(w) =>
					w.semana === preselectedWeekName || w.id === preselectedWeekName,
			),
		[orderedWeeks, preselectedWeekName],
	);

	const record = id ? exercises.find((item) => item.id === id) : undefined;
	const [loaded, setLoaded] = useState(!id);
	const [saving, setSaving] = useState(false);

	const [fields, setFields] = useState<FormFields>(() =>
		buildInitialFields(
			matchedPreselectedWeek?.semana ?? preselectedWeekName,
			matchedPreselectedWeek?.fase ?? DEFAULT_PHASE,
			suggestedExercises[0] ?? "",
		),
	);

	useEffect(() => {
		if (!id) {
			setLoaded(true);
			return;
		}
		if (record) {
			setFields({
				semana: record.semana ?? "",
				fase: record.fase?.trim() ? record.fase : DEFAULT_PHASE,
				fecha: record.fecha ?? "",
				ejercicio: record.ejercicio ?? "",
				series: record.series ?? 0,
				rangoReps: record.rangoReps ?? "",
				cargaKg: record.cargaKg ?? 0,
				serie1: record.serie1 === "-" ? "" : (record.serie1 ?? ""),
				serie2: record.serie2 === "-" ? "" : (record.serie2 ?? ""),
				serie3: record.serie3 === "-" ? "" : (record.serie3 ?? ""),
				serie4: record.serie4 === "-" ? "" : (record.serie4 ?? ""),
				descanso: record.descanso ?? 0,
				rir: record.rir ?? 0,
				notas: record.notas ?? "",
			});
			setLoaded(true);
		}
	}, [id, record]);

	const phaseOptions = useMemo(() => {
		const options: string[] = [...PHASES];
		if (fields.fase && !options.includes(fields.fase)) {
			options.push(fields.fase);
		}
		return options;
	}, [fields.fase]);

	const close = () => {
		if (id) {
			navigate(`${config.basePath}/${id}`);
			return;
		}
		const targetWeek = orderedWeeks.find((w) => w.semana === fields.semana);
		if (targetWeek) {
			navigate(
				`/rutinas?semana=${encodeURIComponent(targetWeek.id)}&sesion=${config.key}`,
			);
			return;
		}
		navigate(`/rutinas?sesion=${config.key}`);
	};

	const setValue = <K extends keyof FormFields>(key: K, value: FormFields[K]) => {
		setFields((current) => ({ ...current, [key]: value }));
	};

	const totalReps = useMemo(() => {
		const slots = [fields.serie1, fields.serie2, fields.serie3, fields.serie4];
		const count = Math.max(0, Math.min(4, fields.series || 0));
		return slots
			.slice(0, count)
			.reduce((sum, val) => sum + parseRepsValue(val), 0);
	}, [fields.serie1, fields.serie2, fields.serie3, fields.serie4, fields.series]);

	const rangeMatch = fields.rangoReps.match(/^\s*(\d+)\s*[-–]\s*(\d+)/);
	const upperTarget = rangeMatch ? Number(rangeMatch[2]) : null;
	const atUpperTarget = useMemo(() => {
		if (upperTarget === null || isDeloadPhase(fields.fase)) return false;
		const count = Math.max(0, Math.min(4, fields.series || 0));
		if (count <= 0) return false;
		const slots = [
			fields.serie1,
			fields.serie2,
			fields.serie3,
			fields.serie4,
		].slice(0, count);
		return slots.every((val) => parseRepsValue(val) >= upperTarget);
	}, [
		upperTarget,
		fields.fase,
		fields.series,
		fields.serie1,
		fields.serie2,
		fields.serie3,
		fields.serie4,
	]);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (saving) return;
		setSaving(true);
		const payload = {
			...fields,
			serie1: fields.serie1.trim() || "-",
			serie2: fields.serie2.trim() || "-",
			serie3: fields.serie3.trim() || "-",
			serie4: fields.serie4.trim() || "-",
		} as unknown as Omit<T, "id">;

		try {
			if (id) {
				await update(id, payload as Partial<T>);
				toast.success("Ejercicio actualizado");
				navigate(`${config.basePath}/${id}`);
			} else {
				const created = await create(payload);
				toast.success("Ejercicio añadido");
				navigate(`${config.basePath}/${created.id}`);
			}
		} catch {
			toast.error("No se pudo guardar el ejercicio");
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog sheet open onOpenChange={(open) => !open && close()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{id
							? `Editar ejercicio · ${config.workout}`
							: `Nuevo ejercicio · ${config.workout}`}
					</DialogTitle>
				</DialogHeader>
				<form className="space-y-4" onSubmit={handleSubmit}>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<FormItem>
							<FormLabel>Semana</FormLabel>
							<FormControl>
								<Input
									list={weekListId}
									value={fields.semana}
									onChange={(e) => setValue("semana", e.target.value)}
									placeholder="Semana 1"
								/>
							</FormControl>
							<datalist id={weekListId}>
								{orderedWeeks.map((week) =>
									week.semana ? (
										<option key={week.id} value={week.semana} />
									) : null,
								)}
							</datalist>
						</FormItem>

						<FormItem>
							<FormLabel>Fase</FormLabel>
							<FormControl>
								<Select
									value={fields.fase || DEFAULT_PHASE}
									onValueChange={(value) => setValue("fase", value)}
								>
									<SelectTrigger>
										<SelectValue placeholder="Elige una fase" />
									</SelectTrigger>
									<SelectContent>
										{phaseOptions.map((phase) => (
											<SelectItem key={phase} value={phase}>
												{phase}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</FormControl>
						</FormItem>
					</div>

					<FormItem>
						<FormLabel>Ejercicio</FormLabel>
						<FormControl>
							<Input
								list={exerciseListId}
								value={fields.ejercicio}
								onChange={(e) => setValue("ejercicio", e.target.value)}
								placeholder="Nombre del ejercicio"
							/>
						</FormControl>
						<datalist id={exerciseListId}>
							{suggestedExercises.map((item) => (
								<option key={item} value={item} />
							))}
						</datalist>
					</FormItem>

					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<FormItem>
							<FormLabel>Fecha</FormLabel>
							<FormControl>
								<DatePicker
									value={fields.fecha}
									onValueChange={(fecha) => setValue("fecha", fecha)}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Rango de repeticiones</FormLabel>
							<FormControl>
								<Input
									value={fields.rangoReps}
									onChange={(e) => setValue("rangoReps", e.target.value)}
									placeholder="8-12"
								/>
							</FormControl>
						</FormItem>
					</div>

					<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
						<FormItem>
							<FormLabel>Series</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={0}
									max={4}
									inputMode="numeric"
									value={fields.series}
									onChange={(e) => setValue("series", Number(e.target.value))}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Carga (kg)</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={0}
									step="0.5"
									inputMode="decimal"
									value={fields.cargaKg}
									onChange={(e) => setValue("cargaKg", Number(e.target.value))}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Descanso (s)</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={0}
									inputMode="numeric"
									value={fields.descanso}
									onChange={(e) => setValue("descanso", Number(e.target.value))}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>RIR</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={0}
									max={10}
									inputMode="numeric"
									value={fields.rir}
									onChange={(e) => setValue("rir", Number(e.target.value))}
								/>
							</FormControl>
						</FormItem>
					</div>

					<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
						<FormItem>
							<FormLabel>Serie 1</FormLabel>
							<FormControl>
								<Input
									inputMode="numeric"
									placeholder="—"
									value={fields.serie1}
									onChange={(e) => setValue("serie1", e.target.value)}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Serie 2</FormLabel>
							<FormControl>
								<Input
									inputMode="numeric"
									placeholder="—"
									value={fields.serie2}
									onChange={(e) => setValue("serie2", e.target.value)}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Serie 3</FormLabel>
							<FormControl>
								<Input
									inputMode="numeric"
									placeholder="—"
									value={fields.serie3}
									onChange={(e) => setValue("serie3", e.target.value)}
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Serie 4</FormLabel>
							<FormControl>
								<Input
									inputMode="numeric"
									placeholder="—"
									value={fields.serie4}
									onChange={(e) => setValue("serie4", e.target.value)}
								/>
							</FormControl>
						</FormItem>
					</div>

					<div
						className="space-y-1 rounded-lg bg-inset p-3 text-sm text-secondary"
						aria-live="polite"
					>
						<p className="font-medium text-primary tabular-nums">
							Repeticiones totales: {totalReps}
						</p>
						<p className="text-xs text-secondary">
							{isDeloadPhase(fields.fase)
								? "Semana de descarga: mantén cargas ligeras."
								: atUpperTarget
									? "Objetivo alcanzado en todas las series: considera aumentar la carga."
									: upperTarget !== null
										? `Progresión doble: alcanza ${upperTarget} reps en todas las series antes de subir la carga.`
										: "Registra las repeticiones de cada serie."}
						</p>
					</div>

					<FormItem>
						<FormLabel>Notas técnicas y sensaciones</FormLabel>
						<FormControl>
							<Textarea
								value={fields.notas}
								onChange={(e) => setValue("notas", e.target.value)}
								placeholder="Sensaciones, técnica o ajustes…"
							/>
						</FormControl>
					</FormItem>

					<DialogFooter className="sticky bottom-0 -mx-6 mt-4 border-t border-border-weak bg-raised px-6 pt-3 pb-1">
						<Button type="button" variant="tertiary" onClick={close}>
							Cancelar
						</Button>
						<Button type="submit" disabled={!loaded} isLoading={saving}>
							Guardar
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
