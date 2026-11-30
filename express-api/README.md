# News API backend

An Express server written in TypeScript. It is the only part of the project that knows the [News API](https://newsapi.org/) key: it calls News API, validates the data and passes it on to the frontend. It is a package of its own, so that it can be deployed apart from the frontend.

## Setup

Requires Node `^22.22.2`, `^24.15.0` or `>=26`, and a [News API](https://newsapi.org/) key.

```sh
npm install
npx dotenvx set NEWS_API_KEY "<your key>"
npm run dev        # http://localhost:3001
```

[Dotenvx](https://dotenvx.com/) writes the key **encrypted** to `.env`, and the private key that decrypts it to `.env.keys`.

- Both files stay on your computer: they are gitignored. A fresh clone needs its own `set` command.
- Never share `.env.keys`.
- The `set` command ends up in your shell history; remove it from there if that matters.

A shell variable overrides the value in `.env`, e.g. `NEWS_API_KEY=dummy npm run dev` (News API then answers 401). Restart the server after changing a setting.

## Settings

| Variable       | Default                                       | Meaning                                            |
| -------------- | --------------------------------------------- | -------------------------------------------------- |
| `NEWS_API_KEY` | none, required                                | News API key                                       |
| `PORT`         | `3001`                                        | Port to listen on                                  |
| `HOST`         | `localhost`                                   | Address to listen on                               |
| `CORS_ORIGINS` | `http://localhost:3000,http://localhost:4173` | Comma separated origins of the frontend            |

Add an optional setting with `npx dotenvx set NAME value --plain`, or set it in the environment.

## Endpoints

| Request                             | Response       |
| ----------------------------------- | -------------- |
| `GET /api/sources`                  | `{ sources }`  |
| `GET /api/top-headlines?sources=id` | `{ articles }` |

A failure has the body `{ "status": "error", "message": "..." }`. An error status of News API (e.g. 401 or 429) is passed on with its message. Unusable data and an unreachable News API give 502, and no answer within 9 seconds gives 504. Invalid and duplicate items are left out of the lists; the server log says how many were invalid.

## Scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Run from source, restart on changes   |
| `npm run build`     | Compile into `dist/`                  |
| `npm start`         | Run the build                         |
| `npm run typecheck` | TypeScript check                      |
| `npm run lint`      | ESLint                                |
| `npm test`          | Vitest; needs no key and reads no env |

## Deployment

1. `npm ci`, `npm run build`, then `npm start` with `dist/`, `node_modules/` and `package.json`.
2. `.env` is not in the repository, so set `NEWS_API_KEY` in the host's secrets. Alternatively copy the encrypted `.env` to the host and set `DOTENV_PRIVATE_KEY` (its value is in `.env.keys`) in its secrets.
3. Set `HOST=0.0.0.0` if the host needs it, and `CORS_ORIGINS` to the address of the frontend.
4. Build the frontend with `VITE_API_URL` set to the address of this server.

Anyone who can reach the server can use it, and so use your key's quota. CORS only restricts web pages in browsers, not other programs. A public deployment should add rate limiting or access control.
