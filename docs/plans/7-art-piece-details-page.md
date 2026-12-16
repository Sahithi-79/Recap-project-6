# Plan: #7 Art Piece Details Page

Branch: `feature/7-art-piece-details-page` (from the up-to-date `main`; #6 was merged in PR #19)
Plan file: `docs/plans/7-art-piece-details-page.md`

## Context

Spotlight (`/`), Gallery (`/art-pieces`), Navigation and "Page not found" exist. Pieces in the Gallery are not clickable yet, and there is no page that shows a piece's year and genre. This issue adds a dynamic route `/art-pieces/:slug` with a details component (image, title, artist, year, genre, back link), makes every Gallery piece link to it, and shows "Art piece not found" for an unknown slug.

Existing pieces this reuses:

- `src/App.tsx` fetches the pieces once with `useSWR` and owns `Routes`; the new route goes there and receives `data` via props.
- `src/styles.css` already has a `.details img` rule, so no CSS changes are needed.
- `Navigation`'s "Gallery" `NavLink` (no `end`) already highlights on `/art-pieces/:slug`.
- `App.test.tsx` helpers (`pieces`, `stubFetchSuccess`, `renderApp`) are reused.
- Image `alt` follows the existing pattern `` `${title} by ${artist}` `` (`ArtPiecePreview`, `Spotlight`).

## Acceptance Criteria

1. Clicking on an art piece from the list navigates to the detail page.
2. The details are available on the route `/art-pieces/:slug`, for example `/art-pieces/the-harvesters`.
3. The art piece's image is displayed.
4. The art piece's title is displayed.
5. The art piece's artist is displayed.
6. The art piece's year is displayed.
7. The art piece's genre is displayed.
8. A back button is displayed.
9. Clicking the back button navigates back to the list view.
10. An unknown `slug` shows an "Art piece not found" message instead of crashing.

Tasks from the issue: create a new component for displaying the art piece details; create a dynamic route that reads the `slug` from the URL with `useParams`.

## Tests

| #   | Test                                                                                                                                   | File                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 3   | Shows an image named "The Harvesters by Pieter Bruegel the Elder" with the given `src`.                                                | `src/components/ArtPieceDetails.test.tsx` |
| 4   | Shows a heading "The Harvesters".                                                                                                      | `src/components/ArtPieceDetails.test.tsx` |
| 5   | Shows the artist's name.                                                                                                               | `src/components/ArtPieceDetails.test.tsx` |
| 6   | Shows the year ("1565").                                                                                                               | `src/components/ArtPieceDetails.test.tsx` |
| 7   | Shows the genre.                                                                                                                       | `src/components/ArtPieceDetails.test.tsx` |
| 8   | Shows a link "Back to gallery" with `href="/art-pieces"` (rendered in `MemoryRouter`).                                                 | `src/components/ArtPieceDetails.test.tsx` |
| 1   | Each list item contains a link to `/art-pieces/<slug>` (checked for every piece).                                                      | `src/components/ArtPieces.test.tsx`       |
| 2   | `App` at `/art-pieces/the-harvesters` shows the heading "The Harvesters", its year and genre, and not the other piece / Gallery list.  | `src/App.test.tsx`                        |
| 1   | `App` at `/art-pieces`: clicking the link of "The Harvesters" (`userEvent`) shows its details page (year and genre visible, no list).  | `src/App.test.tsx`                        |
| 9   | `App` at `/art-pieces/the-harvesters`: clicking "Back to gallery" shows the "Gallery" heading and the full list.                       | `src/App.test.tsx`                        |
| 10  | `App` at `/art-pieces/does-not-exist` shows "Art piece not found", not "Page not found", and the navigation is still shown (no crash). | `src/App.test.tsx`                        |

Existing tests: only setup changes, as agreed — add `year`/`genre` to the `pieces` fixtures in `App.test.tsx`, `ArtPieces.test.tsx` and `src/utils/getRandomArtPiece.test.ts` (the last one added during implementation, confirmed with you), and wrap the `ArtPieces` renders in `MemoryRouter`. No assertion is changed or removed. All existing tests must still pass.

## Files to change

- **`src/types.ts`**: add `year: string` and `genre: string` to `ArtPiece` (the API returns `year` as a string).
- **`src/components/ArtPieceDetails.tsx`** (new): props `{ image, title, artist, year, genre }`. Renders `<article className="art-piece details">` with `<img alt="{title} by {artist}">`, `<h1>{title}</h1>`, artist, year, genre, and `<Link to="/art-pieces">← Back to gallery</Link>` (from `react-router`). Presentational, no data lookup.
- **`src/components/ArtPieceDetailsPage.tsx`** (new): props `{ pieces: ArtPiece[] }`. Reads `slug` with `useParams`, finds the piece; if none, renders `<h1>Art piece not found</h1>`; otherwise renders `ArtPieceDetails` with the piece's fields. (Keeps `useParams` out of the presentational component so it can be tested with plain props.)
- **`src/App.tsx`**: add `<Route path="/art-pieces/:slug" element={<ArtPieceDetailsPage pieces={data} />} />`.
- **`src/components/ArtPieces.tsx`**: wrap each `<ArtPiecePreview>` in `<Link to={`/art-pieces/${piece.slug}`}>` inside the `<li>`. `ArtPiecePreview` stays unchanged.
- **Tests**: new `ArtPieceDetails.test.tsx`; new tests plus the setup updates above in `ArtPieces.test.tsx` and `App.test.tsx`.

## Out of scope

- Favorite button (#8), Favorites page (#9), comments (#10), color palette (#11), localStorage (#12).
- Making the Spotlight piece clickable, previous/next navigation, artist page or other ideas in `.github/templates/ideas/`.
- CSS changes, new dependencies, config changes, refactoring existing components.
- A back link on the "Art piece not found" message (the Navigation is still available there).

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000/art-pieces`: click a piece → details with image, title, artist, year, genre and "Back to gallery"; "Gallery" in the nav is highlighted; clicking the back link returns to the list. Reloading `/art-pieces/the-harvesters` works; `/art-pieces/foo` shows "Art piece not found".

## Open questions

None. Decisions taken (confirmed with you):

- The back button is a `Link` to `/art-pieces` labeled "← Back to gallery" (always lands on the Gallery, also after a direct visit).
- Existing tests get setup-only updates (fixtures in `App.test.tsx`, `ArtPieces.test.tsx` and `getRandomArtPiece.test.ts` gain `year`/`genre`, `ArtPieces` renders wrapped in `MemoryRouter`).
- "Art piece not found" shows once the pieces have loaded (the loading message shows before, as for other routes).
