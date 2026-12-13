"""Full Rainbow Bridge M2 masonry in accepted world coordinates."""

from math import pi, sin
from random import Random

from rainbow_bridge_masonry import pairs, unique_sorted


HALF_LENGTH = 21
HALF_OPENING = 10
HALF_WIDTH = 4.30
WALL_BED = 4.255
DECK_RECESS = .018
INTRADOS_RECESS = .018
RING_OUTER = 1.145
BANDS = ((.072, .205), (.402, .567), (.814, 1.008))


def landing_face(z, depth):
    # Bring the wings inside the A1 trim before either bank apron starts.
    inset = min(1, max(0, (abs(z) - 17) / .5))
    return depth - max(0, depth - 4.278) * inset


def backing(profile, emit, lod):
    """Continuous structural bed with no section cuts in the span."""
    stations = profile.stations_between(-HALF_LENGTH, HALF_LENGTH)
    vertices = []
    for z in stations:
        bottom = profile.soffit(z) + INTRADOS_RECESS
        top = profile.deck(z) - DECK_RECESS
        if lod == 0:
            edge = landing_face(z, HALF_WIDTH)
            vertices.extend([
                (-edge, bottom, z), (edge, bottom, z),
                (edge, bottom + .021, z), (WALL_BED, bottom + .031, z),
                (WALL_BED, top, z), (-WALL_BED, top, z),
                (-WALL_BED, bottom + .031, z), (-edge, bottom + .021, z),
            ])
        else:
            # Keep the full-width intrados bed under the open transverse joints.
            # A gently raked wall leaves the individual facing stones on top.
            edge = landing_face(z, HALF_WIDTH)
            vertices.extend([(-edge, bottom, z), (edge, bottom, z),
                             (WALL_BED, top, z), (-WALL_BED, top, z)])
    faces = []
    section = 8 if lod == 0 else 4
    for segment in range(len(stations) - 1):
        offset = segment * section
        for a in range(section):
            b = (a + 1) % section
            faces.append((offset + a, offset + b, offset + section + b, offset + section + a))
    end = (len(stations) - 1) * section
    faces.extend([tuple(reversed(range(section))), tuple(range(end, end + section))])
    emit('Continuous arch and bank foundations', vertices, faces, 'stone_body', 'FOUNDATION', tone=.78)


def radial_stations(count, rng):
    return [-pi / 2, *(pi * (i / count - .5) + rng.uniform(-.009, .009)
                        for i in range(1, count)), pi / 2]


def arch_point(profile, z, offset):
    # Uniform radial scale preserves the slope of every accepted soffit segment.
    # A radial strip therefore stays above the accepted piecewise-linear opening.
    scale = 1 + offset / HALF_OPENING
    return z * scale, -.5 + (profile.soffit(z) + .5) * scale


def strip(profile, emit, name, side, start, end, section, material, tone, cap=False):
    """Sweep a small stone cross-section along the actual arch stations."""
    stations = profile.stations_between(start, end)
    count = len(section)
    vertices = []
    for z in stations:
        for x, offset in section:
            rz, ry = arch_point(profile, z, offset)
            vertices.append((side * x, ry, rz))
    faces = []
    for i in range(len(stations) - 1):
        offset = i * count
        for a in range(count - 1):
            face = (offset + a, offset + a + 1, offset + a + count + 1, offset + a + count)
            faces.append(face if side > 0 else tuple(reversed(face)))
    if cap:
        last = (len(stations) - 1) * count
        first_face = tuple(reversed(range(count)))
        last_face = tuple(range(last, last + count))
        faces.extend((first_face, last_face) if side > 0
                     else (tuple(reversed(first_face)), tuple(reversed(last_face))))
    emit(name, vertices, faces, material, 'ARCH_RING', tone=tone)


