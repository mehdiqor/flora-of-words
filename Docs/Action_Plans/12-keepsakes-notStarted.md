# 12 — Voice notes, printable gifts and partner sales

## Objective

Add optional spoken greetings, printable keepsakes, florist cards and credited seasonal designs.

## Scope

Requires 11. Gate voice, commercial printing, partners and artist sales separately. Keep manual QR and local export useful without third parties.

## Affected Areas

Voice and Partner modules, receipt controls, recipient playback, poster generator and partner portal. Migrations VoiceMemos and PartnerInventory, inspected separately.

## Implementation Steps

1. Offer paid owners an explicit record action after displaying a speech-only consent statement. Request microphone permission only on that action, in a secure context. Limit to 12 seconds. Provide preview, replace, discard and erase. Stop media tracks on completion, cancel, navigation and errors. If unavailable, keep the text experience fully functional.

2. Convert locally to mono 16 kHz 16-bit PCM. POST voice/{giftId} accepts one bounded payload and consent confirmation. Maximum 384000 decoded bytes, even byte count and 600 KiB request limit for this route only. Reject URLs, arbitrary file paths and active formats. Verify owner, plan, cutoff and expiry before saving. Encrypt one memo per gift in a separate table. Return duration and existence only on owner metadata reads. DELETE voice/{giftId} is idempotent.

3. POST view/voice rechecks token, PIN, opening and lifecycle. Deliver a fixed-format audio stream only on explicit play. No autoplay, public storage URLs or third-party transcription. Release object URLs after playback. Remove audio immediately on deletion or report and on the expiry sweep. Prevent old recordings reappearing after version changes.

4. Generate QR locally from the view URL only with a pinned library and license notice. Offer PNG and a print-ready vertical poster with optional date, buyer-approved sentence, flower art and optional QR. Use a high-contrast quiet zone and readable RTL wrapping. Wait for fonts, handle memory limits and exclude PIN, recovery and account details. Show a printed preview and warn that rotation invalidates printed links. Use a synthetic sample for public displays.

5. Create a separate partner role with organization-scoped inventory and redemption logs. A florist issues an unclaimed single-use card code. Its printed URL opens a neutral claim page. After private claim by the buyer, the buyer composes and reviews on their phone. Use a separate public viewing QR for the finished gift. Never let a recipient accidentally claim buyer rights. Lock redemption transactionally, reconcile inventory and refuse duplicate, refunded or expired cards.

6. Partner portal shows only inventory, redeemed counts, agreed wholesale toman amounts, payout status and support references. No personal content or destinations. Pilot with manually approved pricing, stock quotas and signed agreement before enabling live orders. Store contractual terms as immutable versions and record refunds against the same version.

7. Seasonal artist collections require original or cleared assets, designer credit, license window, territory, commercial permissions and an approved integer share in basis points. Calculate a line-level payout once per settled eligible purchase, reverse proportionally on refund and test rounding. Disable new sales when permission ends. Sell a year-long gift only if existing recipients can retain access throughout its promised life. Physical printing requires a separate explicit opt-in and quote.

## Acceptance Criteria

- [ ] Malformed, excessive, unauthorized, expired and wrong-PIN voice requests return no media. Denied microphone permission leaves checkout usable. No background playback occurs.
- [ ] Scan a printed QR on two phones including a Persian poster. No private management token appears. Test old print after rotation.
- [ ] Two claims on one partner card produce exactly one owner. A partner cannot read a letter. Sample 1000 basis points of 149000 yields 14900 toman before agreed adjustments. A duplicate settlement never pays twice.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Keep partner agreements, licensed assets and delivery of physical goods outside engineering test fixtures. Never infer consent from purchasing a digital gift. Avoid exposing a claim secret on the recipient-facing card.