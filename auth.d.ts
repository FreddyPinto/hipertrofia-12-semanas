// PLATFORM-GENERATED · READ-ONLY. Types for the Glide `auth` helper; the
// platform injects the implementation at build. Import "./auth" in server.ts
// and "../auth" under client/** (one more "../" per directory deeper).
//
// Show the user in the UI:   const user = await session.get();   // client; null when signed out
// Use the user on the server: const user = auth(c).user();        // in a route; scope rows by user.id
// Extra sign-in prompt:       <button onClick={() => signIn()}>Sign in</button>   // optional-signin apps only; ProfileMenu already offers Sign in
// Sign out:                   <button onClick={signOut}>Sign out</button>
//
// Access levels and what never to build: the g3 "auth" skill.

/** The signed-in user. Match them by email to a row you already hold only when
 *  `emailVerified` is true, then key on `id`. `name` and `avatarUrl` (their
 *  profile photo) are optional; render their initial when the photo is absent. */
export interface AppUser {
	id: string;
	email: string;
	emailVerified: boolean;
	name?: string;
	avatarUrl?: string;
}

export interface AuthClient {
	/** The signed-in user, or null when the request has none. Never throws. */
	user(): AppUser | null;
}

/** One session read: the user, and whether a signed-out visitor may sign in here. */
export interface SessionState {
	user: AppUser | null;
	canSignIn: boolean;
}

export interface SessionClient {
	/** The signed-in user, or null when signed out or expired. Safe to call any time. */
	get(): Promise<AppUser | null>;
	/** The ProfileMenu's read: get() plus canSignIn. App code uses get(). */
	state(): Promise<SessionState>;
}

/** Server: pass the Hono context (`c`) inside a route handler. */
export function auth(c: any): AuthClient;

/** Client: the signed-in user. */
export const session: SessionClient;

/** Client: sign out. A full-page navigation, never a fetch. */
export function signOut(): void;

/** Client: start Glide sign-in and return to the current page, or to
 *  `returnTo` (an own-origin path). A full-page navigation, never a fetch.
 *  Only on an app whose access level is optional-signin. */
export function signIn(returnTo?: string): void;
