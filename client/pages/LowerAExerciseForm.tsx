import React from "react";
import {
	useCreateLowerAExercise,
	useLowerAExercises,
	useUpdateLowerAExercise,
} from "../data";
import { ExerciseFormSheet } from "../components/ExerciseFormSheet";

const SUGGESTED_EXERCISES = [
	"Sentadillas con mochila",
	"Sentadillas búlgaras",
	"Curl femoral deslizante",
	"Puente de glúteo a una pierna",
	"Elevaciones de talón a una pierna",
	"Crunch inverso",
];

export default function LowerAExerciseForm() {
	const exercises = useLowerAExercises();
	const create = useCreateLowerAExercise();
	const update = useUpdateLowerAExercise();

	return (
		<ExerciseFormSheet
			sessionKey="lowerA"
			exercises={exercises}
			create={create}
			update={update}
			suggestedExercises={SUGGESTED_EXERCISES}
		/>
	);
}
