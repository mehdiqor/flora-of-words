# 04 — Private hosted links and recipient capabilities

## Objective

Publish a free single-stem gift that survives restart and can be corrected, revoked or erased.

## Scope

Requires 03. Define paid limits now. Reject paid activation until 06. Anonymous reading needs only the view secret and any configured PIN.

## Affected Areas

Core/Gifts, Infrastructure/Gifts, Api/Gifts, shared contract fixtures. Migration PrivateGifts.

## Implementation Steps

1. Model Gift with random id, ownerId, requestId, keyed requestFingerprint, plan, sceneVersion, lifecycle, revision, createdUtc, opensUtc, expiresUtc, tokenDigest, encryptedToken, encryptedPayload, optional PIN verifier, lock counters and encryptedReply. Unique indexes on ownerId plus requestId and on tokenDigest. Index owner plus creation and lifecycle plus expiry. Keep payload, reply and view secret encrypted under distinct purposes. Define active, revoked, reported, expired and deleted. A future opening is derived from time.

2. POST gifts accepts requestId UUID, plan, sender, recipient, note, letter, scene and optional memories, opensAt, pin. Reject nonfree here. Limit sender and recipient to 1–60 trimmed UTF-16 units, note 1–160 free or 1–360 paid, letter empty free or up to 1200 paid. Normalize line endings, preserve emoji, Persian joiners and internal spaces, reject malformed Unicode and invisible-only required values. Never truncate silently. Render through text nodes. No HTML interpretation, clickable user URLs or injected attributes.

3. Scene v1 contains generatorVersion 1, seed 12, stems in display order, density, speed and language. Each stem has speciesId 0–9 in src/garden.ts order and paletteId 0–5 in main.ts order. Require exactly one stem free or 2–5 paid. Accept density 5000, 12000 or 22000 and integer speed 2–12. Language is empty or an exact phrases.ts key. Freeze resolved text, palette and font version. Maintain a versioned renderer and a locally generated static flower fallback. No arbitrary CSS, remote resources, markup or executable scene data.

4. Create the gift and its 32-byte random view secret in one transaction. Build PublicOrigin/#open=<token>. Keep a digest for lookup and a separately encrypted copy for owner retrieval. Five free activations per account per rolling day, count deleted rows too. A duplicate request returns the original record before quota checks. Same requestId with different normalized content returns 409. Creation time starts free access for exactly 168 hours. No lookup by sequential id.

5. GET gifts supports cursor pagination, newest first, max 50. GET gifts/{id} returns owner details including URL only while active. POST gifts/{id}/edit accepts expected revision, note and letter. POST rotate, revoke and delete under that same id require revision. Rotation issues a fresh secret and invalidates the old one immediately. Allow reissue from revoked while unexpired. Preserve expiry. Revoke cancels queued jobs. Delete destroys content, PIN, secret, reply and future media. Preserve a minimal accounting tombstone. Reported or expired gifts cannot be reissued.

6. POST view/envelope accepts token and returns only opensAt and locked. POST view/open accepts token and optional pin. Check status and time before decrypting. Return only scene, visible content, expiry and replied flag. Never expose owner id, contact, management data or previous reply. No automatic open on GET, preview, unfurl or prefetch. Use uniform unavailable responses and no-store.

7. POST view/reply accepts the same credentials plus 1–240 text units, permits one voluntary reply and returns 204. No sender read receipt. POST view/report accepts the token before opening and disables viewing, suppresses future direct contact, cancels pending jobs and creates a review case. Provide a separate remove request with case reference. Keep suppression private. Require explicit destructive confirmation. Never expose the PIN in owner responses.

8. Check expiry on every read including exports. Add a 15-minute cleanup worker with bounded batches. Erase expired secrets and content even if the worker missed a run. Make each cleanup idempotent and safe against concurrent edits. Include future attachments and shared references in deletion tests.

## Acceptance Criteria

- [ ] Fixture A creates a single Sunflower with a Persian note. Two concurrent requests create one gift. A modified retry fails. Six distinct free attempts in one day yield five gifts.
- [ ] At expiresUtc minus 1 ms the gift opens. At expiresUtc it fails before cleanup. Rotation kills the prior URL and deletion prevents all later access.
- [ ] A stranger cannot edit via a token. Public DTOs, logs, database plaintext scans and page metadata contain no unexpected personal fields. Repeated replies cannot replace the first.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Anyone possessing a bearer link may forward it or report it. Explain this before publishing. Private retrieval and user-created downloads have different revocation limits. Keep independent backup retention and deletion records.