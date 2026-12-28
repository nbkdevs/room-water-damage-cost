import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { estimateRoomCost, estimateHomeCost } from "../src/index.js";

const cli = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

test("estimates kitchen with cabinets and drywall", () => {
  const r = estimateRoomCost({ roomType: "kitchen", areaSqFt: 180, category: 2, cabinetOrVanityAffected: true, drywallTearout: true });
  assert.ok(r.totalHigh > r.totalLow);
  assert.ok(r.rebuildLow >= 1800);
  assert.equal(r.estimatedDryingDays, 5);
});

test("aggregates multi-room home cost", () => {
  const h = estimateHomeCost([
    { roomType: "bathroom", areaSqFt: 75, category: 2, cabinetOrVanityAffected: true },
    { roomType: "hallway", areaSqFt: 60, category: 2 }
  ]);
  assert.equal(h.totalAreaSqFt, 135);
  assert.ok(h.totalHigh > h.totalLow);
});

test("validates inputs and CLI", () => {
  assert.throws(() => estimateRoomCost({ roomType: "attic", areaSqFt: 100 }), RangeError);
  assert.throws(() => estimateRoomCost({ roomType: "kitchen", areaSqFt: 0 }), RangeError);
  assert.match(execFileSync(process.execPath, [cli, "--help"], { encoding: "utf8" }), /Usage:/);
  const out = JSON.parse(execFileSync(process.execPath, [cli, "--room", "kitchen", "--area", "160", "--json"], { encoding: "utf8" }));
  assert.equal(out.roomType, "kitchen");
});
