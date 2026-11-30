/**
 * Shapes of the data that the backend sends. The backend validates them against
 * the schemas in ../express-api/src/schemas.ts; keep the two in step.
 */

/** One news source. */
export interface Source {
  id: string;
  name: string;
  description?: string | null;
  // Absolute http(s) URL
  url: string;
}

/** One article. */
export interface Article {
  title: string;
  author?: string | null;
  description?: string | null;
  // Absolute http(s) URL, unique within a response
  url: string;
  // ISO 8601, starts with YYYY-MM-DD
  publishedAt: string;
}
