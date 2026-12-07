"""Exercise materials, metric geometry, editable save and +Z-front GLB export."""

from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import begin_asset, finish_asset, material_library


begin_asset("metric-smoke")
materials = material_library()
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 1.5))
block = bpy.context.object
block.name = "Two by one metre plinth with three metre height"
block.dimensions = (2, 1, 3)
block.data.materials.append(materials["limestone"])
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.5, -0.35, 1.5))
panel = bpy.context.object
panel.name = "Amber front inspection panel"
panel.dimensions = (.3, .31, .7)
panel.data.materials.append(materials["glow"])
finish_asset("metric-smoke", {"width": 2, "depth": 1, "foundation_depth": 0, "front_x": .5})
