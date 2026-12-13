"""Build editable crown-sector masonry variants against the runtime profile.

Coordinates are world X/Y/Z in metres. The export driver applies the bridge
datum and axis conversion after these samples are authored.
"""

from math import asin, sin
from random import Random


START, END = -6.0, 6.0
WIDTH = 4.30
FACE = 4.26
RING_TOP = .695
EPSILON = 1e-7


def unique_sorted(values):
    result = []
    for value in sorted(values):
        if not result or value - result[-1] > EPSILON:
            result.append(value)
    return result


def pairs(values):
    return zip(values, values[1:])


def ring_y(profile, z, offset):
    inner_z = z / (1 + offset / 10)
    inner_y = profile.soffit(inner_z)
    return inner_y + offset * (inner_y + .5) / 5.8


def ring_polygon(profile, first, last, bottom, top):
    """A sector bounded by radial joints, sliced at the sample cut planes."""
    def curve(inner, offset):
        y = profile.soffit(inner)
        return (inner * (1 + offset / 10), y + offset * (y + .5) / 5.8)

    stations = list(profile.stations_between(first, last))
    polygon = [curve(z, bottom) for z in stations]
    polygon.extend(curve(z, top) for z in reversed(stations))
    for limit, direction in ((START, 1), (END, -1)):
        if not polygon:
            break
        clipped = []
        for a, b in zip(polygon[-1:] + polygon[:-1], polygon):
            inside_a = direction * (a[0] - limit) >= 0
            inside_b = direction * (b[0] - limit) >= 0
            if inside_a != inside_b:
                t = (limit - a[0]) / (b[0] - a[0])
                clipped.append((limit, a[1] + t * (b[1] - a[1])))
            if inside_b:
                clipped.append(b)
        polygon = clipped
    return polygon


def face_block(emit, name, side, polygon, depths, bevel, material, collection, tone):
    clean = []
    for point in polygon:
        if not clean or abs(point[0] - clean[-1][0]) + abs(point[1] - clean[-1][1]) > EPSILON:
            clean.append(point)
    if len(clean) > 1 and sum(abs(a - b) for a, b in zip(clean[0], clean[-1])) < EPSILON:
        clean.pop()
    clean = [(bz, by) for (az, ay), (bz, by), (cz, cy) in
             zip(clean[-1:] + clean[:-1], clean, clean[1:] + clean[:1])
             if abs((bz - az) * (cy - by) - (by - ay) * (cz - bz)) > 1e-9]
    if len(clean) < 3:
        return
    area = sum(az * by - bz * ay for (az, ay), (bz, by) in zip(clean, clean[1:] + clean[:1]))
    if abs(area) < 1e-5:
        return
    if (area > 0) == (side > 0):
        clean.reverse()
    count = len(clean)
    center_z = sum(z for z, _ in clean) / count
    center_y = sum(y for _, y in clean) / count
    radius_z = max(abs(z - center_z) for z, _ in clean)
    radius_y = max(abs(y - center_y) for _, y in clean)
    scale_z = 1 - min(.18, bevel / radius_z)
    scale_y = 1 - min(.18, bevel / radius_y)
    vertices = [(side * depth, y, z) for depth in depths[:2] for z, y in clean]
    vertices.extend((side * depths[2], center_y + (y - center_y) * scale_y,
                     center_z + (z - center_z) * scale_z) for z, y in clean)
    faces = [tuple(reversed(range(count))), tuple(range(2 * count, 3 * count))]
    for layer in (0, count):
        for i in range(count):
            j = (i + 1) % count
            faces.append((layer + i, layer + j, layer + count + j, layer + count + i))
    emit(name, vertices, faces, material, collection, tone=tone)


def split_course(profile, start, end, floor, ceiling):
    """Clip a horizontal stone to both the ring and the sloped deck."""
    factor = 1 + RING_TOP / 10
    stops = unique_sorted([*profile.stations_between(start, end),
                          *(z * factor for z in profile.stations_between(start / factor, end / factor))])

    def ring(z):
        return ring_y(profile, z, RING_TOP) + .012

    def deck(z):
        return profile.deck(z) - .014

    intersections = []
    for a, b in pairs(stops):
        for curve, plane in ((ring, floor), (deck, ceiling)):
            da, db = curve(a) - plane, curve(b) - plane
            if da * db < 0:
                intersections.append(a + (b - a) * da / (da - db))
    stops = unique_sorted(stops + intersections)

    def sample(z):
        return (z, max(floor, ring(z)), min(ceiling, deck(z)))

    contour = []
    for inner_a, inner_b in pairs(stops):
        a, b = sample(inner_a), sample(inner_b)
        gap_a, gap_b = a[2] - a[1], b[2] - b[1]
        if gap_a <= 0 and gap_b <= 0:
            if contour:
                yield contour
                contour = []
            continue
        if gap_a * gap_b < 0:
            z = inner_a + (inner_b - inner_a) * gap_a / (gap_a - gap_b)
            section = sample(z)
            if gap_a < 0:
                a = section
            else:
                b = section
        if not contour:
            contour.append(a)
        contour.append(b)
        if gap_b < 0:
            yield contour
            contour = []
    if contour:
        yield contour


