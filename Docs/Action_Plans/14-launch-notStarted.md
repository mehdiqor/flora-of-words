# 14 — Release rehearsal and commercial pilot

## Objective

Deliver a reproducible staging release, a tested rollback and a decision packet for the owner.

## Scope

Requires 13. Engineering completion covers local or isolated staging evidence. Domain purchase, production deployment, external messages, charging real buyers, public releases, interviews and sales outreach require separate authorization.

## Affected Areas

Deployment packaging, CI checks, environment reference, disaster recovery and support guides, manual browser matrix, pilot worksheet and decision log.

## Implementation Steps

1. Package a reproducible release from locked dependencies. Build dist and publish the .NET host separately. Deploy only the public assets and server artifacts into a nonroot runtime. Mount private data and key storage outside public paths. Document TLS termination, canonical domain and DNS ownership, exact proxy trust, request limits, log redaction, uptime checks and persistent volume permissions. Keep native purchasing disabled. Do not change Android signing or release workflows.

2. Create a configuration matrix with variable names, purpose, secret classification, local fake value policy, production issuer, rotation procedure and required feature. Use an isolated development database, fake clock and intercepted provider clients. Require explicit merchant, certificate, relay, operator and domain setup before relevant live flags. Store no secret or production backup in CI. A missing optional provider hides its feature with a useful manual fallback.

3. Run the verification suite in 01 on a fresh checkout. Use separate buyer, recipient, unrelated guest and operator sessions. Create the Sunflower plus Lavender anniversary bouquet, inspect the Persian text preview, settle 149000 toman in simulation, interrupt fulfillment, restart, recover the receipt, scan QR, open with PIN, reply, edit, rotate, revoke and erase. Check all old URLs, accounting and logs after each transition.

4. Add release cases for one free link, a delayed seven-day story, a declined fee, blocked SMS, timed-out callback, pack contention, expired membership, moderated contribution, garden exit, audio erasure, partner redemption and restored backup. Repeat paid flow with delivery and optional flags disabled. No checkout may depend on experimental modules being enabled.

5. Run on mid-range Android Chrome, iPhone Safari, an in-app browser, slow network, disabled WebGL, keyboard only and reduced motion. Check FA and EN, long mixed scripts, missing fonts, clipboard denial, stale cookies, refresh, backward navigation, two tabs and payment return. Save redacted evidence tied to exact revision and environment. Document unsupported platforms as unresolved.

6. Rehearse release in order. Quiesce writes and workers, back up database consistently with WAL, protect encryption material separately, migrate a restored copy, verify counts and readiness, deploy with sales off, test read and revocation, then enable permitted features incrementally. For rollback pause new sales and sends, preserve completed orders and callback evidence, restore a schema-compatible server and reconcile unknown external outcomes before resuming. Never roll back paid records by overwriting a live database.

7. Prepare owner go/no-go checklist for domain and brand clearance, signed provider eligibility, privacy and retention decisions, taxes and refund policy, support coverage, independent security review, verified restore, authorized low-value live transaction and reversal, and consent-based test delivery per channel. A missing gate keeps that capability disabled. First public configuration enables free and one-time bouquet with manual sharing only.

8. Create the pilot worksheet below. Use blank observation fields until real measurements are available. Record date, revision, enabled flags, cohort, sample size, consent, observed denominators, blockers and next decision. Keep participants' private gifts out of evidence.

## Acceptance Criteria

- [ ] Clean installation and upgrade both pass, verification evidence includes each test result and the last known recoverable release, and no secret is committed.
- [ ] A repeatable rollback drill preserves existing gifts, verified orders and suppressions without repeat dispatch. A failed gate leaves its feature disabled.
- [ ] A reviewer can distinguish simulated evidence, manual checks pending and actual operator approvals. No external actions were taken by the implementation model.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Pilot worksheet and decision rules

| Window | Authorized operator activity | Decision |
|---|---|---|
| Days 1–5 | Interview ten recent buyers and observe five consenting mobile recipients | Record trust concerns and the moment buyers recognize their own words |
| Days 6–10 | Test three occasion pages and two silent creative concepts, one beginning with words becoming a rose and one with opening a gift | Keep audience and offer fixed. Measure genuine interest after seeing the price |
| Days 11–20 | Support twenty approved orders manually after the live gates pass | For all twenty require a working link or traceable resolution. Any duplicate charge or dispatch pauses expansion |
| Days 21–30 | Offer pack or opt-in reminders. Invite three florists to present a sample QR on ten orders each | Record presentations, purchases, preparation time and margin separately |
| Days 60 and 90 | Review repurchase and renewals by acquisition cohort | Consider a limited membership pilot if at least six of thirty buyers with sixty days of observation purchased again |

Usability gates require at least 15 of 20 mobile starters to reach preview unaided within three minutes, 8 of 10 recipients to open and find the letter, and 5 of 10 to mention the flower is made of words. Separate holidays from ordinary days. Test one pricing variable at a time, preserve the quoted price and do not infer long-term demand from a small pilot. If preview fails, simplify composition. If opens fail, investigate trust, timing and rendering before spending more on acquisition.