import React from "react";
import { useLowerBExercisesState, useUpdateLowerBExercise } from "../data";
import { ExerciseDetailView } from "../components/ExerciseDetailView";

export default function LowerBPage() {
	const { data, isLoading } = useLowerBExercisesState();
	const updateExercise = useUpdateLowerBExercise();

	return (
		<ExerciseDetailView
			sessionKey="lowerB"
			exercises={data}
			isLoading={isLoading}
			updateExercise={updateExercise}
		/>
	);
}
