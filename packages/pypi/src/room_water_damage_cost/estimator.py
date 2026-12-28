"""Water Damage Cost by Room Calculator."""
from __future__ import annotations

import math
from dataclasses import asdict, dataclass
from typing import Dict, List, Sequence

ROOM_PROFILES: Dict[str, Dict[str, object]] = {
    "bathroom": {"label": "Bathroom", "base_lo": 950, "base_hi": 2100, "sf_lo": 6.0, "sf_hi": 11.5, "cab": (650, 1800), "days": 3},
    "kitchen": {"label": "Kitchen", "base_lo": 1400, "base_hi": 3200, "sf_lo": 7.0, "sf_hi": 13.5, "cab": (1200, 3800), "days": 4},
    "bedroom": {"label": "Bedroom", "base_lo": 750, "base_hi": 1650, "sf_lo": 4.5, "sf_hi": 8.5, "cab": (0, 0), "days": 3},
    "living_room": {"label": "Living / Family Room", "base_lo": 900, "base_hi": 2000, "sf_lo": 4.75, "sf_hi": 9.0, "cab": (0, 0), "days": 4},
    "garage": {"label": "Garage / Utility", "base_lo": 550, "base_hi": 1200, "sf_lo": 3.0, "sf_hi": 5.5, "cab": (300, 800), "days": 2},
    "hallway": {"label": "Hallway / Entry", "base_lo": 600, "base_hi": 1300, "sf_lo": 4.0, "sf_hi": 7.5, "cab": (0, 0), "days": 3},
}
CAT_MULT = {1: 1.0, 2: 1.3, 3: 1.75}
DISCLAIMER = "Informational estimate only based on published residential restoration ranges. Makes no insurance coverage promises and is not a substitute for an on-site professional inspection."


@dataclass(frozen=True)
class RoomEstimateInput:
    room_type: str
    area_sq_ft: float
    category: int = 1
    cabinet_or_vanity_affected: bool = False
    drywall_tearout: bool = False


@dataclass(frozen=True)
class RoomEstimateResult:
    room_type: str
    room_label: str
    area_sq_ft: float
    category: int
    mitigation_low: int
    mitigation_high: int
    rebuild_low: int
    rebuild_high: int
    total_low: int
    total_high: int
    estimated_drying_days: int
    notes: List[str]
    disclaimer: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


@dataclass(frozen=True)
class MultiRoomCostSummary:
    rooms: List[RoomEstimateResult]
    total_area_sq_ft: float
    total_low: int
    total_high: int
    max_drying_days: int
    disclaimer: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def estimate_room_cost(
    room_type: str,
    area_sq_ft: float,
    category: int = 1,
    cabinet_or_vanity_affected: bool = False,
    drywall_tearout: bool = False,
) -> RoomEstimateResult:
    if room_type not in ROOM_PROFILES:
        raise ValueError(f"Unsupported room_type '{room_type}'.")
    if not (math.isfinite(area_sq_ft) and 0 < area_sq_ft <= 10000):
        raise ValueError("area_sq_ft must be between 0 (exclusive) and 10,000.")
    if category not in CAT_MULT:
        raise ValueError("category must be 1, 2, or 3.")

    p = ROOM_PROFILES[room_type]
    m = CAT_MULT[category]
    mit_lo = round(max(float(p["base_lo"]) * 0.65, area_sq_ft * float(p["sf_lo"])) * m)
    mit_hi = round(max(float(p["base_hi"]) * 0.65, area_sq_ft * float(p["sf_hi"])) * m)
    reb_lo, reb_hi = 0, 0
    if drywall_tearout:
        reb_lo += round(area_sq_ft * 3.5)
        reb_hi += round(area_sq_ft * 6.0)
    cab = p["cab"]
    if cabinet_or_vanity_affected and cab[1] > 0:
        reb_lo += int(cab[0])
        reb_hi += int(cab[1])
    days = int(p["days"]) + (2 if category == 3 else (1 if category == 2 else 0))
    notes = ["Photograph water lines and affected finishes before tear-out."]
    if cabinet_or_vanity_affected:
        notes.append("Wet cabinets and vanity boxes often need toe-kick venting or removal.")
    if category == 3:
        notes.append("Category 3 (black water) requires full PPE, containment, and porous disposal.")

    return RoomEstimateResult(
        room_type=room_type,
        room_label=str(p["label"]),
        area_sq_ft=area_sq_ft,
        category=category,
        mitigation_low=mit_lo,
        mitigation_high=mit_hi,
        rebuild_low=reb_lo,
        rebuild_high=reb_hi,
        total_low=mit_lo + reb_lo,
        total_high=mit_hi + reb_hi,
        estimated_drying_days=days,
        notes=notes,
        disclaimer=DISCLAIMER,
    )


def estimate_home_cost(rooms: Sequence[RoomEstimateInput]) -> MultiRoomCostSummary:
    if not rooms:
        raise ValueError("rooms must be non-empty.")
    res = [estimate_room_cost(r.room_type, r.area_sq_ft, r.category, r.cabinet_or_vanity_affected, r.drywall_tearout) for r in rooms]
    return MultiRoomCostSummary(
        rooms=res,
        total_area_sq_ft=round(sum(r.area_sq_ft for r in res), 1),
        total_low=sum(r.total_low for r in res),
        total_high=sum(r.total_high for r in res),
        max_drying_days=max(r.estimated_drying_days for r in res),
        disclaimer=DISCLAIMER,
    )
