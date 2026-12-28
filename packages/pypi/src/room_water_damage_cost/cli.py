import argparse, json
from .estimator import estimate_cost_by_room

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--rooms", default="kitchen,living")
    p.add_argument("--hours", type=float, default=18.0)
    p.add_argument("--sewage", action="store_true")
    p.add_argument("--mold", action="store_true")
    a = p.parse_args()
    print(json.dumps(estimate_cost_by_room(a.rooms.split(","), a.hours, a.sewage, a.mold), indent=2))

if __name__ == "__main__":
    main()
