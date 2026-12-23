import React from "react";
import { useUpperAExercisesState, useUpdateUpperAExercise } from "../data";
import { ExerciseDetailView } from "../components/ExerciseDetailView";

export default function UpperAPage() {
	const { data, isLoading } = useUpperAExercisesState();
	const updateExercise = useUpdateUpperAExercise();

	return (
		<ExerciseDetailView
			sessionKey="upperA"
			exercises={data}
			isLoading={isLoading}
			updateExercise={updateExercise}
		/>
	);
}
