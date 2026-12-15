---
name: plan-feature
description: Plans the work for one GitHub issue of this project. Reads the issue, explores the relevant code and presents a plan in Plan mode. Writes no application code. After approval it creates the feature branch, saves the plan and commits it, then stops.
argument-hint: <issue-number>
disable-model-invocation: true
---

Plan the work for GitHub issue #$ARGUMENTS.

If no issue number was given, ask for one and stop.

## 1. Plan (in Plan mode)

Work in Plan mode. Do not write application code, tests or any other file in this phase.

1. Read the issue: run `gh issue view $ARGUMENTS`. Its acceptance criteria are the spec.
2. Explore the relevant code: read `CLAUDE.md` and the files, components, types and tests the issue touches.
3. Present a plan with these sections:
   - **Acceptance Criteria**: every acceptance criterion from the issue, copied word for word as a numbered list, so each one can be implemented explicitly.
   - **Tests**: at least one test for each acceptance criterion, with the test file it goes in.
   - **Files to change**: each file to create or change, and what changes in it.
   - **Out of scope**: what this issue does not ask for and will not be done.
   - **Open questions**: anything unclear in the issue or the code. Write "None" if there are none.
4. Wait for my approval. If I ask for changes, revise the plan and present it again.

## 2. After approval

Do exactly these three things and nothing else:

1. Create and switch to the branch `feature/$ARGUMENTS-<slug>`, where `<slug>` is the issue title in lowercase kebab-case (for example `feature/5-spotlight-page` for issue #5, Spotlight Page).
2. Save the approved plan to `docs/plans/$ARGUMENTS-<slug>.md`, using the same `<slug>`.
3. Commit only that plan file, with the message `docs: add plan for #$ARGUMENTS`.

Then stop. Do not write application code, do not push and do not open a pull request.
