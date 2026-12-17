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