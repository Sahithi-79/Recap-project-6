---
name: tdd-feature
description: Implements an approved plan test-first, one acceptance criterion at a time. For each criterion it writes a failing test, checks that it fails for the right reason, then writes the minimum code to make it pass. Ends by running the checks from the Commands section of CLAUDE.md.
argument-hint: <path-to-approved-plan, e.g. docs/plans/5-spotlight-page.md>
disable-model-invocation: true
---

Implement the approved plan in `$ARGUMENTS` with test-driven development.

If no plan file was given, or the file does not exist, say so and stop.

## Rules

- The approved plan is the scope. Never do anything outside it: no extra features, refactors, files or dependencies.
- Never change an existing test unless the approved plan explicitly allows it.
- Follow the conventions in `CLAUDE.md`.
- If the plan turns out to be wrong or incomplete, stop and ask me instead of working around it.

## Steps

1. Read the plan in `$ARGUMENTS` and `CLAUDE.md`. List the acceptance criteria from the plan's Acceptance Criteria section in the order you will implement them.
2. For each acceptance criterion, one at a time:
   1. **Red**: write the test for this criterion, as described in the plan. Run only that test file once, using the command for a single test file from the Commands section of `CLAUDE.md`. Verify that it fails, and that it fails for the right reason (the behaviour is missing), not because of a typo, a wrong import or a broken setup. If it fails for the wrong reason, fix the test and run it again.
   2. **Green**: write the minimum code needed to make this test pass. Run the test file again and confirm it passes.
   3. Move on to the next criterion.
3. **Clean up**: when all criteria pass, remove duplication and tidy the code you wrote, without changing behaviour and without going beyond the plan.
4. **Checks**: run exactly the checks named in the final line of the Commands section of `CLAUDE.md` (the line that says what to run before finishing a change). Do not run the other commands in that section as checks. Fix any failure within the scope of the plan and run the checks again. Never run a command that `CLAUDE.md` puts off limits. Never disable a lint rule, lower a coverage threshold or skip a check to make it pass.
5. Report which criteria are done, the tests you added and the result of each check. Then stop. Do not commit or push.
