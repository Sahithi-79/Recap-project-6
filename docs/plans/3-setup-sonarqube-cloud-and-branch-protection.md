# Plan: #3 Setup - SonarQube Cloud and Branch Protection

Branch: `feature/3-setup-sonarqube-cloud-and-branch-protection`
Plan file: `docs/plans/3-setup-sonarqube-cloud-and-branch-protection.md`

## Context

Issues 1 (tooling, CLAUDE.md) and 2 (CI workflow `ci`) are merged. This is the last setup issue: SonarQube Cloud checks the quality of every pull request (with test coverage), and `main` is protected so that only code that passes `ci` and the quality gate is merged.

Source: `gh` is not installed in this environment, so the issue text was read from `.github/templates/03-setup-sonarqube-cloud-and-branch-protection.md`, the file issue #3 was created from.

Existing pieces this reuses:

- `npm run coverage` (`vitest run --coverage`) already writes `coverage/lcov.info` (`vite.config.ts`: `coverage.reporter: ["text", "lcov"]`, `reportsDirectory: "coverage"`).
- `.github/workflows/ci.yml` sets the pattern: `actions/checkout@v6`, `actions/setup-node@v6` with Node 22 and npm cache, `npm ci`, `permissions: contents: read`.
- `coverage/` is already ignored by `.gitignore`, `.prettierignore` and ESLint.

## Acceptance Criteria

1. SonarQube Cloud analyzes every pull request, and the quality gate shows up as a check.
2. The coverage of the tests shows up in SonarQube Cloud.
3. Test files are marked as tests, not as source code.
4. `main` is protected: the checks `ci` and the quality gate are required, approvals are not required.

## How the workflow runs and reports the quality gate

- `sonar.yml` triggers on `pull_request` (every PR, every push to a PR) and on `push` to `main` (so `main` has a baseline analysis that PRs are compared against).
- `fetch-depth: 0` checks out the full git history. SonarQube Cloud needs it to work out which lines are new in the PR (new code) and for blame information; with a shallow clone the analysis of new code is wrong or incomplete.
- `npm run coverage` runs **before** the scan, so `coverage/lcov.info` exists when the scanner reads it via `sonar.javascript.lcov.reportPaths`.
- The scan action uploads the analysis using `SONAR_TOKEN` (a GitHub secret). On a pull request the scanner detects the PR number, source and target branch from the GitHub Actions environment.
- SonarQube Cloud computes the quality gate, and its GitHub App posts the result on the PR as a check. The **expected** name of this quality gate check is **"SonarCloud Code Analysis"** (pass/fail plus a summary comment). The actual check name must be verified on the PR after the first successful workflow run and before branch protection is configured. This check, together with the job check `ci` from `ci.yml`, is what branch protection requires.
- The `sonar` job itself also shows up as a check; it only proves the scan uploaded. The quality gate check is the one to require.

## Tests

This issue is configuration only (a properties file, a workflow and repository settings); there is no application code to unit-test. Each criterion gets a concrete check:

| #   | Check                                                                                                                                                                                                                                                                                                          | Where                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1   | Open the PR for this branch: the `sonar` workflow runs green, and the quality gate check (expected name "SonarCloud Code Analysis") appears in the PR's checks list with the quality gate result. Note the actual check name shown there.                                                                      | GitHub PR checks                      |
| 2   | Locally, `npm run coverage` writes `coverage/lcov.info`. In the scan log the JavaScript/TypeScript coverage sensor reports reading `coverage/lcov.info`; in SonarQube Cloud the project shows a coverage value (once the first tests exist, from issue 4 on, it is above 0 %).                                 | Local + Actions log + SonarQube Cloud |
| 3   | The scan log shows the test inclusions `src/**/*.test.ts,src/**/*.test.tsx`. In SonarQube Cloud → Code, files `*.test.ts`/`*.test.tsx` are listed as tests and are not counted in Lines of Code or coverage (verifiable once the first test file exists).                                                      | Actions log + SonarQube Cloud         |
| 4   | GitHub → Settings → Branches shows the rule for `main`: pull request required, required approvals off, required status checks `ci` and the quality gate check under its verified name (expected: "SonarCloud Code Analysis"). A PR with a failing check cannot be merged; a direct push to `main` is rejected. | GitHub settings                       |

Before committing the repository changes: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build` all pass (the new YAML must pass `format:check`).

## Files to change (repository)

### 1. `sonar-project.properties` (new, repo root)

```properties
sonar.projectKey=<PLACEHOLDER_SONAR_PROJECT_KEY>
sonar.organization=<PLACEHOLDER_SONAR_ORGANIZATION_KEY>

