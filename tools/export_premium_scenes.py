#!/usr/bin/env python3
"""Export self-contained premium JSON scenes with catalog palette overrides."""
import argparse
import json
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    manifest = json.loads((root / "library/premium-animated-manifest.json").read_text())
    for item in manifest["items"]:
        scene = json.loads((root / item["file"]).read_text())
        scene["colors"] = item.get("palette", scene["colors"])
        dest = args.output / item["group"] / Path(item["file"]).name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(scene, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Exported {len(manifest['items'])} transparent vector scenes")

if __name__ == "__main__":
    main()
