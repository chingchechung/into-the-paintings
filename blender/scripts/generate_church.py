"""Build the Phase 4.1 Saint-Rémy-inspired fictional church in metres."""

from dataclasses import dataclass
from math import ceil, cos, pi, sin, sqrt
from pathlib import Path
import sys

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import begin_asset, finish_asset, material_library, project_uv


ANCHOR = "church"
SPEC = {
    "width": 8.8,
    "depth": 14.0,
    "foundation_depth": 0.5070552217960358,
    "front_x": 0.0,
    "wall_height": 7.0,
    "wall_thickness": 0.46,
    "roof_rise": 2.6,
    "tower_width": 2.86,
    "tower_depth": 2.92,
    "tower_height": 13.3,
    "spire_width": 2.976,
    "spire_height": 7.0,
}


class MeshParts:
    """Store disconnected closed pieces in one editable detail object."""

    def __init__(self):
        self.vertices = []
        self.faces = []

    def polyhedron(self, vertices, faces):
        offset = len(self.vertices)
        self.vertices.extend(vertices)
        self.faces.extend(tuple(offset + index for index in face) for face in faces)

    def extrusion(self, first, second):
        count = len(first)
        edges = range(count)
        faces = [tuple(range(count - 1, -1, -1)), tuple(range(count, 2 * count))]
        faces.extend((i, (i + 1) % count, count + (i + 1) % count, count + i) for i in edges)
        self.polyhedron([*first, *second], faces)

    def box(self, x0, x1, y0, y1, z0, z1):
        plan = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        self.extrusion([(x, y, z0) for x, y in plan], [(x, y, z1) for x, y in plan])

    def object(self, label, material, metres=1.6):
        if not self.faces:
            return
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata(self.vertices, [], self.faces)
        normals = bmesh.new()
        normals.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(normals, faces=normals.faces[:])
        normals.to_mesh(mesh)
        normals.free()
        mesh.update()
        object_ = bpy.data.objects.new(label, mesh)
        bpy.context.collection.objects.link(object_)
        object_.data.materials.append(material)
        project_uv(object_, metres=metres)


def rectangle(left, right, low, high):
    return [(left, low), (right, low), (right, high), (left, high)]


@dataclass(frozen=True)
class Arch:
    x: float
    width: float
    bottom: float
    spring: float

    @property
    def radius(self):
        return self.width / 2

    def point(self, theta, radius=None):
        r = self.radius if radius is None else radius
        return self.x + r * cos(theta), self.spring + r * sin(theta)

    def crown(self):
        return [self.point(pi * (1 - i / 12)) for i in range(13)]

    def outline(self):
        return [(self.x - self.radius, self.bottom), (self.x + self.radius, self.bottom), *reversed(self.crown())]

    def half_span(self, height):
        rise = max(0.0, height - self.spring)
        return sqrt(max(0.0, self.radius ** 2 - rise ** 2))


@dataclass(frozen=True)
class Facade:
    name: str
    x: float
    y: float
    ux: float
    uy: float
    span: float

    def point(self, u, z, depth):
        # The horizontal tangent crossed with +Z points out of the building.
        return self.x + u * self.ux + depth * self.uy, self.y + u * self.uy - depth * self.ux, z

    def prism(self, parts, outline, back, front):
        parts.extrusion([self.point(x, z, back) for x, z in outline],
                        [self.point(x, z, front) for x, z in outline])

    def box(self, parts, left, right, low, high, back, front):
        if right - left > 0.0001 and high - low > 0.0001:
            self.prism(parts, rectangle(left, right, low, high), back, front)

    def masonry(self, floor, top, thickness, arches, material):
        masonry = MeshParts()
        left = -self.span / 2
        for arch in sorted(arches, key=lambda bay: bay.x):
            a, b = arch.x - arch.radius, arch.x + arch.radius
            self.box(masonry, left, a, floor, top, -thickness, 0)
            self.box(masonry, a, b, floor, arch.bottom, -thickness, 0)
            crown = arch.crown()
            for (ax, az), (bx, bz) in zip(crown, crown[1:]):
                self.prism(masonry, [(ax, az), (bx, bz), (bx, top), (ax, top)], -thickness, 0)
            left = b
        self.box(masonry, left, self.span / 2, floor, top, -thickness, 0)
        masonry.object(f"{self.name} masonry and deep reveals", material, metres=2.4)


