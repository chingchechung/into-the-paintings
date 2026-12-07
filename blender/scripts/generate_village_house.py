"""Author the three Phase 4.2 houses with the shared metric Blender exporter."""

import argparse
from dataclasses import dataclass, replace
from math import ceil, cos, hypot, pi, sin
from pathlib import Path
from random import Random
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import begin_asset, finish_asset, material_library
from generate_house import Facade, Opening, add_shutters, block, door, surface, window


EAST_ID = "east-branch-house"
EAST_DESIGN = {
    "width": 7.5, "depth": 7.9, "foundation_depth": 0.48096929418542887,
    "wall_height": 6.4, "roof_rise": 2.15, "roof_type": "hip",
    "front_x": -0.83, "chimney_x": 0.65, "chimney_y": 1.34,
    "wall_material": "limestone", "shutter_material": "shutter_blue",
    "shutter_width": 0.34, "chimney_style": "stone", "trim_style": "quoins",
    "facades": {
        "front": (
            ("entry", -0.83, 0.015, 1.08, 2.10, False, False),
            ("lower street bay", 1.91, 0.96, 0.83, 1.18, False, True),
            ("upper north bay", -1.88, 3.75, 0.79, 1.27, True, True),
            ("upper south bay", 1.35, 3.75, 0.79, 1.27, False, True),
        ),
        "rear": (
            ("rear pantry slit", -1.72, 1.38, 0.47, 0.65, False, False),
            ("rear chamber", 0.86, 3.73, 0.76, 1.08, True, True),
        ),
        "left": (("north upper chamber", 0.98, 3.61, 0.70, 1.02, True, True),),
        "right": (
            ("south kitchen opening", -1.56, 1.05, 0.66, 0.97, False, False),
            ("south upper chamber", 1.44, 3.83, 0.76, 1.16, False, True),
        ),
    },
}


@dataclass(frozen=True)
class House:
    width: float
    depth: float
    foundation_depth: float
    wall_height: float
    roof_rise: float
    roof_type: str
    front_x: float
    chimney_x: float
    chimney_y: float
    wall_material: str
    shutter_material: str
    facades: dict
    wall_materials: dict | None = None
    masonry_patches: dict | None = None
    shutter_style: str = "paired"
    chimney_style: str = "rendered"
    trim_style: str = "plain"
    shutter_width: float = 0.34
    wall_thickness: float = 0.32
    roof_overhang: float = 0.17

    @property
    def eaves(self):
        return self.foundation_depth + self.wall_height

    @property
    def ridge(self):
        return self.eaves + self.roof_rise


def elevation_faces(spec):
    return {
        "front": Facade("Street front", (1, 0), (0, -1), spec.depth / 2, spec.width),
        "rear": Facade("Rear", (-1, 0), (0, 1), spec.depth / 2, spec.width),
        "left": Facade("Left side", (0, -1), (-1, 0), spec.width / 2, spec.depth),
        "right": Facade("Right side", (0, 1), (1, 0), spec.width / 2, spec.depth),
    }


def foundation(spec, face, entry, materials):
    base = spec.foundation_depth
    stone, trim = materials["limestone"], materials["stone_trim"]
    slab = 0.18
    recess = 0.48
    clear_width = entry.width + 0.28
    block("Bearing limestone footing", (0, 0, slab / 2), (spec.width, spec.depth, slab), stone)
    block("Limestone plinth behind entrance", (0, recess / 2, (base + slab) / 2),
          (spec.width, spec.depth - recess, base - slab), stone)
    for edge, cut in ((-spec.width / 2, entry.x - clear_width / 2),
                      (entry.x + clear_width / 2, spec.width / 2)):
        face.box("doorway plinth shoulder", (edge + cut) / 2, -recess / 2,
                 (base + slab) / 2, abs(cut - edge), recess, base - slab, stone)
    for index, (lip, top) in enumerate(((0.085, base * 0.69), (-0.12, base * 0.85), (-0.29, base + 0.018))):
        face.box(f"recessed stone tread {index + 1}", entry.x, (lip - recess) / 2,
                 top / 2, clear_width - 0.045, lip + recess, top, trim)


