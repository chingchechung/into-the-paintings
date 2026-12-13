"""Generate original tileable, metre-UV stone and wood maps for bridge samples."""

from array import array
from math import cos, pi, sin, sqrt
from pathlib import Path
from zlib import compress, crc32
from struct import pack

import bpy


MATERIALS = {
    'stone_body': ('stone', (.68, .63, .55), .82, 1.45),
    'stone_arch_trim': ('stone', (.72, .67, .59), .79, 1.25),
    'stone_paving': ('stone', (.69, .65, .57), .84, 1.15),
    'timber_rail': ('wood', (.36, .245, .153), .70, .90),
}
STRONG = {'m2', 'p2', 'r2'}
SIZE = 256


def _png(path, pixels):
    def chunk(name, data):
        return pack('!I', len(data)) + name + data + pack('!I', crc32(name + data))

    raw = b''.join(b'\0' + pixels[i:i + 3 * SIZE] for i in range(0, len(pixels), 3 * SIZE))
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', pack('!2I5B', SIZE, SIZE, 8, 2, 0, 0, 0))
                     + chunk(b'IDAT', compress(raw, 7)) + chunk(b'IEND', b''))


def _byte(value):
    return round(max(0.0, min(1.0, value)) * 255)


def _height(kind, detailed):
    result = array('f')
    tau = 2 * pi
    for y in range(SIZE):
        v = y / SIZE * tau
        for x in range(SIZE):
            u = x / SIZE * tau
            if kind == 'wood':
                warp = .8 * sin(2 * u + 3 * v) + .4 * sin(5 * v - u)
                height = .48 * sin(24 * v + warp) + .22 * cos(57 * v + 1.8 * warp) + .20 * sin(7 * v + u)
            else:
                height = (.26 * sin(5 * u + cos(4 * v)) + .24 * cos(7 * v + sin(3 * u))
                          + .18 * sin(17 * u + 11 * v) + .17 * cos(33 * u - 20 * v)
                          + .10 * cos(59 * u - 47 * v))
            result.append(height * (1 if detailed else .53))
    return result


def make_material(name, variant, directory):
    kind, color, roughness, normal_scale = MATERIALS[name]
    detailed = variant in STRONG
    heights = _height(kind, detailed)
    maps = {key: bytearray() for key in ('albedo', 'normal', 'roughness')}
    for y in range(SIZE):
        for x in range(SIZE):
            value = heights[y * SIZE + x]
            dx = (heights[y * SIZE + (x + 1) % SIZE] - heights[y * SIZE + (x - 1) % SIZE]) * normal_scale
            dy = (heights[((y + 1) % SIZE) * SIZE + x] - heights[((y - 1) % SIZE) * SIZE + x]) * normal_scale
            length = sqrt(1 + dx * dx + dy * dy)
            maps['normal'].extend((_byte(.5 - .5 * dx / length), _byte(.5 + .5 * dy / length), _byte(.5 + .5 / length)))
            mottling = value * (.078 if kind == 'wood' else .058)
            maps['albedo'].extend(_byte(base + mottling) for base in color)
            maps['roughness'].extend((255, _byte(roughness + value * .10), 0))

    images = {}
    for use, pixels in maps.items():
        path = Path(directory) / f'{variant}-{name}-{use}.png'
        _png(path, pixels)
        image = bpy.data.images.load(str(path), check_existing=False)
        image.colorspace_settings.name = 'sRGB' if use == 'albedo' else 'Non-Color'
        image.pack()
        images[use] = image
    return material_nodes(name, color, roughness, .65 if detailed else .48, images)


def material_nodes(name, color, roughness, normal_strength, images):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*(c ** 2.2 for c in color), 1)
    material.use_nodes = True
    tree = material.node_tree
    shader = tree.nodes.get('Principled BSDF')
    shader.inputs['Metallic'].default_value = 0
    shader.inputs['Roughness'].default_value = roughness
    texture_nodes = {}
    for index, (use, image) in enumerate(images.items()):
        node = tree.nodes.new('ShaderNodeTexImage')
        node.location = (-620, 280 - 285 * index)
        node.image = image
        texture_nodes[use] = node

    # Keep familiar glTF authoring nodes so the built-in exporter can preserve packed maps.
    tinted = tree.nodes.new('ShaderNodeMixRGB')
    tinted.blend_type = 'MULTIPLY'
    tinted.inputs[0].default_value = 1
    tinted.location = (-210, 310)
    paint = tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = 'Stone and timber tone'
    paint.location = (-620, 530)
    tree.links.new(texture_nodes['albedo'].outputs['Color'], tinted.inputs[1])
    tree.links.new(paint.outputs['Color'], tinted.inputs[2])
    tree.links.new(tinted.outputs['Color'], shader.inputs['Base Color'])
    normal = tree.nodes.new('ShaderNodeNormalMap')
    normal.location = (-190, -40)
    normal.inputs['Strength'].default_value = normal_strength
    tree.links.new(texture_nodes['normal'].outputs['Color'], normal.inputs['Color'])
    tree.links.new(normal.outputs['Normal'], shader.inputs['Normal'])
    channels = tree.nodes.new('ShaderNodeSeparateColor')
    channels.location = (-210, -330)
    tree.links.new(texture_nodes['roughness'].outputs['Color'], channels.inputs['Color'])
    tree.links.new(channels.outputs['Green'], shader.inputs['Roughness'])
    return material
