# 06 — Authoritative toman checkout and atomic activation

## Objective

Sell one hosted bouquet using a development-only simulated payment and a durable order snapshot.

## Scope

Requires 05. Catalog values below are product decisions for testing. All amounts are whole toman. Activate free and bouquet first. Keep other products gated until their plans pass.

## Affected Areas

Commerce, Wallet, Gifts, shop checkout and receipts. Migration PurchaseLedger. Add deterministic parallel integration tests.

## Implementation Steps

1. Publish GET catalog with version, enabled ids, priceToman, entitlement, credits, duration, mode and currency TOMAN. Use the table below. Client sends plan, expectedPriceToman, catalogVersion, requestId and validated draft for single purchases. POST commerce/checkout computes the total server-side. Reject price or version drift with 409 and require a new confirmation. Never accept discount, owner, quantity or status from a client.

2. Create Purchase with unique owner plus requestId, normalized keyed fingerprint, immutable product snapshot, encrypted draft, createdUtc, quote deadline, test marker, status, paidUtc and revision. Add PaymentAttempt with unique provider plus authority and provider plus verified reference. Add CreditLot with purchase, kind, total, available, reserved, expiresUtc and revision. Add append-only CreditEntry with unique operation id, lot, optional gift, delta, reason and UTC. Never mix test and live balances.

3. Commit pending order before contacting any provider. A retry of the same request returns the same order and currently valid next action. Reject changed body under the same id. Quote valid 15 minutes before initiation. If a browser loses a response, GET commerce/orders/{id} and GET commerce/orders with pagination recover progress. Do not silently generate a second checkout after an uncertain result.

4. Model payment pending, verifying, paid, definitively failed, refund_requested and refunded separately from fulfillment pending, active, retryable and canceled. Only verified settlement grants credit once. In development allow explicit simulated success, rejection, timeout and duplicate callback. Simulated actions require owner and enabled development mode and are absent from production routing.

5. For a single purchase, write paid state, grant, reservation and a durable fulfillment command in one transaction. In a second transaction consume the reservation, insert exactly one linked gift and mark fulfillment complete. Enforce unique purchase fulfillment key. Reuse the same domain factory as 04. Use one calendar year from opensUtc. Keep exclusive expiry. Clean up the duplicate draft after activation. On transient failure keep the reservation and retry with bounded backoff. On definitive failure release it once, freeze the order for support or refund and show a tracking reference.

6. For wallet-funded gifts use POST gifts with a matching enabled plan. Select the earliest expiring valid lot inside the transaction. Atomically decrement only if sufficient balance. Reserve and consume with linked ledger rows in the same commit as the gift. Reject insufficient credit with 402. No charge for editing, viewing, token rotation or the same activation retry. A scheduled active link consumes credit immediately even when sealed.

7. Review screen displays the exact total and order terms on the final action. Return from provider using an opaque order id only. Fetch authenticated state, offer recovery if necessary and show pending, paid and preparing, ready, failed and refund outcomes distinctly. No successful receipt before durable activation.

## Acceptance Criteria

- [ ] Fixture B buys a bouquet for 149000 toman. Double click, simulated duplicate verification and worker restart yield one grant, one consumption, one gift and zero remaining credits.
- [ ] Two requests compete for one credit. Exactly one succeeds. A rolled-back activation leaves no orphan gift or lost credit. Ledger totals match lot balances after every transition.
- [ ] Tampered amounts, cross-account orders, stale prices, fake callbacks and live use of simulation fail. A lost browser tab can recover the paid order without reposting checkout.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Catalog v1

| ID | Price in toman | Entitlement |
|---|---:|---|
| free | 0 | One stem, short note, 168 hours, small Flora signature |
| bouquet | 149,000 | One bouquet, full letter, one year |
| special | 249,000 | One premium bouquet, cover, memories and future opening |
| pack | 379,000 | Three standard credits, one year |
| monthly | 199,000 | Two standard credits per term, limited carry |
| annual | 1,290,000 | Twelve standard credits at term start |

Format using fa-IR or en and an explicit toman label. Do not round through floating point or mechanically convert the source document's USD examples. Standard credits cannot be spent on special. No paid add-on without an individually agreed quote.