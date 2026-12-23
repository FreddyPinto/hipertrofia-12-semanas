import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
	useCreateTrainingWeek,
	useTrainingWeeks,
	useUpdateTrainingWeek,
	type TrainingWeek,
} from "../data";
import { Button } from "../components/Button";
import { DatePicker } from "../components/DatePicker";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../components/Dialog";
import { FormControl, FormItem, FormLabel } from "../components/Form";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../components/Select";
import { Switch } from "../components/Switch";
import { Textarea } from "../components/Textarea";
import { toast } from "../components/Toast";
import { PHASES, SESSION_CONFIGS } from "../utils/training";

const DEFAULT_PHASE: string = PHASES[0];

export default function TrainingWeekForm() {
	const { id } = useParams();
	const navigate = useNavigate();
	const weeks = useTrainingWeeks();
	const create = useCreateTrainingWeek();
	const update = useUpdateTrainingWeek();
	const record = id ? weeks.find((week) => week.id === id) : undefined;

	const [fields, setFields] = useState<Omit<TrainingWeek, "id">>({
		semana: "",
		fase: DEFAULT_PHASE,
		fechaInicio: "",
		lunesUpperA: false,
		martesLowerA: false,
		juevesUpperB: false,
		viernesLowerB: false,
		observaciones: "",
	});
	const [loaded, setLoaded] = useState(!id);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (!id) {
			setLoaded(true);
			return;
		}
		if (record) {
			setFields({
				semana: record.semana ?? "",
				fase: record.fase?.trim() ? record.fase : DEFAULT_PHASE,
				fechaInicio: record.fechaInicio ?? "",
				lunesUpperA: record.lunesUpperA ?? false,
				martesLowerA: record.martesLowerA ?? false,
				juevesUpperB: record.juevesUpperB ?? false,
				viernesLowerB: record.viernesLowerB ?? false,
				observaciones: record.observaciones ?? "",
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

	const close = () => navigate(id ? `/semanas/${id}` : "/");

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (saving) return;
		setSaving(true);
		try {
			if (id) {
				await update(id, fields);
				toast.success("Semana actualizada");
				navigate(`/semanas/${id}`);
			} else {
				const created = await create(fields);
				toast.success("Semana creada");
				navigate(`/semanas/${created.id}`);
			}
		} catch {
			toast.error("No se pudo guardar la semana");
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog sheet open onOpenChange={(open) => !open && close()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{id ? "Editar semana" : "Nueva semana"}</DialogTitle>
				</DialogHeader>
				<form className="space-y-4" onSubmit={handleSubmit}>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<FormItem>
							<FormLabel>Semana</FormLabel>
							<FormControl>
								<Input
									value={fields.semana ?? ""}
									onChange={(e) =>
										setFields({ ...fields, semana: e.target.value })
									}
									placeholder="Semana 13"
								/>
							</FormControl>
						</FormItem>

						<FormItem>
							<FormLabel>Bloque / Fase</FormLabel>
							<FormControl>
								<Select
									value={fields.fase || DEFAULT_PHASE}
									onValueChange={(fase) => setFields({ ...fields, fase })}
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
						<FormLabel>Fecha de inicio</FormLabel>
						<FormControl>
							<DatePicker
								value={fields.fechaInicio ?? ""}
								onValueChange={(fechaInicio) =>
									setFields({ ...fields, fechaInicio })
								}
							/>
						</FormControl>
					</FormItem>

					<div className="space-y-2">
						<p className="text-sm font-medium text-primary">
							Sesiones completadas
						</p>
						<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
							{SESSION_CONFIGS.map((session) => {
								const switchId = `switch-${session.key}`;
								const checked = fields[session.doneKey] ?? false;
								return (
									<div
										key={session.key}
										className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2"
									>
										<Label
											htmlFor={switchId}
											className="min-w-0 flex-1 cursor-pointer truncate text-sm text-primary"
										>
											{session.title}
										</Label>
										<Switch
											id={switchId}
											checked={checked}
											onCheckedChange={(value) =>
												setFields({ ...fields, [session.doneKey]: value })
											}
										/>
									</div>
								);
							})}
						</div>
					</div>

					<FormItem>
						<FormLabel>Observaciones y ajustes semanales</FormLabel>
						<FormControl>
							<Textarea
								value={fields.observaciones ?? ""}
								onChange={(e) =>
									setFields({ ...fields, observaciones: e.target.value })
								}
								placeholder="Notas semanales, fatiga, progreso…"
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
