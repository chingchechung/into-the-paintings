"""Create one disposable coordinate and opening fixture outside the runtime tree."""

import argparse
from pathlib import Path
import sys

import bpy


parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
options = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
output = options.output.resolve()
if output.suffix.lower() != ".glb" or output.exists():
    raise ValueError("Supply a fresh .glb output path for the disposable fixture.")
output.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "METERS"
scene.unit_settings.scale_length = 1

asset_id = "qingming-coordinate-fixture"
root = bpy.data.objects.new(asset_id, None)
root["assetId"] = asset_id
root["frontAxis"] = "+Z"
scene.collection.objects.link(root)
front = bpy.data.objects.new("Facade +Z", None)
front["entranceFacing"] = "+Z"
front.parent = root
# Blender -Y corresponds to glTF +Z with Y-up export.
front.location = (0.35, -1.60, 0.20)
scene.collection.objects.link(front)

image = bpy.data.images.new("Calibration checker", width=2, height=2, alpha=False)
image.pixels = (0.85, 0.45, 0.15, 1.0, 0.10, 0.25, 0.45, 1.0) * 2
image.pack()
material = bpy.data.materials.new("calibration_surface")
material.use_nodes = True
nodes = material.node_tree.nodes
texture = nodes.new("ShaderNodeTexImage")
texture.image = image
material.node_tree.links.new(texture.outputs["Color"], nodes.get("Principled BSDF").inputs["Base Color"])


def block(name, xyz, dimensions):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=xyz)
    mesh = bpy.context.object
    mesh.name = name
    mesh.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    mesh.parent = root
    mesh.data.materials.append(material)


block("Left plinth", (-0.96, 0, 1.25), (0.48, 3.20, 2.50))
block("Right plinth", (0.96, 0, 1.25), (0.48, 3.20, 2.50))
block("Header", (0, 0, 2.75), (2.40, 3.20, 0.50))

result = bpy.ops.export_scene.gltf(
    filepath=str(output), export_format="GLB", export_yup=True,
    export_texcoords=True, export_normals=True, export_extras=True,
    export_cameras=False, export_lights=False, export_animations=False,
)
if "FINISHED" not in result:
    raise RuntimeError("Calibration GLB export failed.")
print(f"Fixture exported with Blender {bpy.app.version_string}: {output.name}")
