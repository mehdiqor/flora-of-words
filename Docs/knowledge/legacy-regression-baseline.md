# Legacy regression baseline

[Work order 01](../Action_Plans/01-executionContract-implemented.md) establishes the compatibility baseline for the editor and gift links before work on the hosted shop. The initial worktree was clean at `fca87187681968b21d7798f8d27aeebfb25e2c93`. The host had Node 24.19.0 and npm 11.17.0. Verification used Node 22.23.1 and Playwright 1.55.1 with Chromium Headless Shell 140.0.7339.186 and software WebGL.

## Checks

| Check | Result |
|---|---|
| `npm ci --no-audit --no-fund` | Installed the lockfile. npm reported `webm-muxer` deprecation and the local npm install-script policy notice for `esbuild`. |
| `npm test` | 16 passed, covering ten species, four bouquet sizes, languages, letter segmentation and motion. |
| `npm run build` | Exit 0. TypeScript, Vite and standalone generation completed. Vite reported a 562.31 kB minified JavaScript chunk over its 500 kB threshold. |
| `node tests/smoke.mjs` | Passed on both the web and standalone entry points. Covers both species pages, mobile focus, PNG and video downloads. |
| `node tests/experience.mjs` | Passed on both entry points. Covers pointer and touch response, pause, progressive letter reveal and exclusion of letter content from style links. |
| `node tests/studio.mjs` | Passed on both entry points. Covers bouquet editing, a legacy gift, four PNG export dimensions and a video download. |
| `node tests/legacy-gift.mjs` | Passed on both entry points. The offline standalone run observed zero HTTP requests and WebSocket connections during startup and gift replay. |
| `npx cap copy android` | Succeeded. The copied `android/app/src/main/assets/public/index.html` matched `dist/index.html` byte for byte. The Android SDK, JDK and device were unavailable for APK compilation or intent dispatch. |

## Reproduction

Use Node 22.23.1. Install the browser with `npx playwright install chromium` and run the test scripts with `FLORA_URL` set to each entry point.

- Web uses `npm run dev -- --host 127.0.0.1 --port 5187 --strictPort` and `http://127.0.0.1:5187`.
- Standalone uses the absolute `file:` URL of `dist/Flora.html` from `npm run build`.
- Android copies the web entry point from `dist` via [Capacitor configuration](../../capacitor.config.ts). Its [manifest](../../android/app/src/main/AndroidManifest.xml) handles `floraofwords://gift/`. The [existing Android workflow](../../.github/workflows/android-debug.yml) owns APK assembly and verification.

Run `node tests/legacy-gift.mjs` on both browser entry points. It captures the current link from the editor, compares its fragment with the [synthetic fixture](../../tests/fixtures/legacy-bouquet.json), then opens and replays the saved fixture. The test checks the restored stems, colors, density, duration and exact mixed Persian and English text with an emoji and a zero-width non-joiner. The standalone run sets the browser offline and checks for HTTP and WebSocket requests from startup through gift replay.

## Bundle-size warning resolution

The original web build put the editor, Three.js and platform adapters into one 562.31 kB chunk. [Vite](../../vite.config.ts) now emits separate Three.js core and WebGL chunks and leaves the platform's lazy imports split. The largest chunk is 324.29 kB, below the unchanged 500 kB threshold. No application dependency was upgraded. Rollup was already resolved by Vite and is now pinned as a direct build dependency so the [standalone script](../../scripts/standalone.mjs) can link the emitted modules back into a single inline script. Fonts and license notices are still embedded.

The fix was verified from `119bf83ef8b9c0ea8b399a1242b58405e3d93d79` with Node 22.23.1. `npm test` passed all 16 tests, and `npm run build` finished without warnings. All four browser scripts passed against Vite Dev and standalone HTML. `npx cap copy android` copied HTML and all eight JavaScript chunks byte for byte. `smoke.mjs` and `legacy-gift.mjs` passed against the built site served by Vite Preview. The development `studio.mjs` navigation timed out during a concurrent run and passed when retried separately.

Revisit the standalone linker if the web build starts using assets loaded from JavaScript at runtime. Run the offline legacy-gift check after changing how Vite emits JavaScript or fonts.

## Open work

The optional Microsoft Edge run exposed a pre-existing development-server `GET /favicon.ico` 404. Run the web smoke or experience check with `CHROMIUM_PATH` set to Edge to reproduce it. The prescribed Chromium Headless Shell ran both scripts successfully. The web app maintainer owns favicon behavior for full browsers.

Native Android deep-link dispatch and rendering still need a device or emulator. Keep browser coverage of the custom link and asset-copy verification when native verification is unavailable.