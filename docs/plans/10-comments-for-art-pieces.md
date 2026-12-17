# Plan: #10 Comments for Art Pieces

Branch: `feature/10-comments-for-art-pieces` (from the up-to-date `main`; #9 was merged in PR #22)
Plan file: `docs/plans/10-comments-for-art-pieces.md`

## Context

Users can view and favorite art pieces, but cannot note their thoughts about one. This issue adds a "Comments" section with a comment form to the details page (`/art-pieces/:slug`). Comments are user data, so they are stored in the existing `ArtPieceInfo` state in `App` (keyed by `slug`), never on the fetched art pieces.

Existing pieces this reuses:

- `src/types.ts`: `ArtPieceInfo = { slug, isFavorite }` gets a `comments` list (issue hint, CLAUDE.md convention).
- `src/App.tsx`: owns `artPiecesInfo` and `handleToggleFavorite`; gets a sibling `handleAddComment`.
- `src/components/ArtPieceDetailsPage.tsx` / `ArtPieceDetails.tsx`: the details page that renders the new components.
- `src/styles.css`: already contains `.comments` (list, `li`, `time`) and `.comment-form` styles, so no CSS change is expected.
- `App.test.tsx` helpers (`pieces`, `stubFetchSuccess`, `renderApp`).

## Acceptance Criteria

1. The detail view includes a section labeled "Comments" displaying a list of comments for this art piece.
2. Each comment's text is displayed.
3. Each comment's date and time are displayed.
4. A form with a text field and a submit button is displayed.
5. Submitting the form adds the comment to the list of this art piece, and only to this art piece.
6. Empty comments cannot be submitted.

Tasks from the issue: create a `Comments` and a `CommentForm` component; type the comment (`ArtPieceComment = { text: string; date: string }`); extend the stored info per art piece with its comments.

## Design decisions (confirmed with you)

- **Empty state**: with no comments, the section shows the heading "Comments" and `<p>No comments yet.</p>` instead of an empty list.
- **Empty / whitespace comments**: the field has `required`, and `CommentForm` trims the text and does not call `onSubmitComment` when it is empty. The stored text is trimmed.
- **Section**: `<section aria-labelledby="comments-heading">` with `<h2 id="comments-heading">Comments</h2>`, so it is a region named "Comments". Each comment is an `<li>` with `<p>{text}</p>` and `<time dateTime={date}>{new Date(date).toLocaleString()}</time>`.
- **Form**: `<form className="comment-form">` with a labeled `<textarea name="comment">` ("Add a comment") and a submit button "Submit". Controlled: the text lives in `useState` and is set to `""` after a successful submit. (Changed from an uncontrolled `form.reset()` during implementation, confirmed with you: user-event keeps the old text after a jsdom reset.)
- **Dates**: created in `App` with `new Date().toISOString()` (CLAUDE.md: ISO strings).
- **State update** `handleAddComment(slug, text)`: if no entry for `slug`, append `{ slug, isFavorite: false, comments: [comment] }`; otherwise append the comment to that entry only (immutable `map`). `handleToggleFavorite` creates new entries with `comments: []`.
- Order: comments are shown in the order they were added (oldest first).

## Tests

| AC  | Test                                                                                                                                                                                                                            | File                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | `Comments` renders a region named "Comments" with a list containing one item per comment.                                                                                                                                       | `src/components/Comments.test.tsx`        |
| 1   | `Comments` with `[]` shows "No comments yet." and no list.                                                                                                                                                                      | `src/components/Comments.test.tsx`        |
| 1   | `ArtPieceDetails` renders the "Comments" region with the given comments.                                                                                                                                                        | `src/components/ArtPieceDetails.test.tsx` |
| 2   | `Comments` shows each comment's text.                                                                                                                                                                                           | `src/components/Comments.test.tsx`        |
| 3   | `Comments` shows `new Date(date).toLocaleString()` for a fixed ISO date, in a `<time>` with `dateTime` equal to the ISO string.                                                                                                 | `src/components/Comments.test.tsx`        |
| 4   | `CommentForm` renders a textbox "Add a comment" and a button "Submit".                                                                                                                                                          | `src/components/CommentForm.test.tsx`     |
| 4   | `ArtPieceDetails` renders the comment form.                                                                                                                                                                                     | `src/components/ArtPieceDetails.test.tsx` |
| 5   | `CommentForm`: typing "Lovely colors" and clicking "Submit" calls `onSubmitComment("Lovely colors")` once and clears the field.                                                                                                 | `src/components/CommentForm.test.tsx`     |
| 5   | `App` on `/art-pieces/the-harvesters`: submit a comment → it appears in the Comments list with a date; navigate to `/art-pieces/wheat-field-with-cypresses` → "No comments yet."; back to The Harvesters → comment still there. | `src/App.test.tsx`                        |
| 5   | `App`: favoriting a piece after commenting keeps its comments (and commenting keeps its favorite status).                                                                                                                       | `src/App.test.tsx`                        |
| 6   | `CommentForm`: clicking "Submit" with an empty field does not call `onSubmitComment`.                                                                                                                                           | `src/components/CommentForm.test.tsx`     |
| 6   | `CommentForm`: submitting only spaces does not call `onSubmitComment`; the textbox is `required`.                                                                                                                               | `src/components/CommentForm.test.tsx`     |
| 6   | `CommentForm`: " Nice " is submitted as "Nice".                                                                                                                                                                                 | `src/components/CommentForm.test.tsx`     |

Existing tests: only setup changes, no assertion is changed or removed:

- `ArtPieceDetails.test.tsx` render helper passes `comments` and `onSubmitComment`.
- `ArtPieceInfo` fixtures in `isFavorite.test.ts`, `ArtPieces.test.tsx`, `FavoritesPage.test.tsx` get `comments: []` (required by the type).

## Files to change

- **`src/types.ts`**: add `export type ArtPieceComment = { text: string; date: string }`; `ArtPieceInfo` gets `comments: ArtPieceComment[]`.
- **`src/components/Comments.tsx`** (new): props `{ comments: ArtPieceComment[] }`; section, heading, list or empty message as above.
- **`src/components/CommentForm.tsx`** (new): props `{ onSubmitComment: (text: string) => void }`; form with label, textarea, button; trim + empty check, reset.
- **`src/components/ArtPieceDetails.tsx`**: new props `comments: ArtPieceComment[]`, `onSubmitComment: (text: string) => void`; render `<Comments>` and `<CommentForm>` after genre, before the back link.
- **`src/components/ArtPieceDetailsPage.tsx`**: new prop `onAddComment: (slug: string, text: string) => void`; pass `comments={artPiecesInfo.find((info) => info.slug === piece.slug)?.comments ?? []}` and `onSubmitComment={(text) => onAddComment(piece.slug, text)}`.
- **`src/App.tsx`**: `handleToggleFavorite` new entries get `comments: []`; add `handleAddComment`; pass `onAddComment={handleAddComment}` to `ArtPieceDetailsPage`.
- **Tests**: new `Comments.test.tsx`, `CommentForm.test.tsx`; new tests in `ArtPieceDetails.test.tsx`, `App.test.tsx`; fixture setup updates listed above.

## Out of scope

- Color palette (#11), persisting comments/favorites in localStorage (#12), extra component tests (#13).
- Deleting or editing comments, comment authors, sorting comments, comment counts (ideas in `.github/templates/ideas/`).
- New dependencies, config changes, CSS changes beyond what is strictly needed, refactoring unrelated components.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass.
2. `npm run dev`, open `http://localhost:3000/art-pieces`, open a piece: "Comments" with "No comments yet." and the form; "Submit" with empty or spaces-only text adds nothing; a real comment appears with text and local date/time and the field clears; another piece shows no comments; going back shows the comment again; favoriting still works.

## Open questions

None. Decisions taken (confirmed with you): "No comments yet." empty state; whitespace-only comments are treated as empty and text is trimmed.
