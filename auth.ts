import type { AppUser, AuthClient, SessionClient, SessionState } from "./auth.d";
import { backend, isAmplifyBackendConfigured } from "./client/backend";
export type { AppUser, AuthClient, SessionClient, SessionState } from "./auth.d";

const LOCAL_USER: AppUser = {
  id: "local-dev-user",
  email: "local@hipertrofia.dev",
  emailVerified: true,
  name: "Modo Local",
};

function mapAmplifyUser(user: {
  id: string;
  email?: string | null;
  emailVerified?: boolean | null;
  name?: string | null;
}): AppUser {
  return {
    id: user.id,
    email: user.email ?? "",
    emailVerified: Boolean(user.emailVerified),
    name: user.name ?? undefined,
  };
}

export function auth(_c: unknown): AuthClient {
  return {
    user: () => (isAmplifyBackendConfigured() ? null : LOCAL_USER),
  };
}

export const session: SessionClient = {
  async get(): Promise<AppUser | null> {
    if (!isAmplifyBackendConfigured()) return LOCAL_USER;
    const { data, error } = await backend().auth.getSession();
    if (error || !data?.session?.user) return null;
    return mapAmplifyUser(data.session.user);
  },
  async state(): Promise<SessionState> {
    if (!isAmplifyBackendConfigured()) {
      return {
        user: LOCAL_USER,
        canSignIn: false,
      };
    }
    const { data, error } = await backend().auth.getSession();
    const user = !error && data?.session?.user ? mapAmplifyUser(data.session.user) : null;
    return {
      user,
      canSignIn: true,
    };
  },
};

export function signOut(): void {
  if (!isAmplifyBackendConfigured()) {
    console.info("[auth shim] signOut() llamado en modo local (sin autenticación real).");
    return;
  }
  void backend()
    .auth.signOut()
    .finally(() => {
      window.location.assign("/");
    });
}

export function signIn(_returnTo?: string): void {
  if (!isAmplifyBackendConfigured()) {
    console.info("[auth shim] signIn() llamado en modo local (sin autenticación real).");
    return;
  }
  window.location.assign("/");
}
