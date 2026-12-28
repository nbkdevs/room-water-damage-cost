/**
 * Water Damage Cost by Room Calculator
 * Estimates per-room mitigation (extraction + drying) and rebuild cost ranges
 * using published Wilmer, TX residential water damage restoration tiers and IICRC S500 categories.
 * Informational estimate only — makes no insurance coverage promises.
 */

const ROOM_PROFILES = Object.freeze({
  bathroom: { label: "Bathroom", baseLow: 950, baseHigh: 2100, perSqFtLow: 6.0, perSqFtHigh: 11.5, cabinetAdd: [650, 1800], days: 3 },
  kitchen: { label: "Kitchen", baseLow: 1400, baseHigh: 3200, perSqFtLow: 7.0, perSqFtHigh: 13.5, cabinetAdd: [1200, 3800], days: 4 },
  bedroom: { label: "Bedroom", baseLow: 750, baseHigh: 1650, perSqFtLow: 4.5, perSqFtHigh: 8.5, cabinetAdd: [0, 0], days: 3 },
  living_room: { label: "Living / Family Room", baseLow: 900, baseHigh: 2000, perSqFtLow: 4.75, perSqFtHigh: 9.0, cabinetAdd: [0, 0], days: 4 },
  garage: { label: "Garage / Utility", baseLow: 550, baseHigh: 1200, perSqFtLow: 3.0, perSqFtHigh: 5.5, cabinetAdd: [300, 800], days: 2 },
  hallway: { label: "Hallway / Entry", baseLow: 600, baseHigh: 1300, perSqFtLow: 4.0, perSqFtHigh: 7.5, cabinetAdd: [0, 0], days: 3 }
});

const CAT_MULT = { 1: 1.0, 2: 1.3, 3: 1.75 };
const DISCLAIMER = "Informational estimate only based on published residential restoration ranges. Makes no insurance coverage promises and is not a substitute for an on-site professional inspection.";

function estimateRoomCost(input) {
  if (!input || typeof input !== "object") throw new TypeError("input must be an object.");
  const { roomType, areaSqFt, category = 1, cabinetOrVanityAffected = false, drywallTearout = false } = input;
  const prof = ROOM_PROFILES[roomType];
  if (!prof) throw new RangeError(`Unsupported roomType "${roomType}". Use: ${Object.keys(ROOM_PROFILES).join(", ")}.`);
  if (typeof areaSqFt !== "number" || !Number.isFinite(areaSqFt) || areaSqFt <= 0 || areaSqFt > 10000) {
    throw new RangeError("areaSqFt must be between 0 (exclusive) and 10,000.");
  }
  if (![1, 2, 3].includes(category)) throw new RangeError("category must be 1, 2, or 3.");

  const mult = CAT_MULT[category];
  const mitigationLow = Math.round(Math.max(prof.baseLow * 0.65, areaSqFt * prof.perSqFtLow) * mult);
  const mitigationHigh = Math.round(Math.max(prof.baseHigh * 0.65, areaSqFt * prof.perSqFtHigh) * mult);

  let rebuildLow = 0, rebuildHigh = 0;
  if (drywallTearout) {
    rebuildLow += Math.round(areaSqFt * 3.5);
    rebuildHigh += Math.round(areaSqFt * 6.0);
  }
  if (cabinetOrVanityAffected && prof.cabinetAdd[1] > 0) {
    rebuildLow += prof.cabinetAdd[0];
    rebuildHigh += prof.cabinetAdd[1];
  }

  const totalLow = mitigationLow + rebuildLow;
  const totalHigh = mitigationHigh + rebuildHigh;
  const estimatedDryingDays = prof.days + (category === 3 ? 2 : category === 2 ? 1 : 0);

  const notes = ["Photograph water lines and affected finishes before tear-out."];
  if (cabinetOrVanityAffected) notes.push("Cabinet toe-kicks and vanity boxes trap moisture and often require cavity drying or removal.");
  if (category === 3) notes.push("Category 3 (black water) requires full PPE, containment, and disposal of saturated porous materials.");

  return {
    roomType, roomLabel: prof.label, areaSqFt, category,
    mitigationLow, mitigationHigh, rebuildLow, rebuildHigh,
    totalLow, totalHigh, estimatedDryingDays, notes, disclaimer: DISCLAIMER
  };
}

function estimateHomeCost(rooms) {
  if (!Array.isArray(rooms) || rooms.length === 0) throw new RangeError("rooms must be a non-empty array.");
  const results = rooms.map(estimateRoomCost);
  return {
    rooms: results,
    totalAreaSqFt: Number(results.reduce((s, r) => s + r.areaSqFt, 0).toFixed(1)),
    totalLow: results.reduce((s, r) => s + r.totalLow, 0),
    totalHigh: results.reduce((s, r) => s + r.totalHigh, 0),
    maxDryingDays: Math.max(...results.map((r) => r.estimatedDryingDays)),
    disclaimer: DISCLAIMER
  };
}

globalThis.ToolA = { ROOM_PROFILES, estimateRoomCost, estimateHomeCost };
