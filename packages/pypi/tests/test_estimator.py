import unittest
from room_water_damage_cost import estimate_cost_by_room

class TestRoomCost(unittest.TestCase):
    def test_single_bedroom(self):
        r = estimate_cost_by_room(["bedroom"], 8)
        self.assertEqual(r["total_low"], 1400)
        self.assertEqual(r["total_high"], 2700)

    def test_invalid_empty(self):
        with self.assertRaises(ValueError):
            estimate_cost_by_room([])

if __name__ == "__main__":
    unittest.main()
