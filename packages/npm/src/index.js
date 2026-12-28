const ROOM_RATES = {
  kitchen: { low: 1750, high: 3400, label: "Kitchen (cabinets & subfloor)" },
  bathroom: { low: 1500, high: 2950, label: "Bathroom (vanity & tile)" },
  living: { low: 1550, high: 3100, label: "Living / dining room" },
  bedroom: { low: 1400, high: 2700, label: "Bedroom" },
  garage: { low: 1100, high: 2200, label: "Garage / utility room" }
};

export function estimateCostByRoom({
  rooms = ["living"],
  hoursWet = 12,
  sewageInvolved = false,
  moldContainment = false
}) {
  if (!Array.isArray(rooms) || rooms.length === 0) {
    throw new Error("At least one room is required.");
  }
  const durationMult = hoursWet >= 48 ? 1.3 : hoursWet >= 24 ? 1.15 : 1.0;
  const breakdown = rooms.map(r => {
    const cfg = ROOM_RATES[r];
    if (!cfg) throw new Error("Unsupported room type: " + r);
    return {
      room: r,
      label: cfg.label,
      low: Math.round(cfg.low * durationMult),
      high: Math.round(cfg.high * durationMult)
    };
  });

  // Multi-room mobilization efficiency discount after first room
  const multiDiscount = rooms.length >= 4 ? 0.85 : rooms.length >= 2 ? 0.92 : 1.0;
  let totalLow = Math.round(breakdown.reduce((s, b) => s + b.low, 0) * multiDiscount);
  let totalHigh = Math.round(breakdown.reduce((s, b) => s + b.high, 0) * multiDiscount);

  if (sewageInvolved) { totalLow += 650; totalHigh += 1600; }
  if (moldContainment) { totalLow += 550; totalHigh += 1700; }

  const tier = rooms.length === 1 ? "Single Room ($1,400–$2,800 baseline)" : rooms.length <= 3 ? "Multi Room ($2,800–$5,900 baseline)" : "Full Flood ($5,900–$12,000+ baseline)";
  const dryingDays = Math.min(7, 3 + (rooms.length >= 3 ? 1 : 0) + (hoursWet >= 24 ? 1 : 0) + (sewageInvolved ? 1 : 0));

  return {
    roomCount: rooms.length,
    tier,
    breakdown,
    totalLow,
    totalHigh,
    estimatedDryingDays: dryingDays,
    disclaimer: "Planning estimate only; not a substitute for an on-site professional inspection or insurance coverage determination."
  };
}