def voussoirs(profile, emit, side, label, lod, rng):
    outer = RING_OUTER
    # Continuous backing for the joints and all three uninterrupted raised bands.
    if lod != 2:
        strip(profile, emit, f'{label} radial bedding', side, -HALF_OPENING, HALF_OPENING,
              ((4.277, .025), (4.277, outer)), 'stone_body', .85)
    for index, (lower, upper) in enumerate(BANDS):
        bed = 4.315 + index * .010
        crest = 4.353 + index * .010
        section = ((4.280, lower), (bed, lower), (bed, upper), (4.280, upper))
        strip(profile, emit, f'{label} continuous band {index + 1}', side, -HALF_OPENING, HALF_OPENING,
              section, 'stone_arch_trim', .88, cap=True)
        if lod == 2:
            continue
        theta = radial_stations(25 if lod == 0 else 12, rng)
        inset = .012
        bevel = .016 if lod == 0 else 0
        section = ((bed - .005, lower + inset), (crest - .009, lower + inset),
                   (crest, lower + inset + bevel), (crest, upper - inset - bevel),
                   (crest - .009, upper - inset), (bed - .005, upper - inset)) if bevel else (
                       (bed - .005, lower + inset), (crest, lower + inset),
                       (crest, upper - inset), (bed - .005, upper - inset),
                   )
        for j, (a, b) in enumerate(pairs(theta)):
            z0 = HALF_OPENING * sin(a + .0023)
            z1 = HALF_OPENING * sin(b - .0023)
            strip(profile, emit, f'{label} band {index + 1} stone {j + 1}', side, z0, z1,
                  section, 'stone_arch_trim', rng.uniform(.88, 1.025), cap=True)
    if lod == 2:
        return
    theta = radial_stations(26 if lod == 0 else 15, rng)
    for index, (a, b) in enumerate(pairs(theta)):
        z0 = HALF_OPENING * sin(a + .0026)
        z1 = HALF_OPENING * sin(b - .0026)
        # The band foundations are external to the radial course face.
        strip(profile, emit, f'{label} radial block {index + 1}', side, z0, z1,
              ((4.267, .042), (4.303, .045), (4.303, outer - .018), (4.265, outer - .009)),
              'stone_body', rng.uniform(.84, 1.02), cap=True)


def spandrel_pieces(profile, z0, z1, floor, ceiling):
    """Clip a horizontal stone course against both the ring and the paving."""
    scale = 1 + RING_OUTER / HALF_OPENING

    def below(z):
        return profile.soffit(z / scale) * scale + .5 * (scale - 1) + .009

    def above(z):
        return profile.deck(z) - DECK_RECESS

    stations = unique_sorted([*profile.stations_between(z0, z1),
                              *(z * scale for z in profile.stations_between(z0 / scale, z1 / scale))])
    crossings = []
    for a, b in pairs(stations):
        for curve, level in ((below, floor), (above, ceiling)):
            left = curve(a) - level
            right = curve(b) - level
            if left * right < 0:
                crossings.append(a + (b - a) * left / (left - right))

    def section(z):
        return z, max(floor, below(z)), min(ceiling, above(z))

    pieces = []
    contour = []
    for a, b in pairs(unique_sorted(stations + crossings)):
        one, two = section(a), section(b)
        ha, hb = one[2] - one[1], two[2] - two[1]
        if ha <= 0 and hb <= 0:
            if contour:
                pieces.append(contour)
                contour = []
            continue
        if ha * hb < 0:
            seam = section(a + (b - a) * ha / (ha - hb))
            if ha < 0:
                one = seam
            else:
                two = seam
        if not contour:
            contour.append(one)
        contour.append(two)
        if hb <= 0:
            pieces.append(contour)
            contour = []
    if contour:
        pieces.append(contour)
    for piece in pieces:
        yield [*((z, lo) for z, lo, _ in piece), *((z, hi) for z, _, hi in reversed(piece))]


def wall_block(emit, name, polygon, side, tone, detail):
    # Remove the coplanar station edges introduced while clipping the course.
    corners = []
    for point in polygon:
        if not corners or abs(point[0] - corners[-1][0]) + abs(point[1] - corners[-1][1]) > 1e-7:
            corners.append(point)
    if len(corners) > 1 and sum(abs(a - b) for a, b in zip(corners[0], corners[-1])) < 1e-7:
        corners.pop()
    corners = [(bz, by) for (az, ay), (bz, by), (cz, cy) in
               zip(corners[-1:] + corners[:-1], corners, corners[1:] + corners[:1])
               if abs((bz - az) * (cy - by) - (by - ay) * (cz - bz)) > 1e-9]
    if len(corners) < 3:
        return
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(corners, corners[1:] + corners[:1]))
    if abs(area) < 1e-5:
        return
    if (area > 0) == (side > 0):
        corners.reverse()
    n = len(corners)
    outer = [(side * landing_face(z, 4.30 if detail else 4.304), y, z) for z, y in corners]
    if detail:
        vertices = [(side * 4.253, y, z) for z, y in corners] + outer
        faces = [tuple(range(n, 2 * n))]
    else:
        vertices = outer
        faces = [tuple(range(n))]
    if detail:
        faces.extend((i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n))
    emit(name, vertices, faces, 'stone_body', 'MASONRY_FACE', tone=tone)


