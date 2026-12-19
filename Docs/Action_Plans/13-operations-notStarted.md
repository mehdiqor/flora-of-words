# 13 — Support, data lifecycle and commercial measurement

## Objective

Make operational failures diagnosable without exposing intimate content or turning opens into personal tracking.

## Scope

Requires 12. This is a mandatory safety gate for commercial launch, including a pilot with premium features switched off.

## Affected Areas

Operator authentication, minimal support console, audit and retention jobs, aggregate reports, privacy and refund pages, runbooks. Migration OperationalEvidence.

## Implementation Steps

1. Use an independent operator identity provider with MFA and least-privilege support, abuse, finance and administrator roles. No operator credentials in the public frontend or guest cookie. Deny by default when identity configuration is absent. Require recent authentication for refunds and account interventions. Restrict operator routes at the edge and application. Test authorization per endpoint including case variants.

2. Search by opaque order or case id. Show masked destination, order amount and mode, gift state and expiry, ledger reconciliation, last confirmed channel state and safe retry options. Never display raw recovery codes, tokens, PIN, OTP or provider secrets. Default support access excludes letter, voice and reply. A reported-content exception requires a case-specific grant, reason, expiry, logged actor and review. Prefer deletion without reading.

3. Create a review queue for harassment, impersonation, accidental disclosure, failed delivery, missing credit and removal requests. Triage safety reports immediately by hiding access, stopping queued work and preserving only necessary evidence. Separate destination-wide opt-out from a sender block. Use neutral sender status. Require idempotent action ids and append-only audit events with actor, reason, entity id and outcome. No private payloads in logs.

4. Document retention and implement scheduled purge tests. Default drafts one hour, OTP five minutes, unused collaboration drafts seven days, gift and media access until contractual expiry or earlier revocation, expired content sweep every 15 minutes. Keep reversible revocation distinct from irreversible deletion. Purge failed checkout content after a defined support window, default seven days after terminal resolution. Escalate unresolved paid orders before erasure. Remove contact plaintext when no longer needed. Keep only keyed suppression identifiers as needed for opt-out.

5. Propose 30-day encrypted backup rotation and a deletion journal outside restored data. Restore in isolation, replay deletions, reconcile financial and delivery events, disable outgoing jobs until reviewed. Operator approves actual finance, consent, audit, backup and complaint retention by jurisdiction before go-live. Publish honest limits for copies, provider messages, screenshots, anonymous links, termination and support.

6. Define typed event allowlist for compose_started, preview_ready, checkout_started, settled, gift_active, share_invoked, relay_accepted, relay_delivered, explicit_open, voluntary_reply, refunded and blocked. Deduplicate using scoped opaque ids. Count a deliberate post-unlock open once per gift. Exclude preview, bots, auto-fetch, owner sessions, retries, development and seeded traffic. Distinguish an intentional request from certainty about recipient identity. Never report exact recipient read time to buyers. Keep short-lived dedupe records separate from weekly aggregates.

7. Show the metrics below by acquisition channel, offer version, ordinary versus holiday cohort and first purchase month. Suppress small audience breakdowns. No third-party pixels, fingerprinting, session replay, personal query parameters or raw identifiers in exports. Add a privacy-safe referral token after reading. It carries no original gift data. Reward only a unique eligible new paid buyer after the refund window. Guard against self-referral and duplicate attribution. Keep rewards disabled until value and cap are approved.

8. Alert on duplicate grant or dispatch, paid-but-unfulfilled over five minutes, pending verification beyond an hour, queue lag, sustained errors, complaints, key failures and purge failure. Provide separately tested switches to pause new checkouts, dispatch by channel and optional uploads without disabling access to existing gifts. Assign an operator and a recovery runbook per alert.

## Acceptance Criteria

- [ ] Synthetic funnel includes repeat opens, owner preview, bot, test order, canceled purchase and future opening. Only eligible distinct paid gifts count. A planted private string is absent from logs, errors, analytics, titles and reports.
- [ ] Support cannot retrieve a letter or authorize a refund. Revoking a case grant terminates further access. Restoring yesterday's backup does not restore a deleted gift to users.
- [ ] Reconciliation detects a mismatched credit total and stale outbox. Channel pause prevents dispatch but manual sharing, reporting and previously paid viewing remain available.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Metric definitions

| Measure | Numerator and eligible denominator |
|---|---|
| Weekly primary | Distinct real paid gifts first deliberately opened during the reporting week |
| Preview completion | Distinct previewed drafts divided by started drafts from the same cohort |
| Purchase conversion | Distinct settled single orders divided by unique eligible previews |
| Payment reliability | Verified payments divided by unique initiated checkouts, with pending shown separately |
| Open within 48 hours | Gifts first opened within 48 hours of opening eligibility divided by gifts eligible for at least 48 hours |
| Repeat purchase | Customers with a second settlement within 60 days divided by first buyers observed for 60 days |
| Channel health | Complaints, blocks, duplicate sends and invalid destinations per 1000 dispatch attempts |
| Contribution | Net collected toman less refunds, processing, delivery, storage, support, artist and partner costs, then attributed acquisition cost |
| Exposure | Outstanding prepaid credits, expected fulfillment cost, refunds pending and earned versus unearned amounts |

Use zero-denominator unavailable states. Model costs from actual invoices or clearly labeled synthetic inputs. Break-even orders equal fixed costs divided by positive unit contribution, rounded up. With nonpositive contribution report no break-even at current prices. Compare price tests by contribution per eligible visitor.