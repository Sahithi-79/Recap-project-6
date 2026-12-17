# Plan: #24 Improve Comments Section Styling

Branch: `feature/24-improve-comments-section-styling` (from the up-to-date `main`; #10 was merged in PR #23)
Plan file: `docs/plans/24-improve-comments-section-styling.md`

## Context

The comment section from #10 works, but only the comment cards are styled. The "Comments" heading, the "Add a comment" label, the textarea and the "Submit" button keep browser defaults, sit directly on the beige page background and don't use the app font. This issue gives the heading, comments and form one white container and styles the form controls, with the CSS diff you already approved. Behaviour and existing tests stay unchanged.

What exists today:

- `src/styles.css` (imported once in `src/App.tsx`): `.comments`, `.comments li` (grey card), `.comments p`, `.comments time` (small grey date) and `.comment-form` (grid, `max-width: 24rem`). `.art-piece h2, .art-piece p` set small margins that also hit the Comments heading.
- `src/components/ArtPieceDetails.tsx` renders `<Comments>` and `<CommentForm>` as siblings inside the `<article>`; there is no element to put one container on.
- `src/components/Comments.tsx` (`<section aria-labelledby="comments-heading">`, `<h2>`, `<ul className="comments">` or "No comments yet.") and `src/components/CommentForm.tsx` (`<form className="comment-form">`, label, `<textarea>` with placeholder, `<button type="submit">Submit</button>`) stay unchanged.
- Test fixture pattern for `ArtPieceDetails` in `src/components/ArtPieceDetails.test.tsx` (props, `MemoryRouter`).

## Acceptance Criteria

1. The "Comments" heading, the list of comments and the comment form are displayed together in one white container with rounded corners and generous padding.
2. The "Comments" heading is bold.
3. Each comment is displayed in a light-grey card with rounded corners and padding.
4. Inside each card, the comment text comes first and its date and time are displayed below it in smaller, grey text.
5. The label "Add a comment" is clearly styled.
6. The text field is large, white, with a subtle grey border, rounded corners and comfortable padding, and uses the same font as the rest of the app.
7. The "Submit" button is black with white text, rounded corners and padding.
8. The text field and the button show a visible focus outline when reached with the keyboard.
9. All text keeps enough contrast to its background (WCAG AA).
10. Spacing and typography are consistent within the section.
11. Commenting works as before: all existing tests pass without changes.

## Design (the approved CSS diff, plus one rule)

- `ArtPieceDetails.tsx`: wrap `<Comments>` and `<CommentForm>` in `<div className="comments-panel">`.
- `styles.css`, comment block at the end of the file:
  - `.comments-panel`: `display: grid; gap: 1.5rem; max-width: 40rem; margin: 2rem 0; padding: 2rem; background: white; border-radius: 1rem`.
  - `.comments-panel h2`: `margin: 0 0 1rem; font-size: 1.5rem; font-weight: 700` (after `.art-piece h2`, so it wins).
  - `.comments`: `gap: 0.75rem; margin: 0`. `.comments li`: `padding: 1rem 1.25rem; border-radius: 0.75rem` (keeps `#f3f3f3`). `.comments p` / `.comments time` unchanged.
  - `.comment-form`: drop `max-width: 24rem`. `label`: `font-weight: 600`.
  - `textarea`: `width: 100%; min-height: 8rem; padding: 0.75rem 1rem; font: inherit; background: white; border: 1px solid #ccc; border-radius: 0.5rem; resize: vertical`; `:focus-visible`: `border-color: #111; outline: 2px solid #111; outline-offset: 2px`.
  - `button`: `justify-self: start; padding: 0.75rem 1.5rem; font: inherit; font-weight: 600; color: white; cursor: pointer; background: #111; border: none; border-radius: 0.5rem`; `:hover`: `background: #333`; `:focus-visible`: `outline: 2px solid #111; outline-offset: 2px`.
  - **New, for AC 9:** `.comment-form textarea::placeholder { color: #666; opacity: 1; }`. Browser default placeholder colours vary (Firefox fades them with opacity), so contrast isn't guaranteed otherwise. `#666` on white is 5.7:1.
- Contrast of the chosen colours (WCAG AA needs 4.5:1): `#222` text on white 15.9:1 and on `#f3f3f3` 14.4:1; `#666` date on `#f3f3f3` 5.2:1; white on `#111` 18.9:1.

## Tests

All new tests go in **`src/styles.test.tsx`** (new, next to `styles.css`). It imports the real stylesheet with `import css from "./styles.css?raw"`, puts it in a `<style>` in `document.head`, renders `ArtPieceDetails` (inside `MemoryRouter`) with two comments, and reads `getComputedStyle`. I checked that jsdom 25 applies the stylesheet rules with specificity, and matches `:focus-visible` on a focused element. It does not compute inherited values, so a small test helper walks up the ancestors to find the effective `color` and background for the contrast checks.

| AC  | Test                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | One `.comments-panel` contains the "Comments" heading, the comment list and the "Add a comment" textbox; it has a white background, `border-radius: 1rem` and `padding: 2rem`.                                                  |
| 2   | The "Comments" heading has `font-weight: 700`.                                                                                                                                                                                  |
| 3   | Each comment `li` has background `rgb(243, 243, 243)`, a non-zero `border-radius` and padding.                                                                                                                                  |
| 4   | In each `li` the text `<p>` comes before the `<time>`; the `<time>` is `display: block`, `font-size: 0.8rem` and colour `rgb(102, 102, 102)`.                                                                                   |
| 5   | The "Add a comment" label has `font-weight: 600`.                                                                                                                                                                               |
| 6   | The textbox has a white background, `border: 1px solid rgb(204, 204, 204)`, `border-radius: 0.5rem`, padding, `min-height: 8rem`, `width: 100%` and `font: inherit`.                                                            |
| 7   | The "Submit" button has background `rgb(17, 17, 17)`, colour white, `border-radius: 0.5rem` and padding.                                                                                                                        |
| 8   | Before focus neither has an outline; after `userEvent.tab()` to the textbox, then to the button, the focused element has a `2px solid` outline.                                                                                 |
| 9   | Contrast ratio ≥ 4.5 for: heading, comment text, date, label, textbox text and button text against their effective backgrounds; the stylesheet has a `.comment-form textarea::placeholder` rule whose `#666` on white is ≥ 4.5. |
| 10  | The panel is `display: grid` with `gap: 1.5rem`; the list has `margin: 0` and `gap: 0.75rem`; the form has `gap: 0.5rem`; the textbox and button use `font: inherit`.                                                           |
| 11  | No new test; covered by running the whole existing suite unchanged (`npm run test:run`), and `git diff main --stat` shows no change to any existing test file.                                                                  |

## Files to change

- **`src/components/ArtPieceDetails.tsx`**: the `comments-panel` wrapper `div` (markup only, no new props).
- **`src/styles.css`**: the comment-block changes listed under Design.
- **`src/styles.test.tsx`** (new): the tests above.
- **`vite.config.ts`**: `css: { include: [/styles\.css/] }` in the `test` block. (Added during implementation, confirmed with you: Vitest skips CSS by default, so `styles.css?raw` returned an empty string. The pattern has no `$` because the module id ends in `?raw`.)

## Out of scope

- Any change to the behaviour, props or markup of `Comments`, `CommentForm` or other components, and any change to existing tests.
- Styling other pages or parts of the details view (image, favorite button, back link), the navigation or the colour palette (#11).
- Dark mode, design tokens / CSS custom properties, new fonts, animations, responsive redesign.
- New dependencies, and config changes other than the Vitest `css.include` above.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`. (`format:check` fails locally on sandbox placeholder files and the git-ignored `.claude/settings.local.json`, as for #10. Prettier is also run on the project files.)
2. `npm run dev`, open a details page: one white rounded panel with a bold "Comments" heading, grey comment cards with the date below the text, a bold label, a large white textarea with a grey placeholder, and a black "Submit" button. Tab to the textarea and button: both show an outline. Adding comments, the empty check and favoriting work as before.

## Open questions

None. One addition to the approved CSS diff, needed for AC 9: the `::placeholder` colour rule.
