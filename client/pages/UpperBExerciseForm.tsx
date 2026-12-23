import React from "react";
import {
	useCreateUpperBExercise,
	useUpdateUpperBExercise,
	useUpperBExercises,
} from "../data";
import { ExerciseFormSheet } from "../components/ExerciseFormSheet";

const SUGGESTED_EXERCISES = [
	"Flexiones lastradas con pies elevados",
	"Dominadas supinas (Chin-ups)",
	"Elevaciones laterales con banda",
	"Remo invertido (Inverted rows)",
	"Face pulls con banda elástica",
	"Flexiones diamante",
	"Curl de bíceps con mochila",
];

export default function UpperBExerciseForm() {
	const exercises = useUpperBExercises();
	const create = useCreateUpperBExercise();
	const update = useUpdateUpperBExercise();

	return (
		<ExerciseFormSheet
			sessionKey="upperB"
			exercises={exercises}
			create={create}
			update={update}
			suggestedExercises={SUGGESTED_EXERCISES}
		/>
	);
}
