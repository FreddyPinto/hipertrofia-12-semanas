import React from "react";
import { BrowserRouter, Link, Route as RouterRoute, Routes as RouterRoutes } from "react-router-dom";
import { CalendarDaysIcon, DumbbellIcon } from "lucide-react";
import { Nav } from "./components/Nav";
import { Toaster } from "./components/Toast";
import { ProfileMenu } from "./components/ProfileMenu";
import { AuthGate } from "./components/AuthGate";
import Semanas from "./pages/Semanas";
import Rutinas from "./pages/Rutinas";
import Semana from "./pages/Semana";
import UpperA from "./pages/UpperA";
import LowerA from "./pages/LowerA";
import UpperB from "./pages/UpperB";
import LowerB from "./pages/LowerB";
import TrainingWeekForm from "./pages/TrainingWeekForm";
import UpperAExerciseForm from "./pages/UpperAExerciseForm";
import LowerAExerciseForm from "./pages/LowerAExerciseForm";
import UpperBExerciseForm from "./pages/UpperBExerciseForm";
import LowerBExerciseForm from "./pages/LowerBExerciseForm";

export default function App() {
	return (
		<BrowserRouter>
			<AuthGate>
			<Nav
				layout="top"
				items={[
					{ href: "/", label: "Semanas", icon: <CalendarDaysIcon /> },
					{ href: "/rutinas", label: "Rutinas", icon: <DumbbellIcon /> },
				]}
			/>
			<div data-slot="content" className="md:bg-sheet md:shadow-[var(--shadow-content)] md:rounded-content md:m-[var(--content-inset)] md:mt-[var(--content-inset-top)] md:min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem-var(--content-inset)-var(--content-inset-top))]">
				<main className="mx-auto w-full max-w-content space-y-4 px-4 pt-5 pb-24 sm:px-6 md:space-y-6 md:pt-6 md:pb-10 lg:px-8">
					<RouterRoutes>
						<RouterRoute path={"/"} element={<Semanas />} />
						<RouterRoute path={"/rutinas"} element={<Rutinas />} />
						<RouterRoute path={"/semanas/:id"} element={<Semana />} />
						<RouterRoute path={"/upper-a/:id"} element={<UpperA />} />
						<RouterRoute path={"/lower-a/:id"} element={<LowerA />} />
						<RouterRoute path={"/upper-b/:id"} element={<UpperB />} />
						<RouterRoute path={"/lower-b/:id"} element={<LowerB />} />
						<RouterRoute path={"/semanas/new"} element={<Semanas />} />
						<RouterRoute path={"/semanas/:id/edit"} element={<Semana />} />
						<RouterRoute path={"/upper-a/new"} element={<Rutinas />} />
						<RouterRoute path={"/upper-a/:id/edit"} element={<UpperA />} />
						<RouterRoute path={"/lower-a/new"} element={<Rutinas />} />
						<RouterRoute path={"/lower-a/:id/edit"} element={<LowerA />} />
						<RouterRoute path={"/upper-b/new"} element={<Rutinas />} />
						<RouterRoute path={"/upper-b/:id/edit"} element={<UpperB />} />
						<RouterRoute path={"/lower-b/new"} element={<Rutinas />} />
						<RouterRoute path={"/lower-b/:id/edit"} element={<LowerB />} />
						<RouterRoute path="*" element={<p className="py-16 text-center text-sm text-secondary">Esta página no existe. <Link className="text-accent-ink underline" to="/">Volver al inicio</Link></p>} />
					</RouterRoutes>
				</main>
			</div>
			<RouterRoutes>
				<RouterRoute path={"/semanas/new"} element={<TrainingWeekForm />} />
				<RouterRoute path={"/semanas/:id/edit"} element={<TrainingWeekForm />} />
				<RouterRoute path={"/upper-a/new"} element={<UpperAExerciseForm />} />
				<RouterRoute path={"/upper-a/:id/edit"} element={<UpperAExerciseForm />} />
				<RouterRoute path={"/lower-a/new"} element={<LowerAExerciseForm />} />
				<RouterRoute path={"/lower-a/:id/edit"} element={<LowerAExerciseForm />} />
				<RouterRoute path={"/upper-b/new"} element={<UpperBExerciseForm />} />
				<RouterRoute path={"/upper-b/:id/edit"} element={<UpperBExerciseForm />} />
				<RouterRoute path={"/lower-b/new"} element={<LowerBExerciseForm />} />
				<RouterRoute path={"/lower-b/:id/edit"} element={<LowerBExerciseForm />} />
				<RouterRoute path="*" element={null} />
			</RouterRoutes>
			<Toaster position="top-center" />
			<ProfileMenu />
			</AuthGate>
		</BrowserRouter>
	);
}
// build_app 76a1ae4c
