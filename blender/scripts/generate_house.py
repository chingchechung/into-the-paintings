"""Build the editable Phase 4.1 west-branch house and export the matching GLB."""

import argparse
from dataclasses import dataclass
from math import ceil, cos, pi, sin
from pathlib import Path
from random import Random
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import begin_asset, finish_asset, material_library


ANCHOR = "west-branch-house"


@dataclass(frozen=True)
class House:
    width: float = 8.5
    depth: float = 7.4
    foundation_depth: float = 0.6392863103
    storey_height: float = 2.9
    wall_thickness: float = 0.34
    roof_rise: float = 2.0
    roof_overhang: float = 0.17
    tile_spacing: float = 0.32
    front_x: float = -1.08
    shutter_width: float = 0.39
    chimney_x: float = 1.86
    chimney_y: float = 1.13

    @property
    def wall_height(self):
        return 2 * self.storey_height

    @property
    def eaves(self):
        return self.foundation_depth + self.wall_height

    @property
    def ridge(self):
        return self.eaves + self.roof_rise


@dataclass(frozen=True)
class Opening:
    name: str
    x: float
    bottom: float
    width: float
    height: float
    lit: bool = False
    shutters: bool = False

    @property
    def left(self):
        return self.x - self.width / 2

    @property
    def right(self):
        return self.x + self.width / 2

    @property
    def top(self):
        return self.bottom + self.height


def surface(name, points, polygons, material, *, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], polygons)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    if smooth:
        for polygon in mesh.polygons:
            polygon.use_smooth = True
    return obj


