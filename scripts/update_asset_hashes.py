#!/usr/bin/env python3
"""Add SHA-256 integrity hashes to every CatCut downloadable asset manifest."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFESTS = (
    "library/manifest.json",
    "library/premium-animated-manifest.json",
    "library/sfx-manifest.json",
)

def main() -> None:
    for relative in MANIFESTS:
        manifest_path = ROOT / relative
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        items = data.get("items")
        if not isinstance(items, list):
            raise SystemExit(f"Invalid asset manifest: {relative}")
        for item in items:
            relative_asset = item.get("file")
            if not isinstance(relative_asset, str):
                raise SystemExit(f"Missing asset path in {relative}")
            asset_path = (ROOT / relative_asset).resolve()
            if ROOT.resolve() not in asset_path.parents or not asset_path.is_file():
                raise SystemExit(f"Asset missing or outside repository: {relative_asset}")
            item["sha256"] = hashlib.sha256(asset_path.read_bytes()).hexdigest()
        manifest_path.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Updated {relative}: {len(items)} checksums")

if __name__ == "__main__":
    main()
