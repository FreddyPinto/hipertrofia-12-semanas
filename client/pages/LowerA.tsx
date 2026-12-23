import React from "react";
import { useLowerAExercisesState, useUpdateLowerAExercise } from "../data";
import { ExerciseDetailView } from "../components/ExerciseDetailView";

export default function LowerAPage() {
	const { data, isLoading } = useLowerAExercisesState();
	const updateExercise = useUpdateLowerAExercise();

	return (
		<ExerciseDetailView
			sessionKey="lowerA"
			exercises={data}
			isLoading={isLoading}
			updateExercise={updateExercise}
		/>
	);
}
