import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { localApiPlugin } from "./local/api-plugin";

const hasAmplifyBackend = Boolean(process.env.AMPLIFY_BACKEND_URL);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    ...(hasAmplifyBackend ? [] : [localApiPlugin()]),
  ],
  define: {
    "import.meta.env.AMPLIFY_BACKEND_URL": JSON.stringify(
      process.env.AMPLIFY_BACKEND_URL ?? "",
    ),
    "import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY": JSON.stringify(
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "",
    ),
  },
  resolve: {
    alias: {
      "@glide/cn": path.resolve(__dirname, "local/cn.ts"),
    },
  },
  server: {
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
});
