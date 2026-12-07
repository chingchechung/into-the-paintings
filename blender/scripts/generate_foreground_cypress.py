"""Build the editable, metric foreground cypress and a self-contained GLB."""

from dataclasses import dataclass
from math import atan2, cos, hypot, pi, sin, tau
import argparse
from pathlib import Path
from random import Random
import sys
from tempfile import TemporaryDirectory

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, asset_collection, batch_materials, begin_asset
from materials import SIZE, linear, png_rgb, tile_noise


ANCHOR = "foreground-cypress"
HEIGHT = 12.25
BREADTH = 1.57
TRUNK_RADIUS = BREADTH * .25
SEED = 5983
COLOR_LAYER = "Bough tones"
PROFILE = tuple(zip(
    (0, .06, .15, .27, .40, .54, .65, .76, .85, .92, .97, 1),
    (.25, .63, .96, 1, .88, .68, .50, .35, .23, .15, .09, 0),
))


@dataclass(frozen=True)
class Crown:
    name: str
    x: float
    z: float
    offset: float
    rise: float
    width: float
    bend: float
    seed: float
    sprays: int

    def point(self, t, angle, scale=1):
        radius = BREADTH * self.width * profile_radius(t) * scale
        radius *= 1 + .17 * sin(3 * angle + 8 * t + self.seed) + .066 * cos(7 * angle - 6.7 * t)
        x = self.x * BREADTH + self.bend * t + .79 * sin(6.5 * t + self.seed) * t * (1 - t)
        z = self.z * BREADTH + sin(angle) * radius * .71
        height = (self.offset + self.rise * t) * HEIGHT
        y = height + .20 * sin(4 * angle + self.seed) * profile_radius(t) * smoothstep((height - 2.45) / 1.30)
        return x + cos(angle) * radius, y, z


# Preserve the four accepted Phase 3 axes, apex and relative canopy mass.
CROWNS = (
    Crown("Principal upright", 0, 0, .037, .963, .77, -.16, .35, 18),
    Crown("West split leader", -.49, -.04, .046, .79, .60, -.22, 1.82, 13),
    Crown("East split leader", .50, .25, .042, .65, .73, .26, 3.29, 12),
    Crown("Fore branch", .09, .52, .018, .77, .64, -.03, 4.76, 12),
)


@dataclass(frozen=True)
class LowerCrown:
    root_height: float
    base_radius: float
    flare_start: float
    flare_span: float
    fans: int


# Keep all changes below the established upper crown. The wide variant adds two
# more lower fans in the fore and rear quarters, where the old sleeve read most clearly.
LOWER_CROWNS = {
    "tapered": LowerCrown(.65, .48, .48, 1.77, 4),
    "full": LowerCrown(.37, .65, .29, 1.41, 6),
}


def profile_radius(t):
    for (lower, small), (upper, large) in zip(PROFILE, PROFILE[1:]):
        if t <= upper:
            return small + (large - small) * (t - lower) / (upper - lower)
    return 0


