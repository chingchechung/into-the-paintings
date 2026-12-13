"""Seeded two-set PBR textures for the approved M2/P1/R1/A1 bridge."""

from math import floor, sqrt
from random import Random

import bpy

from rainbow_bridge_materials import SIZE, _byte, _png, material_nodes


PALETTES = {
    'stone': {'color': (.72, .67, .59), 'roughness': .82, 'normal': .32, 'seed': 173608},
    'timber': {'color': (.36, .245, .153), 'roughness': .70, 'normal': .27, 'seed': 173609},
}
ROLE_SETS = {
    'stone_body': 'stone', 'stone_arch_trim': 'stone', 'stone_paving': 'stone', 'timber_rail': 'timber',
}
ROLE_TONES = {
    'stone_body': (.883, .872, .845), 'stone_arch_trim': (1.0, 1.0, 1.0),
    'stone_paving': (.908, .936, .930), 'timber_rail': (1.0, 1.0, 1.0),
}


def tile_field(rng, width, height):
    grid = [[rng.uniform(-1, 1) for _ in range(width)] for _ in range(height)]

    def sample(u, v):
        x, y = u * width, v * height
        ix, iy = floor(x), floor(y)
        dx, dy = x - ix, y - iy
        tx, ty = dx * dx * (3 - 2 * dx), dy * dy * (3 - 2 * dy)
        a, b = grid[iy % height], grid[(iy + 1) % height]
        l, r = ix % width, (ix + 1) % width
        return (a[l] * (1 - tx) + a[r] * tx) * (1 - ty) + (b[l] * (1 - tx) + b[r] * tx) * ty

    return sample


def generate_set(kind, directory):
    look = PALETTES[kind]
    rng = Random(look['seed'])
    wood = kind == 'timber'
    frequencies = ((3, 21), (6, 47), (12, 91), (21, 123)) if wood else ((5, 6), (13, 11), (29, 31), (77, 65))
    octaves = [tile_field(rng, *frequency) for frequency in frequencies]
    warp = tile_field(rng, 3, 4)
    broad = tile_field(rng, 5 if wood else 4, 6 if wood else 5)
    surface = []
    mottling = []
    for y in range(SIZE):
        for x in range(SIZE):
            u, v = x / SIZE, y / SIZE
            bent_v = v + warp(u, v) * (.027 if wood else .05)
            density = sum(weight * wave(u, bent_v) for weight, wave in zip((.44, .29, .18, .09), octaves))
            surface.append(density)
            mottling.append(.68 * density + .32 * broad(u, v))

    maps = {key: bytearray() for key in ('albedo', 'normal', 'roughness')}
    for y in range(SIZE):
        for x in range(SIZE):
            i = y * SIZE + x
            dx = (surface[y * SIZE + (x + 1) % SIZE] - surface[y * SIZE + (x - 1) % SIZE]) * .64
            dy = (surface[(y + 1) % SIZE * SIZE + x] - surface[(y - 1) % SIZE * SIZE + x]) * .64
            length = sqrt(1 + dx * dx + dy * dy)
            normal = (.5 - .5 * dx / length, .5 + .5 * dy / length, .5 + .5 / length)
            maps['normal'].extend(map(_byte, normal))
            variation = mottling[i] * (.074 if wood else .059)
            maps['albedo'].extend(_byte(channel + variation) for channel in look['color'])
            maps['roughness'].extend((255, _byte(look['roughness'] + .075 * mottling[i]), 0))

    images = {}
    for role, pixels in maps.items():
        path = directory / f'bridge-{kind}-{role}.png'
        _png(path, pixels)
        image = bpy.data.images.load(str(path), check_existing=False)
        image.colorspace_settings.name = 'sRGB' if role == 'albedo' else 'Non-Color'
        image.pack()
        images[role] = image
    return images


def shared_materials(directory):
    images = {kind: generate_set(kind, directory) for kind in PALETTES}
    materials = {}
    for role, kind in ROLE_SETS.items():
        look = PALETTES[kind]
        materials[role] = material_nodes(role, look['color'], look['roughness'], look['normal'], images[kind])
    return materials
