# Plan: #8 Mark Art Pieces as Favorites

Branch: `feature/8-mark-art-pieces-as-favorites` (from the up-to-date `main`; #7 was merged in PR #20)
Plan file: `docs/plans/8-mark-art-pieces-as-favorites.md`

## Context

Spotlight (`/`), Gallery (`/art-pieces`) and Details (`/art-pieces/:slug`) exist, but users cannot mark pieces as favorites yet. This issue adds one reusable `FavoriteButton` (heart icon) shown on all three views, stores the favorite status in `App` state keyed by `slug` (fetched pieces stay untouched), and highlights favorite pieces visually. It prepares the Favorites page (#9).

Existing pieces this reuses:

- `src/App.tsx` owns `Routes` and shared state; the favorites state and toggle handler go there and are passed down via props.
- `src/styles.css` already has `.favorite-button` (absolute, top-right of `.art-piece`, which is `position: relative`) and `.favorite-button[aria-pressed="true"]` (pink). Only small additions are needed (see below).
- `App.test.tsx` helpers (`pieces`, `stubFetchSuccess`, `renderApp`) are reused.

## Acceptance Criteria

1. The favorite button is displayed on each entry in the list view.
2. The favorite button is displayed on the details view.
3. The favorite button is displayed on the spotlight view.
4. Clicking the favorite button on a non-favorite piece saves it as a favorite and provides a visual indication (for example a changing color or icon).
5. Clicking the favorite button on a favorite piece removes it from the favorites and provides a visual indication.
6. Favorite art pieces are visually highlighted to clearly show their favorite status.

Tasks from the issue: create a new component for the favorite button; store the favorite status in a state.

## Design decisions (confirmed with you)

- **Icon**: Lucide's heart path inlined as an SVG in `FavoriteButton` (no new dependency). `fill="currentColor"` when favorite, `fill="none"` otherwise; color comes from the existing `aria-pressed` CSS. SVG is `aria-hidden`.
- **Accessibility / visual indication**: `<button type="button" className="favorite-button" aria-pressed={isFavorite} aria-label="Favorite">`. `aria-pressed` drives both the CSS state and the tests.
- **Highlight (AC 6)**: in addition to the filled heart, the piece's `<article>` gets an extra class `is-favorite` when it is a favorite, styled with a pink outline.
- **Gallery placement**: a `<button>` must not sit inside a `<Link>`, so in `ArtPieces` the button is a sibling of the `Link` inside the `<li>`; `.art-list li` gets `position: relative` so the button sits on the image's corner.
- **Details placement (positioning correction, added during implementation, confirmed with you)**: the existing CSS left the details image box full width and 14rem high (`.art-piece img`'s `height: 14rem` won over `.details img`'s `max-height: 32rem`), with the picture centred inside it by `object-fit: contain`. The button and the `is-favorite` outline therefore landed on the empty box, not the visible picture. Fix: in `ArtPieceDetails` the image and `FavoriteButton` are wrapped in `<div className="details-image">` (`position: relative; width: fit-content; max-width: 100%; margin: 0 auto`), and `.details img` becomes `width: auto; max-width: 100%; height: auto; max-height: 36rem` (no `object-fit`). The picture is at most 36rem high and stays centred; the image box now equals the visible picture.

## Tests

| #   | Test                                                                                                                                                      | File                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 4   | `FavoriteButton` with `isFavorite={false}` renders a button "Favorite" with `aria-pressed="false"`; clicking calls `onToggleFavorite` once.               | `src/components/FavoriteButton.test.tsx`  |
| 5   | `FavoriteButton` with `isFavorite={true}` has `aria-pressed="true"`; clicking calls `onToggleFavorite` once.                                              | `src/components/FavoriteButton.test.tsx`  |
| 1   | Every list item contains a "Favorite" button; clicking the one of the 2nd item calls `onToggleFavorite` with `"the-harvesters"`.                          | `src/components/ArtPieces.test.tsx`       |
| 6   | With `the-harvesters` marked favorite in `artPiecesInfo`, only its article has class `is-favorite` and only its button is `aria-pressed=true`.            | `src/components/ArtPieces.test.tsx`       |
| 2   | `ArtPieceDetails` shows a "Favorite" button; clicking calls `onToggleFavorite`.                                                                           | `src/components/ArtPieceDetails.test.tsx` |
| 6   | `ArtPieceDetails` with `isFavorite` has `is-favorite` on the article; without it, not.                                                                    | `src/components/ArtPieceDetails.test.tsx` |
| 3   | `Spotlight` shows a "Favorite" button; clicking calls `onToggleFavorite`.                                                                                 | `src/components/Spotlight.test.tsx`       |
| 6   | `Spotlight` with `isFavorite` has `is-favorite` on the article and a pressed button.                                                                      | `src/components/Spotlight.test.tsx`       |
| 6   | `ArtPiecePreview` with `isFavorite` has class `is-favorite`; without, not.                                                                                | `src/components/ArtPiecePreview.test.tsx` |
| 4,5 | `App` at `/art-pieces`: clicking the 2nd piece's button sets it `aria-pressed=true` (others stay false); clicking again sets it back to false.            | `src/App.test.tsx`                        |
| 4   | `App`: mark "The Harvesters" as favorite in the gallery, open its details page via the link → the details button is pressed (state shared across routes). | `src/App.test.tsx`                        |
| 3,4 | `App` at `/` (`Math.random` mocked): clicking the spotlight button marks it; navigating to the Gallery shows that piece's button pressed.                 | `src/App.test.tsx`                        |

Existing tests: only setup changes (same approach as #7) — pass the new required props (`isFavorite={false}`, `onToggleFavorite={vi.fn()}`, `artPiecesInfo={[]}`) in the existing renders of `Spotlight`, `ArtPieces`, `ArtPieceDetails` and `ArtPiecePreview` (the last one added during implementation, confirmed with you). No assertion is changed or removed. All existing tests must still pass.

## Files to change

- **`src/types.ts`**: add `export type ArtPieceInfo = { slug: string; isFavorite: boolean };` (comments come in #10).
- **`src/utils/isFavorite.ts`** (new) + **`isFavorite.test.ts`**: `isFavorite(artPiecesInfo, slug): boolean` → `artPiecesInfo.find(i => i.slug === slug)?.isFavorite ?? false`. Tests: unknown slug → false, favorite → true, info with `isFavorite: false` → false. Used by `App`, `ArtPieces`, `ArtPieceDetailsPage`.
- **`src/components/FavoriteButton.tsx`** (new): props `{ isFavorite: boolean; onToggleFavorite: () => void }`; button + inline heart SVG as described above.
- **`src/components/ArtPiecePreview.tsx`**: new prop `isFavorite: boolean`; article class `art-piece` + `is-favorite` when true.
- **`src/components/ArtPieces.tsx`**: new props `artPiecesInfo: ArtPieceInfo[]`, `onToggleFavorite: (slug: string) => void`; in each `<li>` render `Link > ArtPiecePreview` (with `isFavorite`) and, as sibling, `<FavoriteButton … onToggleFavorite={() => onToggleFavorite(piece.slug)} />`.
- **`src/components/Spotlight.tsx`**: new props `isFavorite`, `onToggleFavorite: () => void`; `FavoriteButton` inside the article; `is-favorite` class.
- **`src/components/ArtPieceDetails.tsx`**: new props `isFavorite`, `onToggleFavorite: () => void`; `FavoriteButton` inside the article, wrapped together with the image in `<div className="details-image">` (see "Details placement"); `is-favorite` class.
- **`src/components/ArtPieceDetailsPage.tsx`**: new props `artPiecesInfo`, `onToggleFavorite: (slug) => void`; passes `isFavorite(...)` and `() => onToggleFavorite(piece.slug)` down.
- **`src/App.tsx`**: `const [artPiecesInfo, setArtPiecesInfo] = useState<ArtPieceInfo[]>([])`; `handleToggleFavorite(slug)` — if an entry exists, flip `isFavorite` immutably (`map`), else append `{ slug, isFavorite: true }`. Pass state/handler to the three routes.
- **`src/styles.css`**: add `.art-list li { position: relative; }` and `.art-piece.is-favorite img { outline: 3px solid #d6336c; outline-offset: 2px; }`; add `.details-image` and change `.details img` as described in "Details placement".
- **Tests**: new `FavoriteButton.test.tsx`, `isFavorite.test.ts`; new tests plus setup updates in the files in the table above.

## Out of scope

- Favorites page and its nav link (#9), comments (#10), color palette (#11), persisting favorites in localStorage (#12).
- Favorites counter in the navigation and other ideas in `.github/templates/ideas/`.
- New dependencies (`lucide-react`), config changes, refactoring unrelated components.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000`: the spotlight shows a heart; clicking it fills it pink and outlines the image; go to Gallery → same piece shows as favorite; toggle another piece; open its details → status matches; click again → outline heart, no highlight.

## Open questions

None. Decisions taken (confirmed with you): inline SVG heart (no new dependency); favorites highlighted with a filled pink heart **and** an `is-favorite` outline on the art piece card.
