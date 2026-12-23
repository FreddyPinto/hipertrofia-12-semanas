import React from "react";
import { useUpperBExercisesState, useUpdateUpperBExercise } from "../data";
import { ExerciseDetailView } from "../components/ExerciseDetailView";

export default function UpperBPage() {
	const { data, isLoading } = useUpperBExercisesState();
	const updateExercise = useUpdateUpperBExercise();

	return (
		<ExerciseDetailView
			sessionKey="upperB"
			exercises={data}
			isLoading={isLoading}
			updateExercise={updateExercise}
		/>
	);
}