sonar.sources=src
sonar.tests=src
sonar.test.inclusions=src/**/*.test.ts,src/**/*.test.tsx
sonar.exclusions=src/**/*.test.ts,src/**/*.test.tsx

sonar.coverage.exclusions=src/index.tsx,src/setupTests.ts,src/vite-env.d.ts
sonar.javascript.lcov.reportPaths=coverage/lcov.info

sonar.sourceEncoding=UTF-8
```

- `sonar.test.inclusions` uses the exact patterns from the issue's hint, so both `.ts` and `.tsx` test files are marked as tests (AC 3).
- `sonar.exclusions` with the same patterns keeps test files out of the sources, so they are not counted twice.
- `sonar.coverage.exclusions` lists entry/setup files without tests (`src/index.tsx` as named in the issue), matching the Vitest coverage excludes in `vite.config.ts`.
- `sonar.javascript.lcov.reportPaths` points to the Vitest lcov report (AC 2); the lcov report covers `.ts` and `.tsx` sources because Vitest's `coverage.include` is `src/**/*.{ts,tsx}`.
- `<PLACEHOLDER_SONAR_PROJECT_KEY>` and `<PLACEHOLDER_SONAR_ORGANIZATION_KEY>` are placeholders, not real values. No default is assumed. You will provide the actual keys after creating the SonarQube Cloud project, and they replace the placeholders before the file is committed. See Open questions.

### 2. `.github/workflows/sonar.yml` (new)

```yaml
name: sonar

on:
  pull_request:
  push:
    branches:
      - main

permissions:
  contents: read

jobs:
  sonar:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6
        with:
          fetch-depth: 0

      - name: Set up Node.js
        uses: actions/setup-node@v6
        with:
          node-version: "22"
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Test with coverage
        run: npm run coverage

      - name: SonarQube Cloud scan
        uses: SonarSource/sonarqube-scan-action@v6
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
```

- Follows the structure from the Code Quality Tooling and Code Review session: full-history checkout, coverage before the scan, scan action with the token from secrets.
- The token is only referenced as `secrets.SONAR_TOKEN`, never written in a file.

No other repository file changes.

## Browser tasks (you do these yourself)

Do 1–2 **before** the PR is opened, so the first `sonar` run can succeed. Do 3 **last**.

1. **SonarQube Cloud**: sign in with GitHub, create the organization (import your GitHub account) and the project for this repository, then in the project go to Administration → Analysis Method and switch **off** Automatic Analysis (it conflicts with CI-based analysis). Generate a token.
2. **GitHub secret**: repository → Settings → Secrets and variables → Actions → New repository secret, name `SONAR_TOKEN`, value = the token. Never paste the token into a prompt or a file.
3. **Branch protection (final step)**: only after both workflows (`ci` from issue 2 and `sonar` from this issue) have run at least once, so their checks can be selected: repository → Settings → Branches → add a rule for `main`:
   - Require a pull request before merging, **required approvals off** (you work alone and cannot approve your own PR).
   - Before configuring: open the PR's checks list after the first successful `sonar` run and verify the actual name of the quality gate check (expected: `SonarCloud Code Analysis`).
   - Require status checks to pass: select `ci` and the quality gate check under the verified name.

## Out of scope

- No application code, components, tests or types (story issues 4–13).
- No changes to `vite.config.ts` (no coverage thresholds), `ci.yml`, `CLAUDE.md` or `README.md`.
- No new dependencies.
- Creating the SonarQube Cloud organization/project, the token, the secret and the branch protection rule: browser tasks, done by you. I never handle the token.

## Open questions

1. The SonarQube Cloud **organization key** and **project key** are unknown until you create the project. The plan uses the placeholders `<PLACEHOLDER_SONAR_ORGANIZATION_KEY>` and `<PLACEHOLDER_SONAR_PROJECT_KEY>` and assumes no defaults. You will provide the actual values (shown under Project → Information) after creating the project.
2. The quality gate check name: "SonarCloud Code Analysis" is the expected name. It must be verified on the PR after the first successful workflow run and before configuring branch protection.
3. `gh` is not installed here, so I could not confirm that GitHub issue #3 is exactly the template `03-…`; I assumed it is (the create-issues script creates the issues in file order).
4. I don't have the handout of the Code Quality Tooling and Code Review session itself; if it uses a different scan action version or extra properties, tell me and I'll match it.
