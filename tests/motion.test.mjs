import test from "node:test";
import assert from "node:assert/strict";
import { shot, Trail } from "../src/motion.ts";
test("The lens returns to the selected view and respects reduced motion", () => {
  for (const t of [0, 1]) {
    const view = shot(t, true);
    assert.equal(view.zoom, 1);
    assert.ok(Math.abs(view.yaw) < 1e-8);
  }
  assert.ok(shot(0.5, true).zoom > 1);
  assert.equal(shot(0.5, false).aperture, 0);
});
test("Pointer traces hold while paused and fully dissipate", () => {
  const t = new Trail();
  t.push(20, 30, 1);
  t.advance(0);
  assert.equal(t.points[5], 1);
  t.advance(0.5);
  assert.ok(t.points[5] > 0 && t.points[5] < 1);
  t.advance(0.7);
  assert.equal(t.points[5], 0);
});