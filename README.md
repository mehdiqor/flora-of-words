# Flora of Words

Grow interactive 3D flowers from words. Choose from ten species, bloom phrases in 120 languages, or turn a personal letter into petals. The app runs in the browser with TypeScript, Vite, and Three.js.

Open [dist/Flora.html](dist/Flora.html) directly after building. The entire scene, fonts, and license notices are embedded. For shareable style links, serve the contents of dist on a static host. Links point to the current host and exclude custom messages. Images and videos include the visible text.

## Run the web app with Docker

With Docker and Compose v2 installed, run this from the repository root:

```sh
docker compose up --build -d
```

Open [http://localhost:8080](http://localhost:8080). The server listens only on your computer. To change the port, set `FLORA_PORT=8090` in a `.env` file next to `compose.yaml` and run the command again.

Repeat the build command after source changes. Run `docker compose down` to stop and remove the container.

The image builds the web app with Node.js and serves the static files with unprivileged Nginx. No local Node.js installation or Android SDK is required. The standalone file is also available at [Flora.html](http://localhost:8080/Flora.html).

## Development

Use Node 22.23 or later. Run `npm ci`, then `npm run dev -- --port 5187`. Run `npm test` for deterministic geometry checks across all densities and `npm run build` for type checking and static output. Run `npx playwright install chromium` and `npm run smoke` against the local server. FLORA_URL can also point to the built file.

Choose Rose, Lily, Sakura, Lycoris or Sunflower. The arrow at the end of the flower bar reveals Tulip, Orchid, Water Lily, Daffodil and Lavender. Each flower remembers its own color during a session. Sunflower opens in honey gold with two staggered rings of petals and a spiral disk.

Drag to orbit, pinch or scroll to zoom, double click to reset. Arrow keys select species, Space pauses, F toggles focus. Replay runs the scatter-to-bloom sequence. Customize changes language, message, petal color, density and duration. Record bloom captures the canvas without sound using the browser's available format. Keep the tab visible during recording.

## Implementation and limits

The surface generator in src/garden.ts uses deterministic strip sampling. The WebGL renderer batches glyph phrases into one instanced draw with a depth surface and rim pass. The limited Canvas 2D fallback draws 5,000 phrases. Text may overlap at grazing angles. The 120 language entries in src/phrases.ts are draft translations pending native review. Selected phrases were cross-checked with [Omniglot](https://omniglot.com/language/phrases/iloveyou.htm). Custom messages outside the bundled font subsets may need system fonts. Some are gender-specific. The original HTML references and movie are excluded from the build. See public/NOTICE.txt for bundled dependencies.

Verified in headless Chromium with software WebGL. Performance on physical mobile devices and Safari remains unmeasured.

## Interactive bloom

Use Replay for a camera move with directional light and depth-based text softening. Hover over the flower or tap it to scatter the nearby words. Customize lets you turn both effects off individually. Both start off with reduced motion and require WebGL 2.

Open Love letter (the envelope on mobile), write up to 1,200 UTF-16 units and choose Bloom letter. The letter appears as the flower opens. Reduced motion shows the complete message immediately. Close the reading panel to keep the flower, or use Remove in the editor to restore your previous phrase settings. The letter lives in memory for the page session. Style links exclude it. PNG and video exports include text on the flower and omit the reading panel.

Run `node tests/experience.mjs` with the same environment as the smoke test for controlled animation and letter checks.

The [legacy regression baseline](Docs/knowledge/legacy-regression-baseline.md) documents how to run the browser checks against both the development server and the standalone build, including offline gift restoration.

## Hosted service foundation

The .NET host serves the Vite build when `Flags__Hosted=true`. Use the SDK in `global.json` and restore and test the solution from the repository root. See the [host configuration and verification guide](Docs/HOSTING.md) for running the host, configuring a single SQLite writer and checking readiness.

```sh
dotnet restore Flora.slnx --locked-mode
dotnet build Flora.slnx -c Release --no-restore -warnaserror
dotnet test Flora.slnx -c Release --no-build
```

To verify the host and export development OpenAPI, build the web application and run the real-process verification script. It uses a temporary SQLite database and key directory.

```powershell
npm ci
npm run build
npx playwright install chromium
dotnet tool restore
node tests/hosted.mjs (Join-Path ([IO.Path]::GetTempPath()) 'flora-openapi.json')
```

The [legacy paths](Docs/knowledge/legacy-regression-baseline.md) remain available for Vite, standalone HTML and Android regression coverage.

## Bouquets, gifts and exports

Choose **Bouquet** and combine two to five stems. Each has its own flower and color. The selected phrase count is shared across the arrangement. Select an individual flower to return to a single stem.

Choose **Gift**, enter a recipient and a message, then copy the link. Anyone with the link can read those two fields. Hosted links open on the same web host. Android and standalone builds generate a `floraofwords://gift/` link. Open it with the Android app or paste it under **Gift → Open a gift link**. For sharing across devices, use a hosted web address or the Android link. Style links keep the arrangement and omit personal messages.

**Customize → Studio export** offers square, portrait and landscape output. Use Save PNG or Record bloom. Android opens the share sheet. Fixed-size video uses 24 fps WebCodecs when available and falls back to real-time recording on supported browsers. Keep the app visible while encoding. Adaptive resolution adjusts the live render when frame times change. Run `node tests/studio.mjs` to check the bouquet and gift flow and exported dimensions.

## Android test APK

Open [Releases](https://github.com/mehdiqor/flora-of-words/releases) and download the versioned APK under **Assets**. Open it on Android 7.0 or later with an up-to-date Android System WebView. Sign in with an account that has read access to this private repository.

Pushing a beta tag such as `v1.0.0-beta.1` triggers the Android build and publishes a pre-release with the verified APK. Pushes to main and manual [workflow runs](https://github.com/mehdiqor/flora-of-words/actions/workflows/android-debug.yml) keep test builds in Actions artifacts for 14 days.

Android may ask you to allow app installs from the app that opens the APK. Each GitHub-hosted run can generate a different debug signing key. If Android rejects an update due to a signature mismatch, uninstall the earlier test build first. Uninstalling clears that app’s local data.

For a local build with the Android SDK and JDK 21, run `npm ci`, `npm run build`, `npx cap sync android`, and `cd android && ./gradlew :app:assembleDebug`.