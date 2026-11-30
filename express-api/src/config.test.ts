import { expect, test } from "vitest";
import { loadConfig } from "./config.js";

test("has defaults for everything but the key", () => {
  expect(loadConfig({ NEWS_API_KEY: "dummy" })).toEqual({
    apiKey: "dummy",
    port: 3001,
    host: "localhost",
    corsOrigins: ["http://localhost:3000", "http://localhost:4173"],
  });
});

test("reads the port, host and allowed origins", () => {
  const config = loadConfig({
    NEWS_API_KEY: " dummy ",
    PORT: "8080",
    HOST: "0.0.0.0",
    CORS_ORIGINS: "https://a.example/, https://b.example,",
  });

  expect(config).toEqual({
    apiKey: "dummy",
    port: 8080,
    host: "0.0.0.0",
    corsOrigins: ["https://a.example", "https://b.example"],
  });
});

test.each([
  ["no key", {}, "is not set"],
  ["a blank key", { NEWS_API_KEY: "  " }, "is not set"],
  ["an undecrypted key", { NEWS_API_KEY: "encrypted:abc" }, "could not be decrypted"],
  ["a key with a line break", { NEWS_API_KEY: "ab\ncd" }, "not allowed"],
  ["a bad port", { NEWS_API_KEY: "dummy", PORT: "http" }, "PORT"],
])("refuses %s", (_, env, message) => {
  expect(() => loadConfig(env)).toThrow(message);
});