def block(name, centre, size, material):
    x, y, z = centre
    hx, hy, hz = (dimension / 2 for dimension in size)
    points = [
        (x - hx, y - hy, z - hz), (x + hx, y - hy, z - hz),
        (x + hx, y + hy, z - hz), (x - hx, y + hy, z - hz),
        (x - hx, y - hy, z + hz), (x + hx, y - hy, z + hz),
        (x + hx, y + hy, z + hz), (x - hx, y + hy, z + hz),
    ]
    return surface(name, points, [
        (0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
        (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7),
    ], material)


@dataclass(frozen=True)
class Facade:
    name: str
    right: tuple
    outward: tuple
    extent: float
    width: float

    def point(self, u, depth, z):
        outward = self.extent + depth
        return (
            self.right[0] * u + self.outward[0] * outward,
            self.right[1] * u + self.outward[1] * outward,
            z,
        )

    def box(self, name, u, depth, z, width, thickness, height, material):
        size = (
            abs(self.right[0]) * width + abs(self.outward[0]) * thickness,
            abs(self.right[1]) * width + abs(self.outward[1]) * thickness,
            height,
        )
        return block(f"{self.name} · {name}", self.point(u, depth, z), size, material)

    def wall(self, bottom, top, openings, material):
        levels = sorted({bottom, top, *(o.bottom for o in openings), *(o.top for o in openings)})
        points, polygons = [], []
        for z0, z1 in zip(levels, levels[1:]):
            active = sorted((o for o in openings if o.bottom < z1 and o.top > z0), key=lambda o: o.left)
            starts = [-self.width / 2, *(o.right for o in active)]
            ends = [*(o.left for o in active), self.width / 2]
            for left, right in zip(starts, ends):
                if right <= left:
                    raise ValueError(f"Openings overlap or exceed the {self.name} facade")
                start = len(points)
                points.extend(self.point(u, 0, z) for u, z in (
                    (left, z0), (right, z0), (right, z1), (left, z1),
                ))
                polygons.append(tuple(range(start, start + 4)))
        surface(f"{self.name} · lime-plaster facade", points, polygons, material)

    def gable(self, eaves, apex, material):
        points = [
            self.point(-self.width / 2, 0, eaves),
            self.point(self.width / 2, 0, eaves),
            self.point(0, 0, apex),
        ]
        surface(f"{self.name} · plaster gable end", points, [(0, 1, 2)], material)

    def reveal(self, opening, thickness, material):
        left, right = opening.left, opening.right
        bottom, top = opening.bottom, opening.top
        points = [
            self.point(u, depth, z)
            for depth in (0, -thickness)
            for u, z in ((left, bottom), (right, bottom), (right, top), (left, top))
        ]
        surface(f"{self.name} · {opening.name} stone reveals", points,
                [(4, 7, 3, 0), (1, 2, 6, 5), (7, 6, 2, 3), (0, 1, 5, 4)], material)


def foundation(spec, front, materials):
    base = spec.foundation_depth
    entrance_width = 1.35
    landing_depth = 0.54
    stone = materials["limestone"]
    trim = materials["stone_trim"]
    block("Load-bearing limestone footing", (0, 0, 0.11), (spec.width, spec.depth, 0.22), stone)
    block("Limestone plinth behind entry", (0, landing_depth / 2, (base + 0.22) / 2),
          (spec.width, spec.depth - landing_depth, base - 0.22), stone)
    for edge, cut in ((-spec.width / 2, spec.front_x - entrance_width / 2),
                      (spec.front_x + entrance_width / 2, spec.width / 2)):
        front.box("plinth beside doorway", (edge + cut) / 2, -landing_depth / 2,
                  (base + 0.22) / 2, cut - edge, landing_depth, base - 0.22, stone)
    for index, (face_edge, top) in enumerate(((0.07, 0.38), (-0.13, 0.53), (-0.31, base + 0.018))):
        depth = face_edge + landing_depth
        front.box(f"recessed entry tread {index + 1}", spec.front_x, (face_edge - landing_depth) / 2,
                  top / 2, entrance_width - 0.05, depth, top, trim)


def stone_casing(face, opening, stone, *, window=True):
    jamb = 0.12 if window else 0.145
    for side in (-1, 1):
        face.box(f"{opening.name} dressed jamb", opening.x + side * (opening.width + jamb) / 2,
                 0.016, opening.bottom + opening.height / 2, jamb, 0.12, opening.height, stone)
    lintel = 0.14 if window else 0.19
    face.box(f"{opening.name} stone lintel", opening.x, 0.022, opening.top + lintel / 2,
             opening.width + 2 * jamb + 0.035, 0.15, lintel, stone)
    if window:
        face.box(f"{opening.name} sill with drip edge", opening.x, 0.031, opening.bottom - 0.0425,
                 opening.width + 2 * jamb + 0.11, 0.21, 0.085, stone)


def add_shutters(face, opening, spec, materials):
    for side, label in ((-1, "left"), (1, "right")):
        leaf_width = spec.shutter_width
        leaf_x = opening.x + side * (opening.width / 2 + 0.155 + leaf_width / 2)
        shutter_z = opening.bottom + opening.height / 2
        name = f"{opening.name} {label} shutter"
        for index in range(3):
            plank_width = leaf_width / 3
            plank_x = leaf_x + (index - 1) * plank_width
            face.box(f"{name} board {index + 1}", plank_x, 0.043, shutter_z,
                     plank_width - 0.008, 0.047, opening.height + 0.042, materials["shutter"])
        for index, offset in enumerate((-0.27, 0.27)):
            height = shutter_z + offset * opening.height
            face.box(f"{name} brace {index + 1}", leaf_x, 0.072, height,
                     leaf_width + 0.007, 0.028, 0.075, materials["shutter"])
            face.box(f"{name} iron hinge {index + 1}", leaf_x - side * (leaf_width / 2 - 0.042),
                     0.087, height, 0.17, 0.022, 0.038, materials["dark"])


def window(face, opening, spec, materials):
    face.reveal(opening, spec.wall_thickness, materials["stone_trim"])
    stone_casing(face, opening, materials["stone_trim"])
    centre = opening.bottom + opening.height / 2
    glass_depth = -spec.wall_thickness + 0.028
    face.box(f"{opening.name} glazing", opening.x, glass_depth, centre, opening.width - 0.035,
             0.023, opening.height - 0.027, materials["glow" if opening.lit else "glass"])
    depth = glass_depth + 0.033
    timber = materials["timber"]
    for side in (-1, 1):
        face.box(f"{opening.name} outer stile", opening.x + side * (opening.width / 2 - 0.035),
                 depth, centre, 0.07, 0.075, opening.height, timber)
        face.box(f"{opening.name} outer rail", opening.x, depth, centre + side * (opening.height / 2 - 0.035),
                 opening.width, 0.075, 0.07, timber)
    face.box(f"{opening.name} mullion", opening.x, depth + 0.005, centre, 0.043, 0.078, opening.height, timber)
    face.box(f"{opening.name} transom", opening.x, depth + 0.005, centre + opening.height * 0.06,
             opening.width - 0.06, 0.078, 0.044, timber)
    if opening.shutters:
        add_shutters(face, opening, spec, materials)


def door(face, opening, spec, materials):
    face.reveal(opening, spec.wall_thickness, materials["stone_trim"])
    stone_casing(face, opening, materials["stone_trim"], window=False)
    timber = materials["timber"]
    depth = -spec.wall_thickness + 0.026
    centre = opening.bottom + opening.height / 2
    face.box("door backing", opening.x, depth, centre, opening.width - 0.025, 0.045, opening.height, materials["dark"])
    leaf_width = (opening.width - 0.075) / 6
    for index in range(6):
        face.box(f"door timber board {index + 1}", opening.x + (index - 2.5) * leaf_width,
                 depth + 0.032 + (index % 3) * 0.002, centre, leaf_width - 0.012,
                 0.04, opening.height - 0.024, timber)
    for side in (-1, 1):
        face.box("door surround stile", opening.x + side * (opening.width / 2 - 0.032),
                 depth + 0.062, centre, 0.064, 0.07, opening.height, timber)
    for level in (0.19, 0.51, 0.83, 0.974):
        face.box("door timber rail", opening.x, depth + 0.069, opening.bottom + opening.height * level,
                 opening.width - 0.04, 0.042, 0.075, timber)
    face.box("door iron latch plate", opening.x + opening.width * 0.31, depth + 0.092,
             opening.bottom + 1.03, 0.048, 0.024, 0.13, materials["dark"])
    face.box("door iron lever", opening.x + opening.width * 0.30, depth + 0.116,
             opening.bottom + 1.035, 0.111, 0.029, 0.038, materials["dark"])


def build_facades(spec, materials):
    front = Facade("Street front", (1, 0), (0, -1), spec.depth / 2, spec.width)
    rear = Facade("Rear", (-1, 0), (0, 1), spec.depth / 2, spec.width)
    east = Facade("East side", (0, 1), (1, 0), spec.width / 2, spec.depth)
    west = Facade("West side", (0, -1), (-1, 0), spec.width / 2, spec.depth)
    base = spec.foundation_depth
    upper = base + spec.storey_height + 0.73
    door_opening = Opening("timber doorway", spec.front_x, base + 0.015, 1.05, 2.15)
    windows = {
        front: [
            Opening("upper left bay", -0.24 * spec.width, upper, 0.82, 1.26, True, True),
            Opening("upper right bay", 0.24 * spec.width, upper, 0.82, 1.26, True, True),
            Opening("ground-floor bay", 0.235 * spec.width, base + 0.99, 0.75, 1.04, False, True),
        ],
        rear: [
            Opening("rear upper bay", -0.20 * spec.width, upper - 0.08, 0.72, 1.10),
            Opening("rear lower bay", 0.20 * spec.width, base + 1.08, 0.62, 0.82),
        ],
        east: [Opening("side upper bay", 0.12 * spec.depth, upper - 0.10, 0.68, 1.12, True, True)],
        west: [
            Opening("west upper bay", -0.13 * spec.depth, upper - 0.17, 0.66, 1.08),
            Opening("west lower bay", 0.22 * spec.depth, base + 1.34, 0.54, 0.76),
        ],
    }
    foundation(spec, front, materials)
    for facade, bays in windows.items():
        facade.wall(base, spec.eaves, bays + [door_opening] if facade is front else bays, materials["plaster"])
        for bay in bays:
            window(facade, bay, spec, materials)
    door(front, door_opening, spec, materials)
    for facade in (front, rear):
        facade.gable(spec.eaves, spec.ridge - 0.068, materials["plaster"])
    for side in (-1, 1):
        for index, width in enumerate((0.34, 0.25, 0.38)):
            front.box("lower corner dressed stone", side * (spec.width / 2 - width / 2), 0.009,
                      base + 0.11 + index * 0.18, width, 0.037, 0.15, materials["limestone"])
    for facade in (east, west):
        facade.box("stone cornice below eaves", 0, 0.028, spec.eaves - 0.14,
                   facade.width, 0.15, 0.14, materials["stone_trim"])
        facade.box("lime-render eave band", 0, 0.054, spec.eaves - 0.026,
                   facade.width, 0.21, 0.08, materials["plaster"])


def roof_height(spec, x):
    run = spec.width / 2 + spec.roof_overhang
    return spec.ridge - spec.roof_rise * abs(x) / run


def roof_structure(spec, side, material):
    run = spec.width / 2 + spec.roof_overhang
    extent = spec.depth / 2 + spec.roof_overhang
    top = ((0, -extent, spec.ridge - 0.065), (side * run, -extent, spec.eaves - 0.065),
           (side * run, extent, spec.eaves - 0.065), (0, extent, spec.ridge - 0.065))
    points = [*top, *((x, y, z - 0.15) for x, y, z in top)]
    polygons = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1),
                (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    if side < 0:
        polygons = [facet[::-1] for facet in polygons]
    surface(f"Roof structure and exposed rake · {'east' if side > 0 else 'west'}", points, polygons, material)


def canal_tiles(spec, side, material):
    run = spec.width / 2 + spec.roof_overhang
    extent = spec.depth / 2 + spec.roof_overhang
    columns = ceil(2 * extent / spec.tile_spacing)
    rows = ceil(run / 0.57)
    stride = 2 * extent / columns
    rng = Random(37 if side > 0 else 38)
    points, polygons = [], []
    for column in range(columns):
        centre_y = -extent + (column + 0.5) * stride
        shift = rng.uniform(-0.055, 0.055)
        for row in range(rows):
            head = row * run / rows + (shift if row else 0.046)
            foot = (row + 1) * run / rows + (shift - 0.012 if row < rows - 1 else 0)
            rise = rng.uniform(0.075, 0.092)
            start = len(points)
            for distance in (head, foot):
                for index in range(5):
                    offset = (index - 2) / 2
                    x = side * distance
                    z = roof_height(spec, x) - 0.052 + rise * cos(pi * offset / 2)
                    points.append((x, centre_y + offset * (stride / 2 - 0.005), z))
            for index in range(4):
                corners = (start + index, start + index + 5, start + index + 6, start + index + 1)
                polygons.append(corners if side > 0 else corners[::-1])
    surface(f"Terracotta canal courses · {'east' if side > 0 else 'west'}",
            points, polygons, material, smooth=True)


def ridge_tiles(spec, material):
    extent = spec.depth / 2 + spec.roof_overhang
    segments = ceil(2 * extent / 0.43)
    stride = 2 * extent / segments
    points, polygons = [], []
    for row in range(segments):
        start = len(points)
        y0 = -extent + row * stride
        for y in (y0, y0 + stride - 0.008):
            for index in range(7):
                angle = pi * index / 6
                points.append((-0.14 * cos(angle), y, spec.ridge - 0.061 + 0.103 * sin(angle)))
        for index in range(6):
            polygons.append((start + index, start + index + 1, start + index + 8, start + index + 7))
    surface("Rounded terracotta ridge caps", points, polygons, material, smooth=True)


def chimney(spec, materials):
    x, y = spec.chimney_x, spec.chimney_y
    shoulder = spec.ridge - 0.19
    foot = roof_height(spec, x - 0.34) - 0.39
    block("Rendered masonry chimney stack", (x, y, (shoulder + foot) / 2),
          (0.57, 0.61, shoulder - foot), materials["plaster"])
    block("Dressed chimney shoulder course", (x, y, shoulder), (0.69, 0.73, 0.105), materials["stone_trim"])
    for direction in (-1, 1):
        block("Open flue long rim", (x + 0.24 * direction, y, shoulder + 0.088),
              (0.135, 0.68, 0.11), materials["roof_tile"])
        block("Open flue short rim", (x, y + 0.277 * direction, shoulder + 0.088),
              (0.36, 0.123, 0.11), materials["roof_tile"])
    block("Dark flue well", (x, y, shoulder + 0.055), (0.35, 0.42, 0.013), materials["dark"])


def make_house(spec):
    begin_asset(ANCHOR)
    materials = material_library()
    build_facades(spec, materials)
    for side in (-1, 1):
        roof_structure(spec, side, materials["timber"])
        canal_tiles(spec, side, materials["roof_tile"])
    ridge_tiles(spec, materials["roof_tile"])
    chimney(spec, materials)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-root", type=Path, help="Write the editable scene and GLB under another project root")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    spec = House()
    make_house(spec)
    settings = {**spec.__dict__, "wall_height": spec.wall_height, "roof_type": "gable"}
    finish_asset(ANCHOR, settings, output_root=args.output_root)


if __name__ == "__main__":
    main()
