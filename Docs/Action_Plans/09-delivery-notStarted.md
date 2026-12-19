# 09 — Consent, email, SMS and reliable scheduling

## Objective

Deliver a paid link to a verified, consenting destination, while retaining manual sharing for every buyer.

## Scope

Requires 08. Enable each channel and country independently. Never accept a buyer-supplied arbitrary address for direct gift delivery. No contact imports, bulk messaging or silent channel changes.

## Affected Areas

Delivery module, worker, relay interface, notification templates, account and receipt panels. Migration DeliveryOutbox.

## Implementation Steps

1. Create ReceivingAddress with owner, encrypted normalized destination, keyed digest, masked display, channel, zone, consent version and timestamp, allowed local hours, verifiedUtc, revocation and hashed receive code. Add VerificationChallenge, Suppression, DeliveryJob, DeliveryAttempt and ProviderEvent. Index due status, digest and unique idempotency keys. Keep secrets and contacts out of job payloads. Validate one phone or email, country allowlist and zone. Reject malformed, control-character and header-injection input.

2. POST delivery/start accepts one's own channel, destination, zone and explicit consent. Limit to one challenge per minute, three per hour per destination and ten per account per day plus IP limits. Return generic responses. Generate random six-digit OTP, keyed digest, five-minute expiry and five attempts. POST delivery/verify consumes it once. Issue a revocable random 32-byte receiving code, separate from account credentials. POST delivery/stop revokes consent and cancels all queued sends. Process inbound opt-outs before any more delivery.

3. Require a verified sender contact and paid gift ownership. GET delivery returns masked preferences and own statuses. POST delivery/preview accepts giftId, receiving code and requested instant. Reveal only masked destination, country, zone, local time, fee, actual dispatch and edit cutoff. Restrict code lookup attempts. Show a send-to-self test using synthetic content only. Manual sharing opens the buyer's system share sheet. No background contact on first use.

4. Start with included single dispatch at zero additional toman only for approved low-cost routes. Reject unsupported and unpriced destinations. For a surcharge require a versioned fee quote, explicit buyer confirmation and separately reconciled paid entitlement from 06–07 before enqueueing. No unlimited resend. By default allow 09:00–20:00 destination time within narrower recipient preferences. If outside, propose the next allowed slot for explicit acceptance. Never dispatch after expiry.

5. POST delivery/send accepts requestId, quoteId and revision. Recheck destination consent, both parties, gift lifecycle, quiet hours, suppression and quotas atomically. Limit one initial job per gift, three sends per verified destination per day and ten per sender per day. Store queued job and transaction outbox together. Return the original job on replay. POST delivery/cancel stops queued work. Replacing a link cancels old jobs and requires explicit rebooking.

6. Worker claims due rows with an expiring lease and unique dispatch id. Immediately before transmission recheck consent, blocks, active URL and version. Keep network calls outside transactions. Sign the relay request over version, timestamp, dispatch id and exact body. Pass stable idempotency key and short timeouts. Central templates send brand, generic gift notice, trusted first-party link and opt-out path. No letter, PIN, arbitrary links or unverified identity claim. Require no provider link rewriting.

7. Use queued, sending, accepted, delivered, failed, unknown and canceled. Only explicit provider evidence means delivered. Retry definitive temporary refusal after 1, 5 and 15 minutes while eligible. Timeout, expired sending lease or conflicting response becomes unknown. Query by dispatch id before another attempt. If lookup is unavailable, escalate. On definitive failure offer manual link and reversal of any channel fee. Never charge for an idempotent retry.

8. POST delivery/receipt verifies the selected provider signature over its documented canonical bytes, timestamp tolerance, event id uniqueness and delivery binding before mutation. Reject invalid or stale events. Handle duplicates and out-of-order states. Complaints and permanent bounces suppress even after delivered. Keep global destination suppression distinct from sender-specific report blocks. Apply blocks across repeated registration of the same normalized destination.

9. Add private sender reminders to verified own addresses. Store occasion label encrypted, local recurrence, zone and next run. POST reminders creates, PATCH updates, DELETE cancels. Unique occurrence key prevents repeats. Never automatically send a romantic gift on recurrence. Include stop and edit links without login secrets.

10. Document provider prerequisites, domain ownership, SPF, DKIM, DMARC, sender identity, regional consent review, bounce and complaint handling, signed callbacks, quota budget, support and kill switches. A simulated provider records redacted attempts only. Never expose OTP through live API.

## Acceptance Criteria

- [ ] Run two-account integration tests for verification expiry, replay, revoked consent, blocked destination re-registration, malformed receipt, late complaint and quiet-hour rollover.
- [ ] Kill the worker after acceptance before persistence. Recovery does not send twice. Duplicate event ids produce one transition. Revocation before claim prevents dispatch.
- [ ] A sender cannot inspect another address, a declined quote creates no job and a failed SMS never triggers email. Fakes contact no external host.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

A provider may already possess an in-flight message. Never claim recall. Revocation must still disable the link. Treat access to an address as distinct from agreement to receive promotional messages.