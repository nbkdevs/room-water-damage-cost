import json, subprocess, sys, pytest
from room_water_damage_cost import RoomEstimateInput, estimate_home_cost, estimate_room_cost

def test_kitchen_full_scope():
    r = estimate_room_cost("kitchen", 180, category=2, cabinet_or_vanity_affected=True, drywall_tearout=True)
    assert r.total_high > r.total_low and r.rebuild_low >= 1800 and r.estimated_drying_days == 5

def test_home_aggregation():
    h = estimate_home_cost([RoomEstimateInput("bathroom", 75, 2, True), RoomEstimateInput("hallway", 60, 2)])
    assert h.total_area_sq_ft == 135.0 and h.total_high > h.total_low

def test_validation_and_cli():
    with pytest.raises(ValueError): estimate_room_cost("attic", 100)
    with pytest.raises(ValueError): estimate_room_cost("kitchen", -5)
    h = subprocess.run([sys.executable, "-m", "room_water_damage_cost.cli", "--help"], capture_output=True, text=True, check=True)
    assert "usage:" in h.stdout.lower()
    j = subprocess.run([sys.executable, "-m", "room_water_damage_cost.cli", "--room", "kitchen", "--area", "160", "--json"], capture_output=True, text=True, check=True)
    assert json.loads(j.stdout)["room_type"] == "kitchen"
