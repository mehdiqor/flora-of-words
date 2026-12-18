import test from "node:test";
import assert from "node:assert/strict";
import { garden, species } from "../src/garden.ts";
for (const [id, name] of species.entries()) {
  test(name, () => {
    for (const size of [5000, 12000, 22000]) {
      const g = garden(id, size);
      assert.equal(g.pos.length, 3 * size);
      assert.equal(g.meta.length, 4 * size);
      for (const a of Object.values(g)) assert.ok(a.every(Number.isFinite));
      for (let i = 0; i < g.normal.length; i += 3) {
        assert.ok(Math.abs(Math.hypot(...g.normal.slice(i, i + 3)) - 1) < 1e-5);
      }
      if (size === 5000) assert.deepEqual(g.pos, garden(id, size).pos);
    }
  });
}

test("mixed bouquets divide a single phrase budget across stems", () => {
  const stems = [0, 5, 6, 8, 9].map((id, color) => ({ id, color }));
  for (const n of [2, 3, 4, 5]) {
    const g = garden(0, 5000, stems.slice(0, n));
    assert.equal(g.pos.length, 15000);
    const slots = new Set();
    for (let i = 0; i < g.meta.length; i += 4)
      slots.add(Math.floor(g.meta[i] / 10));
    assert.equal(slots.size, n);
    for (const values of Object.values(g))
      assert.ok(values.every(Number.isFinite));
  }
});