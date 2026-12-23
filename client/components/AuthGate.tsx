import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dumbbell } from "lucide-react";
import { backend, isAmplifyBackendConfigured } from "../backend";
import { Button } from "./Button";
import { Card } from "./Card";
import { Input } from "./Input";
import { Label } from "./Label";

type AuthMode = "signin" | "signup";

interface AuthErrorLike {
	code?: string;
	message?: string;
	status?: number;
}

function mapAuthError(error: AuthErrorLike): string {
	if (error.status === 0) {
		return "No se pudo conectar con el servidor. Inténtalo de nuevo en unos momentos.";
	}
	switch (error.code) {
		case "INVALID_EMAIL_OR_PASSWORD":
			return "Correo o contraseña incorrectos.";
		case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
			return "Ya existe una cuenta registrada con ese correo.";
		case "PASSWORD_TOO_SHORT":
			return "La contraseña debe tener al menos 8 caracteres.";
		case "EMAIL_NOT_VERIFIED":
			return "Confirma tu correo electrónico antes de iniciar sesión.";
		case "EMAIL_PASSWORD_SIGN_UP_DISABLED":
			return "El registro con correo y contraseña está desactivado.";
		case "EMAIL_PASSWORD_DISABLED":
			return "El inicio de sesión con correo y contraseña está desactivado.";
		default:
			return "No se pudo completar la operación. Verifica tus datos e inténtalo de nuevo.";
	}
}

export function AuthGate({ children }: { children: React.ReactNode }) {
	const configured = isAmplifyBackendConfigured();
	const queryClient = useQueryClient();

	const [checking, setChecking] = useState(configured);
	const [signedIn, setSignedIn] = useState(!configured);
	const [mode, setMode] = useState<AuthMode>("signin");
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [infoMessage, setInfoMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!configured) return;
		let active = true;
		backend()
			.auth.getSession()
			.then(({ data, error }) => {
				if (!active) return;
				if (!error && data?.session?.user) {
					setSignedIn(true);
				} else {
					setSignedIn(false);
				}
			})
			.catch(() => {
				if (active) setSignedIn(false);
			})
			.finally(() => {
				if (active) setChecking(false);
			});
		return () => {
			active = false;
		};
	}, [configured]);

	if (!configured) {
		return <>{children}</>;
	}

	if (checking) {
		return (
			<div className="flex min-h-dvh items-center justify-center bg-background px-4 py-12">
				<p className="text-sm text-secondary">Verificando sesión…</p>
			</div>
		);
	}

	if (signedIn) {
		return <>{children}</>;
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (submitting) return;
		setErrorMessage(null);
		setInfoMessage(null);
		setSubmitting(true);

		const trimmedEmail = email.trim();
		const trimmedName = name.trim();

		try {
			if (mode === "signin") {
				const { data, error } = await backend().auth.signIn.email({
					email: trimmedEmail,
					password,
				});
				if (error || !data?.session) {
					setErrorMessage(
						error
							? mapAuthError(error as AuthErrorLike)
							: "No se pudo iniciar sesión.",
					);
					return;
				}
				await queryClient.invalidateQueries();
				setSignedIn(true);
				return;
			}

			const { data, error } = await backend().auth.signUp.email({
				email: trimmedEmail,
				password,
				name: trimmedName || trimmedEmail.split("@")[0] || "Usuario",
				callbackURL: window.location.origin,
			});
			if (error) {
				setErrorMessage(mapAuthError(error as AuthErrorLike));
				return;
			}
			if (!data?.session) {
				setInfoMessage(
					"Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión.",
				);
				setMode("signin");
				setPassword("");
				return;
			}
			await queryClient.invalidateQueries();
			setSignedIn(true);
		} catch {
			setErrorMessage(
				"No se pudo conectar con el servidor. Inténtalo de nuevo en unos momentos.",
			);
		} finally {
			setSubmitting(false);
		}
	};

	const switchMode = (nextMode: AuthMode) => {
		setMode(nextMode);
		setErrorMessage(null);
		setInfoMessage(null);
	};

	return (
		<div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10 sm:px-6">
			<div className="w-full max-w-sm space-y-5">
				<div className="flex flex-col items-center gap-2 text-center">
					<span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
						<Dumbbell className="size-6" aria-hidden="true" />
					</span>
					<h1 className="text-xl font-semibold tracking-tight text-primary">
						Hipertrofia · 12 semanas
					</h1>
					<p className="text-sm text-secondary">
						{mode === "signin"
							? "Inicia sesión para ver y registrar tus entrenamientos."
							: "Crea tu cuenta personal para guardar tu progreso."}
					</p>
				</div>

				<Card className="space-y-4">
					<div className="grid grid-cols-2 gap-1 rounded-lg bg-inset p-1">
						<button
							type="button"
							onClick={() => switchMode("signin")}
							aria-pressed={mode === "signin"}
							className={`min-h-9 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
								mode === "signin"
									? "bg-raised text-primary shadow-sm"
									: "text-secondary hover:text-primary"
							}`}
						>
							Iniciar sesión
						</button>
						<button
							type="button"
							onClick={() => switchMode("signup")}
							aria-pressed={mode === "signup"}
							className={`min-h-9 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
								mode === "signup"
									? "bg-raised text-primary shadow-sm"
									: "text-secondary hover:text-primary"
							}`}
						>
							Crear cuenta
						</button>
					</div>

					{errorMessage ? (
						<div
							role="alert"
							className="rounded-lg bg-error-weak px-3 py-2 text-sm text-error-ink"
						>
							{errorMessage}
						</div>
					) : null}

					{infoMessage ? (
						<div
							role="status"
							className="rounded-lg bg-info-weak px-3 py-2 text-sm text-info-ink"
						>
							{infoMessage}
						</div>
					) : null}

					<form className="space-y-3.5" onSubmit={handleSubmit}>
						{mode === "signup" ? (
							<div className="space-y-1.5">
								<Label htmlFor="auth-name">Nombre</Label>
								<Input
									id="auth-name"
									type="text"
									autoComplete="name"
									placeholder="Tu nombre"
									value={name}
									onChange={(event) => setName(event.target.value)}
									required
								/>
							</div>
						) : null}

						<div className="space-y-1.5">
							<Label htmlFor="auth-email">Correo electrónico</Label>
							<Input
								id="auth-email"
								type="email"
								autoComplete="email"
								placeholder="tu@correo.com"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								required
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="auth-password">Contraseña</Label>
							<Input
								id="auth-password"
								type="password"
								autoComplete={
									mode === "signin" ? "current-password" : "new-password"
								}
								placeholder={
									mode === "signin" ? "Tu contraseña" : "Mínimo 8 caracteres"
								}
								minLength={mode === "signup" ? 8 : undefined}
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								required
							/>
						</div>

						<Button
							type="submit"
							variant="primary"
							className="mt-1 h-10 w-full"
							isLoading={submitting}
						>
							{mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
						</Button>
					</form>
				</Card>
			</div>
		</div>
	);
}
