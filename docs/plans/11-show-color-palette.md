# Plan: #11 Show Color Palette

Branch: `feature/11-show-color-palette` (from the up-to-date `main`, `addb397`, which includes #24 / PR #25)
Plan file: `docs/plans/11-show-color-palette.md`

## Context

The details page shows image, title, artist, year, genre, favorite button and comments. The API also returns `colors` for every art piece (e.g. `["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"]`, see `README.md`), but the app neither types nor shows them. This issue adds a color palette to the details page so users can find color inspiration.

What exists today:

- `src/types.ts`: `ArtPiece` has `slug, artist, name, imageSource, year, genre`, but no `colors`.
- `src/components/ArtPieceDetailsPage.tsx` finds the piece by slug and passes its fields to `src/components/ArtPieceDetails.tsx`.
- `src/styles.css` already has `.palette` (flex row, `gap: 0.5rem`, no list bullets) and `.palette li` (2.5rem circles with a thin border), so no CSS change is expected.
- `src/components/Comments.tsx`: pattern for a `<section aria-labelledby>` with an `h2` and a list.

## Acceptance Criteria

1. The art piece detail page displays a list of all colors used in the image.
2. Colors are displayed visually, for example in circles or squares.

Task from the issue: create a new component for displaying the color palette.

## Design (confirmed with you)

- **Type**: `ArtPiece` gets `colors: string[]` (the fetched data always has it). The fetched pieces are not changed.
- **`ColorPalette` component** (new), props `{ colors: string[] }`:
  - `<section aria-labelledby="color-palette-heading">` with `<h2 id="color-palette-heading">Color palette</h2>`.
  - `<ul className="palette" aria-labelledby="color-palette-heading">`, so the list is named "Color palette".
  - One `<li>` per color, in the API order, with `style={{ backgroundColor: color }}`, `aria-label={color}` and `title={color}`, so each circle has its hex code as accessible name and tooltip.
  - Key `${color}-${index}`, in case a color repeats.
- **Placement**: `ArtPieceDetails` gets a `colors: string[]` prop and renders `<ColorPalette>` after "Genre", before the comments panel. `ArtPieceDetailsPage` passes `piece.colors`.

## Tests

| AC  | Test                                                                                                                                                           | File                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | `ColorPalette` renders a list named "Color palette" (under a heading "Color palette") with one item per color, in the given order, each named by its hex code. | `src/components/ColorPalette.test.tsx`    |
| 1   | `ArtPieceDetails` renders the "Color palette" list with all colors it gets.                                                                                    | `src/components/ArtPieceDetails.test.tsx` |
| 1   | `App` on `/art-pieces/the-harvesters` shows the "Color palette" list with exactly The Harvesters' colors (not the other piece's).                              | `src/App.test.tsx`                        |
| 2   | `ColorPalette`: each item has its color as background (`toHaveStyle({ backgroundColor })`).                                                                    | `src/components/ColorPalette.test.tsx`    |
| 2   | With the real stylesheet loaded: each item is a `2.5rem` × `2.5rem` circle (`border-radius: 50%`) and the list is a row (`display: flex`).                     | `src/styles.test.tsx`                     |

Changes to existing tests (approved by you):

- **Fixtures (setup only):** the `ArtPiece` fixtures in `App.test.tsx`, `ArtPieces.test.tsx`, `FavoritesPage.test.tsx` and `getRandomArtPiece.test.ts` get a `colors` array. The `ArtPieceDetails` render helpers in `ArtPieceDetails.test.tsx` and `styles.test.tsx` pass `colors`.
- **Narrowed assertions (the spec changes):** in `App.test.tsx`, "displays the details of an art piece on the route /art-pieces/:slug" and "shows the details page when clicking an art piece in the gallery" assert `queryByRole("list")` is absent, to prove the gallery isn't shown. Each becomes: the only list on the page is the one named "Color palette". No other assertion is changed or removed.

## Files to change

- **`src/types.ts`**: `colors: string[]` on `ArtPiece`.
- **`src/components/ColorPalette.tsx`** (new): as described above.
- **`src/components/ArtPieceDetails.tsx`**: `colors` prop; render `<ColorPalette colors={colors} />` after "Genre".
- **`src/components/ArtPieceDetailsPage.tsx`**: pass `colors={piece.colors}`.
- **Tests**: new `ColorPalette.test.tsx`; new tests in `ArtPieceDetails.test.tsx`, `App.test.tsx`, `styles.test.tsx`; the fixture updates and the two narrowed assertions listed above.

## Out of scope

- Palette on the Spotlight, Gallery or Favorites pages.
- Copying colors, showing hex text next to the circles, color names, filtering or sorting by color, contrast or color analysis.
- Using `dimensions` or other unused API fields.
- New CSS beyond the existing `.palette` styles (unless a test shows they don't apply), new dependencies, config changes, refactoring unrelated components.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`. Inside the sandbox, `format:check` can't read the sandbox placeholder files; if so, Prettier is also run on the project files and you run `! npm run format:check`.
2. `npm run dev`, open a details page: a "Color palette" heading with a row of five colored circles below "Genre", each showing its hex code as a tooltip on hover; another piece shows its own colors; comments and favoriting work as before.

## Open questions

None.
