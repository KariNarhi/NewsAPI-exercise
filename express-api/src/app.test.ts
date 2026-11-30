/** Tests of the HTTP interface, with News API replaced by a stubbed `fetch`. */

import request from "supertest";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { article, source } from "./testFixtures.js";

const fetchMock = vi.fn<typeof fetch>();
const app = createApp(loadConfig({ NEWS_API_KEY: "dummy" }));

/** Makes News API answer with this. */
const upstream = (data: unknown, status = 200) =>
  fetchMock.mockImplementation(async () => new Response(JSON.stringify(data), { status }));

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

test("serves the sources", async () => {
  upstream({ status: "ok", sources: [source] });

  const res = await request(app).get("/api/sources");

  expect(res.status).toBe(200);
  expect(res.body).toEqual({ sources: [source] });
});

test("serves the headlines of a source", async () => {
  upstream({ status: "ok", totalResults: 1, articles: [article] });

  const res = await request(app).get("/api/top-headlines?sources=abc&country=us");

  expect(res.body).toEqual({ articles: [article] });
  // Other parameters are not forwarded
  expect(fetchMock.mock.calls[0][0]).toBe(
    "https://newsapi.org/v2/top-headlines?sources=abc",
  );
});

test.each(["", "?sources=a&sources=b"])(
  "forwards no source for the query '%s'",
  async (query) => {
    upstream({ status: "error", message: "Required parameters are missing." }, 400);

    const res = await request(app).get(`/api/top-headlines${query}`);

    expect(fetchMock.mock.calls[0][0]).toBe("https://newsapi.org/v2/top-headlines");
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Required parameters are missing.");
  },
);

test.each([
  [401, "Your API key is invalid."],
  [429, "You have made too many requests."],
])("passes on News API's %i error", async (status, message) => {
  upstream({ status: "error", code: "x", message }, status);

  const res = await request(app).get("/api/sources");

  expect(res.status).toBe(status);
  expect(res.body).toEqual({ status: "error", message });
});

test("answers 502 for unusable data", async () => {
  upstream({});

  const res = await request(app).get("/api/sources");

  expect(res.status).toBe(502);
  expect(res.body).toEqual({
    status: "error",
    message: "The news service sent unexpected data.",
  });
});

test("allows the frontend's origin, also for errors", async () => {
  upstream({}, 500);

  const res = await request(app)
    .get("/api/sources")
    .set("Origin", "http://localhost:3000");

  expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
});

test("does not allow other origins", async () => {
  upstream({ sources: [] });

  const res = await request(app)
    .get("/api/sources")
    .set("Origin", "https://evil.example");

  expect(res.headers["access-control-allow-origin"]).toBeUndefined();
});

test("answers 404 for anything else", async () => {
  const res = await request(app).get("/api/everything");

  expect(res.status).toBe(404);
  expect(res.body.status).toBe("error");
  expect(fetchMock).not.toHaveBeenCalled();
});
