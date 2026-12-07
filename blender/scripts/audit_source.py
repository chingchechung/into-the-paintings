"""Reopen authored Blender sources and record repeatable scene semantics."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

import bpy


def snapshot(path):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False)
    scene = bpy.context.scene
    if scene.unit_settings.system != "METRIC" or scene.unit_settings.scale_length != 1:
        raise ValueError(f"{path.name}: expected one Blender unit per metre")
    images = []
    for image in sorted(bpy.data.images, key=lambda item: item.name):
        if image.source != "FILE":
            continue
        if not image.packed_file or not image.filepath.startswith("//"):
            raise ValueError(f"{path.name}: {image.name} needs a packed, relative image")
        images.append({"name": image.name, "path": image.filepath, "size": list(image.size),
                       "colorSpace": image.colorspace_settings.name, "sha256": sha256(image.packed_file.data).hexdigest()})

    objects = []
    vertices = 0
    for obj in sorted(scene.objects, key=lambda item: item.name):
        record = {"name": obj.name, "parent": obj.parent.name if obj.parent else None,
                  "type": obj.type, "matrix": [list(row) for row in obj.matrix_local],
                  "collections": sorted(group.name for group in obj.users_collection),
                  "extras": {key: obj[key] for key in sorted(obj.keys())}}
        if obj.type == "MESH":
            mesh = obj.data
            vertices += len(mesh.vertices)
            record.update({
                "mesh": mesh.name,
                "vertices": [list(vertex.co) for vertex in mesh.vertices],
                "normals": [list(normal.vector) for normal in mesh.corner_normals],
                "polygons": [[list(face.vertices), face.material_index, face.use_smooth] for face in mesh.polygons],
                "uvs": {layer.name: [list(value.uv) for value in layer.data] for layer in mesh.uv_layers},
                "materials": [material.name for material in mesh.materials],
            })
        objects.append(record)
    digest = sha256(json.dumps({"objects": objects, "images": images}, sort_keys=True).encode()).hexdigest()
    return {"id": scene.name, "meshObjects": sum(obj["type"] == "MESH" for obj in objects), "vertices": vertices,
            "packedImages": images, "sceneSha256": digest}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--compare-root", type=Path)
    parser.add_argument("sources", nargs="+", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

    records = []
    for source in args.sources:
        record = snapshot(source.resolve())
        if args.compare_root:
            repeated = args.compare_root / "blender" / "source" / source.name
            if repeated.is_file():
                other = snapshot(repeated.resolve())
                if record != other:
                    raise ValueError(f"{source.name}: repeated scene geometry or resources differ")
                record["repeatMatch"] = True
        records.append(record)
        print(f"Reopened {record['id']} with {record['meshObjects']} meshes and {len(record['packedImages'])} packed images")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(records, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
