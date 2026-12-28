ROOM_RATES = {
    "kitchen": (1750, 3400),
    "bathroom": (1500, 2950),
    "living": (1550, 3100),
    "bedroom": (1400, 2700),
    "garage": (1100, 2200),
}

def estimate_cost_by_room(rooms: list[str], hours_wet: float = 12.0, sewage_involved: bool = False, mold_containment: bool = False) -> dict:
    if not rooms:
        raise ValueError("At least one room is required.")
    dur = 1.3 if hours_wet >= 48 else (1.15 if hours_wet >= 24 else 1.0)
    disc = 0.85 if len(rooms) >= 4 else (0.92 if len(rooms) >= 2 else 1.0)
    lo = hi = 0
    for r in rooms:
        if r not in ROOM_RATES:
            raise ValueError("Unsupported room: " + r)
        lo += round(ROOM_RATES[r][0] * dur)
        hi += round(ROOM_RATES[r][1] * dur)
    total_lo, total_hi = round(lo * disc), round(hi * disc)
    if sewage_involved:
        total_lo += 650; total_hi += 1600
    if mold_containment:
        total_lo += 550; total_hi += 1700
    days = min(7, 3 + (1 if len(rooms) >= 3 else 0) + (1 if hours_wet >= 24 else 0) + (1 if sewage_involved else 0))
    return {"room_count": len(rooms), "total_low": total_lo, "total_high": total_hi, "estimated_drying_days": days}
