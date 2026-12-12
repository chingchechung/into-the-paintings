"""Build the seven review-only Rainbow Bridge components from the runtime profile."""

import argparse
from bisect import bisect_right
from hashlib import sha256
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rainbow_bridge_masonry import build_masonry
from rainbow_bridge_materials import make_material
from rainbow_bridge_paving import build_approach, build_paving
from rainbow_bridge_railing import build_railing


VARIANTS = {
    'm1': build_masonry, 'm2': build_masonry, 'p1': build_paving, 'p2': build_paving,
    'r1': build_railing, 'r2': build_railing, 'approach': lambda _variant, profile, emit: build_approach(profile, emit),
}
FRAMES = {
    'm': ((-15, 7.3, 10), (0, 4.8, 0)),
    'p': ((-5, 8, 20), (0, 3.15, 15)),
    'r': ((-9, 5.6, 16.4), (-4.22, 3.7, 13)),
    'a': ((-9.6, 5.8, 24.5), (0, 1.3, 20)),
}


class Profile:
    def __init__(self, data):
        self.points = data['stations']
        self.zs = [point['z'] for point in self.points]
        self.landing = data['bridgeDimensions']['landingHeight']

    def height(self, key, z):
        index = bisect_right(self.zs, z)
        if index == 0 or index == len(self.zs):
            return self.points[0 if index == 0 else -1][key]
        a, b = self.points[index - 1:index + 1]
        return a[key] + (b[key] - a[key]) * (z - a['z']) / (b['z'] - a['z'])

    def deck(self, z):
        return self.height('deck', z)

    def soffit(self, z):
        return self.height('soffit', z)

    def stations_between(self, a, b):
        return [a, *(z for z in self.zs if a < z < b), b]


def blender_coordinates(point, landing):
    x, y, z = point
    return x, -z, y - landing


def build_sample(variant, profile, output, renders):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.length_unit = 'METERS'
    scene.unit_settings.scale_length = 1
    collections = {}
    materials = {}

    def category(name):
        if name not in collections:
            collection = bpy.data.collections.new(name)
            scene.collection.children.link(collection)
            collections[name] = collection
        return collections[name]

    asset_id = 'rainbow-bridge-' + variant
    root = bpy.data.objects.new(asset_id, None)
    root['assetId'] = asset_id
    root['frontAxis'] = '+Z'
    root['worldPivotMetres'] = (0, profile.landing, 0)
    category('EXPORT_ROOT').objects.link(root)
    facing = bpy.data.objects.new('Facade +Z', None)
    facing['entranceFacing'] = '+Z'
    facing.location = (0, -2, 0)
    facing.parent = root
    category('REFERENCE_PROFILE').objects.link(facing)

    def emit(name, vertices, faces, material, collection, *, tone=1.0, uv=None):
        vertices = list(vertices)
        faces = list(faces)
        if not faces:
            raise ValueError(f'{name} has no faces')
        if material not in materials:
            materials[material] = make_material(material, variant, output / 'textures')
        data = bpy.data.meshes.new(name)
        data.from_pydata([blender_coordinates(p, profile.landing) for p in vertices], [], faces)
        data.update()
        obj = bpy.data.objects.new(name, data)
        obj.parent = root
        category(collection).objects.link(obj)
        data.materials.append(materials[material])
        linework = data.uv_layers.new(name='Metric UV')
        attribute = data.color_attributes.new(name='Stone and timber tone', type='FLOAT_COLOR', domain='POINT')
        shades = (tone, tone, tone) if isinstance(tone, (float, int)) else tuple(tone)
        for entry in attribute.data:
            entry.color = (*shades[:3], 1.0)
        data.color_attributes.active_color = attribute
        for polygon in data.polygons:
            axes = sorted(range(3), key=lambda axis: abs(polygon.normal[axis]))[:2]
            for corner, loop_index in enumerate(polygon.loop_indices):
                if uv is None:
                    point = data.vertices[data.loops[loop_index].vertex_index].co
                    coords = tuple(point[axis] / .85 for axis in axes)
                else:
                    coords = uv[polygon.index][corner]
                linework.data[loop_index].uv = coords
        return obj

    VARIANTS[variant](variant, profile, emit)
    camera_and_lights(scene, variant, profile.landing)
    sources = [obj for obj in scene.objects if obj.type == 'MESH']
    scene['Authoring'] = 'Meter coordinates from the accepted bridge. Prepared for separate sample review.'
    scene['Artwork reference'] = '1736 Qing Court version, National Palace Museum. Original procedural texture maps.'
    blend = output / 'blender' / f'{asset_id}.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend), relative_remap=False)
    if renders:
        scene.render.filepath = str(output / 'captures' / f'blender-{variant}.jpg')
        bpy.ops.render.render(write_still=True)

    # Join disposable export geometry by material after saving the editable source.
    groups = {material: [] for material in materials}
    for obj in sources:
        groups[obj.data.materials[0].name].append(obj)
    for group in groups.values():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in group:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = group[0]
        if len(group) > 1:
            bpy.ops.object.join()
        export_mesh = bpy.context.object
        export_mesh.name = export_mesh.data.materials[0].name
        triangulate = export_mesh.modifiers.new('Triangulate export n-gons for tangents', 'TRIANGULATE')
        triangulate.min_vertices = 5
        bpy.ops.object.modifier_apply(modifier=triangulate.name)

    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root, *root.children_recursive]:
        obj.select_set(True)
    glb = output / 'glb' / f'{asset_id}.glb'
    result = bpy.ops.export_scene.gltf(
        filepath=str(glb), export_format='GLB', export_yup=True, use_selection=True,
        export_texcoords=True, export_normals=True, export_tangents=True, export_extras=True,
        export_vertex_color='NAME', export_vertex_color_name='Stone and timber tone',
        export_cameras=False, export_lights=False, export_animations=False,
    )
    if 'FINISHED' not in result:
        raise RuntimeError(f'GLB export did not finish for {asset_id}')
    return {'assetId': asset_id, 'variant': variant, 'sourceObjects': len(sources),
            'editable': str(blend.relative_to(output)).replace('\\', '/'),
            'blendSha256': sha256(blend.read_bytes()).hexdigest(),
            'glb': str(glb.relative_to(output)).replace('\\', '/'), 'blender': bpy.app.version_string,
            **({'render': f'captures/blender-{variant}.jpg'} if renders else {})}


