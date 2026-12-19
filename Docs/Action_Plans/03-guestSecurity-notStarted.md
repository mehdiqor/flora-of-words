# 03 — Guest identity, ownership and abuse controls

## Objective

Give a guest durable private order management with a separate recovery capability.

## Scope

Requires 02. No email login, identity claims based on display names or operator access through guest cookies.

## Affected Areas

Accounts and Security modules, Api pipeline, Data Protection configuration, browser API client and integration tests. Migration GuestAccounts.

## Implementation Steps

1. Add Account with random id, unique sessionDigest, unique recoveryDigest, sessionExpiresUtc, revision, createdUtc and disabledUtc. Use independent 32-byte cryptographic tokens encoded as base64url without padding. Store only digests of these high-entropy secrets. Issue a __Host- prefixed secure HttpOnly cookie, Path=/, SameSite=Lax, no Domain, 30 days absolute. Only local HTTP development may use a separate insecure cookie name.

2. GET session returns current id or 401 without allocating a row. POST session/start creates a guest only after an explicit shop action or resumes the existing session. Return recoveryCode once on creation. POST session/recover accepts code, POST session/rotate requires current authentication, POST session/logout invalidates the session. Recovery and rotation replace both credentials in one conditional transaction. Return the new code only after commit. Invalidate old tabs. Present a backup confirmation before leaving for payment, and clear buyer state on logout or account change.

3. Use a default-deny session policy. Explicit exceptions are session creation/recovery, public catalog, public view and contribution endpoints, signed delivery events, payment callback and health. Admin endpoints require independent operator authorization. Every buyer query filters by authenticated owner and object id. Reject any client-supplied owner field. Send expected account id on authenticated mutations to detect stale tabs. Generic 404 for another owner's object.

4. Require same-origin JSON mutations, a custom X-Flora header and an exact Origin match for browser traffic. Reject foreign Fetch Metadata. Do not enable wildcard CORS. Exempt only narrowly authenticated machine callbacks. Trust forwarded scheme and IP only from configured proxies. Apply IP and account limits with Retry-After. Initial limits per minute are 120 general, 10 new sessions, 5 recoveries, 12 gift writes and 5 checkout starts. Apply stricter per-destination and per-gift limits later. Bound limiter cardinality.

5. Persist Data Protection keys outside the database and web root, encrypted by an operator-controlled certificate or key service in production. Separate purposes by environment, entity id, field and version. Retain old decryptors through data lifetime and backup retention. Test key rotation and missing-key behavior. Never log cookie values, URLs with query strings, tokens, private content, contact details or authentication headers.

6. Set no-store for private and API responses, no-referrer, nosniff, frame-ancestors none, base-uri none and restrictive script, object, image, font and connection policies. Permit only required local blob exports and self-hosted fonts. No third-party analytics on private views. Serve production over HTTPS and test HSTS at the edge. Restrict microphone until plan 12.

## Acceptance Criteria

- [ ] Two simultaneous uses of one recovery code produce exactly one new session. Old cookie, old code, logout and expired credentials fail.
- [ ] With two browser contexts, cross-account read, mutation, recovery guessing, cross-origin form and stale-tab writes fail. Logs contain none of the synthetic secret strings.
- [ ] Restart with the same keys succeeds. Starting with missing production keys cannot silently create an empty account store.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Never expose recovery through the recipient URL. A lost session and lost recovery code require an explicitly reviewed recovery process. Support cannot disclose a letter based on a name, screenshot or order number.