def alternate_shutters(face, opening, spec, materials):
    leaf_width = spec.shutter_width
    middle = opening.bottom + opening.height * 0.5
    sides = (-1,) if spec.shutter_style == "single" else (-1, 1)
    for side in sides:
        x = opening.x + side * (opening.width / 2 + 0.15 + leaf_width / 2)
        name = f"{opening.name} {'left' if side < 0 else 'right'} shutter"
        paint = materials["shutter"]
        if spec.shutter_style == "louvered":
            for sign in (-1, 1):
                face.box(f"{name} stile", x + sign * (leaf_width / 2 - 0.026), 0.049, middle,
                         0.052, 0.057, opening.height + 0.025, paint)
                face.box(f"{name} end rail", x, 0.049, middle + sign * (opening.height / 2 - 0.029),
                         leaf_width - 0.062, 0.057, 0.073, paint)
            pitch = (opening.height - 0.15) / 9
            for row in range(9):
                z = middle + (row - 4) * pitch
                points = [face.point(x + u, depth, z + height)
                          for u, depth, height in ((-leaf_width / 2 + 0.038, 0.041, -pitch / 2),
                                                   (leaf_width / 2 - 0.038, 0.041, -pitch / 2),
                                                   (leaf_width / 2 - 0.038, 0.072, pitch / 2),
                                                   (-leaf_width / 2 + 0.038, 0.072, pitch / 2))]
                surface(f"{face.name} · {name} slat {row + 1}", points, [(0, 1, 2, 3)], paint)
        else:
            for board in range(4):
                width = leaf_width / 4
                face.box(f"{name} split board {board + 1}", x + (board - 1.5) * width, 0.044, middle,
                         width - 0.007, 0.054, opening.height + 0.035, paint)
            for sign in (-1, 1):
                face.box(f"{name} cross brace", x, 0.075, middle + sign * opening.height * 0.25,
                         leaf_width, 0.028, 0.071, paint)
        for offset in (-0.29, 0.29):
            face.box(f"{name} iron strap", x - side * leaf_width * 0.24, 0.084,
                     middle + offset * opening.height, 0.14, 0.023, 0.039, materials["dark"])


def masonry_patch(face, name, centre, dimensions, stone):
    """Follow chipped plaster in the facade plane with exposed masonry."""
    x, z = centre
    width, height = dimensions
    outline = ((-0.48, -0.42), (-0.24, -0.47), (-0.19, -0.36), (0.24, -0.36),
               (0.26, -0.25), (0.50, -0.23), (0.44, 0.05), (0.25, 0.06),
               (0.29, 0.39), (0.03, 0.42), (-0.04, 0.28), (-0.36, 0.32), (-0.45, 0.15))
    points = [face.point(x + u * width, 0.005, z + v * height) for u, v in outline]
    surface(f"{face.name} · {name}", points, [tuple(range(len(points)))], stone)


def build_facades(spec, materials):
    faces = elevation_faces(spec)
    base = spec.foundation_depth
    for name, face in faces.items():
        openings = [Opening(title, x, base + bottom, width, height, lit, shutters)
                    for title, x, bottom, width, height, lit, shutters in spec.facades.get(name, ())]
        wall_role = (spec.wall_materials or {}).get(name, spec.wall_material)
        wall = materials[wall_role]
        face.wall(base, spec.eaves, openings, wall)
        if not (name in ("front", "rear") and spec.roof_type == "gable"):
            face.box("dressed eave bed", 0, 0.028, spec.eaves - 0.122, face.width, 0.135,
                     0.11, materials["stone_trim"])
        else:
            face.gable(spec.eaves, spec.ridge - 0.085, wall)
        for opening in openings:
            if opening.name == "entry":
                foundation(spec, face, opening, materials)
                door(face, opening, spec, materials)
            else:
                window(face, replace(opening, shutters=False), spec, materials)
                if opening.shutters:
                    if spec.shutter_style == "paired":
                        add_shutters(face, opening, spec, materials)
                    else:
                        alternate_shutters(face, opening, spec, materials)
        for index, (x, z, width, height) in enumerate((spec.masonry_patches or {}).get(name, ()), 1):
            masonry_patch(face, f"exposed masonry {index}", (x, base + z), (width, height), materials["limestone"])
        if spec.trim_style == "quoins":
            for sign in (-1, 1):
                for course in range(10):
                    width = 0.27 if course % 2 else 0.43
                    face.box(f"dressed corner course {course + 1}", sign * (face.width / 2 - width / 2),
                             0.014, base + (course + 0.5) * spec.wall_height / 10, width, 0.046,
                             spec.wall_height / 10 - 0.025, materials["stone_trim"])
        if spec.trim_style == "stringcourse" and name == "front":
            face.box("front stringcourse", 0, 0.022, base + 3.25, spec.width, 0.13, 0.11, materials["stone_trim"])


