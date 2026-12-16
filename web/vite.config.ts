import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// AD-11: one host and port for the README, Playwright and every test.
// AD-10: Vitest runs unit and component tests plus the README test, never *.spec.ts.
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}", "e2e/readme.test.ts"],
    setupFiles: ["src/test/setup.ts"],
  },
});
