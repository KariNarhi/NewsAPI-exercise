/** Test data for the Vitest tests. */

import type { Article, Source } from "./schemas.js";

export const source: Source = {
  id: "source-1",
  name: "Source 1",
  description: "Description 1",
  url: "https://example.com/1",
};

export const article: Article = {
  title: "A headline",
  author: "An Author",
  description: "A summary",
  url: "https://example.com/article",
  publishedAt: "2026-01-02T03:04:05Z",
};
