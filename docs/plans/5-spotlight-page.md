# Plan: #5 Spotlight Page

Branch: `feature/5-spotlight-page` (created from the up-to-date `main`; #4 was merged in PR #17)
Plan file: `docs/plans/5-spotlight-page.md`

## Context

The Gallery page (#4) is merged: `App.tsx` fetches the art pieces once with SWR and renders `/art-pieces`. The route `/` renders nothing yet. This issue makes `/` the homepage: it shows one randomly chosen art piece (its image and artist name) as a spotlight.

The spotlight piece is chosen **once per app session**. It stays the same on re-renders, and also when the user navigates away from `/` and back. That is why `App` owns the selection in its state, not `Spotlight`: `Spotlight` unmounts when the route changes, and `App` does not. This also fits the CLAUDE.md rule that `App` owns all shared state.

Existing pieces this reuses:

- `App.tsx` already fetches `data: ArtPiece[]` and handles the loading and error states. The spotlight just gets a new `<Route path="/">`.
- `ArtPiece` in `src/types.ts` already has `slug`, `imageSource`, `artist` and `name`, so no type changes are needed.
- `ArtPiecePreview` (`src/components/ArtPiecePreview.tsx`) sets the pattern for presentational props (`image`, `title`, `artist`) and for the alt text `"<title> by <artist>"`.
- The test helpers in `src/App.test.tsx` (`pieces`, `stubFetchSuccess`, `renderApp`, `SWRConfig` with a fresh cache) are reused for the route and session tests.

## Acceptance Criteria

1. One art piece is randomly selected as a spotlight feature.
2. The image of the selected art piece is displayed.
3. The artist's name for the spotlighted art piece is displayed.
4. The spotlight is available on the route `/`.

## Tests

The tests use fixed test data (2–3 `ArtPiece` objects in each file). Randomness is controlled with `vi.spyOn(Math, "random").mockReturnValue(...)` (or `mockReturnValueOnce`), and `afterEach` calls `vi.restoreAllMocks()`.

| #   | Test                                                                                                                                                                                                                                                                                                                                                               | File                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| 1   | `getRandomArtPiece` returns the first piece when `Math.random` gives `0`, and the last piece when it gives `0.999`.                                                                                                                                                                                                                                                | `src/utils/getRandomArtPiece.test.ts` |
| 1   | `getRandomArtPiece` returns the piece at index `Math.floor(random * length)`, for example the middle one when `random` is `0.5` and there are 3 pieces.                                                                                                                                                                                                            | `src/utils/getRandomArtPiece.test.ts` |
| 1   | `App` keeps the spotlight for the session: `Math.random` returns `0` the first time and `0.999` after that. Render at `/` and the first piece is shown. Navigate to `/art-pieces` and back to `/` (using a small test-only component that calls `useNavigate`, inside the same `MemoryRouter`). The first piece is still shown, and `Math.random` was called once. | `src/App.test.tsx`                    |
| 2   | `Spotlight` renders an `img` with `src` = `image` and alt text `"<title> by <artist>"`.                                                                                                                                                                                                                                                                            | `src/components/Spotlight.test.tsx`   |
| 3   | `Spotlight` shows the artist's name.                                                                                                                                                                                                                                                                                                                               | `src/components/Spotlight.test.tsx`   |
| 2–3 | `App` at `/` with `Math.random` mocked shows the image and artist of the selected piece, and not the artist of a piece that was not selected.                                                                                                                                                                                                                      | `src/App.test.tsx`                    |
| 4   | `App` at `MemoryRouter initialEntries={["/"]}` with `fetch` stubbed shows the spotlight (heading "Spotlight").                                                                                                                                                                                                                                                     | `src/App.test.tsx`                    |
| 4   | `App` at `/art-pieces` does not show the spotlight heading (the spotlight is bound to `/` only).                                                                                                                                                                                                                                                                   | `src/App.test.tsx`                    |

The existing `App` test "does not display the gallery list on the route /" stays as it is and should still pass.

## Files to change

- **`src/utils/getRandomArtPiece.ts`** (new): `export default function getRandomArtPiece(pieces: ArtPiece[]): ArtPiece` returns `pieces[Math.floor(Math.random() * pieces.length)]`, following the MDN `getRandomInt` example the issue links to. It is a pure function, so it can be tested on its own.
- **`src/App.tsx`**:
  - New state `const [spotlightSlug, setSpotlightSlug] = useState<string>()`. It stores the selected slug, not the object, so a refetch that returns new objects does not change the selection.
  - Once `data` is available, pick only if no piece is selected yet (or if the selected slug is no longer in `data`): `if (data && !data.some((piece) => piece.slug === spotlightSlug)) setSpotlightSlug(getRandomArtPiece(data).slug);`. This runs during render, after the loading and error early returns. React's documented "adjust state during render" pattern re-renders right away, before anything is painted. After that the condition is false, so the piece never changes again for the session.
  - `const spotlightPiece = data.find((piece) => piece.slug === spotlightSlug)`.
  - New route: `<Route path="/" element={spotlightPiece && <Spotlight image={spotlightPiece.imageSource} title={spotlightPiece.name} artist={spotlightPiece.artist} />} />`, next to the existing `/art-pieces` route.
- **`src/components/Spotlight.tsx`** (new): presentational only, no state and no randomness. Props `{ image: string; title: string; artist: string }`. It renders `<h1>Spotlight</h1>` and an `<article className="spotlight">` with `<img src={image} alt={`${title} by ${artist}`} />` and `<p>{artist}</p>`.
- **`src/components/Spotlight.test.tsx`, `src/utils/getRandomArtPiece.test.ts`** (new), **`src/App.test.tsx`** (adds the route and session tests): the tests above.

## Out of scope

- `Navigation`/`NavLink`, the active link and "Page not found" (#6). The session test navigates with a test-only `useNavigate` helper, not with app navigation.
- Linking the spotlight to the details page (#7).
- The favorite button on the spotlight (#8 and later), comments, color palette.
- Keeping the selection across page reloads (localStorage, #12). A reload starts a new session and picks a new piece.
- A "new random piece" button, or any styling beyond what is needed.
- Empty-list handling: the API is assumed to return a non-empty list.
- New dependencies or config changes.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. Run `npm run dev` and open `http://localhost:3000/`: after the loading message, one art piece's image and artist name appear. A full reload picks a new piece. There are no in-app links until `Navigation` (#6), so keeping the piece across route changes is checked by the `App` session test, and again by hand once #6 adds links. `/art-pieces` still shows the gallery.

## Open questions

None. Decisions so far:

- The API returns a non-empty list, so there is no empty-list handling.
- The spotlight piece is selected once per app session and stored in `App` state, so it survives `Spotlight` unmounting and mounting again. It is not kept across reloads.
