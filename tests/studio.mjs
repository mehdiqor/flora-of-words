import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1200, height: 800 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(12000);
  await p.goto(process.env.FLORA_URL || "http://localhost:5187");
  await p.click("#arrange");
  await p.selectOption("#stems select:first-child >> nth=1", "Orchid");
  await p.selectOption("#stems select >> nth=3", "Sky");
  await p.click("#applyMix");
  const preview = async (name) => {
    if (process.env.PREVIEWS)
      await p.screenshot({ path: "/tmp/flower-" + name + ".png" });
  };
  await preview("bouquet");
  assert.equal(await p.innerText("h1"), "Bouquet");
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (url) => (window.copied = url) },
    }),
  );
  await p.click("#gift");
  await p.fill("#recipient", "مریم");
  await p.fill("#note", "برای تو 🌸");
  await p.click("#copyGift");
  const url = await p.evaluate(() => window.copied);
  assert.ok(url.includes("mix="));
  await p.click("#gifts summary");
  await p.fill("#pasteGift", url);
  await p.click("#openLink");
  await p.waitForSelector("#card[open]");
  assert.equal(await p.innerText("#dedication"), "مریم");
  await p.click("#unwrap");
  assert.equal(await p.innerText("#reveal"), "برای تو 🌸");
  assert.equal(await p.innerText("h1"), "Bouquet");
  await p.click("#hideLetter");
  for (const dims of ["3840x2160", "1080x1920", "2160x3840", "1080x1080"]) {
    await p.click("#edit");
    await p.selectOption("#format", dims);
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("#studioSave"),
    ]);
    const bytes = await readFile(await file.path());
    assert.equal(bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20), dims);
    console.log(dims, bytes.length);
  }
  await p.setViewportSize({ width: 375, height: 812 });
  await p.click("#more");
  await p.getByRole("button", { name: "Water Lily" }).click();
  await preview("phone");
  await p.click("#edit");
  await p.selectOption("#format", "1080x1920");
  await p.locator("#duration").press("Home");
  const [movie] = await Promise.all([
    p.waitForEvent("download", { timeout: 150000 }),
    p.click("#record"),
  ]);
  if (process.env.PREVIEWS) await movie.saveAs("/tmp/studio-export.webm");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}