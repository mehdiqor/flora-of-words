# Flora of Words

Grow interactive 3D flowers from words. Choose from five species, bloom phrases in 120 languages, or turn a personal letter into petals. The app runs in the browser with TypeScript, Vite, and Three.js.

Open [dist/Flora.html](dist/Flora.html) directly after building. The entire scene, fonts, and license notices are embedded. For shareable style links, serve the contents of dist on a static host. Links point to the current host and exclude custom messages. Images and videos include the visible text.

## Development

Use Node 22.23 or later. Run `npm ci`, then `npm run dev -- --port 5187`. Run `npm test` for deterministic geometry checks across all densities and `npm run build` for type checking and static output. Run `npx playwright install chromium` and `npm run smoke` against the local server. FLORA_URL can also point to the built file.

Choose Rose, Lily, Sakura, Lycoris or Sunflower. Each flower remembers its own color during a session. Sunflower opens in honey gold with two staggered rings of petals and a spiral disk.

Drag to orbit, pinch or scroll to zoom, double click to reset. Arrow keys select species, Space pauses, F toggles focus. Replay runs the scatter-to-bloom sequence. Customize changes language, message, petal color, density and duration. Record bloom captures the canvas without sound using the browser's available format. Keep the tab visible during recording.

## Implementation and limits

The surface generator in src/garden.ts uses deterministic strip sampling. The WebGL renderer batches glyph phrases into one instanced draw with a depth surface and rim pass. The limited Canvas 2D fallback draws 5,000 phrases. Text may overlap at grazing angles. The 120 language entries in src/phrases.ts are draft translations pending native review. Selected phrases were cross-checked with [Omniglot](https://omniglot.com/language/phrases/iloveyou.htm). Custom messages outside the bundled font subsets may need system fonts. Some are gender-specific. The original HTML references and movie are excluded from the build. See public/NOTICE.txt for bundled dependencies.

Verified in headless Chromium with software WebGL. Performance on physical mobile devices and Safari remains unmeasured.

## Interactive bloom

Use Replay for a camera move with directional light and depth-based text softening. Hover over the flower or tap it to scatter the nearby words. Customize lets you turn both effects off individually. Both start off with reduced motion and require WebGL 2.

Open Love letter (the envelope on mobile), write up to 1,200 UTF-16 units and choose Bloom letter. The letter appears as the flower opens. Reduced motion shows the complete message immediately. Close the reading panel to keep the flower, or use Remove in the editor to restore your previous phrase settings. The letter lives in memory for the page session. Style links exclude it. PNG and video exports include text on the flower and omit the reading panel.

Run `node tests/experience.mjs` with the same environment as the smoke test for controlled animation and letter checks.