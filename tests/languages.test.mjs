import test from "node:test";
import assert from "node:assert/strict";
import { phrases } from "../src/phrases.ts";
import { atlas } from "../src/text.ts";
test("All 120 phrases fit in the atlas and occur at every density", () => {
  const words = Object.values(phrases);
  assert.equal(words.length, 120);
  assert.ok(words.every((w) => w.trim().length));
  const noop = () => {};
  const ctx = {
    measureText: () => ({
      width: 200,
      actualBoundingBoxAscent: 18,
      actualBoundingBoxDescent: 10,
      actualBoundingBoxLeft: 100,
      actualBoundingBoxRight: 100,
    }),
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    fillText: noop,
  };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try {
    for (const n of [5000, 12000, 22000]) {
      const { uv } = atlas(words, n);
      const cells = new Set();
      for (let i = 0; i < uv.length; i += 4) {
        const [x, y, w, h] = uv.subarray(i, i + 4);
        assert.ok(x >= 0 && y >= 0 && x + w <= 1 && y + h <= 1);
        cells.add(x + ":" + y);
      }
      assert.equal(cells.size, 120);
    }
  } finally {
    delete globalThis.document;
  }
});