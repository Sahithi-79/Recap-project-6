# Plan: #12 Bonus - Persist Favorites and Comments in the Browser

Branch: `feature/12-bonus-persist-favorites-and-comments-in-the-browser` (from the up-to-date `main`, after fetching it; #11 was merged in PR #26)
Plan file: `docs/plans/12-bonus-persist-favorites-and-comments-in-the-browser.md`

## Context

Favorites and comments live only in `useState` in `App`, so a reload loses them. This bonus issue saves the user's own data (`ArtPieceInfo[]`: slug, isFavorite, comments) in `localStorage` and restores it on start. The art pieces themselves are still fetched from the API every time and are never stored.

What exists today:

- `src/App.tsx`: `const [artPiecesInfo, setArtPiecesInfo] = useState<ArtPieceInfo[]>([])`, updated by `handleToggleFavorite` and `handleAddComment`. All hooks sit before the loading/error early returns.
- `src/types.ts`: `ArtPieceInfo = { slug; isFavorite; comments: ArtPieceComment[] }`, with comment dates stored as ISO strings, so the value is plain JSON.
- `src/utils/`: small pure helpers with tests next to them (`isFavorite.ts`, `getRandomArtPiece.ts`).
- `src/App.test.tsx`: helpers `pieces`, `stubFetchSuccess`, `renderApp`, `addComment`, `openFromGallery`.

## Acceptance Criteria

1. All favorite flags and comments on art pieces are persisted across browser reloads.
2. Without any data in the local storage, the app still works.

Task from the issue: use `localStorage` to save the information on art pieces, including favorites and comments.

## Design (confirmed with you)

- **`src/utils/artPiecesInfoStorage.ts`** (new):
  - `ART_PIECES_INFO_KEY = "art-pieces-info"`.
  - `loadArtPiecesInfo(): ArtPieceInfo[]`:
    - Reads the key.
    - Returns `[]` when it is `null`, is not valid JSON, or is not an array.
    - Otherwise returns the parsed value, annotated as `ArtPieceInfo[]`.
  - `saveArtPiecesInfo(artPiecesInfo: ArtPieceInfo[])`: `localStorage.setItem(ART_PIECES_INFO_KEY, JSON.stringify(artPiecesInfo))`.
- **Unreadable data (your decision):** treat it like no saved data. The app starts with no favorites and comments, never crashes on load, and the next change overwrites the bad value.
- **`src/App.tsx`:**
  - `useState<ArtPieceInfo[]>(loadArtPiecesInfo)`, so the value is read once when the state is created.
  - `useEffect(() => saveArtPiecesInfo(artPiecesInfo), [artPiecesInfo])`, placed with the other hooks before the early returns.
  - The handlers don't change.
- **Test isolation:** `src/setupTests.ts` gets `afterEach(() => localStorage.clear())`. Otherwise favorites saved in one test would leak into the next, since jsdom keeps `localStorage` for a whole test file. This is test setup only.

## Tests

| AC  | Test                                                                                                                                                                                                       | File                                     |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | `saveArtPiecesInfo` writes the info as JSON under `"art-pieces-info"`; `loadArtPiecesInfo` returns the saved info (a favorite and a comment with its ISO date) unchanged.                                  | `src/utils/artPiecesInfoStorage.test.ts` |
| 1   | `App`: on `/art-pieces/the-harvesters` mark it as favorite and add a comment; unmount (`cleanup()`) and render the app again, as after a reload → the favorite button is pressed and the comment is shown. | `src/App.test.tsx`                       |
| 1   | `App`: with info saved in `localStorage` before the first render (The Harvesters favorite) → `/favorites` lists The Harvesters.                                                                            | `src/App.test.tsx`                       |
| 2   | `loadArtPiecesInfo` returns `[]` when nothing is saved.                                                                                                                                                    | `src/utils/artPiecesInfoStorage.test.ts` |
| 2   | `loadArtPiecesInfo` returns `[]` for invalid JSON and for a saved value that is not an array.                                                                                                              | `src/utils/artPiecesInfoStorage.test.ts` |
| 2   | `App` with empty `localStorage`: the gallery lists all pieces, no favorite button is pressed, `/favorites` shows "No favorites yet."                                                                       | `src/App.test.tsx`                       |
| 2   | `App` with invalid JSON in `localStorage`: the gallery still renders, and the next favorite click overwrites the bad value with valid JSON.                                                                | `src/App.test.tsx`                       |

Existing tests: unchanged. The only setup change is the `localStorage.clear()` in `src/setupTests.ts`.

## Files to change

- **`src/utils/artPiecesInfoStorage.ts`** (new): key, `loadArtPiecesInfo`, `saveArtPiecesInfo`.
- **`src/App.tsx`**: lazy initial state from `loadArtPiecesInfo`; a `useEffect` that saves on every change.
- **`src/setupTests.ts`**: `afterEach(() => localStorage.clear())`.
- **Tests**: new `src/utils/artPiecesInfoStorage.test.ts`; new tests in `src/App.test.tsx`.

## Out of scope

- Storing the fetched art pieces or the spotlight choice in `localStorage`.
- Syncing between tabs (`storage` event), clearing data from the UI, export and import, versioning or migration of the saved format.
- Validating each saved entry field by field (only "not JSON / not an array" is handled).
- The dark-mode idea, other bonus ideas, new dependencies, config changes, refactoring unrelated code.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`. Inside the sandbox, `format:check` can't read the sandbox placeholder files; if so, it is run again outside the sandbox.
2. `npm run dev`:
   - Mark two favorites, add a comment, reload → both are still there.
   - In DevTools, clear `art-pieces-info` and reload → the app works with no favorites.
   - Set the key to `not json` and reload → the app works with no favorites.

## Open questions

None.
