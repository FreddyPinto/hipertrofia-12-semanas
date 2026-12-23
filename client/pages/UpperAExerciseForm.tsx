import React from "react";
import {
	useCreateUpperAExercise,
	useUpdateUpperAExercise,
	useUpperAExercises,
} from "../data";
import { ExerciseFormSheet } from "../components/ExerciseFormSheet";

const SUGGESTED_EXERCISES = [
	"Flexiones lastradas o declinadas",
	"Dominadas (Pull-ups)",
	"Flexiones en pica (Pike push-ups)",
	"Remo invertido (Inverted rows)",
	"Curl de bíceps con mochila",
	"Extensiones de tríceps con banda",
];

export default function UpperAExerciseForm() {
	const exercises = useUpperAExercises();
	const create = useCreateUpperAExercise();
	const update = useUpdateUpperAExercise();

	return (
		<ExerciseFormSheet
			sessionKey="upperA"
			exercises={exercises}
			create={create}
			update={update}
			suggestedExercises={SUGGESTED_EXERCISES}
		/>
	);
}
