/**
 * Access to News API. All requests to it go through this module, which adds the
 * API key and validates responses, so that only well-formed data is passed on.
 */

import type * as z from "zod/mini";
import { articleSchema, sourceSchema, type Article, type Source } from "./schemas.js";

/** Base URL of News API. */
export const NEWS_API_URL = "https://newsapi.org/v2";
/** Shorter than the frontend's 10 s, so that it gets this server's answer. */
export const UPSTREAM_TIMEOUT_MS = 9_000;
/** Message for a response that cannot be used. */
export const UNEXPECTED_DATA = "The news service sent unexpected data.";

/** A failure to be answered with this HTTP status and message. */
export class NewsApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "NewsApiError";
    this.status = status;
  }
}

/** Turns what `fetch` threw into an error with a message for the user. */
const connectionError = (error: unknown) =>
  (error as Error | undefined)?.name === "TimeoutError"
    ? new NewsApiError(504, "The request timed out.")
    : new NewsApiError(502, "The news service could not be reached.");

/**
 * Requests one News API endpoint.
 *
 * @returns The parsed body, still untrusted.
 * @throws NewsApiError. An error status of News API is kept, with its message.
 */
const request = async (path: string, apiKey: string): Promise<unknown> => {
  let res: Response;
  let body: string;
  try {
    res = await fetch(`${NEWS_API_URL}${path}`, {
      // A header, so that the key never shows up in a URL
      headers: { "X-Api-Key": apiKey, "User-Agent": "newsapi-exercise" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    // The timeout also covers reading the body
    body = await res.text();
  } catch (error) {
    throw connectionError(error);
  }

  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    data = undefined;
  }

  if (!res.ok) {
    // News API explains failures itself. Without a message the frontend
    // describes the status instead
    const message = (data as { message?: unknown } | null | undefined)?.message;
    throw new NewsApiError(res.status, typeof message === "string" ? message : "");
  }
  return data;
};

/**
 * Validates a list response and returns its usable items.
 *
 * @param data - Response body, not yet trusted.
 * @param field - Property of the body that holds the list.
 * @param schema - Zod schema that each item must match.
 * @param keyOf - Identity of an item, for removing duplicates.
 * @returns The valid, unique items. An empty list is a valid result.
 * @throws NewsApiError if the body reports an error, has no list, or has items
 * of which none are valid.
 */
const parseList = <Item>(
  data: unknown,
  field: string,
  schema: z.ZodMiniType<Item>,
  keyOf: (item: Item) => string,
): Item[] => {
  const unusable = () => new NewsApiError(502, UNEXPECTED_DATA);
  // The body may be anything, e.g. an HTML page
  const body = (data ?? {}) as Record<string, unknown>;
  // News API can describe an error in the body
  if (body.status === "error") {
    throw new NewsApiError(
      502,
      typeof body.message === "string" ? body.message : UNEXPECTED_DATA,
    );
  }

  const list = body[field];
  if (!Array.isArray(list)) throw unusable();

  // Keep the items that match the schema, drop the rest
  const valid = list.flatMap((item) => {
    const result = schema.safeParse(item);
    return result.success ? [result.data] : [];
  });
  if (list.length > 0 && valid.length === 0) throw unusable();
  if (valid.length < list.length) {
    console.warn(`Skipped ${list.length - valid.length} invalid ${field}`);
  }

  // A Map keeps one item per key. Duplicates would collide as React keys
  return [...new Map(valid.map((item) => [keyOf(item), item])).values()];
};

/**
 * Loads all news sources.
 *
 * @throws NewsApiError for a failed request or unusable data.
 */
export const fetchSources = async (apiKey: string): Promise<Source[]> => {
  const data = await request("/sources", apiKey);
  return parseList(data, "sources", sourceSchema, (source) => source.id);
};

/**
 * Loads the top headlines of one source.
 *
 * @param source - Source id. Without one the parameter is left out and News API
 * answers with an error.
 * @throws Same as `fetchSources`.
 */
export const fetchTopHeadlines = async (
  apiKey: string,
  source?: string,
): Promise<Article[]> => {
  // URLSearchParams encodes the value, so it cannot add other parameters
  const query = source === undefined ? "" : `?${new URLSearchParams({ sources: source })}`;
  const data = await request(`/top-headlines${query}`, apiKey);
  return parseList(data, "articles", articleSchema, (article) => article.url);
};
