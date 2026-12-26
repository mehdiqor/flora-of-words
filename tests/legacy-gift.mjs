import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const fixture = JSON.parse(
  await readFile(
    new URL("./fixtures/legacy-bouquet.json", import.meta.url),
    "utf8",
  ),
);
const entry = new URL(process.env.FLORA_URL || "http://127.0.0.1:5187");
const standalone = entry.protocol === "file:";
const giftBase = standalone ? "floraofwords://gift/" : entry.href;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});

try {
  const page = await browser.newPage({
    offline: standalone,
    reducedMotion: "reduce",
    viewport: { width: 1100, height: 720 },
  });
  const network = [];
  page.on("request", (request) => {
    if (/^https?:/i.test(request.url())) network.push(request.url());
  });
  page.on("websocket", (socket) => network.push(socket.url()));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (url) => (window.copiedGift = url) },
    });
  });

  await page.goto(entry.href);
  await page.getByRole("heading", { name: "Rose", exact: true }).waitFor();
  if (standalone) assert.deepEqual(network, [], "Standalone startup requests");

  await page.getByRole("button", { name: "Sunflower", exact: true }).click();
  await page.click("#arrange");
  await page.getByLabel("Flower 2", { exact: true }).selectOption("Lavender");
  await page.click("#applyMix");
  await page.click("#edit");
  await page.selectOption("#count", "12000");
  await page.click("#close");
  await page.click("#gift");
  await page.fill("#recipient", fixture.recipient);
  await page.fill("#note", fixture.note);
  await page.click("#copyGift");
  await page.waitForFunction(() => window.copiedGift);
  assert.equal(
    await page.evaluate(() => window.copiedGift),
    giftBase + fixture.fragment,
  );

  await page.click("#gifts summary");
  await page.fill("#pasteGift", giftBase + fixture.fragment);
  await page.click("#openLink");
  await page.locator("#card[open]").waitFor();
  assert.equal(
    await page.locator("#dedication").textContent(),
    fixture.recipient,
  );
  assert.equal(await page.locator("#inscription").textContent(), fixture.note);
  await page.click("#unwrap");
  assert.equal(await page.locator("#reveal").textContent(), fixture.note);
  assert.equal(await page.locator("h1").textContent(), "Bouquet");

  await page.click("#again");
  await page.waitForFunction(
    () => document.querySelector("#reveal").textContent === "",
  );
  await page.waitForFunction(
    (note) => document.querySelector("#reveal").textContent === note,
    fixture.note,
  );
  await page.click("#hideLetter");
  await page.click("#arrange");
  const stems = await page
    .locator("#stems select")
    .evaluateAll((selects) => selects.map((select) => select.value));
  assert.deepEqual(stems, [
    "Sunflower",
    "Honey",
    "Lavender",
    "Lavender",
    "Lavender",
    "Lavender",
  ]);
  await page.click("#builder [data-close]");
  await page.click("#edit");
  assert.equal(await page.locator("#count").inputValue(), "12000");
  assert.equal(await page.locator("#duration").inputValue(), "5");
  if (standalone) assert.deepEqual(network, [], "Standalone gift requests");
  console.log(
    "Legacy bouquet restored and replayed" + (standalone ? " offline" : ""),
  );
} finally {
  await browser.close();
}