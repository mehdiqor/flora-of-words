import { chromium } from "playwright";
import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 720 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(process.env.FLORA_URL || "http://localhost:5187");
  await page.locator('h1:has-text("Rose")').waitFor();
  for (const name of ["Sakura", "Lycoris", "Lily", "Rose", "Sunflower"]) {
    await page.locator("nav button:visible").filter({ hasText: name }).click();
    assert.equal(await page.locator("h1").innerText(), name);
  }
  await page.click("#more");
  for (const name of [
    "Tulip",
    "Orchid",
    "Water Lily",
    "Daffodil",
    "Lavender",
  ]) {
    await page.locator("nav button:visible").filter({ hasText: name }).click();
    assert.equal(await page.locator("h1").innerText(), name);
  }
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("h1").innerText(), "Rose");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await page.locator("h1").innerText(), "Lavender");
  await page.click("#edit");
  assert.equal(await page.locator("#lang option").count(), 121);
  for (const name of [
    "Chinese",
    "Japanese",
    "Korean",
    "Hindi",
    "Persian",
    "Zulu",
    "",
  ]) {
    await page.selectOption("#lang", name);
    assert.equal(await page.locator("#lang").inputValue(), name);
  }
  await page.fill("#phrase", "دوستت دارم");
  await page.selectOption("#count", "5000");
  await page.locator("#duration").press("Home");
  await page.click("#colors button:nth-child(3)");
  await page.click("#close");
  await page.click("#plus");
  assert.equal(await page.innerText("#scale"), "120%");
  for (const button of ["#save", "#record"]) {
    if (button === "#record") await page.click("#edit");
    const [file] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.click(button),
    ]);
    const size = (await stat(await file.path())).size;
    console.log(file.suggestedFilename(), size);
    assert.ok(size > 10000);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#play");
  await page.click("#full");
  assert.equal(await page.locator("nav").isVisible(), false);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("nav").isVisible(), true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}