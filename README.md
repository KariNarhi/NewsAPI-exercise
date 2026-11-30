# Simple News API App made with React

[Powered by News API](https://newsapi.org/).

#### Note: the API key found in commit history was an accidental commit and has now been regenerated, and thus making the old key invalid.

---

Browse news sources and read the top headlines of each one.

The project has two apps, installed and deployed separately:

- **Frontend** (repository root, `src/`): a React app that runs in the browser.
- **Backend** ([`express-api/`](express-api/README.md)): an Express server that holds the API key, calls News API and validates the data.

```
browser  ->  backend /api/...  ->  https://newsapi.org/v2/...
```

## Features

- Sources as a card grid, 12 per page
- Search by name or description, with pagination that follows the results
- Top headlines of a chosen source
- One-row pagination with first, previous, next and last buttons
- Responsive "Vice City" theme for phones, tablets and desktops
- Error messages with a "Try again" button, and a 10 second request timeout
- Validation of News API responses in the backend: invalid entries are skipped and reported in the server log
- The API key stays on the server, encrypted with Dotenvx

Built with [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [React Router](https://reactrouter.com/), [Bootstrap](https://getbootstrap.com/), [axios](https://axios-http.com/) in the frontend, and [Express](https://expressjs.com/), [Dotenvx](https://dotenvx.com/) and [Zod](https://zod.dev/) in the backend. Tested with [Vitest](https://vitest.dev/), [Testing Library](https://testing-library.com/) and [Playwright](https://playwright.dev/).

## Setup

Requires Node `^22.22.2`, `^24.15.0` or `>=26`, and a free or paid [News API](https://newsapi.org/) key.

1. Install both apps: `npm install` and `npm --prefix express-api install`
2. Save your key, encrypted: `cd express-api && npx dotenvx set NEWS_API_KEY "<your key>" && cd ..`. This creates `express-api/.env` and `express-api/.env.keys`, which stay local: both are gitignored. See the [backend's README](express-api/README.md).
3. `npm run start:all` and open [http://localhost:3000](http://localhost:3000).

`start:all` runs both servers in one terminal. To run them apart, use `npm run api:dev` and `npm start`.

The frontend expects the backend at `http://localhost:3001`. To change that, copy `.env.example` to `.env.local` and set `VITE_API_URL`.

## Scripts

Run these in the repository root. The backend's own scripts are listed in its [README](express-api/README.md#scripts).

| Command                     | What it does                                    |
| --------------------------- | ----------------------------------------------- |
| `npm run start:all`         | Frontend and backend development servers        |
| `npm start` / `npm run dev` | Frontend development server on port 3000        |
| `npm run api:dev`           | Backend development server on port 3001         |
| `npm run build`             | Type check, then production build into `build/` |
| `npm run preview`           | Serve the build on port 4173                    |
| `npm run typecheck`         | TypeScript check of the frontend                |
| `npm run lint`              | ESLint of the frontend                          |
| `npm test`                  | Frontend Vitest in watch mode                   |
| `npm run api:test`          | Backend Vitest in watch mode                    |
| `npm run test:ui`           | Vitest UI                                       |
| `npm run test:e2e`          | Playwright end-to-end tests                     |
| `npm run test:e2e:ui`       | Playwright UI mode                              |

## Testing

Neither Vitest nor Playwright checks types, so run `npm run typecheck` as well, in the root and in `express-api/`. No test needs an API key: News API and the backend are mocked.

### Unit and component tests (Vitest)

Test files sit next to the code in `src/` and `express-api/src/`; each app runs its own. In the frontend, each run prints results in the terminal and writes an HTML report to `.vitest/`; view it with `npx vite preview --outDir .vitest` and open the URL it prints.

`npm run test:ui` starts Vitest UI. Open the URL printed in the terminal, including its token.

### End-to-end tests (Playwright)

The tests in `e2e/` test the frontend against a mocked backend. They run in Chromium, Firefox and WebKit, including two emulated phones. Install the browsers once with `npx playwright install`. Results are listed in the terminal, and `npx playwright show-report` opens the HTML report.

## API key and deployment

Only the backend has the key, so it is not part of the browser code.

To deploy, host the output of `npm run build` (made with `VITE_API_URL` set to the backend's address) on any static host, and run the backend as described in its [README](express-api/README.md#deployment). The static host must serve `index.html` for unknown paths, such as `/headlines`.

Do not put secrets under `src/`, because the Vite servers can serve those files.

## Project layout

| Path              | Contents                              |
| ----------------- | ------------------------------------- |
| `src/`            | Frontend code and its Vitest tests    |
| `src/components/` | React components                      |
| `express-api/`    | Backend, a package of its own         |
| `e2e/`            | Playwright tests                      |
| `public/`         | Favicon and web app manifest          |
| `vite.config.ts`  | Dev server, build and Vitest settings |

The fonts of the theme are loaded from Google Fonts.

## License

[MIT](LICENSE)
