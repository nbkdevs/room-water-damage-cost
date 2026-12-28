import test from "node:test";
import assert from "node:assert/strict";
import { estimateCostByRoom } from "../src/index.js";

test("single bedroom aligns with published single-room range", () => {
  const r = estimateCostByRoom({ rooms: ["bedroom"], hoursWet: 8 });
  assert.equal(r.totalLow, 1400);
  assert.equal(r.totalHigh, 2700);
  assert.equal(r.estimatedDryingDays, 3);
});

test("multi-room with sewage escalates cost and drying days", () => {
  const r = estimateCostByRoom({ rooms: ["kitchen", "living", "bedroom"], hoursWet: 30, sewageInvolved: true });
  assert.ok(r.totalLow > 4500);
  assert.equal(r.estimatedDryingDays, 6);
});

test("rejects empty rooms", () => {
  assert.throws(() => estimateCostByRoom({ rooms: [] }));
});
