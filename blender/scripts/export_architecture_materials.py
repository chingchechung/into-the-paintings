"""Export reusable architecture PNGs and PBR settings without an asset scene."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from materials import GLOW_SRGB, GLOW_STRENGTH, IRON_METALLIC, MATERIALS, REPEAT_METRES, SIZE, linear, texture_pngs


def export_palette(output):
    output.mkdir(parents=True, exist_ok=True)
    entries = {}
    # Exact pixel count for the complete 128-to-1 mip chain, uploaded as RGBA8.
    mip_bytes = 4 * sum((SIZE >> level) ** 2 for level in range(SIZE.bit_length()))
    for key, (name, srgb, roughness, pattern, strength) in MATERIALS.items():
        maps = {}
        if pattern:
            for role, png, color_space in texture_pngs(srgb, pattern):
                filename = f"{key}-{role}.png"
                (output / filename).write_bytes(png)
                maps[role] = {
                    "file": filename, "colorSpace": color_space, "width": SIZE, "height": SIZE,
                    "bytes": len(png), "sha256": sha256(png).hexdigest(), "estimatedRgba8MipBytes": mip_bytes,
                }
        entries[key] = {
            "name": name, "sourceSrgb8": srgb,
            "baseColorFactorLinear": [1, 1, 1] if pattern else [round(linear(value), 8) for value in srgb],
            "normalScale": strength, "roughnessFactor": roughness,
            "metallicFactor": IRON_METALLIC if key == "dark" else 0,
            "emissiveFactorLinear": [round(linear(value), 8) for value in GLOW_SRGB] if key == "glow" else [0, 0, 0],
            "emissiveStrength": GLOW_STRENGTH if key == "glow" else 0,
            "repeatMetres": REPEAT_METRES if pattern else None, "pattern": pattern, "maps": maps,
        }
    catalog = {"schemaVersion": 1, "materials": entries}
    (output / "catalog.json").write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"Exported {len(entries)} material roles and {sum(len(entry['maps']) for entry in entries.values())} maps")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    export_palette(args.output)
