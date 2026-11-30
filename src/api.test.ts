/** Tests of the requests sent to the backend and of reading its responses. */

import axios from "axios";
import { expect, test, vi, type Mock } from "vitest";
import {
  API_URL,
  fetchArticles,
  fetchSources,
  TIMEOUT_MS,
  UNEXPECTED_DATA,
} from "./api";
import { makeArticle, makeSources } from "./testFixtures";

vi.mock("axios");
const get = axios.get as Mock;

/** Makes the next requests resolve with this body. */
const respond = (data: unknown) => get.mockResolvedValue({ data });

test("requests the backend with a timeout", async () => {
  respond({ sources: [], articles: [] });

  await fetchSources();
  await fetchArticles("abc");

  expect(get).toHaveBeenNthCalledWith(1, `${API_URL}/api/sources`, {
    timeout: TIMEOUT_MS,
  });
  expect(get).toHaveBeenNthCalledWith(2, `${API_URL}/api/top-headlines`, {
    params: { sources: "abc" },
    timeout: TIMEOUT_MS,
  });
});

test("returns the lists of the responses", async () => {
  const sources = makeSources(2);
  const articles = [makeArticle()];
  respond({ sources, articles });

  await expect(fetchSources()).resolves.toEqual(sources);
  await expect(fetchArticles("abc")).resolves.toEqual(articles);
});

test.each([
  ["an HTML page", "<!DOCTYPE html>"],
  ["no body", null],
  ["a missing list", {}],
  ["a list of the wrong type", { sources: "none" }],
])("rejects a response with %s", async (_, data) => {
  respond(data);

  await expect(fetchSources()).rejects.toThrow(UNEXPECTED_DATA);
});
