"""Metric authoring and packed GLB export shared by the two Phase 4 samples."""

import argparse
from collections import defaultdict
from pathlib import Path
import sys

import bpy
from materials import REPEAT_METRES, material_library


ROOT = Path(__file__).resolve().parents[2]


def begin_asset(anchor_id):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = anchor_id
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1
    scene.unit_settings.length_unit = "METERS"
    return scene


def project_uv(obj, metres=REPEAT_METRES):
    """Map each face in metric planar coordinates using its dominant normal."""
    bpy.context.view_layer.update()
    matrix = obj.matrix_world
    normals = matrix.to_3x3().inverted_safe().transposed()
    mesh = obj.data
    uv = mesh.uv_layers.active or mesh.uv_layers.new(name="Metric UV")
    for polygon in mesh.polygons:
        normal = normals @ polygon.normal
        axis = max(range(3), key=lambda index: abs(normal[index]))
        u, v = ((1, 2), (0, 2), (0, 1))[axis]
        sign = 1 if normal[axis] * (1 if axis == 1 else -1) > 0 else -1
        for loop in polygon.loop_indices:
            point = matrix @ mesh.vertices[mesh.loops[loop].vertex_index].co
            uv.data[loop].uv = (sign * point[u] / metres, point[v] / metres)


def output_directory():
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--output-root", type=Path)
    script_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args, _ = parser.parse_known_args(script_args)
    return args.output_root.resolve() if args.output_root else ROOT


def mark_origin(anchor_id, settings):
    scene = bpy.context.scene
    pivot = bpy.data.objects.new(anchor_id, None)
    pivot.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(pivot)
    pivot["anchorId"] = anchor_id
    pivot["frontAxis"] = "+Z"
    pivot["footprintWidth"] = float(settings["width"])
    pivot["footprintDepth"] = float(settings["depth"])
    pivot["foundationDepth"] = float(settings["foundation_depth"])
    marker = bpy.data.objects.new("Facade +Z", None)
    marker.empty_display_type = "ARROWS"
    marker.empty_display_size = .6
    marker["entranceFacing"] = "+Z"
    scene.collection.objects.link(marker)
    marker.parent = pivot
    marker.location = (float(settings.get("front_x", 0)), -float(settings["depth"]) / 2, float(settings["foundation_depth"]))
    return pivot


def asset_collection(name, object_list):
    scene = bpy.context.scene
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    for obj in object_list:
        for previous in list(obj.users_collection):
            previous.objects.unlink(obj)
        collection.objects.link(obj)


def select_meshes(meshes):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]


def batch_materials(meshes):
    """Create one joined export object per material set after saving editable parts."""
    select_meshes(meshes)
    bpy.ops.object.convert(target="MESH")
    groups = defaultdict(list)
    for obj in sorted(bpy.context.selected_objects, key=lambda item: item.name):
        key = tuple(slot.material.name for slot in obj.material_slots if slot.material)
        groups[key].append(obj)
    for names, group in groups.items():
        select_meshes(group)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        if len(group) > 1:
            bpy.ops.object.join()
        bpy.context.object.name = " · ".join(names) or "Building geometry"


def finish_asset(anchor_id, settings, *, output_root=None):
    output_root = Path(output_root).resolve() if output_root is not None else output_directory()
    source_dir = output_root / "blender" / "source"
    model_dir = output_root / "assets" / "models"
    source_dir.mkdir(parents=True, exist_ok=True)
    model_dir.mkdir(parents=True, exist_ok=True)
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not meshes:
        raise ValueError(f"{anchor_id} has no authored geometry")
    pivot = mark_origin(anchor_id, settings)
    for obj in meshes:
        if obj.parent is None:
            obj.parent = pivot
        if not obj.data.uv_layers:
            project_uv(obj)
    asset_collection(f"{anchor_id} · editable geometry", meshes)
    for item in sorted(bpy.context.scene.objects, key=lambda part: part.name):
        item.select_set(False)
    bpy.context.view_layer.objects.active = None
    bpy.context.preferences.filepaths.save_version = 0
    source = source_dir / f"{anchor_id}.blend"
    model = model_dir / f"{anchor_id}.glb"
    bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)
    batch_materials(meshes)
    result = bpy.ops.export_scene.gltf(
        filepath=str(model), export_format="GLB", export_yup=True,
        export_texcoords=True, export_normals=True, export_extras=True,
        export_materials="EXPORT", export_animations=False, export_cameras=False, export_lights=False,
        export_apply=True,
    )
    if "FINISHED" not in result:
        raise RuntimeError(f"GLB export failed for {anchor_id}")
    print(f"ASSET {anchor_id}: {model.stat().st_size} GLB bytes, {source.stat().st_size} Blender bytes")