def smoothstep(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def shape_lower_canopy(point, phase, lower):
    x, y, z = point
    azimuth = atan2(z, x)
    flare_start = lower.flare_start + .16 * sin(2 * azimuth - phase)
    shoulder = lower.flare_span + .22 * sin(3 * azimuth + phase) + .08 * cos(5 * azimuth - phase)
    basal_spread = lower.base_radius * (1 + .11 * sin(4 * azimuth + phase))
    maximum = basal_spread + 2.08 * smoothstep((y - flare_start) / shoulder)
    radius = hypot(x, z)
    factor = min(1, maximum / radius) if radius else 1
    return x * factor, y, z * factor


def vegetation_png(kind):
    pixels = bytearray()
    for row in range(SIZE):
        v = row / SIZE
        for col in range(SIZE):
            u = col / SIZE
            storm = tile_noise(u, v, 8, SEED)
            fine = tile_noise(u, v, 39, 8629)
            if kind == "bark":
                groove = .5 + .5 * cos(tau * (17 * u + .135 * sin(tau * (3 * v + u))))
                value = .98 - .22 * groove ** 5 + .045 * storm + .028 * fine
                tint = (237, 234, 238)
            else:
                curls = cos(tau * (18 * u + .24 * sin(tau * (11 * v + u))))
                scale_tips = .5 + .5 * cos(tau * (16 * v + .23 * curls))
                value = .98 - .11 * scale_tips * (.6 + .4 * curls) + .075 * storm + .041 * fine
                tint = (233, 241, 236)
            pixels.extend(round(max(0, min(255, value * channel))) for channel in tint)
    return png_rgb(pixels)


def tree_material(name, texture_kind, directory, viewport_tint):
    path = directory / f"cypress-{texture_kind}.png"
    path.write_bytes(vegetation_png(texture_kind))
    image = bpy.data.images.load(str(path))
    image.colorspace_settings.name = "sRGB"
    image.pack()
    image.filepath = f"//packed-vegetation/{path.name}"
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.use_backface_culling = True
    material.diffuse_color = (*map(linear, viewport_tint), 1)
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = .91
    albedo = nodes.new("ShaderNodeTexImage")
    albedo.location = (-550, 100)
    albedo.image = image
    tones = nodes.new("ShaderNodeVertexColor")
    tones.location = (-550, -180)
    tones.layer_name = COLOR_LAYER
    multiply = nodes.new("ShaderNodeMixRGB")
    multiply.blend_type = "MULTIPLY"
    multiply.inputs[0].default_value = 1
    multiply.location = (-250, 100)
    links.new(albedo.outputs["Color"], multiply.inputs[1])
    links.new(tones.outputs["Color"], multiply.inputs[2])
    links.new(multiply.outputs[0], shader.inputs["Base Color"])
    return material


SHADOW = tuple(map(linear, (20, 37, 43)))
GREEN = tuple(map(linear, (48, 72, 64)))
BARK_DARK = tuple(map(linear, (38, 33, 38)))
BARK_LIGHT = tuple(map(linear, (82, 66, 55)))


def tones(low, high, mix):
    mix = max(0, min(1, mix))
    return (*(a + (b - a) * mix for a, b in zip(low, high)), 1)


def ring_surface(name, rings, start, tip, color, material, uv_scale, color_levels=None):
    """Join closed rings in glTF coordinates, converting to Blender's Z-up axes."""
    sides = len(rings[0])
    positions = [point for ring in rings for point in ring] + [start, tip]
    faces = []
    for ring in range(len(rings) - 1):
        for side in range(sides):
            nxt = (side + 1) % sides
            lower, upper = ring * sides, (ring + 1) * sides
            faces.append((lower + side, upper + side, upper + nxt, lower + nxt))
    cap_start = len(positions) - 2
    cap_end = cap_start + 1
    top = (len(rings) - 1) * sides
    for side in range(sides):
        nxt = (side + 1) % sides
        faces.extend(((cap_start, side, nxt), (top + side, cap_end, top + nxt)))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, -z, y) for x, y, z in positions], [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.materials.append(material)
    color_attribute = mesh.color_attributes.new(name=COLOR_LAYER, type="FLOAT_COLOR", domain="POINT")
    for index, item in enumerate(color_attribute.data):
        ring, side = divmod(index, sides)
        fraction = ring / len(rings) if color_levels is None or index >= cap_start else color_levels[ring]
        item.color = color(fraction, tau * side / sides)

    uv = mesh.uv_layers.new(name="Cylindrical UV")
    for face in mesh.polygons:
        face.use_smooth = True
        side_ids = {vertex % sides for vertex in face.vertices if vertex < cap_start}
        crosses_seam = sides - 1 in side_ids and 0 in side_ids
        for index in face.loop_indices:
            vertex = mesh.loops[index].vertex_index
            side = vertex % sides if vertex < cap_start else min(side_ids)
            if crosses_seam and side == 0:
                side = sides
            u = side * uv_scale / sides
            v = positions[vertex][1] * 1.3
            uv.data[index].uv = (u, v)
    return obj


def crown_core(crown, material, lower):
    # The prescribed knot heights preserve the changes in curvature at the shoulder and tip.
    former_root_height = 1.54 + .20 * sin(crown.seed)
    former_base = (former_root_height / HEIGHT - crown.offset) / crown.rise
    root_height = max(.065, lower.root_height + .29 * sin(crown.seed))
    basal_rise = (root_height / HEIGHT - crown.offset) / crown.rise
    stump_shoulder = {(height / HEIGHT - crown.offset) / crown.rise for height in (1.94, 2.20, 2.44)}
    knots = {t for t, _ in PROFILE[:-1]} | stump_shoulder
    intermediate = {i / 23 for i in range(23) if all(abs(i / 23 - knot) > .014 for knot in knots)}
    previous_levels = [former_base] + sorted(t for t in knots | intermediate if t > former_base)
    lower_heights = (.38, .66, .94, 1.24, 1.57, 1.82, 2.08, 2.35)
    lower_levels = {(height / HEIGHT - crown.offset) / crown.rise for height in lower_heights}
    lower_levels = {t for t in lower_levels if all(abs(t - other) > .014 for other in knots | intermediate)}
    levels = [basal_rise] + sorted(t for t in knots | intermediate | lower_levels if t > basal_rise)
    sides = 18

    def shell(t, angle):
        crest = .994 + .057 * sin(5 * angle + 24 * t + crown.seed) + .043 * cos(7 * angle - 49 * t)
        return shape_lower_canopy(crown.point(t, angle, crest), crown.seed, lower)

    rings = [tuple(shell(t, tau * side / sides) for side in range(sides)) for t in levels]

    def shade(t, angle):
        layers = .43 + .21 * sin(5 * angle + 14 * t + crown.seed) + .20 * cos(2 * angle - 4 * t)
        return tones(SHADOW, GREEN, layers)

    def established_tone(t):
        for index, (a, b) in enumerate(zip(previous_levels, previous_levels[1:])):
            if t <= b:
                return (index + max(0, (t - a) / (b - a))) / len(previous_levels)
        return (len(previous_levels) - 1) / len(previous_levels)

    base = (.13 * sin(crown.seed), root_height - .055, .12 * cos(crown.seed))
    ring_surface(crown.name, rings, base, crown.point(1, 0), shade, material, 5,
                 [established_tone(t) for t in levels])


def leaf_sprays(crown, material, rng, lower):
    for index in range(crown.sprays):
        t = .25 + .59 * (index + rng.uniform(.2, .8)) / crown.sprays
        angle = index * 2.399963 + crown.seed + rng.uniform(-.29, .29)
        length = rng.uniform(.082, .166) * (1 - .30 * t)
        spread = rng.uniform(.115, .251) * (1 - .58 * t)
        phase = rng.uniform(-pi, pi)
        palette_shift = rng.uniform(-.105, .22)
        rings = []
        for forward, swell in ((.08, .42), (.24, .82), (.48, 1), (.70, .76), (.87, .46)):
            rise = t + length * (forward - .30)
            drift = angle + .18 * sin(forward * pi) + .08 * forward * sin(phase)
            x, y, z = crown.point(rise, drift, .86 + .09 * sin(pi * forward))
            cluster = []
            for part in range(6):
                spin = tau * part / 6
                lobe = swell * spread * (1 + .19 * cos(3 * spin + phase))
                point = (x + cos(spin) * lobe, y + .048 * sin(spin + phase), z + sin(spin) * lobe)
                cluster.append(shape_lower_canopy(point, crown.seed, lower))
            rings.append(tuple(cluster))
        base = shape_lower_canopy(crown.point(t - .32 * length, angle, .80), crown.seed, lower)
        tip = shape_lower_canopy(crown.point(t + .71 * length, angle + .12, .98), crown.seed, lower)

        def shade(fraction, spin):
            tint = .48 + palette_shift + .20 * sin(3 * spin + phase) + .15 * fraction
            return tones(SHADOW, GREEN, tint)

        ring_surface(f"{crown.name} spray {index + 1:02}", rings, base, tip, shade, material, 1)


# Azimuth, reach, base and tip height, breadth. The varying branch trajectories
# make the near silhouette scalloped rather than parting the crown along one height.
BASAL_FANS = (
    (2.70, 1.14, .22, 2.47, .28),
    (.46, 1.09, .10, 2.66, .31),
    (1.81, 1.07, .21, 2.76, .33),
    (3.94, .81, .35, 2.53, .24),
    (1.16, 1.32, .185, 2.60, .31),
    (5.45, .84, .22, 2.76, .265),
)


def basal_fans(lower, material):
    for index, (angle, reach, bottom, top, width) in enumerate(BASAL_FANS[:lower.fans]):
        if lower.fans == 4:
            reach *= .83
            bottom += .20
        phase = index * 2.399963

        def centre(t):
            azimuth = angle + .30 * sin(pi * t + phase * .17)
            spread = reach * (.16 + .84 * sin(pi * t) ** .77)
            return cos(azimuth) * spread, bottom + (top - bottom) * t, sin(azimuth) * spread

        rings = []
        for t in (.07, .19, .34, .51, .69, .83, .94):
            x, y, z = centre(t)
            radius = width * sin(pi * t) ** .79
            points = []
            for side in range(9):
                spin = side * tau / 9
                fold = radius * (1 + .25 * sin(3 * spin + phase + 8.6 * t))
                points.append((x + cos(spin) * fold, y + .055 * sin(2 * spin + phase), z + sin(spin) * fold))
            rings.append(tuple(points))

        def shade(t, spin):
            return tones(SHADOW, GREEN, .29 + .22 * sin(3 * spin + 5.2 * t + phase) + .14 * t)

        ring_surface(f"Groundward branch fan {index + 1}", rings, centre(0), centre(1), shade, material, 2)


def bark_tube(name, centres, radii, material, sides=8, bias=0):
    centres = [Vector(point) for point in centres]
    rings = []
    for index, (centre, radius) in enumerate(zip(centres, radii)):
        previous = centres[max(0, index - 1)]
        next_point = centres[min(len(centres) - 1, index + 1)]
        axis = (next_point - previous).normalized()
        direction = Vector((0, 0, 1)).cross(axis).normalized()
        cross = direction.cross(axis).normalized()
        points = []
        for side in range(sides):
            angle = tau * side / sides + .14 * index
            offset = radius * (1 + .12 * sin(5 * angle + index * .33))
            points.append(tuple(centre + offset * (cos(angle) * direction + sin(angle) * cross)))
        rings.append(tuple(points))

    def shade(t, angle):
        return tones(BARK_DARK, BARK_LIGHT, .42 + bias + .17 * cos(4 * angle + 2 * t) + .16 * sin(angle - 3 * t))

    ring_surface(name, rings, centres[0], centres[-1], shade, material, 2)


def woody_structure(material):
    bark_tube("Sinuous upright trunk", ((0, -.18, 0), (0, .24, 0), (-.055, .87, .02), (.07, 1.64, -.02),
               (.06, 2.48, .08), (-.13, 3.6, .12), (-.23, 5.2, .05), (-.15, 7.1, .01), (-.20, 10.2, 0)),
              (.315, .309, .242, .211, .176, .145, .132, .083, .025), material, 11)
    for index in range(5):
        phi = .38 + index * tau / 5
        dx, dz = cos(phi), sin(phi)
        bark_tube(f"Fluted root collar {index + 1}", ((dx * .07, .43, dz * .07), (dx * .20, .15, dz * .20),
                   (dx * .255, -.015, dz * .255), (dx * .31, -.095, dz * .31)),
                  (.065, .079, .058, .021), material, 6, -.05)
    for index, crown in enumerate(CROWNS):
        x = crown.x * BREADTH
        z = crown.z * BREADTH
        start = ((-.04, 1.8, .03), (.045, 1.89, .01), (.075, 1.96, -.04), (-.07, 1.91, .09))[index]
        bark_tube(f"{crown.name} scaffold", (start, (x * .28, 2.69, z * .35), (x * .69 + .05, 3.78, z * .81),
                   (x + crown.bend * .28, 5.45, z), (x + crown.bend * .69, HEIGHT * (crown.rise - .11), z)),
                  (.112, .087, .072, .058, .014), material, 8)


def export_tree(root, variant):
    scene = begin_asset(ANCHOR)
    with TemporaryDirectory(prefix="paintings-cypress-") as folder:
        bark = tree_material("Cypress bark and branchwood", "bark", Path(folder), (73, 57, 49))
        foliage = tree_material("Cypress scale foliage", "foliage", Path(folder), (36, 59, 54))
    woody_structure(bark)
    rng = Random(SEED)
    lower = LOWER_CROWNS[variant]
    for crown in CROWNS:
        crown_core(crown, foliage, lower)
        leaf_sprays(crown, foliage, rng, lower)
    basal_fans(lower, foliage)

    meshes = [obj for obj in scene.objects if obj.type == "MESH"]
    pivot = bpy.data.objects.new(ANCHOR, None)
    pivot.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(pivot)
    pivot["anchorId"] = ANCHOR
    pivot["frontAxis"] = "+Z"
    pivot["heightMetres"] = HEIGHT
    pivot["trunkRadiusMetres"] = TRUNK_RADIUS
    pivot["lowerCrownVariant"] = variant
    for obj in meshes:
        obj.parent = pivot
    asset_collection("Foreground cypress · editable shoots and wood", meshes)
    bpy.context.view_layer.objects.active = None
    bpy.context.preferences.filepaths.save_version = 0
    source = root / "blender" / "source" / f"{ANCHOR}.blend"
    model = root / "assets" / "vegetation" / f"{ANCHOR}.glb"
    source.parent.mkdir(parents=True, exist_ok=True)
    model.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)
    batch_materials(meshes)
    result = bpy.ops.export_scene.gltf(
        filepath=str(model), export_format="GLB", export_yup=True,
        export_texcoords=True, export_normals=True, export_extras=True,
        export_vertex_color="NAME", export_vertex_color_name=COLOR_LAYER, export_all_vertex_colors=False,
        export_materials="EXPORT", export_animations=False, export_cameras=False, export_lights=False,
        export_apply=True,
    )
    if "FINISHED" not in result:
        raise RuntimeError(f"Unable to export {model.name}")
    print(f"ASSET {ANCHOR}: {model.stat().st_size} GLB bytes, {source.stat().st_size} Blender bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variant", choices=LOWER_CROWNS, default="full")
    parser.add_argument("--output-root", type=Path, default=ROOT)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    export_tree(args.output_root.resolve(), args.variant)
