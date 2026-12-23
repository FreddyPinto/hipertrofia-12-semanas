import React from "react";
import {
	useCreateLowerBExercise,
	useLowerBExercises,
	useUpdateLowerBExercise,
} from "../data";
import { ExerciseFormSheet } from "../components/ExerciseFormSheet";

const SUGGESTED_EXERCISES = [
	"Peso muerto rumano con mochila",
	"Sentadillas pistol asistidas",
	"Zancadas inversas",
	"Curl femoral deslizante",
	"Elevaciones de talón a una pierna",
	"Plancha abdominal",
];

export default function LowerBExerciseForm() {
	const exercises = useLowerBExercises();
	const create = useCreateLowerBExercise();
	const update = useUpdateLowerBExercise();

	return (
		<ExerciseFormSheet
			sessionKey="lowerB"
			exercises={exercises}
			create={create}
			update={update}
			suggestedExercises={SUGGESTED_EXERCISES}
		/>
	);
}
