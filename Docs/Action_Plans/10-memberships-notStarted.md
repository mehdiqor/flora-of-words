# 10 — Bundles, prepaid membership and calendar

## Objective

Turn repeat purchases into clearly bounded prepaid credits with visible balances and expiry.

## Scope

Requires 09. Offer pack first. Membership is opt-in manual renewal, with no automatic card debit. Keep subscription exposure behind pilot evidence.

## Affected Areas

Catalog, Purchase, CreditLot and ledger, account comparison, reminders. Migration MembershipTerms.

## Implementation Steps

1. Implement pack as three standard credits expiring one calendar year after settlement. Monthly grants two for one calendar month. Annual grants twelve immediately for one calendar year. Use the original anniversary day with end-of-month clamping. Keep all dates UTC and present local equivalents. Display distinct balances, held credits, expiry and next eligible renewal.

2. Allow manual renewal in the final seven days. Enforce unique successor per preceding term and same account. Start successor at current expiry. Its credits remain unavailable before that boundary. Late renewal starts at settlement, with no retroactive carry. Prevent overlapping products from being silently converted. Reject an unconfirmed price change.

3. At monthly rollover atomically extend up to two unused credits from the immediately preceding original grant into the next month only. Never extend carried credits again. Keep ledger entries for carry-out, carry-in and expiry. Unreserved credits expire exactly once via worker plus live query checks. Spend eligible carried credits first when expiry ties. Never expire an activated scheduled gift when a term ends.

4. Account shows grant, reserve, release, consume, expire, refund and adjustment movements with safe order references. POST memberships/{id}/cancel disables future renewal reminders immediately. Preserve current credits to term end and all published links. A separately paid successor requires explicit refund processing. Disable notifications without canceling membership on contact opt-out.

5. Allow refund of a wholly unused eligible future term under 07. Lock affected lots and predecessor during review. Recompute carry without creating a second grant. Escalate partially used or ambiguous cases. Add daily reconciliation reporting negative balances, duplicate grants and orphan reservations.

6. Suggest a pack after the first paid gift. After two purchases in 60 days offer a private three-date planner. Compare exact total toman cost of singles, packs and eligible terms for those dates, including unused credits and expiry. Do not select a membership automatically. Offer seasonal covers and optional expiry reminders seven days before end.

## Acceptance Criteria

- [ ] Three concurrent pack spends succeed, a fourth fails. Replaying a settlement grants nothing extra. Check January 31, leap day, renewal before and after expiry, cancellation and three consecutive carry periods.
- [ ] Two singles cost 298000 toman, three cost 447000 and a pack costs 379000. The comparison never assumes an expired credit can fund a later date.
- [ ] The sum of ledger movements equals spendable plus reserved amounts per lot. Manually renewed, canceled and refunded states survive restart.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Separate bookings, outstanding credits and actual fulfillment cost in reporting. No stored-card billing is authorized. Recurring bank collection would require its own consent, provider and cancellation design.