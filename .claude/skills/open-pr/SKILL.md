---
name: open-pr
description: Finishes the work on one GitHub issue. Checks that it is not on main, runs the checks from the Commands section of CLAUDE.md, commits the changes in small steps, pushes the branch and opens a pull request that closes the issue. Never claims anything it did not check.
argument-hint: <issue-number>
disable-model-invocation: true
---

Open a pull request for GitHub issue #$ARGUMENTS.

If no issue number was given, ask for one and stop.

## Rules

- Never claim anything you did not check. Every statement in the commits and the pull request must be backed by something you ran or read in this session.
- If any step fails, stop and report what failed. Do not work around it.
- Never disable a lint rule, lower a coverage threshold, skip a check or change a test to make a check pass.

## Steps

1. **Branch**: run `git branch --show-current`. If the current branch is `main`, stop and tell me. Do not commit or push on `main`.
2. **Issue**: run `gh issue view $ARGUMENTS` and note the acceptance criteria.
3. **Checks**: run exactly the checks named in the final line of the Commands section of `CLAUDE.md` (the line that says what to run before finishing a change). Do not run the other commands in that section. Never run a command that `CLAUDE.md` puts off limits. If any check fails, stop and report the failure. Do not commit, push or open a pull request.
4. **Commit**: run `git status` and `git diff` to see what changed. Commit the changes in small steps, each a logical unit (for example tests and the code they cover, or one component), with a clear commit message that says what the step does. Stage files by name. Do not commit secrets or files that do not belong to this issue; if you find any, stop and ask me.
5. **Push**: push the branch to `origin` and set its upstream.
6. **Pull request**: create the pull request with `gh pr create`, against `main`, with a title that names the issue. The body must contain:
   - `Closes #$ARGUMENTS`
   - **Summary**: what changed and why, in a few sentences.
   - **How I tested**: the checks you ran in step 3 and their results, and the tests you added or ran. Only list what you actually ran.
   - **Acceptance criteria**: every acceptance criterion from the issue as a checklist. Tick a criterion (`- [x]`) only if you verified it, for example with a passing test; otherwise leave it unticked (`- [ ]`) and say why.
7. Report the pull request URL. Then stop. Do not merge.
