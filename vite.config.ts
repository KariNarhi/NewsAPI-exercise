/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Configuration of the dev server, the build and Vitest of the frontend. */
export default defineConfig({
  // JSX transform and fast refresh
  plugins: [react()],
  // The backend's default CORS_ORIGINS expects this port (and 4173 for preview)
  server: {
    port: 3000,
  },
  // `npm run build` output; listed in .gitignore
  build: {
    outDir: "build",
  },
  test: {
    // Settings of Vitest
    environment: "jsdom",
    exclude: [
      "**/node_modules/**",
      "**/.git/**",
      "e2e/**", // Playwright
      "express-api/**", // has its own tests and settings
    ],
    // Mocks start clean in every test
    mockReset: true,
    // Terminal output, plus an HTML report in .vitest/
    reporters: ["default", "html"],
    setupFiles: "./src/setupTests.ts",
  },
});
