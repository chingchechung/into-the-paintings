"""Deterministic PBR materials shared by the detailed village buildings."""

import math
from pathlib import Path
import struct
import tempfile
import zlib

import bpy


SIZE = 128
PALETTE = {
    # sRGB tone, roughness, image pattern, normal strength.
    "limestone": ("Limestone masonry", (144, 133, 124), .86, "blocks", .22),
    "plaster": ("Aged lime plaster", (160, 143, 128), .89, "plaster", .17),
    "roof_tile": ("Terracotta canal tile", (126, 76, 59), .82, "tile", .25),
    "timber": ("Weathered timber", (88, 64, 52), .76, "grain", .22),
    "shutter": ("Painted sage timber", (86, 107, 101), .78, "grain", .17),
    "stone_trim": ("Dressed limestone trim", (158, 151, 139), .84, "plaster", .14),
    "glass": ("Blue-gray window glass", (62, 70, 89), .31, None, 0),
    "glow": ("Amber lit glazing", (209, 146, 88), .38, None, 0),
    "spire": ("Blue-gray slate spire", (58, 70, 98), .71, "slate", .22),
    "dark": ("Dark iron and shadow", (42, 44, 52), .73, None, 0),
}
VARIANTS = {
    "plaster_ochre": ("Warm ochre lime plaster", (186, 156, 111), .90, "plaster", .19),
    "plaster_weathered": ("Weathered pale lime plaster", (166, 149, 130), .92, "plaster", .21),
    "shutter_blue": ("Painted blue-gray timber", (77, 100, 121), .79, "grain", .17),
    "shutter_oxblood": ("Painted oxblood timber", (114, 69, 60), .79, "grain", .17),
    "shutter_charcoal": ("Charcoal-stained timber", (65, 64, 58), .84, "grain", .19),
}
MATERIALS = {**PALETTE, **VARIANTS}
REPEAT_METRES = 1.65
GLOW_SRGB = (248, 166, 93)
GLOW_STRENGTH = .78
IRON_METALLIC = .12


def linear(value):
    channel = value / 255
    return channel / 12.92 if channel <= .04045 else ((channel + .055) / 1.055) ** 2.4


def tile_noise(u, v, cells, seed):
    x, y = u * cells, v * cells
    ix, iy = int(x), int(y)
    tx, ty = x - ix, y - iy
    weight_x = tx * tx * (3 - 2 * tx)
    weight_y = ty * ty * (3 - 2 * ty)

    def hash_cell(a, b):
        number = ((a % cells) * 73856093) ^ ((b % cells) * 19349663) ^ seed
        number = ((number ^ (number >> 16)) * 0x7FEB352D) & 0xFFFFFFFF
        number = ((number ^ (number >> 15)) * 0x846CA68B) & 0xFFFFFFFF
        return (number ^ (number >> 16)) / 0x7FFFFFFF - 1

    north = hash_cell(ix, iy) * (1 - weight_x) + hash_cell(ix + 1, iy) * weight_x
    south = hash_cell(ix, iy + 1) * (1 - weight_x) + hash_cell(ix + 1, iy + 1) * weight_x
    return north * (1 - weight_y) + south * weight_y


def pattern(kind, row, column):
    """Return a seamless authored surface height and a color variation."""
    u = column / SIZE
    v = row / SIZE
    tau = math.tau
    grain = tile_noise(u, v, 29, 23153)
    broad = tile_noise(u, v, 6, 14921)
    if kind in ("blocks", "tile", "slate"):
        band_count = 4 if kind == "blocks" else 8
        band = int(v * band_count)
        seam_v = abs((v * band_count) % 1 - .5)
        stagger = .5 * (band % 2) if kind != "tile" else .22 * (band % 2)
        seam_u = abs((u * (4 if kind != "slate" else 7) + stagger) % 1 - .5)
        joint = max(seam_u, seam_v)
        recessed = min(1, max(0, (joint - .43) / .07))
        barrel = .11 * math.cos(tau * ((u * 4 + stagger) % 1)) if kind == "tile" else 0
        return .64 - .42 * recessed + .035 * grain + barrel, .048 * broad + .029 * grain - .18 * recessed + barrel * .35
    if kind == "grain":
        streak = math.sin(tau * (17 * u + .17 * math.sin(tau * v)))
        return .51 + .10 * streak + .05 * grain, .069 * streak + .029 * broad
    return .53 + .07 * broad + .038 * grain, .045 * broad + .017 * grain


