# 05 — Mobile florist and accessible gift opening

## Objective

Connect hosted commerce to the existing renderer without changing local sharing or standalone behavior.

## Scope

Requires 04. Default Persian RTL with an English LTR toggle. Expose only enabled offers. Keep browsing and preview free.

## Affected Areas

index.html, src/main.ts, new src/shop/ and src/recipient/ modules, locale dictionaries, scoped CSS, tests/hosted.mjs. Change scripts/standalone.mjs only if proven necessary.

## Implementation Steps

1. Branch on hosted meta marker, HTTP(S) and non-native runtime. Detect #open before initializing editor controls, WebGL or font loading. Render an accessible envelope immediately. Preserve legacy #flower, #to and #note parsing, hash reload, native deep links, PNG/video export and offline mode. Never pass hosted secrets to legacy link builders or analytics.

2. Extract a narrow adapter that captures scene and letter, previews a validated snapshot and restores original state on exit. Reuse garden, prepareLetter and existing animation. Prevent editor shortcuts during input or preview. Keep the current single-bundle assumptions of vite.config.ts and standalone font inlining. Use scoped styles. Avoid duplicate animation loops and release WebGL resources on navigation.

3. Offer an interactive example and three public occasion entries for distance, birthday and love letters. Add gratitude and just-because presets. Use synthetic text only. Let the buyer choose a suggested arrangement or manual stems and colors. Include the Sunflower plus two Lavender fixture. Display prices and durations before selection. Disallow checkout for disabled plans without disabling local bouquets.

4. Build sequential compose, preview, review and receipt screens. Prompt for first meeting, a private detail and a next wish. Keep envelope note, sender signature and full letter separate. Show exact limits and inline translated validation. Use automatic text direction for user content, semantic labels, visible focus, back navigation and 44px touch targets. Disable repeated submit while pending. Retain the same requestId across transport retries, regenerate on changed intent.

5. Keep drafts in memory by default. Offer explicit one-hour session storage with owner, schema version and expiry. Omit PIN, tokens, contact and recovery code. Purge on expiry, publish, logout or account change. Explain shared-device implications. Paid return must use the encrypted server snapshot from 06 even if this tab is gone.

6. Preview via the same recipient presentation with all network side effects disabled. Review name, message, stems, exact toman total, expiry, opening time, link privacy, support, edits and refund limits. Provide copy, native Web Share when available, manual selection fallback and owner-management actions. Treat a canceled share as canceled. Show a recovery reminder separately from the shareable card.

7. Render the sealed page with a neutral title, open button, local time, report and removal options. On explicit open show readable text first, then animate words into the flower. Provide replay, reduced motion, an expandable full letter, optional reply and save keepsake. If WebGL, fonts or animation fail, preserve the letter and static illustration. Never force install, login or purchase. Prompt to make another gift only after reading.

8. Build a guest library with link status, expiry, retrieval, correction, replacement warning, revoke, delete confirmation, optional reply and account recovery. Translate every shop, provider-state and error string through dictionaries. Never claim a display name is verified.

## Acceptance Criteria

- [ ] Run a real browser against the disposable API. Publish in context A, open in B without cookies, reply, observe in A, rotate and retry the old URL. Test clipboard rejection and sharing cancellation.
- [ ] At 360×740 and 390×844, mixed-direction text wraps, controls remain reachable with keyboard open and reduced motion shows the full message. Disabling WebGL or delaying fonts does not block reading.
- [ ] Legacy standalone, Android and web links still work. No API connection occurs in local-only flows. A preview creates no gift or read event.
- [ ] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Notes / Risks

Do not load the complete editor before the text fallback. Keep paid marketing and public previews independent of private recipient routes. Never use raw innerHTML for private content.