def backing(profile, emit, strong):
    stations = list(profile.stations_between(START, END))
    vertices = []
    for z in stations:
        y = profile.soffit(z) + .021
        t = profile.deck(z)
        vertices.extend([(-WIDTH, y, z), (-FACE, y + .024, z), (-FACE, t - .024, z),
                         (-WIDTH, t, z), (WIDTH, t, z), (FACE, t - .024, z),
                         (FACE, y + .024, z), (WIDTH, y, z)])
    ring = 8
    faces = []
    for index in range(len(stations) - 1):
        base = index * ring
        for a in range(ring):
            b = (a + 1) % ring
            faces.append((base + b, base + a, base + ring + a, base + ring + b))
    # The cross-cut face spans the body and the broad deck / soffit lips.
    for end in (0, (len(stations) - 1) * ring):
        plane = [(1, 6, 5, 2), (0, 7, 6, 1), (2, 5, 4, 3)]
        faces.extend(tuple(end + i for i in (face if end else reversed(face))) for face in plane)
    emit('Continuous deck and recessed stone bedding', vertices, faces, 'stone_body', 'REFERENCE_PROFILE',
         tone=.71 if strong else .85)


def intrados(profile, emit, rng, strong):
    rows = 13
    boundaries = [START] + [START + (END - START) * i / rows + (rng.uniform(-.11, .11) if strong else 0)
                            for i in range(1, rows)] + [END]
    for row, (a, b) in enumerate(pairs(boundaries)):
        gap = .020 if strong else .012
        z0 = a if row == 0 else a + gap / 2
        z1 = b if row == rows - 1 else b - gap / 2
        bevel = .025
        height = .009
        stones = [-WIDTH, -2.15, 0, 2.15, WIDTH]
        if strong and row % 2:
            stones = [-WIDTH, -2.93, -.75, 1.47, WIDTH]
        for col, (c, d) in enumerate(pairs(stones)):
            x0 = c if col == 0 else c + gap / 2
            x1 = d if col == len(stones) - 2 else d - gap / 2
            zs = list(profile.stations_between(z0, z1))
            if strong:
                zs = unique_sorted(zs + [z0 + bevel, z1 - bevel])
            vertices = []
            for z in zs:
                edge_z = (z == z0 and row > 0) or (z == z1 and row < rows - 1)
                y = profile.soffit(z) + (height if strong and edge_z else 0)
                vertices.extend((x, y, z) for x in (x0, x1))
            faces = [(i, i + 1, i + 3, i + 2) for i in range(0, (len(zs) - 1) * 2, 2)]
            tone = rng.uniform(.80, .96) if strong else rng.uniform(.90, .99)
            emit(f'Intrados voussoir {row + 1}.{col + 1}', vertices, faces, 'stone_body', 'INTRADOS', tone=tone)


def ring_blocks(profile, emit, side, label, rng, strong):
    # Joint lines originate from the ellipse's radial coordinate. All four
    # zones use the same rails and accepted soffit, with independent seam rhythm.
    zones = [(0.033, RING_TOP, (4.252, 4.293, 4.303), 'Radial block')]
    for i, (offset, width) in enumerate(((.047, .077), (.257, .108), (.49, .116))):
        crest = 4.346 + i * .011 + (.011 if strong else 0)
        zones.append((offset, offset + width, (4.3035, crest - .020, crest), f'Raised band {i + 1}'))
    extent = asin(.61)
    for i, (bottom, top, depths, part) in enumerate(zones):
        steps = 8 if i else 11
        jitter = .009 if strong else .0015
        theta = [-extent] + [-extent + 2 * extent * j / steps + rng.uniform(-jitter, jitter)
                            for j in range(1, steps)] + [extent]
        for j, (a, b) in enumerate(pairs(theta)):
            gap = .0021 if strong else .00115
            first = 10 * sin(a + (gap if j else 0))
            last = 10 * sin(b - (gap if j < steps - 1 else 0))
            polygon = ring_polygon(profile, first, last, bottom, top)
            tone = rng.uniform(.84, 1.06) if strong else rng.uniform(.94, 1.035)
            face_block(emit, f'{label} {part} {j + 1}', side, polygon, depths, .014 if strong else .009,
                       'stone_arch_trim' if i else 'stone_body', 'ARCH_RING', tone)


def spandrels(profile, emit, side, label, rng, strong):
    cuts = [4.25, 4.76, 5.26, 5.79, 6.24, 6.52] if strong else [4.2, 4.67, 5.14, 5.61, 6.08, 6.55]
    for row, (floor, ceiling) in enumerate(pairs(cuts)):
        width = 1.38 if strong else 1.5
        start = START - (width * .48 if row % 2 else 0)
        index = 0
        while start < END - EPSILON:
            end = start + width * (rng.uniform(.76, 1.26) if strong else 1)
            gap = (rng.uniform(.025, .041) if strong else .016) / 2
            a = max(START, start + gap)
            b = min(END, end - gap)
            tone = rng.uniform(.81, 1.07) if strong else rng.uniform(.91, 1.01)
            if a < b:
                for part, contour in enumerate(split_course(profile, a, b, floor + gap, ceiling - gap)):
                    polygon = [(z, low) for z, low, _ in contour]
                    polygon.extend((z, high) for z, _, high in reversed(contour))
                    face_block(emit, f'{label} course {row + 1}.{index + 1}.{part + 1}', side, polygon,
                               (4.252, 4.291, 4.30), .022 if strong else .012,
                               'stone_body', 'MASONRY_FACE', tone)
            start = end
            index += 1


def build_masonry(variant, profile, emit):
    if variant not in ('m1', 'm2'):
        raise ValueError(f'Unknown masonry variant {variant!r}.')
    strong = variant == 'm2'
    rng = Random(127 if strong else 114)
    backing(profile, emit, strong)
    intrados(profile, emit, rng, strong)
    for side, label in ((-1, 'West'), (1, 'East')):
        ring_blocks(profile, emit, side, label, rng, strong)
        spandrels(profile, emit, side, label, rng, strong)
