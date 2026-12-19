# 07 — Hosted payment verification and reversals

## Objective

Connect a replaceable hosted payment provider and reconcile ambiguous results without duplicate charges or gifts.

## Scope

Requires 06. Target Zarinpal subject to current merchant documentation and eligibility. Use recorded synthetic responses and a fake HTTP handler until explicitly authorized.

## Affected Areas

Payments adapter, reconciliation worker, public callback, operator refund endpoints, receipt UI and provider runbook. Migration PaymentReconciliation.

## Implementation Steps

1. Document the exact merchant contract, units, callback method, reference semantics, verification codes, timeout and refund process against official current documentation. Pin the reviewed versions and test fixtures. If unavailable, keep live mode disabled. Never collect card data. Keep merchant credentials in server-side secret storage.

2. Create a provider adapter with initiate, verify and status lookup if available. Build callback from PublicOrigin and a fixed route. For a confirmed IRR contract multiply integer toman by ten exactly once with overflow checks. 149000 becomes 1490000 IRR. Persist requested provider amount and unit before transmission. Require a fixed HTTPS host allowlist, no redirects in server clients, bounded response size and timeout. Validate redirect authority and construct the payment URL server-side.

3. On callback locate the attempt by stored authority without using a browser session. Ignore browser success claims. Deduplicate authenticated events by provider and event id. Verify remotely using stored credentials, amount and authority. Require a documented success, valid unique reference and matching returned fields. Accept already-verified only with confirmed binding to the same payment. Unknown or conflicting proof stays unresolved. Never expose credentials or raw callback data in redirects.

4. Claim verification with a short expiring lease. Commit before the HTTP call, then compare revision and settle transactionally through 06. Handle simultaneous callback, buyer POST commerce/orders/{id}/verify and worker by converging on the same result. Return to an owner-protected receipt. A refresh never initiates another charge.

5. Retry verification after 1, 5, 15 and 60 minutes where supported. Reconcile unresolved orders against settlement reports daily. Never retry an uncertain initiation as a new charge. Escalate unresolved or late-paid attempts with trace id. Permit a safe shutdown of new purchases while recovery continues.

6. POST commerce/orders/{id}/refund requests review. Pilot default allows fully unused orders within seven days and failed fulfillment. Freeze eligible credit in a transaction. Operator list and resolve endpoints require separate authenticated refund role, recent reauthentication, audit reason, actor and unique external reversal reference. Require actual provider confirmation before marking refunded. A rejection releases the hold once. Prevent concurrent spend, duplicate refund and lost carry. Never refund a delivered gift automatically. Document exceptions for operator review.

7. Add support instructions for payment confirmed without link, wrong amount, duplicate reference, provider outage, missing browser return and user cancellation. Provide the buyer an order number and next check time. Distinguish an internal request from money returned.

## Acceptance Criteria

- [ ] Fake provider suite covers paid, rejected, timeout, malformed JSON, mismatched amount, reused reference, stale callback, duplicate verification and crash after remote success. Each produces a deterministic ledger.
- [ ] Unprivileged requests cannot list or approve refunds. Double approval changes the balance once. Refund versus spend is serialized.
- [ ] Production configuration refuses fake payment and unapproved origins. No payment network traffic occurs during CI.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Merchant activation, a controlled live payment and confirmed reversal are external release gates. Keep their evidence separate from CI. Validate market-specific refund and settlement obligations with the operator before selling.