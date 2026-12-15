---
name: create-issue
description: Turns a feature idea into a GitHub issue in the same format as the template issues in .github/templates/, with a value proposition, acceptance criteria and tasks. Shows the complete draft and creates the issue with gh issue create only after explicit approval.
argument-hint: <feature idea>
disable-model-invocation: true
---

Turn this feature idea into a GitHub issue: $ARGUMENTS

If no idea was given, ask for one and stop.

## Rules

- Do not run `gh issue create` until I explicitly approve the draft. Silence, a question or a request for changes is not approval.
- Do not write code, create branches or change any file.
- Only describe what the idea asks for. If something is unclear, ask me instead of guessing.

## Steps

1. **Format**: read a few of the template issues in `.github/templates/` and use exactly the same format. Read `CLAUDE.md` and `README.md` so the issue fits the app and its data.
2. **Draft**: write the issue with:
   - **Title**: a short name for the feature.
   - **Description**: one or two sentences on what the feature is.
   - **Value Proposition**: `**As an** …`, `**I want to** …`, `**so that** …`, each on its own line, as in the templates.
   - **Acceptance Criteria**: a checklist (`- [ ]`) of observable, testable behaviour, one criterion per item.
   - **Tasks**: a checklist (`- [ ]`) of the implementation steps.
   - A hint in a `<details>` block only if the templates' style calls for one and it helps.
3. **Show**: show me the complete issue draft, title and body, exactly as it would be created. Then wait.
4. **Revise**: if I ask for changes, revise the draft and show me the complete draft again. Repeat until I explicitly approve it.
5. **Create**: after my explicit approval, create the issue with `gh issue create`, using the approved title and body unchanged.
6. Report the new issue's number and URL. Then stop.
