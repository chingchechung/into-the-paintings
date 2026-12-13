"""Author the full Rainbow Bridge, its lower detail levels and the proof renders."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rainbow_bridge_materials import make_material
from rainbow_bridge_production_deck import build_deck
from rainbow_bridge_production_masonry import build_masonry
from rainbow_bridge_production_materials import ROLE_SETS, ROLE_TONES, shared_materials
from rainbow_bridge_samples import FRAMES, Profile, blender_coordinates, camera_and_lights


def build(profile, output, lod, renders, historical=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.length_unit = 'METERS'
    scene.unit_settings.scale_length = 1
    scene['Artwork reference'] = '1736 Qing Court version, National Palace Museum. Original textures and models.'
    scene['Engineering source'] = 'Qingming runtime deckHeight and archMeshClearance profile stations.'
    collections = {}

    def category(name):
        if name not in collections:
            collections[name] = bpy.data.collections.new(name)
            scene.collection.children.link(collections[name])
        return collections[name]

    asset_id = 'rainbow-bridge' if lod == 0 else f'rainbow-bridge-lod{lod}'
    root = bpy.data.objects.new(asset_id, None)
    root['assetId'] = asset_id
    root['frontAxis'] = '+Z'
    root['worldPivotMetres'] = (0, profile.landing, 0)
    root['lod'] = lod
    category('EXPORT_ROOT').objects.link(root)
    facing = bpy.data.objects.new('Facade +Z', None)
    facing['entranceFacing'] = '+Z'
    facing.location = (0, -2, 0)
    facing.parent = root
    category('REFERENCE_PROFILE').objects.link(facing)

    materials = shared_materials(output / 'textures') if not historical else {
        role: make_material(role, {'stone_paving': 'p1', 'timber_rail': 'r1'}.get(role, 'm2'), output / 'textures')
        for role in ROLE_SETS
    }
    batches = {role: [] for role in materials}

    def emit(name, vertices, faces, material, collection, *, tone=1., uv=None):
        name = f'{collection} · {name}'
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([blender_coordinates(point, profile.landing) for point in vertices], [], list(faces))
        mesh.update()
        mesh.materials.append(materials[material])
        obj = bpy.data.objects.new(name, mesh)
        obj.parent = root
        category(collection).objects.link(obj)
        batches[material].append(obj)
        linework = mesh.uv_layers.new(name='Metric UV')
        shades = (tone,) * 3 if isinstance(tone, (int, float)) else tone
        if not historical:
            shades = tuple(a * b for a, b in zip(shades, ROLE_TONES[material]))
        colors = mesh.color_attributes.new(name='Stone and timber tone', type='FLOAT_COLOR', domain='POINT')
        colors.data.foreach_set('color', [*shades[:3], 1.] * len(mesh.vertices))
        mesh.color_attributes.active_color = colors
        for face in mesh.polygons:
            axes = sorted(range(3), key=lambda axis: abs(face.normal[axis]))[:2]
            for index, loop in enumerate(face.loop_indices):
                point = mesh.vertices[mesh.loops[loop].vertex_index].co
                linework.data[loop].uv = uv[face.index][index] if uv is not None else tuple(point[axis] / .85 for axis in axes)
        return obj

    build_masonry(profile, emit, lod)
    build_deck(profile, emit, lod)
    count = sum(map(len, batches.values()))
    result = {'assetId': asset_id, 'lod': lod, 'blender': bpy.app.version_string, 'sourceObjects': count,
              'materials': list(materials)}
    if lod == 0 and not historical:
        FRAMES['f'] = ((-31, 13.0, 25), (0, 2.8, 0))
        camera_and_lights(scene, 'full', profile.landing)
        scene.camera.data.lens = 25
        scene.render.resolution_x = 1200
        scene.render.resolution_y = 800
        blend = output / 'blender' / 'rainbow-bridge.blend'
        bpy.ops.wm.save_as_mainfile(filepath=str(blend), relative_remap=False, compress=True)
        result.update(editable='blender/rainbow-bridge.blend', blendBytes=blend.stat().st_size,
                      blendSha256=sha256(blend.read_bytes()).hexdigest())
        if renders:
            scene.render.filepath = str(output / 'captures' / 'blender-overview.jpg')
            bpy.ops.render.render(write_still=True)
            result['render'] = 'captures/blender-overview.jpg'

    for role, objects in batches.items():
        if not objects:
            raise RuntimeError(f'Missing {role} geometry on {asset_id}')
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects) > 1:
            bpy.ops.object.join()
        batch = bpy.context.object
        batch.name = role
        triangulate = batch.modifiers.new('Triangulate export n-gons for tangents', 'TRIANGULATE')
        triangulate.min_vertices = 5
        bpy.ops.object.modifier_apply(modifier=triangulate.name)

    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root, *root.children_recursive]:
        obj.select_set(True)
    filename = 'rainbow-bridge-before-materials.glb' if historical else f'{asset_id}.glb'
    glb = output / 'glb' / filename
    finished = bpy.ops.export_scene.gltf(
        filepath=str(glb), export_format='GLB', export_yup=True, use_selection=True,
        export_texcoords=True, export_normals=True, export_tangents=True, export_extras=True,
        export_vertex_color='NAME', export_vertex_color_name='Stone and timber tone',
        export_cameras=False, export_lights=False, export_animations=False,
    )
    if 'FINISHED' not in finished:
        raise RuntimeError(f'GLB export did not finish for {asset_id}')
    result.update(glb=f'glb/{filename}', bytes=glb.stat().st_size, sha256=sha256(glb.read_bytes()).hexdigest())
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('profile', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--renders', action='store_true')
    parser.add_argument('--before-materials', action='store_true')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    output = args.output.resolve()
    for name in ('blender', 'glb', 'textures', 'captures'):
        (output / name).mkdir(parents=True, exist_ok=True)
    profile = Profile(json.loads(args.profile.read_text(encoding='utf-8')))
    reports = [build(profile, output, lod, args.renders) for lod in range(3)]
    if args.before_materials:
        reports.append(build(profile, output, 0, False, historical=True))
    (output / 'authoring.json').write_text(json.dumps(reports, indent=2) + '\n', encoding='utf-8')
