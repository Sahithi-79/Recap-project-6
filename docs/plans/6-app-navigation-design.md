# Plan: #6 App Navigation Design

Branch: `feature/6-app-navigation-design` (created from the up-to-date `main`; #5 was merged in PR #18)
Plan file: `docs/plans/6-app-navigation-design.md`

## Context

Spotlight (`/`, #5) and Gallery (`/art-pieces`, #4) exist, but there are no in-app links between them, and an unknown URL renders an empty `<main>`. This issue adds a `Navigation` component with "Spotlight" and "Gallery" links, rendered **once** in `App` so it appears on every page, highlights the current page's link, and adds a "Page not found" catch-all route.

Existing pieces this reuses:

- `src/styles.css` already styles `nav` (fixed bar at the bottom; `main` has `padding-bottom: 5rem` for it), `nav a` and `nav a.active`. `NavLink` adds the `active` class (and `aria-current="page"`) automatically, so no CSS changes are needed.
- `src/App.tsx` already owns routing (`Routes` with `/` and `/art-pieces`), loading and error states.
- The `App.test.tsx` helpers (`pieces`, `stubFetch`, `stubFetchSuccess`, `renderApp` with a fresh SWR cache and `MemoryRouter`) are reused.

## Acceptance Criteria

1. A navigation link labeled "Spotlight" is displayed.
2. A navigation link labeled "Gallery" is displayed.
3. Clicking "Spotlight" shows the Spotlight page.
4. Clicking "Gallery" shows the Gallery page.
5. The link of the current page is visually highlighted.
6. Unknown URLs show a "Page not found" message.

Tasks from the issue: create a `Navigation` component that renders all navigation links; render it only once so it appears on all pages.

## Tests

| #   | Test                                                                                                                                          | File                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 1   | `Navigation` (in `MemoryRouter`) shows a link named "Spotlight" with `href="/"`.                                                              | `src/components/Navigation.test.tsx` |
| 2   | `Navigation` shows a link named "Gallery" with `href="/art-pieces"`.                                                                          | `src/components/Navigation.test.tsx` |
| 5   | At `/`: "Spotlight" has class `active` and `aria-current="page"`; "Gallery" has neither.                                                      | `src/components/Navigation.test.tsx` |
| 5   | At `/art-pieces`: "Gallery" is active; "Spotlight" is **not** (checks the `end` prop on `/`).                                                 | `src/components/Navigation.test.tsx` |
| 1–2 | `App` at `/`, `/art-pieces` and an unknown URL renders exactly one `navigation` landmark containing both links (rendered once, on all pages). | `src/App.test.tsx`                   |
| 3   | `App` starts at `/art-pieces`; clicking the "Spotlight" link (`userEvent`) shows the "Spotlight" heading and hides the gallery list.          | `src/App.test.tsx`                   |
| 4   | `App` starts at `/`; clicking the "Gallery" link shows the "Gallery" heading and the list of art pieces.                                      | `src/App.test.tsx`                   |
| 5   | `App`: after clicking "Gallery", that link has class `active` and "Spotlight" does not.                                                       | `src/App.test.tsx`                   |
| 6   | `App` at `/does-not-exist` shows "Page not found" and neither the Spotlight nor Gallery heading.                                              | `src/App.test.tsx`                   |
| 6   | `App` at `/` and `/art-pieces` does not show "Page not found".                                                                                | `src/App.test.tsx`                   |

All existing tests stay unchanged and must still pass.

## Files to change

- **`src/components/Navigation.tsx`** (new): no props. Renders `<nav aria-label="Main">` containing `<NavLink to="/" end>Spotlight</NavLink>` and `<NavLink to="/art-pieces">Gallery</NavLink>` (imported from `react-router`). The links are direct children of `<nav>`, **not** in a `<ul>`: the CSS lays out `nav` as flex over its `a` children, and existing `App` tests query `getByRole("list")` / `queryByRole("list")`, which a second list would break.
- **`src/App.tsx`**:
  - Import `Navigation` and render it once, after `<main>`, in a fragment. To keep it on every page, it is rendered in the loading and error states too (each early return becomes `<><main>…</main><Navigation /></>`, or the three states share one wrapper — whichever reads cleanest without changing behavior).
  - Add a catch-all route `<Route path="*" element={<h1>Page not found</h1>} />`.
- **`src/components/Navigation.test.tsx`** (new) and **`src/App.test.tsx`** (new tests only): the tests above.

## Out of scope

- Links or routes for Details (#7) and Favorites (#9+); "Art piece not found" for unknown slugs (#7).
- Favorites, comments, color palette, localStorage.
- CSS changes (existing `nav` / `.active` styles cover highlighting), icons, a header/layout component beyond `Navigation`.
- Refactoring the existing session test's `TestNavigation` helper to use the real links.
- New dependencies or config changes.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000/`: the bottom bar shows "Spotlight" (highlighted) and "Gallery"; clicking Gallery shows the gallery and highlights it; clicking Spotlight returns to the same spotlight piece; `/foo` shows "Page not found" with the nav still visible.

## Open questions

None. Decisions taken:

- `Navigation` is shown on every page, including the loading, error and "Page not found" states.
- "Page not found" is shown once the art pieces have loaded (the `Routes` render after loading, as today); during loading the loading message shows.
