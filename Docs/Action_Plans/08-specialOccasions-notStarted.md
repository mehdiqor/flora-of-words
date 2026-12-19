# 08 — Timed opening, secret petals and bilingual letters

## Objective

Offer the special bouquet with an opening time and memories that unfold deliberately.

## Scope

Requires 07. Enable Special only after server enforcement, preview parity and fallback tests. Channel dispatch remains separate.

## Affected Areas

Gift snapshot v2, occasion presets, buyer review and recipient presentation. Migration OccasionSnapshots.

## Implementation Steps

1. Extend paid drafts with optional six ASCII digit PIN and optional second letter of up to 1200 units plus language label. The buyer supplies and confirms the translation. Preserve the original. Never send text to a translation provider. Store PIN as a salted adaptive verifier with a separate server secret. Discard input PIN before saving drafts, logs and receipts. Explain separate sharing and no recovery of the original PIN.

2. Special adds coverId from a local allowlist, storyMode petals or week, ordered memories and optional opening. Petals requires exactly three nonempty memories of at most 360 units each and a selected phrase per petal from the original letter or note. Save occurrence indexes on grapheme boundaries with an immutable text version. Reject invalid offsets. Require re-selection after incompatible edits. Week requires seven memories with one preset flower per day.

3. Accept opening as an instant, original local date/time, IANA zone and explicit offset. Validate their agreement on the server. Reject nonexistent wall time and prompt for the earlier or later offset on a repeated time. Allow now or up to 365 days ahead. Show destination and sender time plus Persian calendar display. Persist UTC. Define one calendar year of access from opening, clamping leap day to February 28. If a scheduled time passes during payment, keep paid fulfillment on hold for an explicit new time or refund.

4. Return only the sealed envelope before opensUtc. Enforce PIN on every content route including reply, garden, audio and download. Limit wrong PIN attempts by gift and IP. Five failures in 15 minutes locks for 15 minutes. Persist counters even when returning an error. Hide lock details from sender. Preserve reporting without unlocking.

5. After opening, highlight the chosen phrase on a flower and offer the same reveal by accessible text button. Reveal three memories in order. In week mode emit at most one additional memory per 24 elapsed hours from opening. Calculate visibility server-side. Return nextUnlockUtc, never preload future content. Reloading preserves earlier days. Use one link and one notification.

6. Add a review timeline for opening, edit cutoff, channel dispatch and expiry. Reject edits at or after ten minutes before a scheduled dispatch or scheduled opening, whichever occurs first. Require at least ten minutes lead for scheduling. Allow immediate gifts to receive typo fixes without extra credit. Never block safety revocation, reports or opt-out at cutoff.

## Acceptance Criteria

- [ ] Test exact opening, 24-hour and seventh-day boundaries with injected time, leap day, a DST gap and a repeated hour. No hidden text appears in JSON, metadata, generated preview cards or accessible labels before its time.
- [ ] Wrong PIN attempts survive restart and parallel retries. A correct PIN works after cooldown. No original PIN is retrievable.
- [ ] Preview and actual reading agree on chosen phrases, emoji boundaries and order. The recipient can finish with keyboard only and no WebGL.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Scheduled delivery may be delayed by a provider. Describe the promised opening time independently. Preserve v1 rendering fixtures through every future change.