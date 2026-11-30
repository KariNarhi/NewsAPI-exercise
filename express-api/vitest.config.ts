import { defineConfig } from "vitest/config";

/**
 * Vitest settings of the backend. The file also keeps Vitest from picking up
 * the frontend's vite.config.ts in the parent directory.
 */
export default defineConfig({
  // Tests never load .env files, so they cannot see the real API key
  envDir: false,
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Stubs of `fetch` and mocks are undone between tests
    mockReset: true,
    unstubGlobals: true,
  },
});
