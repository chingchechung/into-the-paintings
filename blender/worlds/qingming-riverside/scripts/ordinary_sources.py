"""Archive reopened editable scenes and the reproducibility evidence once."""
from hashlib import sha256
import json
from pathlib import Path
from struct import unpack_from
import sys


def digest(payload):
    return sha256(payload).hexdigest()


def inventory(work, editables, evidence):
    if editables.exists() or evidence.exists():
        raise FileExistsError('Use fresh scene and evidence directories.')
    first = work/'first'
    rows = json.loads((work/'profile.json').read_bytes())
    reopened = json.loads((first/'source-check.json').read_bytes())
    records = json.loads((first/'validation.json').read_bytes())
    assert len(rows) == 34 and len(records) == len(reopened) == 102
    outputs, palette = [], {}
    maps = records[0]['source']['maps']
    for n, (check, item) in enumerate(zip(reopened, records, strict=True)):
        row, lod, info = rows[n//3], n%3, item['source']
        label = row['id']+'-lod'+str(lod)
        assert info['variantId'] == row['id'] == check['sample']
        assert info['lod'] == check['lod'] == lod
        assert info['assetId'] == row['family'] and info['maps'] == maps
        assert sorted(info['components']) == sorted(row['roles'])
        assert check['metric'] and check['identityRoot'] and check['packedImages'] == 6
        assert check['editableObjects'] == sum(info['components'].values())
        assert info['editable'] == f'{label}/{label}.blend'
        assert info['glb'] == f'{label}/{label}.glb'
        editable = (first/info['editable']).read_bytes()
        data = (first/info['glb']).read_bytes()
        assert digest(editable) == info['blendSha256'] and len(editable) == info['blendBytes']
        assert data == (work/'repeat'/info['glb']).read_bytes()
        assert digest(data) == check['repeatedGlbSha256'] == info['glbSha256']
        for name, color in info['swatches'].items():
            assert palette.setdefault(name, color) == color
        # Include all uses of the linked mullion in the assembled triangle count.
        model = json.loads(data[20:20+unpack_from('<I',data,12)[0]])
        triangles = sum(model['accessors'][p['indices']]['count']//3
                        for node in model['nodes'] if 'mesh' in node
                        for p in model['meshes'][node['mesh']]['primitives'])
        outputs.append(dict(id=row['id'], productionVariant=row['variantId'], family=row['family'],
                            lod=lod, editable=label+'.blend', bytes=len(editable), sha256=digest(editable),
                            embeddedGlbBytes=len(data), embeddedGlbSha256=digest(data),
                            triangles=triangles, components=info['components'], sign=row['sign']))
    assert len({item['editable'] for item in outputs}) == len(outputs)
    editables.mkdir(parents=True)
    for i, item in enumerate(outputs):
        scene = editables/item['editable']
        scene.write_bytes((first/records[i]['source']['editable']).read_bytes())
        assert digest(scene.read_bytes()) == item['sha256']
    report = dict(blender=records[0]['source']['blender'], palette=palette, packedImages=maps,
                  editableBytes=sum(r['bytes'] for r in outputs),
                  embeddedGlbBytes=sum(r['embeddedGlbBytes'] for r in outputs), scenes=outputs)
    evidence.mkdir(parents=True)
    for name, rows in [('sources',report), ('source-check',reopened)]:
        (evidence/(name+'.json')).write_bytes((json.dumps(rows,indent=2)+'\n').encode('utf8'))
    print(len(outputs), 'archived scenes,', report['editableBytes'], 'editable bytes,',
          report['embeddedGlbBytes'], 'embedded GLB bytes')


if __name__ == '__main__':
    inventory(*map(Path,sys.argv[1:]))
