import { prepareLetter, revealCount } from "../src/letter.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("All letter text survives segmentation within the atlas budget", () => {
  for (const value of [
    "دوستت دارم\nهمیشه",
    "愛してる".repeat(300),
    "a\n".repeat(600),
    "💌".repeat(600),
    "  ",
  ]) {
    const { pieces, clusters } = prepareLetter(value);
    assert.equal(clusters.join(""), value.trim());
    assert.ok(pieces.length <= 120);
    assert.equal(pieces.join("").replace(/\s/g, ""), value.replace(/\s/g, ""));
  }
});
test("Reveal keeps emoji intact and reaches the last character", () => {
  const { clusters } = prepareLetter("🌹👩‍❤️‍👩");
  assert.equal(clusters.length, 2);
  assert.equal(revealCount(2, 0), 0);
  assert.equal(revealCount(2, 0.6), 1);
  assert.equal(revealCount(2, 1), 2);
});