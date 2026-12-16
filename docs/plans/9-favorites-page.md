# Plan: #9 Favorites Page

Branch: `feature/9-favorites-page` (from the up-to-date `main`; #8 was merged in PR #21)
Plan file: `docs/plans/9-favorites-page.md`

## Context

Users can mark art pieces as favorites (#8), but there is no place to see them all. This issue adds a Favorites page on `/favorites`, reachable via a "Favorites" navigation link, that lists only the favorite pieces. It reuses the existing `ArtPieces` list (image, title, artist, `FavoriteButton`) instead of building a new list.

Existing pieces this reuses:

- `src/components/ArtPieces.tsx`: list of `Link > ArtPiecePreview` + `FavoriteButton` per piece; gets a `title` prop instead of the hardcoded "Gallery".
- `src/utils/isFavorite.ts`: `isFavorite(artPiecesInfo, slug)` filters the favorite pieces (the issue's hint).
- `src/App.tsx`: owns `artPiecesInfo` and `handleToggleFavorite`; passes them to the new route.
- `src/components/ArtPieceDetailsPage.tsx`: pattern for a small page component that derives its data from `pieces` + `artPiecesInfo`.
- `App.test.tsx` helpers (`pieces`, `stubFetchSuccess`, `renderApp`).

## Acceptance Criteria

1. A navigation link labeled "Favorites" is displayed.
2. Clicking "Favorites" shows the Favorites page on the route `/favorites`.
3. All **favorite** art pieces are displayed in a list format.
4. Each art piece's image, title and artist's name are displayed.
5. Each art piece has an active favorite button.

Task from the issue: reuse an existing component to display only the favorite art pieces.

## Design decisions (confirmed with you)

- **Heading**: `ArtPieces` gets a required `title: string` prop rendered as its `<h1>`; Gallery passes `"Gallery"`, Favorites passes `"Favorites"`.
- **Empty state**: when no piece is a favorite, the page shows `<h1>Favorites</h1>` and `<p>No favorites yet.</p>` instead of an empty list.
- **Page component**: new `FavoritesPage` (like `ArtPieceDetailsPage`) with props `pieces`, `artPiecesInfo`, `onToggleFavorite`; it filters `pieces.filter(p => isFavorite(artPiecesInfo, p.slug))` and renders either the empty message or `<ArtPieces title="Favorites" … />`. Unfavoriting a piece on this page removes it from the list right away (state lives in `App`).
- **Navigation**: third `NavLink to="/favorites"` labeled "Favorites" after "Gallery". The existing flex/gap nav styles handle three links; no CSS change expected.

## Tests

| AC  | Test                                                                                                                            | File                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1   | Displays a link "Favorites" with `href="/favorites"`.                                                                           | `src/components/Navigation.test.tsx`    |
| 1   | On `/favorites` only the Favorites link has class `active` / `aria-current="page"`.                                             | `src/components/Navigation.test.tsx`    |
| 1   | `App` on `/`, `/art-pieces`, `/favorites`, unknown route: the single navigation contains a "Favorites" link.                    | `src/App.test.tsx`                      |
| 2   | `App` on `/art-pieces`: clicking the "Favorites" link shows the heading "Favorites" (and not "Gallery").                        | `src/App.test.tsx`                      |
| 2   | `App` on `/favorites` does not show "Page not found".                                                                           | `src/App.test.tsx`                      |
| 3   | `FavoritesPage` with 3 pieces, 2 marked favorite: list has exactly 2 items, the non-favorite title is absent.                   | `src/components/FavoritesPage.test.tsx` |
| 3   | `FavoritesPage` with no favorites (and with an entry `isFavorite: false`): shows "No favorites yet." and no list.               | `src/components/FavoritesPage.test.tsx` |
| 3   | `App`: mark "The Harvesters" in the gallery, go to Favorites → list with only that piece; unmark it there → "No favorites yet." | `src/App.test.tsx`                      |
| 4   | `FavoritesPage`: each favorite shows its image (alt `"<title> by <artist>"`, `src`), title heading and artist name.             | `src/components/FavoritesPage.test.tsx` |
| 5   | `FavoritesPage`: each item's "Favorite" button has `aria-pressed="true"`; clicking one calls `onToggleFavorite` with its slug.  | `src/components/FavoritesPage.test.tsx` |
| —   | `ArtPieces` renders the given `title` as its heading.                                                                           | `src/components/ArtPieces.test.tsx`     |

Existing tests: only setup changes — pass `title="Gallery"` in the existing `ArtPieces` render helper. No assertion is changed or removed.

## Files to change

- **`src/components/Navigation.tsx`**: add `<NavLink to="/favorites">Favorites</NavLink>`.
- **`src/components/ArtPieces.tsx`**: new required prop `title: string`, rendered as `<h1>{title}</h1>`.
- **`src/components/FavoritesPage.tsx`** (new): typed props `{ pieces: ArtPiece[]; artPiecesInfo: ArtPieceInfo[]; onToggleFavorite: (slug: string) => void }`; filtering + empty message as described above.
- **`src/App.tsx`**: pass `title="Gallery"` to `ArtPieces`; add `<Route path="/favorites" element={<FavoritesPage pieces={data} artPiecesInfo={artPiecesInfo} onToggleFavorite={handleToggleFavorite} />} />`.
- **Tests**: new `src/components/FavoritesPage.test.tsx`; new tests in `Navigation.test.tsx`, `ArtPieces.test.tsx`, `App.test.tsx` as in the table.

## Out of scope

- Comments (#10), color palette (#11), persisting favorites in localStorage (#12).
- Favorites counter in the navigation and other ideas in `.github/templates/ideas/`.
- Sorting/filtering the favorites, new dependencies, config changes, refactoring unrelated components or styles.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000`: nav shows Spotlight / Gallery / Favorites; Favorites shows "No favorites yet."; mark two pieces in the Gallery → Favorites lists exactly those with pressed hearts; unmark one there → it disappears; Favorites link is highlighted on `/favorites`; reloading `/favorites` works (Vercel rewrite / dev server).

## Open questions

None. Decisions taken (confirmed with you): `title` prop on `ArtPieces`; "No favorites yet." message when the list is empty.
