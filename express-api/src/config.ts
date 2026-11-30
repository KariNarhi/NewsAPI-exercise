/**
 * Settings of the server, read from environment variables. `dotenvx run` fills
 * them from the encrypted .env before the server starts (see package.json).
 */

/** Validated settings. */
export interface Config {
  apiKey: string;
  port: number;
  host: string;
  // Origins whose pages may call this server from a browser
  corsOrigins: string[];
}

/** The frontend's dev and preview servers. */
const DEFAULT_ORIGINS = "http://localhost:3000,http://localhost:4173";

/**
 * Reads and checks the settings, so that a misconfigured server fails at start.
 *
 * Error messages never include the key.
 *
 * @param env - Environment variables, normally `process.env`.
 * @throws Error naming the setting that is missing or unusable.
 */
export const loadConfig = (env: NodeJS.ProcessEnv): Config => {
  const apiKey = env.NEWS_API_KEY?.trim();
  if (!apiKey) throw new Error("NEWS_API_KEY is not set. See README.md.");
  // Dotenvx leaves the value as it is when it has no private key for it
  if (apiKey.startsWith("encrypted:")) {
    throw new Error(
      "NEWS_API_KEY could not be decrypted. Provide .env.keys or DOTENV_PRIVATE_KEY.",
    );
  }
  // Anything else cannot be sent as a header
  if (!/^[\x21-\x7e]+$/.test(apiKey)) {
    throw new Error("NEWS_API_KEY contains characters that are not allowed.");
  }

  const port = Number(env.PORT || 3001);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("PORT must be a number from 0 to 65535.");
  }

  return {
    apiKey,
    port,
    // Only this computer by default, as anyone who reaches the server uses the key
    host: env.HOST || "localhost",
    // Comma separated. Browsers send origins without a trailing slash
    corsOrigins: (env.CORS_ORIGINS || DEFAULT_ORIGINS)
      .split(",")
      .map((origin) => origin.trim().replace(/\/+$/, ""))
      .filter(Boolean),
  };
};
