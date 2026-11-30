// @vitest-environment node
// Plain Node: this file tests configuration, not the UI
import { expect, test } from "vitest";
import config from "./vite.config";

test("serves on port 3000 and builds into build/", () => {
  expect(config.server?.port).toBe(3000);
  expect(config.build?.outDir).toBe("build");
});

// The key belongs to the backend alone
test("has no proxy", () => {
  expect(config.server?.proxy).toBeUndefined();
});

test("leaves the backend's tests to the backend", () => {
  expect(config.test?.exclude).toContain("express-api/**");
});
