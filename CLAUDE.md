# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Art gallery app (Recap Project 6): pages Spotlight (`/`), Gallery (`/art-pieces`), Details (`/art-pieces/:slug`) and Favorites (`/favorites`), plus favorites and comments per art piece. The work is split into GitHub issues whose text lives in `.github/templates/` (01–03 setup, 04–11 core stories, 12–13 bonus). Read the issue before starting; its acceptance criteria are the spec.

## Stack

- Vite 5 + React 19 + TypeScript (`strict`), React Router v8 (import from `react-router`, not `react-router-dom`), SWR for fetching.
- Vitest + React Testing Library + jsdom. Test config lives in the `test` block of `vite.config.ts` (`globals: true`, `setupFiles: ./src/setupTests.ts`). Do **not** add a `vitest.config.ts`: it would override that block and drop the jsdom/setup config.
- Prettier config in `.prettierrc.json` (double quotes, semicolons, trailing commas `es5`, LF).
- Data: `https://example-apis.vercel.app/api/art` returns an array of art pieces (`slug`, `artist`, `name`, `imageSource`, `year`, `genre`, `colors`, `dimensions`). See `README.md` for an example object.
- Deployed on Vercel; `vercel.json` rewrites all paths to `index.html` so client routes survive reloads.

## Commands

- `npm run dev` – dev server on port 3000
- `npm run build` / `npm run serve` – production build / preview
- `npm run check` – type-check (`tsc --noEmit`)
- `npm run test:run` – all tests once; `npx vitest run src/Foo.test.tsx` – one file; add `-t "name"` to filter by test name
- `npm run coverage` – tests with v8 coverage, writes `coverage/lcov.info`
- `npm run lint` – ESLint (`eslint.config.js`: `@eslint/js`, `typescript-eslint`, `sonarjs`)
- `npm run format` / `npm run format:check` – Prettier write / check

Before finishing a change, run `check`, `lint`, `test:run`, `format:check` and `build` (CI runs the same).

## Conventions

- Architecture: fetch the art pieces **once** in `App.tsx` with `useSWR` and pass them to pages via props. `App` renders the `Routes` and owns all shared state.
- Never mutate fetched art pieces. User data lives in separate state keyed by `slug`, e.g. `ArtPieceInfo = { slug, isFavorite, comments: ArtPieceComment[] }`. Comment dates are stored as ISO strings.
- Shared types go in `src/types.ts`. Type fetched data, state and all component props. The SWR `fetcher` throws on a non-`ok` response so SWR reports errors.
- `Navigation` (with `NavLink`, `end` on `/`) is rendered once in `App`. Unknown routes show "Page not found"; unknown slugs show "Art piece not found".
- Tests sit next to their component (`Component.test.tsx`). Wrap anything with `Link`/`NavLink` in `MemoryRouter`. Use `vi.fn()`; `test`/`expect`/`vi` are globals.
- Glob patterns for Vitest/Sonar must cover both `.ts` and `.tsx`.
- One feature branch and one pull request per issue.

## Off limits

- Never run `npm test` (it starts Vitest in watch mode and never exits). Use `npm run test:run`.
- Never change a test just to make it pass.
- Never lower a coverage threshold, disable a lint rule, or skip a check to make it green.
- Only do what the current issue asks for. No extra features, refactors or dependencies outside its scope.
- Never put secrets (e.g. `SONAR_TOKEN`) in files or prompts; they belong in GitHub secrets.
