/** Tests of the requests sent to News API and of response validation. */

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchSources, fetchTopHeadlines, UNEXPECTED_DATA } from "./newsApi.js";
import { article, source } from "./testFixtures.js";

const fetchMock = vi.fn<typeof fetch>();

/** Makes the next requests resolve with this body. */
const respond = (data: unknown, status = 200) =>
  fetchMock.mockImplementation(
    async () =>
      new Response(typeof data === "string" ? data : JSON.stringify(data), { status }),
  );

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  // Keep the output quiet, and let tests check the warning
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

test("sends the key as a header, with a timeout", async () => {
  respond({ sources: [], articles: [] });

  await fetchSources("dummy");
  await fetchTopHeadlines("dummy", "abc&apiKey=x");
  await fetchTopHeadlines("dummy");

  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    "https://newsapi.org/v2/sources",
    "https://newsapi.org/v2/top-headlines?sources=abc%26apiKey%3Dx",
    "https://newsapi.org/v2/top-headlines",
  ]);
  const [, init] = fetchMock.mock.calls[0];
  expect(init?.headers).toMatchObject({ "X-Api-Key": "dummy" });
  expect(init?.signal).toBeInstanceOf(AbortSignal);
});

test.each([
  ["an HTML page", "<!DOCTYPE html>"],
  ["no body", ""],
  ["null", null],
  ["a missing list", { status: "ok" }],
  ["a list of the wrong type", { sources: "none" }],
  ["only invalid items", { sources: [{}, null] }],
])("rejects a response with %s", async (_, data) => {
  respond(data);

  await expect(fetchSources("dummy")).rejects.toMatchObject({
    status: 502,
    message: UNEXPECTED_DATA,
  });
});

test("rejects an error reported with status 200", async () => {
  respond({ status: "error", message: "Key disabled." });

  await expect(fetchSources("dummy")).rejects.toThrow("Key disabled.");
});

test("keeps the status and message of a News API error", async () => {
  respond({ status: "error", message: "Your API key is invalid." }, 401);

  await expect(fetchSources("dummy")).rejects.toMatchObject({
    status: 401,
    message: "Your API key is invalid.",
  });
});

test("keeps the status of an error without a message", async () => {
  respond("<h1>Bad gateway</h1>", 503);

  await expect(fetchSources("dummy")).rejects.toMatchObject({
    status: 503,
    message: "",
  });
});

test.each([
  ["a timeout", new DOMException("aborted", "TimeoutError"), 504, "The request timed out."],
  ["no connection", new TypeError("fetch failed"), 502, "The news service could not be reached."],
])("reports %s", async (_, error, status, message) => {
  fetchMock.mockRejectedValue(error);

  await expect(fetchSources("dummy")).rejects.toMatchObject({ status, message });
});

test("accepts an empty list", async () => {
  respond({ articles: [] });

  await expect(fetchTopHeadlines("dummy", "abc")).resolves.toEqual([]);
  expect(console.warn).not.toHaveBeenCalled();
});

test.each([
  ["no id", { id: undefined }],
  ["an empty name", { name: "" }],
  ["a script URL", { url: "javascript:alert(1)" }],
  ["a relative URL", { url: "/home" }],
  ["a numeric description", { description: 5 }],
])("skips a source with %s", async (_, change) => {
  respond({ sources: [source, { ...source, id: "bad", ...change }] });

  await expect(fetchSources("dummy")).resolves.toEqual([source]);
  expect(console.warn).toHaveBeenCalledWith("Skipped 1 invalid sources");
});

test.each([
  ["no title", { title: null }],
  ["no URL", { url: null }],
  ["a bad date", { publishedAt: "yesterday" }],
])("skips an article with %s", async (_, change) => {
  respond({
    articles: [article, { ...article, url: "https://example.com/bad", ...change }],
  });

  await expect(fetchTopHeadlines("dummy", "abc")).resolves.toEqual([article]);
});

test("allows a missing author and description", async () => {
  const { title, url, publishedAt } = article;
  const bare = { title, url, publishedAt, author: null };
  respond({ articles: [bare] });

  await expect(fetchTopHeadlines("dummy", "abc")).resolves.toEqual([bare]);
});

test("strips properties that the frontend does not use", async () => {
  respond({ sources: [{ ...source, category: "general" }] });

  await expect(fetchSources("dummy")).resolves.toEqual([source]);
});

test("drops duplicate sources and articles", async () => {
  respond({ sources: [source, source], articles: [article, article] });

  await expect(fetchSources("dummy")).resolves.toHaveLength(1);
  await expect(fetchTopHeadlines("dummy", "abc")).resolves.toHaveLength(1);
});
