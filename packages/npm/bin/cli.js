#!/usr/bin/env node
import { estimateCostByRoom } from "../src/index.js";
const args = process.argv.slice(2);
const get = (f, d) => { const i = args.indexOf(f); return i !== -1 && args[i + 1] ? args[i + 1] : d; };
console.log(JSON.stringify(estimateCostByRoom({
  rooms: get("--rooms", "kitchen,living").split(","),
  hoursWet: Number(get("--hours", "18")),
  sewageInvolved: args.includes("--sewage"),
  moldContainment: args.includes("--mold")
}), null, 2));
