/**
 * The HTTP interface of the backend. Responses:
 *
 * - `GET /api/sources` -> `{ sources }`
 * - `GET /api/top-headlines?sources=<id>` -> `{ articles }`
 * - any failure -> an error status with `{ status: "error", message }`
 */

import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import type { Config } from "./config.js";
import { fetchSources, fetchTopHeadlines, NewsApiError } from "./newsApi.js";

/** Answers every failure in the same shape. Express passes rejections here. */
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  // Too late for a new answer; Express closes the connection
  if (res.headersSent) return next(error);

  if (error instanceof NewsApiError) {
    console.error(`News API request failed (${error.status}): ${error.message}`);
    res.status(error.status).json({ status: "error", message: error.message });
    return;
  }
  // A bug: log it, but tell the client nothing about it
  console.error(error);
  res.status(500).json({ status: "error", message: "" });
};

/**
 * Builds the Express app. Listening is left to server.ts, so that tests can
 * call the app directly.
 */
export const createApp = ({ apiKey, corsOrigins }: Config) => {
  const app = express();
  app.disable("x-powered-by");
  // The frontend is served from another origin, which must be listed
  app.use(cors({ origin: corsOrigins, methods: ["GET"] }));

  app.get("/api/sources", async (_req, res) => {
    res.json({ sources: await fetchSources(apiKey) });
  });

  app.get("/api/top-headlines", async (req, res) => {
    // Only this parameter is forwarded. A repeated one is not a string
    const { sources } = req.query;
    const source = typeof sources === "string" ? sources : undefined;
    res.json({ articles: await fetchTopHeadlines(apiKey, source) });
  });

  app.use((_req, res) => {
    res.status(404).json({ status: "error", message: "Not found." });
  });
  app.use(handleError);

  return app;
};
