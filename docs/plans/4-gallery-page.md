# Plan: #4 Gallery Page

Branch: `feature/4-gallery-page`
Plan file: `docs/plans/4-gallery-page.md`

## Context

Setup issues 1–3 are merged; this is the first user story. `src/App.tsx` is still the starter placeholder and there are no components, types or tests yet. This issue adds the data layer every later page builds on (the `ArtPiece` type, the SWR `fetcher`, fetching once in `App`) and the Gallery page at `/art-pieces` that lists every art piece with its image, title and artist.

Existing pieces this reuses:

- `src/index.tsx` already wraps `App` in `BrowserRouter`, so `App` only renders `Routes`.
- `vite.config.ts` test block (jsdom, globals, `src/setupTests.ts` with jest-dom) and coverage config already pick up `src/**/*.test.{ts,tsx}`.
- `swr` and `react-router` are already dependencies; nothing new is installed.

## Acceptance Criteria

1. All art pieces are displayed in a list.
2. Each art piece's image is displayed.
3. Each art piece's title is displayed.
4. Each art piece's artist's name is displayed.
5. The list is available on the route `/art-pieces`.

## Tests

Test data: a small fixed array of 2–3 `ArtPiece` objects defined inside each test file (no real network).

| #   | Test                                                                                                                                        | File                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | `ArtPieces` renders one list (`role="list"`) with exactly as many list items as art pieces passed in.                                       | `src/components/ArtPieces.test.tsx`       |
| 1   | `ArtPieces` shows every piece's title (all names from the test data are in the document).                                                   | `src/components/ArtPieces.test.tsx`       |
| 2   | `ArtPiecePreview` renders an `img` with `src` = `imageSource` and an accessible alt text (`"<name> by <artist>"`).                          | `src/components/ArtPiecePreview.test.tsx` |
| 3   | `ArtPiecePreview` shows the title (`name`) as a heading.                                                                                    | `src/components/ArtPiecePreview.test.tsx` |
| 4   | `ArtPiecePreview` shows the artist's name.                                                                                                  | `src/components/ArtPiecePreview.test.tsx` |
| 5   | `App` at `MemoryRouter initialEntries={["/art-pieces"]}` with `fetch` stubbed (`vi.stubGlobal`, `ok: true`) shows the list with all pieces. | `src/App.test.tsx`                        |
| 5   | `App` at `/` does not show the gallery list (the list is bound to `/art-pieces` only).                                                      | `src/App.test.tsx`                        |
| –   | Task "loading state": while `fetch` is pending, `App` shows a loading message.                                                              | `src/App.test.tsx`                        |
| –   | Task "error state": when `fetch` resolves with `ok: false`, `App` shows an error message (fetcher throws, SWR reports the error).           | `src/App.test.tsx`                        |
| –   | `fetch` is called once with `https://example-apis.vercel.app/api/art`.                                                                      | `src/App.test.tsx`                        |

`App` tests render inside `<SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>` so the SWR cache does not leak between tests; `vi.unstubAllGlobals()` / `vi.restoreAllMocks()` in `afterEach`.

## Files to change

- **`src/types.ts`** (new): `export type ArtPiece = { slug: string; artist: string; name: string; imageSource: string; }` — only the properties used now (per the issue task).
- **`src/App.tsx`** (rewrite of the placeholder):
  - `const URL = "https://example-apis.vercel.app/api/art"`.
  - `async function fetcher(url: string): Promise<ArtPiece[]>`: `fetch`, `throw new Error(...)` if `!response.ok`, return `const data: ArtPiece[] = await response.json()`.
  - `const { data, error, isLoading } = useSWR<ArtPiece[]>(URL, fetcher)` — fetched once, here only.
  - `isLoading` → `<p>Loading art pieces…</p>`; `error` or no data → `<p>Failed to load art pieces.</p>`.
  - Otherwise `<Routes><Route path="/art-pieces" element={<ArtPieces pieces={data} />} /></Routes>` inside `<main>`. Keeps the `styles.css` import.
- **`src/components/ArtPieces.tsx`** (new): props `{ pieces: ArtPiece[] }`; renders `<h1>Gallery</h1>` and a `<ul>` with one `<li key={slug}>` per piece containing `ArtPiecePreview`.
- **`src/components/ArtPiecePreview.tsx`** (new): props `{ image: string; title: string; artist: string }`; renders `<img src={image} alt={`${title} by ${artist}`} />`, `<h2>{title}</h2>`, `<p>{artist}</p>`.
- **`src/components/ArtPieces.test.tsx`, `src/components/ArtPiecePreview.test.tsx`, `src/App.test.tsx`** (new): the tests above.
- **`src/styles.css`**: only if needed so images don't overflow (`img { max-width: 100%; height: auto; }`); no other styling.

## Out of scope

- Spotlight page at `/` (#5), `Navigation`, active link and "Page not found" (#6).
- Details page, links from previews to `/art-pieces/:slug`, "Art piece not found" (#7).
- Favorites, comments, `ArtPieceInfo` state, color palette (#8–#11), localStorage (#12).
- Typing `year`, `genre`, `colors`, `dimensions` (added by the issues that use them).
- Any new dependency or config change.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000/art-pieces`: loading message briefly, then the list of all art pieces with image, title and artist.

## Open questions

None.