def interpolate(start, end, fraction):
    return tuple(a + (b - a) * fraction for a, b in zip(start, end))


@dataclass(frozen=True)
class RoofPanel:
    name: str
    shore_left: tuple
    shore_right: tuple
    head_left: tuple
    head_right: tuple

    def point(self, across, uphill):
        return interpolate(interpolate(self.shore_left, self.shore_right, across),
                           interpolate(self.head_left, self.head_right, across), uphill)

    def breadth(self, uphill):
        left, right = self.point(0, uphill), self.point(1, uphill)
        return hypot(right[0] - left[0], right[1] - left[1])


def roof_panels(spec):
    x, y = spec.width / 2 + spec.roof_overhang, spec.depth / 2 + spec.roof_overhang
    edge = spec.eaves - 0.060
    top = spec.ridge - 0.060
    # Match the accepted hip proxy ridge length and orientation.
    ridge_length = 2 * y * (0.46 if spec.roof_type == "hip" else 1.0)
    front_left, front_right = (-x, -y, edge), (x, -y, edge)
    rear_right, rear_left = (x, y, edge), (-x, y, edge)
    near, far = (0, -ridge_length / 2, top), (0, ridge_length / 2, top)
    panels = [RoofPanel("Right pitch", front_right, rear_right, near, far),
              RoofPanel("Left pitch", rear_left, front_left, far, near)]
    hips = []
    if spec.roof_type == "hip":
        panels.extend((RoofPanel("Street hip", front_left, front_right, near, near),
                       RoofPanel("Rear hip", rear_right, rear_left, far, far)))
        hips = [(corner, near) for corner in (front_left, front_right)] + [(corner, far) for corner in (rear_left, rear_right)]
    return panels, [(near, far), *hips]


def roof_deck(panel, materials):
    top = [panel.shore_left, panel.shore_right, panel.head_right]
    if panel.head_left != panel.head_right:
        top.append(panel.head_left)
    underside = [(x, y, z - 0.146) for x, y, z in top]
    count = len(top)
    fascia = [((i + 1) % count, i, i + count, (i + 1) % count + count) for i in range(count)]
    surface(f"{panel.name} · roof deck and fascia", [*top, *underside],
            [tuple(range(2 * count - 1, count - 1, -1)), *fascia], materials["timber"])
    surface(f"{panel.name} · continuous clay bedding", top, [tuple(range(count))], materials["roof_tile"])


def canal_tiles(panel, seed, tile):
    """Form staggered, curved courses that narrow naturally toward the hips."""
    edge, head = panel.point(0.5, 0), panel.point(0.5, 1)
    rows = ceil(hypot(head[0] - edge[0], head[1] - edge[1]) / 0.67)
    rng = Random(seed)
    points, faces = [], []
    for row in range(rows):
        foot = row / rows
        crown = min(0.994, (row + 0.985) / rows)
        columns = max(1, round(panel.breadth((foot + crown) / 2) / 0.35))
        for column in range(columns):
            # Slightly offset alternate rows, with end cuts contained in the panel.
            shift = (0.12 if row % 2 else -0.12) / columns
            left = max(0, column / columns + shift)
            right = min(1, (column + 1) / columns + shift)
            if column == 0:
                left = 0
            if column == columns - 1:
                right = 1
            curve = rng.uniform(0.070, 0.085)
            start = len(points)
            for uphill in (foot, crown):
                for step in range(5):
                    x, y, z = panel.point(left + (right - left) * (0.013 + 0.974 * step / 4), uphill)
                    points.append((x, y, z + 0.009 + curve * sin(pi * step / 4)))
            for step in range(4):
                a = start + step
                faces.append((a, a + 1, a + 6, a + 5))
            if row == 0:
                # Close the tile silhouette against the deck at the visible eave.
                bottom = len(points)
                for step in range(5):
                    x, y, _ = points[start + step]
                    points.append((x, y, edge[2] - 0.038))
                for step in range(4):
                    faces.append((start + step + 1, start + step, bottom + step, bottom + step + 1))
    surface(f"{panel.name} · molded canal tile courses", points, faces, tile, smooth=True)


