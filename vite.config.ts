import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

// Three pages and relative addresses, so the build runs from any folder of a web server.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { rolldownOptions: { input: { home: resolve("index.html"), journey: resolve("journey/index.html"), leak: resolve("leak/index.html") } } },
  test: { environment: "jsdom", globals: true, setupFiles: "src/setup.ts", include: ["src/**/*.test.{ts,tsx}"] },
});
