# Flora of Words engineering instructions

## Scope

- Use the configured global engineering instructions as the baseline. This file records project-specific rules for the repository. Read any closer `AGENTS.md` before editing its subtree.
- Check the branch, working tree and relevant manifests before editing. Repository documentation, plans, decision records and knowledge notes are written in English.

## Work orders and project context

- Read the [README](README.md), then start with work order 01 and the relevant numbered file in [Action Plans](Docs/Action_Plans/). Locate plans by number because their filenames change with status. Use [MONETIZE.md](MONETIZE.md) for product context and the work orders for implementation decisions and acceptance criteria.
- Follow the assigned plan in order and verify its prerequisites. Record targeted tests, verification results and blockers in the active plan. Change its suffix from `notStarted` to `implemented` only after all engineering acceptance criteria pass.
- Consult the [knowledge base](Docs/knowledge/README.md) before design, debugging or review. Link reusable findings to the active work order and supporting evidence.

## Application boundaries

- Preserve the TypeScript, Vite and Three.js editor under `src/`. Use [package.json](package.json) and its lockfile for tooling and dependencies.
- The web build serves `dist/index.html`. The [standalone script](scripts/standalone.mjs) generates `dist/Flora.html` with embedded assets. [Capacitor](capacitor.config.ts) packages the web output for Android. Keep standalone and Android editing, exports and legacy gifts independent of the hosted shop.
- Preserve legacy gift link restoration and text fidelity. Reuse the [synthetic bouquet fixture](tests/fixtures/legacy-bouquet.json) for later work orders that touch scene or link compatibility. Style links exclude personal text.
- When the host foundation work order is ready, follow its .NET solution and SQLite deployment boundaries. Apply the global .NET standards to the server code. Use the work order's migration and disposable database checks.

## Verification

- Match the Node version in the [Android CI workflow](.github/workflows/android-debug.yml). Install from the lockfile with `npm ci`. Run the narrowest applicable tests first, then `npm test` and `npm run build` for web changes.
- Follow the [regression baseline](Docs/knowledge/legacy-regression-baseline.md) for `smoke`, `experience`, `studio` and `legacy-gift` checks against the local server and the standalone file. Set `FLORA_URL` for the target under test. Report Capacitor asset packaging and native Android results separately.
- Run `git diff --check`, review untracked files and validate relative links for documentation changes. Use UTF-8 and CRLF for edited files, with no trailing newline.
- Preserve unrelated changes. Obtain authorization for branch changes, staging, commits, pushes, releases and deployments. Report the checks run, unresolved limitations and a suggested `type(scope): description` subject at handoff.