def camera_and_lights(scene, variant, landing):
    eye, center = FRAMES[variant[0]]
    target = Vector(blender_coordinates(center, landing))
    camera_data = bpy.data.cameras.new('Sample review camera')
    camera_data.lens = 38
    camera = bpy.data.objects.new(camera_data.name, camera_data)
    scene.collection.objects.link(camera)
    camera.location = blender_coordinates(eye, landing)
    camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = camera
    for index, (position, power, size) in enumerate([((-8, 13, 12), 1900, 8), ((7, 8, -7), 1000, 10)]):
        light_data = bpy.data.lights.new(f'Daylight panel {index + 1}', 'AREA')
        light_data.energy = power
        light_data.shape = 'DISK'
        light_data.size = size
        light = bpy.data.objects.new(light_data.name, light_data)
        scene.collection.objects.link(light)
        light.location = blender_coordinates(position, landing)
        light.rotation_euler = (target - light.location).to_track_quat('-Z', 'Y').to_euler()
    scene.world = bpy.data.worlds.new('Neutral daylight stage')
    scene.world.use_nodes = True
    environment = scene.world.node_tree.nodes.get('Background')
    environment.inputs[0].default_value = (.42, .48, .53, 1)
    environment.inputs[1].default_value = .65
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 600
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 90


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('profile', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--renders', action='store_true')
    parser.add_argument('--variant', choices=VARIANTS)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    output = args.output.resolve()
    variants = [args.variant] if args.variant else list(VARIANTS)
    for dirname in ('blender', 'glb', 'textures', 'captures'):
        (output / dirname).mkdir(parents=True, exist_ok=True)
    profile = Profile(json.loads(args.profile.read_text(encoding='utf-8')))
    results = [build_sample(variant, profile, output, args.renders) for variant in variants]
    (output / 'authoring.json').write_text(json.dumps(results, indent=2) + '\n', encoding='utf-8')