def png_rgb(pixels):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    stride = SIZE * 3
    scanlines = b"".join(b"\0" + pixels[a:a + stride] for a in range(0, len(pixels), stride))
    header = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(scanlines, 9)) + chunk(b"IEND", b"")


def texture_pngs(color, kind):
    """Generate the exact PNG bytes used in packed scenes and standalone exports."""
    values = [[pattern(kind, y, x) for x in range(SIZE)] for y in range(SIZE)]
    colors = bytearray()
    normals = bytearray()

    def byte(number):
        return round(min(255, max(0, number)))

    for y, scanline in enumerate(values):
        for x, (_, shade) in enumerate(scanline):
            colors.extend(byte(channel * (1 + shade)) for channel in color)
            nx = (scanline[(x - 1) % SIZE][0] - scanline[(x + 1) % SIZE][0]) * 1.2
            ny = (values[(y + 1) % SIZE][x][0] - values[(y - 1) % SIZE][x][0]) * 1.2
            length = math.sqrt(1 + nx * nx + ny * ny)
            normals.extend(byte(127.5 * (1 + direction / length)) for direction in (nx, ny, 1))

    return (("albedo", png_rgb(colors), "sRGB"), ("normal", png_rgb(normals), "Non-Color"))


def material_images(name, color, kind, folder):
    images = []
    for label, pixels, space in texture_pngs(color, kind):
        path = Path(folder) / f"{name}-{label}.png"
        path.write_bytes(pixels)
        image = bpy.data.images.load(str(path))
        image.colorspace_settings.name = space
        image.pack()
        image.filepath = f"//packed-materials/{path.name}"
        images.append(image)
    return images


def material_library(keys=None):
    """Create each selected role once. Keep the original palette as the sample default."""
    library = {}
    with tempfile.TemporaryDirectory(prefix="paintings-pbr-") as folder:
        for key in PALETTE if keys is None else keys:
            name, srgb, roughness, pattern_name, strength = MATERIALS[key]
            material = bpy.data.materials.get(name)
            if material is None:
                material = bpy.data.materials.new(name)
                material.use_nodes = True
                color = (*map(linear, srgb), 1)
                material.diffuse_color = color
                shader = material.node_tree.nodes.get("Principled BSDF")
                shader.inputs["Base Color"].default_value = color
                shader.inputs["Roughness"].default_value = roughness
                shader.inputs["Metallic"].default_value = IRON_METALLIC if key == "dark" else 0
                if key == "glow":
                    shader.inputs["Emission Color"].default_value = (*map(linear, GLOW_SRGB), 1)
                    shader.inputs["Emission Strength"].default_value = GLOW_STRENGTH
                if pattern_name:
                    albedo, normal = material_images(key, srgb, pattern_name, folder)
                    nodes = material.node_tree.nodes
                    links = material.node_tree.links
                    albedo_node = nodes.new("ShaderNodeTexImage")
                    albedo_node.image = albedo
                    albedo_node.location = (-520, 200)
                    links.new(albedo_node.outputs["Color"], shader.inputs["Base Color"])
                    normal_node = nodes.new("ShaderNodeTexImage")
                    normal_node.image = normal
                    normal_node.location = (-520, -130)
                    mapped = nodes.new("ShaderNodeNormalMap")
                    mapped.inputs["Strength"].default_value = strength
                    mapped.location = (-240, -100)
                    links.new(normal_node.outputs["Color"], mapped.inputs["Color"])
                    links.new(mapped.outputs["Normal"], shader.inputs["Normal"])
            library[key] = material
    return library
