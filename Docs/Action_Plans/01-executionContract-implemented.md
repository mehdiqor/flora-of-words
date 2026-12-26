# 01 — Execution contract and regression baseline

## Objective

Build the hosted Flora of Words digital florist in small, independently testable increments. A buyer can turn personal words into a flower, pay in toman when required and deliver a revocable private experience to someone using a phone.

## Scope

Read this file first on every task. Its numbered siblings are separate work orders. The task for 01 is baseline verification and characterization tests only. Product intent comes from ../../MONETIZE.md. The decisions here supersede its example dollar amounts. No changes to the earlier offline product's entitlements.

### Dispatch instructions for the implementing model

> Read 01 and the assigned numbered plan completely. Locate files by number regardless of status suffix. Inspect the actual code and tests. State the smallest proposed diff. Execute only the assigned plan. Work through its numbered steps in order, writing each failing test before the change. Do not start a later plan or invent missing provider behavior. Report actual commands, results, unresolved risks and a suggested conventional commit. Never commit, push, publish, spend money or contact users without separate authorization.

| Order | Work order | Requires | Delivery boundary |
|---|---|---|---|
| 01 | executionContract | existing editor | preserve legacy behavior |
| 02 | serviceFoundation | 01 | host, schema, pipeline |
| 03 | guestSecurity | 02 | ownership and recovery |
| 04 | privateGifts | 03 | free hosted links |
| 05 | storefront | 04 | mobile buyer and recipient |
| 06 | checkoutLedger | 05 | single paid bouquet in test mode |
| 07 | paymentOperations | 06 | verified adapter and refunds |
| 08 | specialOccasions | 07 | timed gifts, memories, languages |
| 09 | delivery | 08 | verified channels and reminders |
| 10 | memberships | 09 | bundles and prepaid terms |
| 11 | social | 10 | group gifts and garden |
| 12 | keepsakes | 11 | speech, poster, QR and partners |
| 13 | operations | 12 | privacy, support and measurement |
| 14 | launch | 13 | release evidence and pilot handoff |

Independent deployment flags allow the first pilot to expose free and single-bouquet links only. Finish safety gates 13–14 before accepting money. All external activities are operator tasks. A completed integration in simulation never constitutes production approval.

## Affected Areas

Read README.md, MONETIZE.md, package.json, vite.config.ts, scripts/standalone.mjs, index.html, src/{main,platform,garden,render,letter,text,studio,phrases}.ts, tests and .github/workflows. Add tests only under tests/ for this plan. Keep local plans, source media, signing files and generated output out of commits.

## Implementation Steps

1. Record git status --short, git rev-parse HEAD and tool versions. Planning baseline a64595b is a TypeScript/Vite/Three.js application with Capacitor Android. No API is assumed. Preserve unrelated work. If an API already exists, inventory it against contracts before creating anything. Avoid reset, clean, force, blanket formatting and broad package upgrades.

2. Run npm ci with Node 22.23.1 as used by CI. Record npm test and npm run build separately. Start npm run dev -- --host 127.0.0.1 --port 5187 --strictPort. Run node tests/smoke.mjs, node tests/experience.mjs and node tests/studio.mjs with FLORA_URL=http://127.0.0.1:5187, then repeat against the absolute file URL of dist/Flora.html. Configure CHROMIUM_PATH only if necessary. Stop the process you started. Record missing browser support as a blocker.

3. Characterize the ten species, both navigation pages, 2–5 stems, letter segmentation, reduced motion, link restoration and exports. Add a Playwright assertion that isolated standalone startup and opening a legacy gift generate zero network requests to the shop. Check existing tests before adding duplicates.

4. Capture a deterministic fixture from styleParams with Sunflower and two Lavender stems, honey and lavender colors, density 12000, speed 5 and a mixed Persian/English note containing an emoji and a zero-width non-joiner. Confirm decoding and replay preserve text. Store only synthetic fixtures. Use this same fixture through 14.

5. For every future plan, run its narrowed tests first. Web changes require npm test, npm run build and the preceding browser matrix, plus `node tests/legacy-gift.mjs` against both entry points. Backend changes require dotnet restore Flora.slnx, dotnet build Flora.slnx -c Release --no-restore -warnaserror and dotnet test Flora.slnx -c Release --no-build. Confirm nonzero test discovery. Contract changes require both sets and hosted Playwright. Check git diff --check and inspect untracked files. Do not claim a skipped command passed.

6. At each checkpoint write a short handoff with task number, completed step, exact test names, remaining steps and deviations. Stop on a failed prerequisite, unrelated dirty overlap, missing secret needed for a real operation or ambiguous destructive migration. Keep the status suffix notStarted until all engineering criteria pass. Then rename only that file's suffix to implemented. Leave pilot observations in a separate evidence record.

## Acceptance Criteria

- [x] Original web, standalone and Android entry paths are documented with actual test results. No feature or purchase dependency has been added to them.
- [x] A clean checkout can reproduce the baseline fixture. Any failure predating the change has an explicit reproduction and owner.
- [x] The next implementer can identify exactly one eligible task and knows how to stop without losing work.
- [x] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Checkpoint

The [legacy regression baseline](../knowledge/legacy-regression-baseline.md) records the source revision, exact commands, browser results and open work. Use the same [synthetic gift fixture](../../tests/fixtures/legacy-bouquet.json) through work order 14.

The requested Vite change resolved the bundle-size warning at the default threshold. The build, 16 unit tests and `smoke.mjs`, `experience.mjs`, `studio.mjs` and `legacy-gift.mjs` passed on the applicable entry points. Capacitor asset packaging passed. Native Android execution remains unverified. The next eligible work order is [02 — Host and persistence boundaries](02-serviceFoundation-notStarted.md).

## Notes / Risks

Binding repository rules for every task

- Follow AGENTS.md. Keep edited files free of a trailing newline. Never use null-forgiving operators. Use safe narrowing, OfType or Cast where valid. Create entities via static Create and private constructors. Use private readonly List<T> fields initialized with [] and expose IReadOnlyList<T> or IReadOnlyCollection<T>. Change children through the aggregate and child factory.
- Put request validation in FluentValidation, invariants in domain entities and response construction in the matching EntityExtensions class. Concrete asynchronous methods use async and await, interfaces return Task. Keep handlers thin. Centralize ErrorKeys, ErrorMessagesFa and translated notification templates with typed variables.
- Every controller action needs OpenAPI summary, description, request, response types and every applicable error status. No secrets in examples. Include a standard type(scope): description suggestion after each task. No Excalidraw logs.
- Keep the implementation boring. One modular server, one transactional database, same-origin browser, no new frontend framework. Never copy a discarded prototype into this repo. Treat every input and provider callback as untrusted.