def roof_cap(name, start, end, tile):
    dx, dy = end[0] - start[0], end[1] - start[1]
    length = hypot(dx, dy)
    offset = (-dy / length, dx / length)
    count = ceil(length / 0.47)
    points, faces = [], []
    for row in range(count):
        index = len(points)
        for t in (row / count, (row + 0.986) / count):
            x, y, z = interpolate(start, end, t)
            for step in range(5):
                angle = pi * step / 4
                width = 0.099 * cos(angle)
                points.append((x + offset[0] * width, y + offset[1] * width,
                               z + 0.020 + 0.094 * sin(angle)))
        for step in range(4):
            a = index + step
            faces.append((a, a + 1, a + 6, a + 5))
    surface(name, points, faces, tile, smooth=True)


def chimney(spec, panels, materials):
    x, y = spec.chimney_x, spec.chimney_y
    # Minimum plane height gives the roof below the raised ridge and all hips.
    heights = []
    for panel in panels:
        a = panel.shore_left
        b = panel.shore_right
        c = panel.head_right
        dx, dy = b[0] - a[0], b[1] - a[1]
        span = hypot(dx, dy)
        run = (dx * (c[1] - a[1]) - dy * (c[0] - a[0])) / span
        rise = (dx * (y - a[1]) - dy * (x - a[0])) / span
        heights.append(a[2] + (c[2] - a[2]) * rise / run)
    bottom = min(heights) - 0.31
    top = spec.ridge - 0.18
    width, depth = (0.64, 0.57) if spec.chimney_style == "stone" else (0.54, 0.61)
    stone, tile, iron = (materials[key] for key in ("stone_trim", "roof_tile", "dark"))
    stack = materials["limestone"] if spec.chimney_style == "stone" else materials[spec.wall_material]
    block("Masonry chimney stack", (x, y, (bottom + top) / 2), (width, depth, top - bottom), stack)
    block("Projecting chimney coping", (x, y, top), (width + 0.12, depth + 0.13, 0.09), stone)
    rim = 0.138 if spec.chimney_style == "raised-rim" else 0.10
    for sign in (-1, 1):
        block("Terracotta flue long edge", (x + sign * width * 0.38, y, top + 0.04 + rim / 2),
              (0.12, depth + 0.02, rim), tile)
        block("Terracotta flue short edge", (x, y + sign * depth * 0.40, top + 0.04 + rim / 2),
              (width * 0.63, 0.12, rim), tile)
    block("Iron-dark flue throat", (x, y, top + 0.05), (width * 0.62, depth * 0.61, 0.015), iron)


def generate(anchor, design, output_root):
    spec = House(**design)
    begin_asset(anchor)
    roles = {"limestone", "stone_trim", "roof_tile", "timber", "dark", "glass", "glow",
             spec.wall_material, spec.shutter_material, *(spec.wall_materials or {}).values()}
    materials = material_library(keys=sorted(roles))
    materials["shutter"] = materials[spec.shutter_material]
    build_facades(spec, materials)
    panels, caps = roof_panels(spec)
    for seed, panel in enumerate(panels, 241):
        roof_deck(panel, materials)
        canal_tiles(panel, seed, materials["roof_tile"])
    for index, (start, end) in enumerate(caps):
        roof_cap("Rounded ridge caps" if index == 0 else f"Rounded hip caps · {index}",
                 start, end, materials["roof_tile"])
    chimney(spec, panels, materials)
    finish_asset(anchor, design, output_root=output_root)


def main():
    from cross_house_designs import CROSS_DESIGNS

    designs = {EAST_ID: EAST_DESIGN, **CROSS_DESIGNS}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("anchor", choices=designs, help="Generate one asset independently")
    parser.add_argument("--output-root", type=Path, help="Write assets under another project root")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    generate(args.anchor, designs[args.anchor], args.output_root)


if __name__ == "__main__":
    main()