def cast_surround(facade, arch, breadth, trim, label, *, drip=True):
    frame = MeshParts()
    left, right = arch.x - arch.radius, arch.x + arch.radius
    for a, b in [(left - breadth, left), (right, right + breadth)]:
        facade.box(frame, a, b, arch.bottom, arch.spring, -0.025, 0.069)
        facade.box(frame, a - 0.015, b + 0.015, arch.spring - 0.09, arch.spring + 0.015, -0.028, 0.088)
    segments = 11
    for index in range(segments):
        a, b = pi * (index + 0.032) / segments, pi * (index + 0.968) / segments
        outer = arch.radius + breadth * (1.19 if index == segments // 2 else 1.0)
        outline = [arch.point(a), arch.point(a, outer), arch.point(b, outer), arch.point(b)]
        facade.prism(frame, outline, -0.025, 0.083)
    if drip:
        facade.box(frame, left - breadth - 0.04, right + breadth + 0.04,
                   arch.bottom - 0.10, arch.bottom + 0.025, -0.075, 0.145)
    frame.object(f"{facade.name} {label} dressed stone", trim, metres=1.05)


def glazing(facade, arch, materials, label, *, illuminated=True):
    cast_surround(facade, arch, 0.11, materials["stone_trim"], label)
    window = MeshParts()
    facade.prism(window, arch.outline(), -0.382, -0.362)
    window.object(f"{facade.name} {label} recessed {'amber glass' if illuminated else 'glass'}",
                  materials["glow" if illuminated else "glass"], metres=1.0)
    bars = MeshParts()
    facade.box(bars, arch.x - 0.038, arch.x + 0.038, arch.bottom,
               arch.spring + arch.radius - 0.01, -0.369, -0.328)
    for fraction in (0.35, 0.72):
        center = arch.bottom + fraction * (arch.spring - arch.bottom)
        facade.box(bars, arch.x - arch.radius, arch.x + arch.radius, center - 0.027,
                   center + 0.027, -0.370, -0.326)
    bars.object(f"{facade.name} {label} glazing bars", materials["timber"], metres=0.9)


def portal(facade, arch, materials, base):
    cast_surround(facade, arch, 0.215, materials["stone_trim"], "entry portal", drip=False)
    inner_order = MeshParts()
    for a, b in [(arch.x - arch.radius, arch.x - arch.radius + 0.063),
                 (arch.x + arch.radius - 0.063, arch.x + arch.radius)]:
        facade.box(inner_order, a, b, base, arch.spring, -0.24, -0.08)
    for a, b in zip(range(12), range(1, 13)):
        ta, tb = a * pi / 12, b * pi / 12
        facade.prism(inner_order, [arch.point(ta, arch.radius - 0.055), arch.point(ta),
                                  arch.point(tb), arch.point(tb, arch.radius - 0.055)], -0.24, -0.08)
    inner_order.object("Front entry recessed second arch order", materials["stone_trim"], metres=1.0)

    door = MeshParts()
    facade.prism(door, arch.outline(), -0.421, -0.378)
    for index in range(12):
        a = arch.x - arch.radius + index * arch.width / 12 + 0.008
        b = a + arch.width / 12 - 0.016

        def capped(x):
            return arch.spring + sqrt(max(0, arch.radius ** 2 - (x - arch.x) ** 2)) - 0.014

        facade.prism(door, [(a, base + 0.018), (b, base + 0.018), (b, capped(b)), (a, capped(a))], -0.384, -0.342)
    door.object("Front entry double oak plank leaves", materials["timber"], metres=1.15)
    furniture = MeshParts()
    facade.box(furniture, arch.x - 0.018, arch.x + 0.018, base + 0.018, arch.spring + arch.radius - 0.02, -0.348, -0.332)
    for side in [-1, 1]:
        for rise in [0.42, 1.59]:
            a, b = sorted((arch.x + side * 0.18, arch.x + side * (arch.radius - 0.065)))
            facade.box(furniture, a, b, base + rise, base + rise + 0.06, -0.35, -0.314)
        knob = arch.x + side * 0.105
        facade.box(furniture, knob - 0.025, knob + 0.025, base + 1.02, base + 1.082, -0.337, -0.255)
    furniture.object("Front entry dark iron straps and handles", materials["dark"], metres=0.7)
    steps = MeshParts()
    span = arch.radius + 0.32
    facade.box(steps, arch.x - span - .08, arch.x + span + .08, 0.03, base * .49, -.33, .125)
    facade.box(steps, arch.x - span, arch.x + span, base * .49, base * .76, -.33, .075)
    facade.box(steps, arch.x - span + .08, arch.x + span - .08, base * .76, base + .025, -.38, .025)
    steps.object("Front threshold and two worn limestone risers", materials["stone_trim"], metres=1.1)


def roof_cover(materials, width, depth, ridge_z, shoulder_z):
    half = width / 2 + .17
    y = depth / 2 + .145
    skin = MeshParts()
    for sign in [-1, 1]:
        outline = [(0, ridge_z), (sign * half, shoulder_z), (sign * half, shoulder_z - .165), (0, ridge_z - .155)]
        skin.extrusion([(x, -y, z) for x, z in outline], [(x, y, z) for x, z in outline])
    skin.object("Nave pitched pan roof", materials["roof_tile"], metres=1.27)

    eaves = MeshParts()
    for sign in [-1, 1]:
        a, b = sorted((sign * (half - .11), sign * half))
        eaves.box(a, b, -y, y, shoulder_z - .23, shoulder_z - .075)
        for end in [-1, 1]:
            eave = end * (y - .016)
            outline = [(0, ridge_z - .095), (sign * half, shoulder_z - .118),
                       (sign * half, shoulder_z - .23), (0, ridge_z - .205)]
            eaves.extrusion([(x, eave - .043, z) for x, z in outline],
                            [(x, eave + .043, z) for x, z in outline])
    eaves.object("Nave fascia and dark timber rake boards", materials["timber"], metres=2.2)

    caps = MeshParts()
    # Geometry articulates the lower two tile courses, ridge and rakes.
    # The repeating tile material carries the smaller detail on the slopes.
    count = ceil(2 * y / .34)
    spacing = 2 * y / count
    for side in [-1, 1]:
        for row, (low, high) in enumerate([(half - .52, half), (half - 1.02, half - .51)]):
            for lane in range(count):
                center = -y + (lane + .5 + row * .14) * spacing
                radius = spacing * 0.39
                for_x = lambda x, theta: (side * x, center + radius * cos(theta),
                                         ridge_z + (shoulder_z - ridge_z) * x / half + .055 * sin(theta) - .006)
                if center + radius > y:
                    continue
                arc = [i * pi / 5 for i in range(6)]
                caps.extrusion([for_x(low, t) for t in arc], [for_x(high, t) for t in arc])
        for end in [-1, 1]:
            for section in range(10):
                low, high = section * half / 10, (section + .985) * half / 10
                arc = [i * pi / 5 for i in range(6)]
                for_x = lambda x, theta: (side * x, end * (y - .075) + .087 * cos(theta),
                                         ridge_z + (shoulder_z - ridge_z) * x / half + .066 * sin(theta))
                caps.extrusion([for_x(low, t) for t in arc], [for_x(high, t) for t in arc])
    for index in range(ceil(2 * y / .51)):
        front = -y + index * .51
        back = min(y, front + .496)
        arc = [(0.145 * cos(t * pi / 7), ridge_z + 0.09 * sin(t * pi / 7)) for t in range(8)]
        caps.extrusion([(x, front, z) for x, z in arc], [(x, back, z) for x, z in arc])
    caps.object("Nave clay eave courses, ridge caps and rake tiles", materials["roof_tile"], metres=1.27)


def bay_louvres(facade, arch, materials):
    cast_surround(facade, arch, .135, materials["stone_trim"], "bell aperture")
    backing = MeshParts()
    facade.prism(backing, arch.outline(), -.40, -.375)
    backing.object(f"{facade.name} deeply inset amber bell chamber", materials["glow"], metres=1.0)
    louvers = MeshParts()
    for index in range(16):
        low = arch.bottom + .105 * index
        high = low + .061
        half = arch.half_span(high + .016)
        if half < .09:
            break
        blade = [(low, -.24), (high, -.153), (high + .016, -.166), (low + .012, -.257)]
        louvers.extrusion([facade.point(arch.x - half, z, depth) for z, depth in blade],
                          [facade.point(arch.x + half, z, depth) for z, depth in blade])
    facade.box(louvers, arch.x - .026, arch.x + .026, arch.bottom,
               arch.spring + arch.radius - .02, -.275, -.151)
    louvers.object(f"{facade.name} sloped bell chamber louvres", materials["timber"], metres=1.1)


def main_nave(spec, materials, facades):
    base = spec["foundation_depth"]
    top = base + spec["wall_height"]
    ridge = top + spec["roof_rise"]
    width, depth = spec["width"], spec["depth"]
    front, east, rear, west = facades

    door = Arch(spec["front_x"], 1.72, base, base + 2.12)
    front_lancets = [Arch(x, .61, base + 3.0, base + 4.42) for x in (-2.61, 2.61)]
    side_lancets = [Arch(x, .78, base + 2.84, base + 4.18 + .08 * (i == 1))
                    for i, x in enumerate([-4.04, 0.0, 4.04])]
    rear_lancet = Arch(0.0, 1.05, base + 2.35, base + 4.75)
    front.masonry(base, top, spec["wall_thickness"], [door, *front_lancets], materials["limestone"])
    rear.masonry(base, top, spec["wall_thickness"], [rear_lancet], materials["limestone"])
    for face in (east, west):
        face.masonry(base, top, spec["wall_thickness"], side_lancets, materials["limestone"])
        for index, arch in enumerate(side_lancets):
            glazing(face, arch, materials, f"nave lancet {index + 1}", illuminated=index != 1 or face == east)
    for index, arch in enumerate(front_lancets):
        glazing(front, arch, materials, f"flanking lancet {index + 1}", illuminated=index == 1)
    glazing(rear, rear_lancet, materials, "rear chancel lancet")
    portal(front, door, materials, base)

    plinth = MeshParts()
    plinth.box(-width / 2, width / 2, -depth / 2, depth / 2, 0, base)
    plinth.box(-width / 2 - .036, width / 2 + .036, -depth / 2 - .032, depth / 2 + .032,
              base * .67, base * .85)
    plinth.object("Ground-fit limestone foundation and top course", materials["stone_trim"], metres=1.5)

    gables = MeshParts()
    for face in (front, rear):
        face.prism(gables, [(-width / 2, top - .028), (width / 2, top - .028),
                            (0, ridge - .145)], -spec["wall_thickness"], 0)
    gables.object("Front and rear dressed masonry gables", materials["limestone"], metres=2.4)

    for face in facades:
        trim = MeshParts()
        side_end = face.span / 2
        for edge in (-1, 1):
            for course in range(14):
                rise = base + .32 + course * .45
                length = (0.33 if (course + (edge == 1)) % 2 else .54) * width / 8.8
                x0, x1 = sorted((edge * (side_end - .04), edge * (side_end - .04 - length)))
                face.box(trim, x0, x1, rise, rise + .282, -.013, .048)
        face.box(trim, -side_end, side_end, top - .24, top - .12, -.095, .073)
        face.box(trim, -side_end, side_end, top - .115, top - .016, -.095, .125)
        trim.object(f"{face.name} alternating stone quoins and cornice", materials["stone_trim"], metres=1.1)
    roof_cover(materials, width, depth, ridge, top - .095)


def bell_tower(spec, materials):
    base = spec["foundation_depth"]
    width, depth = spec["tower_width"], spec["tower_depth"]
    y = -(spec["depth"] - depth) / 2
    bottom = base + spec["wall_height"] - .10
    top = base + spec["tower_height"]
    faces = [
        Facade("Tower front", 0, y - depth / 2, 1, 0, width),
        Facade("Tower east", width / 2, y, 0, 1, depth - .56),
        Facade("Tower rear", 0, y + depth / 2, -1, 0, width),
        Facade("Tower west", -width / 2, y, 0, -1, depth - .56),
    ]
    for face in faces:
        bay = Arch(0, min(width, depth) * .307, top - 2.95, top - 1.59)
        staircase = Arch(0, .32, top - 4.12, top - 3.68)
        arches = [staircase, bay] if face.name == "Tower front" else [bay]
        face.masonry(bottom, top, .30, arches, materials["limestone"])
        bay_louvres(face, bay, materials)
        if len(arches) == 2:
            glazing(face, staircase, materials, "lower stair slit", illuminated=False)

    courses = MeshParts()
    for low, high, projection in [
        (bottom + .12, bottom + .24, .072), (top - 3.14, top - 3.01, .091),
        (top - .42, top - .30, .082), (top - .22, top - .105, .137),
        (top - .105, top + .01, .182),
    ]:
        courses.box(-width / 2 - projection, width / 2 + projection,
                    y - depth / 2 - projection, y + depth / 2 + projection, low, high)
    courses.object("Tower string courses and corbel cap", materials["stone_trim"], metres=1.22)

    half = spec["spire_width"] / 2
    summit = top + spec["spire_height"] - .10
    start = top - .10
    eave = [(-half, y - half, start), (half, y - half, start), (half, y + half, start), (-half, y + half, start)]
    spire = MeshParts()
    spire.polyhedron([*eave, (0, y, summit)], [[3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
    spire.object("Square dark steeple with slender pointed apex", materials["spire"], metres=1.22)
    seams = MeshParts()
    center = Vector((0, y, summit))
    for vertex in eave:
        start_point = Vector(vertex)
        stop = start_point.lerp(center, .92)
        for offset in [(-.014, -.014), (.014, .014)]:
            a = start_point + Vector((*offset, 0))
            b = stop + Vector((*offset, 0))
            outline = [tuple(a), tuple(a + Vector((-.019, .019, 0))),
                       tuple(b + Vector((-.007, .007, 0))), tuple(b)]
            seams.extrusion(outline, [(x, sy, z + .028) for x, sy, z in outline])
    seams.object("Steeple folded hip seams", materials["spire"], metres=1.22)


def generate(spec=SPEC):
    begin_asset(ANCHOR)
    materials = material_library()
    width, depth = spec["width"], spec["depth"]
    side_span = depth - 2 * (spec["wall_thickness"] - .018)
    main_nave(spec, materials, [
        Facade("Nave front", 0, -depth / 2, 1, 0, width),
        Facade("Nave east", width / 2, 0, 0, 1, side_span),
        Facade("Nave rear", 0, depth / 2, -1, 0, width),
        Facade("Nave west", -width / 2, 0, 0, -1, side_span),
    ])
    bell_tower(spec, materials)
    finish_asset(ANCHOR, spec)


if __name__ == "__main__":
    generate()
