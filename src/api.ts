/**
 * Access to the backend (express-api/). All requests of the app go through this
 * module.
 *
 * Request path: browser -> backend `/api/*` -> News API. The backend holds the
 * API key and validates the data, so only the envelope is checked here.
 */

import axios from "axios";
import type { Article, Source } from "./types";

/**
 * Address of the backend, without a trailing slash. Set VITE_API_URL at build
 * time for a deployment. It ends up in the browser code, so it is not a secret.
 */
export const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");
/** How long a request may take before it fails. */
export const TIMEOUT_MS = 10_000;
/** Message for a response that cannot be used. */
export const UNEXPECTED_DATA = "The news service sent unexpected data.";

/**
 * Takes the list out of a response of the backend.
 *
 * @param data - Response body.
 * @param field - Property of the body that holds the list.
 * @throws Error if there is no list, e.g. because VITE_API_URL points to
 * something other than the backend.
 */
const readList = <Item>(data: unknown, field: string): Item[] => {
  // The body may be anything, e.g. an HTML page from a misconfigured host
  const list = ((data ?? {}) as Record<string, unknown>)[field];
  if (!Array.isArray(list)) throw new Error(UNEXPECTED_DATA);
  return list as Item[];
};

/**
 * Loads all news sources.
 *
 * @throws The axios error of a failed request, or Error for unusable data.
 * Turn either into text with `getErrorMessage`.
 */
export const fetchSources = async (): Promise<Source[]> => {
  const res = await axios.get(`${API_URL}/api/sources`, { timeout: TIMEOUT_MS });
  return readList(res.data, "sources");
};

/**
 * Loads the top headlines of one source.
 *
 * @param source - Source id. With null, axios leaves the parameter out and
 * the backend answers with News API's error.
 * @throws Same as `fetchSources`.
 */
export const fetchArticles = async (
  source: string | null,
): Promise<Article[]> => {
  const res = await axios.get(`${API_URL}/api/top-headlines`, {
    params: { sources: source },
    timeout: TIMEOUT_MS,
  });
  return readList(res.data, "articles");
};
