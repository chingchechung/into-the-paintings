"""Read each saved Blender file before geometry linking and check named facade parts."""
import json
from hashlib import sha256
from pathlib import Path

import bpy

root = Path.cwd()
folder = root/'docs/evidence/phase-12c3a'
spec = json.loads((folder/'ownership.json').read_bytes())


def parts(name):
    return [ob for ob in bpy.context.scene.objects if ob.type == 'MESH' and ob.name.split('.')[0] == name]


def measure(name):
    obj, = parts(name)
    # Blender XYZ corresponds to scene X, -Z, Y.
    x, d, h = obj.dimensions
    bottom = min(v.co.z for v in obj.data.vertices)
    return [round(v, 5) for v in (x, h, d, bottom)]


sources = {s['variantId']: s for s in json.loads((folder/'sources.json').read_bytes())}
records = []
for host in spec['ordinary']+[spec['theater']]:
    key = host['id']
    filename = root/'blender/worlds/qingming-riverside/remaining'/(key+'-lod0.blend')
    bpy.ops.wm.open_mainfile(filepath=str(filename), load_ui=False, use_scripts=False)
    images = [im for im in bpy.data.images if im.type == 'IMAGE' and im.source == 'FILE']
    assert len(images) == 6 and all(im.packed_file for im in images)
    source = sources[key]
    assert sha256(filename.read_bytes()).hexdigest() == source['blendSha256']
    assert {im.name: sha256(im.packed_file.data).hexdigest() for im in images} == source['maps']
    scene = bpy.context.scene
    parent = scene.objects[host['family']]
    assert parent.matrix_world.is_identity and parent['variantId'] == key and parent['lod'] == 0
    assert scene.unit_settings.system == 'METRIC' and scene.unit_settings.scale_length == 1
    meshes = [obj for obj in scene.objects if obj.type == 'MESH']
    assert len(meshes) == sum(source['components'].values()) and all(obj.parent == parent for obj in meshes)
    for role, count in source['components'].items():
        assert len(bpy.data.collections[role].objects) == count
    stage = host['type'] == 'stage'
    body = ('Rear lime screen' if stage else 'Main shop plaster' if host['variant'] == 'gallery'
            else 'Lime infill' if host['type'] == 'S1' else 'Plaster infill')
    wall = measure(body)
    assert wall[2] >= .19 and wall[0] >= host['width']*.93
    record = dict(id=key, packed=len(images), body=body, widthHeightThicknessBottom=wall)
    if stage:
        deck = measure('Stage boards')
        assert deck[:1] == [13] and deck[2] == 7.8 and abs(deck[1]+deck[3]-1.18)<1e-5
        assert len(parts('Stage post')) == 8 and not parts('Closed leaves')
        record.update(deck=deck)
    else:
        leaf = measure('Closed leaves')
        assert 1.4 <= leaf[0] <= 2.05 and 2 <= leaf[1] < 2.11 and leaf[2] == .026
        assert len(parts('Door jamb')) == 2
        record.update(closedLeaf=leaf, insideJambWidth=round(leaf[0]-.15, 5))
        if host['sign']:
            panel = measure(host['sign'])
            assert panel[3] > 2.1
            record.update(blankPanel=panel)
    records.append(record)
assert len(records) == 22
(folder/'facades.json').write_text(json.dumps(records, indent=2)+'\n', encoding='utf8', newline='\n')
print('Verified', len(records), 'saved exteriors')
