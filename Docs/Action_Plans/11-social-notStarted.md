# 11 — Moderated group bouquets and a private shared garden

## Objective

Let several people write a bouquet and let two consenting account holders save shared gifts.

## Scope

Requires 10. Separate feature flags for collaboration and garden. Neither creates a public profile, messaging feed or address directory.

## Affected Areas

Social domain, anonymous contribution UI, garden account panel and recipient save control. Migration PrivateSocial.

## Implementation Steps

1. Create Room, Contribution, GardenMembership and GardenFlower. Use scoped random invite digests separate from gift and recovery tokens. Encrypt contribution name and text. Save only gift id and view generation in a garden entry. Enforce unique room member, contribution request and garden entry. Filter every operation by current membership and room type.

2. POST social/groups creates an organizer-owned seven-day room and #contribute invite. POST view/contributions accepts token, requestId, display name up to 60, text up to 180 and one validated stem. Limit to five accepted stems and ten pending entries. Rate-limit token and IP. Return an acknowledgement only. Contributors cannot inspect each other's messages, organizer data, payment or recipient.

3. GET social/groups/{id} and owner-only POST approve, reject, reorder and close require expected revision. Only approved contributions may enter the reviewed snapshot. Require 2–5 stems. Resolve overlength by asking for edits. Never truncate signed text. Freeze a revision at checkout. Reopening for edits invalidates the quote. Organizer funds a standard bouquet. Destroy unneeded invitations and unpublished drafts after seven days.

4. POST social/gardens creates a pairing invitation valid 24 hours. Accepting requires an authenticated second guest and explicit consent. Show a short matching code for out-of-band comparison. Require organizer confirmation before activation. Prevent self-pairing, replay, third membership and races. A pairing invite alone never grants gift access.

5. After a successful open, offer optional Save to garden. Require active membership and verify the other member owns the gift. Verify the current view token and PIN. Persist a reference only. Recheck gift lifecycle, view generation, opening time and PIN on each subsequent read. Never cache decrypted letters or skip a lock through garden access.

6. Allow either member to remove an entry or leave immediately. On exit invalidate invitations and access for both, delete references and leave original gifts subject to normal expiry. No alerts revealing block status. Clean expired rooms and references in bounded batches.

## Acceptance Criteria

- [ ] Three contributors can submit independently. Only approved ordered content is visible in the final bouquet. Replays, concurrent fifth/sixth approval and an expired invitation are deterministic.
- [ ] A third account cannot list, save or read garden flowers. A revoked, rotated or deleted gift immediately disappears. Leaving cannot destroy the original paid gift.
- [ ] No participant receives unsolicited communications or access to the organizer's recovery code.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Invite URLs are bearer capabilities. Keep them out of telemetry and social preview tags. Explain how long published contributions remain visible before accepting text.