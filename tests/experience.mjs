import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 980, height: 680 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.addInitScript(() => {
    let now = 1000;
    window.draws = 0;
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto.drawElementsInstanced;
    proto.drawElementsInstanced = function (...args) {
      window.draws++;
      return draw.apply(this, args);
    };
    const queue = [];
    window.requestAnimationFrame = (cb) => queue.push(cb);
    window.tick = (frames, step = 100) => {
      for (let i = 0; i < frames; i++)
        queue.splice(0).forEach((cb) => cb((now += step)));
    };
  });
  await p.goto(
    (process.env.FLORA_URL || "http://localhost:5187") + "#density=5000",
  );
  await p.waitForFunction(
    () => document.querySelector("h1").textContent === "Rose",
    null,
    { polling: 100 },
  );
  const tick = (frames, step) =>
    p.evaluate(([n, ms]) => window.tick(n, ms), [frames, step]);
  const click = (selector) => p.locator(selector).evaluate((el) => el.click());
  const snap = async (name) =>
    p.screenshot({
      clip: { x: 200, y: 40, width: 580, height: 535 },
      path: process.env.PREVIEWS ? "/tmp/" + name + ".png" : undefined,
    });
  await tick(1);
  assert.deepEqual(errors, []);
  const before = await snap("start");
  await p.mouse.move(490, 200);
  await tick(1, 0);
  const disturbed = await snap("stir");
  assert.ok(!before.equals(disturbed));
  await tick(12);
  const reset = await snap("returned");
  await p.touchscreen.tap(490, 200);
  await tick(1, 0);
  assert.ok(!reset.equals(await snap("touch")));
  await click("#again");
  await tick(26);
  const bud = await snap("bud");
  assert.ok(!bud.equals(before));
  await click("#play");
  const frozen = await p.evaluate(() => window.draws);
  await tick(5);
  assert.ok(frozen > 0);
  assert.equal(await p.evaluate(() => window.draws), frozen);
  await click("#play");
  await tick(25);
  await snap("end");
  assert.deepEqual(errors, []);
  await tick(40, 50);
  assert.ok(
    await p.evaluate(
      () => document.querySelector("#flower").width < innerWidth,
    ),
  );
  const message =
    "عزیزم،\nدوستت دارم. هر گلبرگ این گل یک خاطره از روزهای خوب ماست. 🌷";
  await click("#compose");
  await p.locator("#letter").fill(message);
  await click("#bloomLetter");
  await tick(25);
  const partial = await p.locator("#reveal").textContent();
  assert.ok(partial.length > 0 && partial.length < message.length);
  await tick(26);
  assert.equal(await p.locator("#reveal").textContent(), message);
  assert.ok(await p.locator("#lang").isDisabled());
  if (process.env.PREVIEWS) await p.screenshot({ path: "/tmp/reading.png" });
  await p.setViewportSize({ width: 375, height: 812 });
  await tick(1);
  if (process.env.PREVIEWS)
    await p.screenshot({ path: "/tmp/reading-phone.png" });
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (url) => {
          window.shared = url;
        },
      },
    }),
  );
  await click("#edit");
  await click("#share");
  const style = new URLSearchParams(
    new URL(await p.evaluate(() => window.shared)).hash.slice(1),
  );
  assert.deepEqual(
    [...style.keys()],
    ["flower", "color", "density", "speed", "lang"],
  );
  assert.ok(!style.toString().includes(encodeURIComponent("عزیزم")));
  await click("#compose");
  await click("#removeLetter");
  assert.equal(await p.locator("#reader").isVisible(), false);
  assert.equal(await p.locator("#lang").isDisabled(), false);
  assert.deepEqual(errors, []);
  console.log("Bloom, pause, pointer response and letter reveal passed");
} finally {
  await browser.close();
}