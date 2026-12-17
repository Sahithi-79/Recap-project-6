# Plan: #13 Bonus - Testing Components

Branch: `feature/13-bonus-testing-components` (from the up-to-date `main`, `06e8d9d`, which includes #12 / PR #27)
Plan file: `docs/plans/13-bonus-testing-components.md`

## Context

This bonus issue asks for automated tests of the core components. Every issue so far was built test-first, so most of this already exists:

- Every component in the issue's task list has a test file next to it: `Spotlight`, `ArtPiecePreview`, `ArtPieces`, `Navigation`, `ArtPieceDetails`.
- 113 tests pass.
- Coverage (`vitest run --coverage`, report in the scratchpad) is 99.74 % of lines and 97.64 % of branches. All components are at 100 %. The one gap is `App.tsx` line 76.

This issue closes the remaining gaps (chosen by you) so each task of the issue is fully covered at component level. It changes tests only, not application code.

Gaps found:

- `Spotlight.test.tsx`: the "Spotlight" heading is only tested through `App`, and there is no test that a non-favorite piece is _not_ highlighted.
- `ArtPieces.test.tsx`: titles, links, images and favorites are asserted, but not that each list item shows its own artist.
- `ArtPieceDetailsPage.tsx` has no test file of its own. The slug lookup, "Art piece not found", and passing that piece's favorite state, comments and colors are only covered through `App`.
- `App.tsx` line 76 (the `: info` branch in `handleAddComment`): adding a comment while another piece already has saved info, so that other entry must stay unchanged.

## Acceptance Criteria

1. Automated tests cover the core components, ensuring they render and function as expected.

Tasks from the issue:

- Spotlight: already tested; gaps added here.
- Art piece preview: already complete.
- List of art pieces: already tested; the artist gap is added here.
- Navigation: already complete; every link and its active state is tested.
- Art piece details: already tested; the details page wrapper is added here.

## Tests

All for AC 1. These test behaviour that already exists, so they are expected to pass as soon as they're written; there is no red step. To show each new test can fail, I'll briefly break the code it covers (for example, remove the heading or pass the wrong slug), see the test fail, and restore the code. Those temporary breaks are never kept.

| Test                                                                                                                                                                                                                                     | File                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Displays the heading "Spotlight".                                                                                                                                                                                                        | `src/components/Spotlight.test.tsx`           |
| Does not highlight a non-favorite spotlight piece (no `is-favorite` class, favorite button `aria-pressed="false"`).                                                                                                                      | `src/components/Spotlight.test.tsx`           |
| Each list item shows its own artist's name.                                                                                                                                                                                              | `src/components/ArtPieces.test.tsx`           |
| `ArtPieceDetailsPage` on `/art-pieces/the-harvesters` shows The Harvesters' title, year, genre and colors, and not the other pieces.                                                                                                     | `src/components/ArtPieceDetailsPage.test.tsx` |
| It shows that piece's favorite state and comments from `artPiecesInfo` (another piece's comments are not shown).                                                                                                                         | `src/components/ArtPieceDetailsPage.test.tsx` |
| Clicking the favorite button calls `onToggleFavorite("the-harvesters")`; submitting a comment calls `onAddComment("the-harvesters", text)`.                                                                                              | `src/components/ArtPieceDetailsPage.test.tsx` |
| An unknown slug shows "Art piece not found".                                                                                                                                                                                             | `src/components/ArtPieceDetailsPage.test.tsx` |
| `App`: with The Harvesters already a favorite, adding a comment on Wheat Field with Cypresses keeps The Harvesters' entry unchanged (still a favorite, no comments), checked through the details page or the saved `localStorage` value. | `src/App.test.tsx`                            |

The `ArtPieceDetailsPage` tests render it inside `MemoryRouter initialEntries={["/art-pieces/<slug>"]}` with a `<Routes><Route path="/art-pieces/:slug" … /></Routes>`, because it reads the slug with `useParams`.

Existing tests: unchanged.

## Files to change

- **`src/components/Spotlight.test.tsx`**: 2 new tests.
- **`src/components/ArtPieces.test.tsx`**: 1 new test.
- **`src/components/ArtPieceDetailsPage.test.tsx`** (new): 4 tests as listed.
- **`src/App.test.tsx`**: 1 new test.
- No application code changes. If a new test finds a real bug, I'll stop and ask before changing any code.

## Out of scope

- Changing application code or existing tests.
- End-to-end or browser tests (Playwright and similar), snapshot tests, visual regression tests.
- Coverage thresholds or config changes, new dependencies.
- Tests for `index.tsx`, `types.ts` or `setupTests.ts`.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check` (run outside the sandbox if the sandbox placeholder files make it fail), `npm run build`.
2. Coverage again (report in the scratchpad): `App.tsx` line 76 covered, all components still at 100 %.
3. For each new test, a temporary break shows that it fails.

## Open questions

None.
