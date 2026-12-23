import { createClient } from "@aws-amplifygen3/backend-client-js";

export function isAmplifyBackendConfigured(): boolean {
  return Boolean(
    import.meta.env.AMPLIFY_BACKEND_URL &&
      import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  );
}

let client: ReturnType<typeof createClient<any>> | undefined;

export function backend() {
  if (!client) {
    const url = import.meta.env.AMPLIFY_BACKEND_URL;
    const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error(
        "El backend de Amplify Gen 3 no está configurado en esta compilación.",
      );
    }
    client = createClient(url, key, { auth: { locale: "es" } });
  }
  return client;
}
