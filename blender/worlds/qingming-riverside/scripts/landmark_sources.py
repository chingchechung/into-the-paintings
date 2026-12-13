"""Reopen the saved scenes and compare every independently exported GLB."""
from hashlib import sha256
import json
from pathlib import Path
import sys

import bpy


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


folder, repeat = map(Path, sys.argv[sys.argv.index('--')+1:])
results = []
for row in json.loads((folder/'validation.json').read_text(encoding='utf8')):
    source = row['source']
    key = 'sampleId' if 'sampleId' in source else 'variantId'
    sample = source[key]
    path = folder/source['editable']
    assert digest(path) == source['blendSha256']
    bpy.ops.wm.open_mainfile(filepath=str(path.resolve()), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    root = scene.objects[source['assetId']]
    assert root.matrix_world.is_identity and root[key] == sample
    if key == 'variantId':
        assert root['lod'] == source['lod']
    assert scene.unit_settings.system == 'METRIC' and scene.unit_settings.scale_length == 1
    editable = [obj for obj in scene.objects if obj.type == 'MESH']
    assert all(obj.parent == root for obj in editable)
    assert len(editable) == sum(source['components'].values())
    for key, count in source['components'].items():
        assert len(bpy.data.collections[key].objects) == count
    packed = {image.name:sha256(image.packed_file.data).hexdigest()
              for image in bpy.data.images if image.packed_file}
    assert packed == source['maps']
    for im in bpy.data.images:
        if im.name in packed:
            expected = 'sRGB' if 'albedo' in im.name else 'Non-Color'
            assert im.colorspace_settings.name == expected
    assert (repeat/source['glb']).read_bytes() == (folder/source['glb']).read_bytes()
    results.append(dict(sample=sample, lod=source.get('lod'), editableObjects=len(editable), packedImages=len(packed),
                        identityRoot=True, metric=True, repeatedGlbSha256=digest(repeat/source['glb'])))
(folder/'source-check.json').write_text(json.dumps(results, indent=2)+'\n',encoding='utf8')
