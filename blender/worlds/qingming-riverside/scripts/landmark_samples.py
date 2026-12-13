"""Save editable collections first. Only transient export copies are batched."""
import argparse
from hashlib import sha256
from importlib import import_module
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from landmark_kit import Kit
from landmark_materials import colour, material, maps, SWATCHES, WOOD
from rainbow_bridge_samples import blender_coordinates, camera_and_lights, FRAMES

GROUPS = dict(timber='timber', gate='city', wall='city', gateway='garden',
              island='garden', outlook='garden', palace='palace', songzhu='palace')
EYES = dict(timber=(-32,13,19), gate=(-14,10,28), wall=(-14,9,7),
            gateway=(8,5,14), island=(7,4,8), outlook=(10,6,15),
            palace=(-13,8,20), songzhu=(11,6,18))


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def build(sample, profile, dest, renders, *, production=None):
    label = sample if production is None else f'{sample}-lod{production.lod}'
    folder = dest/label
    folder.mkdir(parents=True)
    textures = folder/'textures'
    textures.mkdir()
    asset, pivot, yaw, size = profile['specs'][sample]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1
    scene.unit_settings.length_unit = 'METERS'
    scene['Source'] = '1736 Qing Court version. Local study only. Procedural maps. Representative sample.'
    root = bpy.data.objects.new(asset, None)
    scene.collection.objects.link(root)
    root['assetId'], root['sampleId'], root['frontAxis'] = asset, sample, '+Z'
    root['worldPivotMetres'], root['worldYaw'] = pivot, yaw
    if production is not None:
        scene['Source'] = 'Qing Court 1736 interpretation. Original metric construction and procedural materials.'
        del root['sampleId']
        root['variantId'], root['lod'] = sample, production.lod
    facing = bpy.data.objects.new('Facade +Z', None)
    facing.parent, facing.location, facing['entranceFacing'] = root, (0,-2,0), '+Z'
    scene.collection.objects.link(facing)
    images, batches, materials, collections = {}, {}, {}, {}

    def emit(name, role, vertices, faces, tone, grain=None):
        if role not in materials:
            family = role in WOOD
            if family not in images:
                images[family] = maps(textures, family)
            materials[role] = material(role, images[family])
            collections[role] = bpy.data.collections.new(role)
            scene.collection.children.link(collections[role])
            batches[role] = []
        data = bpy.data.meshes.new(name)
        data.from_pydata([blender_coordinates(p,0) for p in vertices], [], list(faces))
        data.update()
        data.materials.append(materials[role])
        obj = bpy.data.objects.new(name,data)
        obj.parent = root
        collections[role].objects.link(obj)
        batches[role].append(obj)
        uvs = data.uv_layers.new(name='Metric UV')
        colors = data.color_attributes.new(name='Stone and timber tone', type='FLOAT_COLOR',domain='POINT')
        colors.data.foreach_set('color', [*colour(role,tone),1.] * len(data.vertices))
        data.color_attributes.active_color = colors
        along = Vector(blender_coordinates(grain,0)) if grain is not None else Vector((1,0,0))
        for poly in data.polygons:
            n = poly.normal
            # Project longitudinal grain onto the member face. Caps use a stable tangent.
            u = along - n*along.dot(n)
            if u.length < .01:
                u = n.orthogonal()
            u.normalize()
            v = n.cross(u)
            for loop in poly.loop_indices:
                p = data.vertices[data.loops[loop].vertex_index].co
                uvs.data[loop].uv = (p.dot(u)/(1.68 if role in WOOD else .85), p.dot(v)/.85)

    if production is None:
        source = 'landmark_'+GROUPS[sample]
        kit = Kit(emit, profile['stations'])
    else:
        source = production.module
        kit = production(emit, profile['stations'])
    if production is not None and hasattr(production, 'assemble'):
        production.assemble(kit)
    else:
        getattr(import_module(source), sample)(kit)
    FRAMES['l'] = EYES.get(sample, (19,11,19) if sample=='north' else (-9,7,15)), (0,1.33 if sample=='timber' else size[1]*.47,0)
    camera_and_lights(scene,'landmark',0)
    scene.camera.data.lens = {'timber':22,'wall':26,'gate':30}.get(sample,30)
    scene.render.resolution_x, scene.render.resolution_y = 1080,720
    scene.cycles.samples = 9
    for lamp in [o for o in scene.objects if o.type == 'LIGHT']:
        lamp.location *= 1.75
        lamp.data.energy *= 2.8
        lamp.rotation_euler = (Vector(blender_coordinates(FRAMES['l'][1],0))-lamp.location).to_track_quat('-Z','Y').to_euler()
    blend, glb = folder/(label+'.blend'), folder/(label+'.glb')
    assert all(im.packed_file for family in images.values() for im in family.values())
    bpy.ops.wm.save_as_mainfile(filepath=str(blend), relative_remap=True, compress=True)
    if renders:
        scene.render.filepath = str(folder/('blender-'+sample+'.jpg'))
        bpy.ops.render.render(write_still=True)
    # Modular exports detach repeated members from the join lists. Record
    # editable collection sizes while they still match the saved .blend.
    components = {role:len(objects) for role,objects in batches.items()}
    linked = production is not None and hasattr(production, 'link_parts')
    if linked:
        production.link_parts(batches)
    for role, objects in batches.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects)>1:
            bpy.ops.object.join()
        batch = bpy.context.object
        batch.name = role
        tri = batch.modifiers.new('Export triangulation','TRIANGULATE')
        bpy.ops.object.modifier_apply(modifier=tri.name)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root,*root.children_recursive]:
        obj.select_set(True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(glb), export_format='GLB', export_yup=True, use_selection=True,
        export_texcoords=True, export_normals=True, export_tangents=True, export_extras=True,
        export_vertex_color='NAME', export_vertex_color_name='Stone and timber tone',
        export_cameras=False, export_lights=False, export_animations=False)
    assert 'FINISHED' in result
    receipt = dict(sampleId=sample, assetId=asset, worldPivotM=pivot, yawRadians=yaw,
                   blender=bpy.app.version_string, editable=label+'/'+blend.name, blendBytes=blend.stat().st_size,
                   blendSha256=digest(blend), glb=label+'/'+glb.name, glbSha256=digest(glb),
                   components=components,
                   maps={p.name:digest(p) for p in sorted(textures.glob('*.png'))},
                   swatches={r:SWATCHES[r] for r in batches}, generator=source+'.py',
                   camera=FRAMES['l'], lens=scene.camera.data.lens)
    if production is not None:
        receipt.pop('sampleId')
        receipt.update(variantId=sample, lod=production.lod)
    if linked:
        receipt['componentMetadata'] = 'editable-before-link'
    (folder/'authoring.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('profile',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--renders',action='store_true')
    parser.add_argument('--only',choices=list(GROUPS),nargs='+')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    for sample in args.only or GROUPS:
        build(sample,json.loads(args.profile.read_text(encoding='utf8')),args.output.resolve(),args.renders)