def spandrels(profile, emit, side, label, lod, rng):
    courses = (-.5, -.04, .42, .90, 1.40, 1.94, 2.46, 2.99, 3.56, 4.13, 4.70, 5.25, 5.80, 6.48)
    if lod == 1:
        courses = (-.5, .14, .83, 1.58, 2.34, 3.13, 3.96, 4.79, 5.59, 6.48)
    elif lod == 2:
        courses = (-.5, .72, 1.94, 3.20, 4.50, 5.85, 6.48)
    average = (1.52, 2.95, 6.40)[lod]
    for row, (floor, ceiling) in enumerate(pairs(courses)):
        edge = -HALF_LENGTH - (0.52 * average if row % 2 else 0)
        index = 0
        while edge < HALF_LENGTH:
            end = edge + average * rng.uniform(.78, 1.24)
            joint = rng.uniform(.014, .021)
            start = max(-HALF_LENGTH, edge + joint)
            stop = min(HALF_LENGTH, end - joint)
            if start < stop:
                tone = rng.uniform(.86, 1.055)
                for section, polygon in enumerate(spandrel_pieces(profile, start, stop, floor + joint, ceiling - joint)):
                    wall_block(emit, f'{label} course {row + 1}.{index + 1}.{section + 1}',
                               polygon, side, tone, lod == 0)
            edge = end
            index += 1


def intrados(profile, emit, lod, rng):
    if lod == 2:
        # Even at distance keep the actual underside at the same profile datum.
        columns = 1
        edges = [-HALF_OPENING, HALF_OPENING]
    else:
        columns = 4 if lod == 0 else 3
        edges = [HALF_OPENING * sin(theta) for theta in radial_stations(24 if lod == 0 else 13, rng)]
    for row, (start, end) in enumerate(pairs(edges)):
        z0 = start + (.007 if row else 0)
        z1 = end - (.007 if row < len(edges) - 2 else 0)
        bevel = min(.022, (z1 - z0) * .21) if lod == 0 else 0
        stations = list(profile.stations_between(z0, z1))
        if bevel > 0:
            stations = unique_sorted(stations + [z0 + bevel, z1 - bevel])
        boundaries = [-HALF_WIDTH] + [
            -HALF_WIDTH + 2 * HALF_WIDTH * i / columns + (.27 if row % 2 else -.27)
            for i in range(1, columns)
        ] + [HALF_WIDTH]
        for col, (a, b) in enumerate(pairs(boundaries)):
            x0 = a + (.010 if col else 0)
            x1 = b - (.010 if col < columns - 1 else 0)
            vertices = []
            for z in stations:
                edge = bevel > 0 and z in (z0, z1) and z not in (-HALF_OPENING, HALF_OPENING)
                y = profile.soffit(z) + (.009 if edge else 0)
                vertices.extend(((x0, y, z), (x1, y, z)))
            faces = [(i, i + 1, i + 3, i + 2) for i in range(0, (len(stations) - 1) * 2, 2)]
            tone = rng.uniform(.83, .99) if lod != 2 else .92
            emit(f'Full intrados course {row + 1}.{col + 1}', vertices, faces, 'stone_body', 'INTRADOS', tone=tone)


def build_masonry(profile, emit, lod):
    """Emit the structural body before the independent paving and rails."""
    if lod not in (0, 1, 2):
        raise ValueError(f'Unknown Rainbow Bridge LOD: {lod}')
    backing(profile, emit, lod)
    intrados(profile, emit, lod, Random(127))
    for side, label in ((-1, 'West'), (1, 'East')):
        voussoirs(profile, emit, side, label, lod, Random(129))
        spandrels(profile, emit, side, label, lod, Random(130 + side))
