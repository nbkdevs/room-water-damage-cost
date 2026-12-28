#!/usr/bin/env node
import { estimateRoomCost } from "../src/index.js";

const HELP = `room-water-damage-cost — Estimate per-room water damage mitigation and rebuild cost ranges.

Usage:
  room-water-damage-cost --room <type> --area <sqft> [options]

Options:
  --room <type>     bathroom | kitchen | bedroom | living_room | garage | hallway (required)
  --area <sqft>     Affected room area in sq ft (required, > 0)
  --category <1-3>  Water category 1, 2, or 3 (default: 1)
  --drywall         Include drywall/insulation tear-out & rebuild
  --cabinets        Flag wet cabinets / vanity
  --json            Output JSON
  -h, --help        Show this help message
`;
const args = process.argv.slice(2);
if (args.length === 0 || args.includes("-h") || args.includes("--help")) { console.log(HELP); process.exit(0); }
const get = (f, d) => { const i = args.indexOf(f); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
try {
  const res = estimateRoomCost({
    roomType: get("--room"),
    areaSqFt: Number(get("--area")),
    category: Number(get("--category", "1")),
    drywallTearout: args.includes("--drywall"),
    cabinetOrVanityAffected: args.includes("--cabinets")
  });
  if (args.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    console.log(`${res.roomLabel} (${res.areaSqFt} sq ft, Cat ${res.category})`);
    console.log(`  Mitigation : $${res.mitigationLow.toLocaleString()} - $${res.mitigationHigh.toLocaleString()}`);
    console.log(`  Rebuild    : $${res.rebuildLow.toLocaleString()} - $${res.rebuildHigh.toLocaleString()}`);
    console.log(`  Total      : $${res.totalLow.toLocaleString()} - $${res.totalHigh.toLocaleString()} (~${res.estimatedDryingDays} drying days)`);
    console.log(`\n${res.disclaimer}`);
  }
} catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
