from __future__ import annotations
import argparse, json, sys
from typing import Optional, Sequence
from .estimator import ROOM_PROFILES, estimate_room_cost

def main(argv: Optional[Sequence[str]] = None) -> int:
    p = argparse.ArgumentParser(prog="room-water-damage-cost", description="Estimate per-room water damage mitigation and rebuild cost ranges.")
    p.add_argument("--room", choices=list(ROOM_PROFILES.keys()), required=True, help="Room type")
    p.add_argument("--area", type=float, required=True, help="Affected room area in sq ft (> 0)")
    p.add_argument("--category", type=int, choices=[1, 2, 3], default=1, help="Water category (1-3)")
    p.add_argument("--drywall", action="store_true", help="Include drywall tear-out & rebuild")
    p.add_argument("--cabinets", action="store_true", help="Flag wet cabinets/vanity")
    p.add_argument("--json", action="store_true", dest="as_json", help="Output JSON")
    args = p.parse_args(argv)
    try:
        r = estimate_room_cost(args.room, args.area, args.category, args.cabinets, args.drywall)
    except ValueError as e:
        print(f"Error: {e}", file=sys.stderr)
        return 2
    if args.as_json:
        print(json.dumps(r.to_dict(), indent=2))
    else:
        print(f"{r.room_label} ({r.area_sq_ft} sq ft, Cat {r.category}): ${r.total_low:,} - ${r.total_high:,} (~{r.estimated_drying_days}d)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
