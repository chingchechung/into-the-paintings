"""Build paving and landing samples in accepted Three.js world coordinates."""

from itertools import accumulate
from random import Random


def contour(x0, x1, z0, z1, corner=0):
    if corner == 0:
        return [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]
    return [
        (x0 + corner, z0), (x0, z0 + corner), (x0, z1 - corner), (x0 + corner, z1),
        (x1 - corner, z1), (x1, z1 - corner), (x1, z0 + corner), (x1 - corner, z0),
    ]


def station_list(profile, start, end):
    return sorted({start, end, *profile.stations_between(start, end)})


def clip_z(points, boundary, keep_sign):
    clipped = []
    for a, b in zip(points, points[1:] + points[:1]):
        da, db = (a[1] - boundary) * keep_sign, (b[1] - boundary) * keep_sign
        if da >= 0:
            clipped.append(a)
        if (da < 0 < db) or (db < 0 < da):
            along = da / (da - db)
            clipped.append((a[0] + along * (b[0] - a[0]), boundary))
    return clipped


def ribbon_box(name, profile, emit, x0, x1, z0, z1, top, bottom, material, collection, tone=1.0):
    """An indexed box split wherever the accepted slope changes."""
    vertices = []
    for z in station_list(profile, z0, z1):
        vertices.extend([(x0, top(z), z), (x1, top(z), z), (x1, bottom(z), z), (x0, bottom(z), z)])
    faces = [(0, 1, 2, 3)]
    for start in range(0, len(vertices) - 4, 4):
        for side in range(4):
            a, b = start + side, start + (side + 1) % 4
            faces.append((a, a + 4, b + 4, b))
    faces.append(tuple(reversed(range(len(vertices) - 4, len(vertices)))))
    emit(name, vertices, faces, material, collection, tone=tone)


def paved_piece(name, profile, emit, bounds, surface, tone, edge_cut, corner):
    x0, x1, z0, z1 = bounds
    outer = contour(*bounds, corner)
    inner = contour(x0 + edge_cut, x1 - edge_cut, z0 + edge_cut, z1 - edge_cut, corner)
    edge_drop = .004 if corner == 0 else .006
    thickness = .036
    vertices, faces, index = [], [], {}

    def face(points):
        indices = []
        for point in points:
            key = tuple(round(value, 9) for value in point)
            if key not in index:
                index[key] = len(vertices)
                vertices.append(point)
            indices.append(index[key])
        clean = list(dict.fromkeys(indices))
        if len(clean) >= 3:
            faces.append(tuple(clean))

    def add_surface(polygon, height_at):
        lower = min(z for _, z in polygon)
        upper = max(z for _, z in polygon)
        stations = station_list(profile, lower, upper)
        for start, end in zip(stations, stations[1:]):
            points = clip_z(clip_z(polygon, start, 1), end, -1)
            if len(points) < 3:
                continue
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))
            if abs(area) > 1e-10:
                face([(x, height_at(x, z), z) for x, z in points])

    add_surface(inner, lambda _, z: surface(z))
    add_surface(outer[::-1], lambda _, z: surface(z) - thickness)
    for i, a in enumerate(outer):
        j = (i + 1) % len(outer)
        b = outer[j]
        inner_a, inner_b = inner[i], inner[j]
        dx, dz = b[0] - a[0], b[1] - a[1]
        run = dx * (inner_a[1] - a[1]) - dz * (inner_a[0] - a[0])

        def bevel(x, z):
            signed = dx * (z - a[1]) - dz * (x - a[0])
            return surface(z) - edge_drop * (1 - signed / run)

        add_surface([a, b, inner_b, inner_a], bevel)
        edge_points = [a]
        if dz:
            lower, upper = sorted((a[1], b[1]))
            stops = station_list(profile, lower, upper)[1:-1]
            for z in stops if dz > 0 else reversed(stops):
                edge_points.append((a[0] + (z - a[1]) * dx / dz, z))
        edge_points.append(b)
        for (xa, za), (xb, zb) in zip(edge_points, edge_points[1:]):
            face([(xa, surface(za) - thickness, za), (xb, surface(zb) - thickness, zb),
                  (xb, surface(zb) - edge_drop, zb), (xa, surface(za) - edge_drop, za)])
    emit(name, vertices, faces, 'stone_paving', 'PAVING', tone=tone)


def bed(profile, emit, x0, x1, z0, z1, surface, recess):
    ribbon_box('Recessed continuous bedding', profile, emit, x0, x1, z0, z1,
               lambda z: surface(z) - recess, lambda z: surface(z) - .055,
               'stone_paving', 'PAVING', .85)


def pave_rows(profile, emit, x_start, z_start, lengths, width_rows, surface, *, varied=False):
    rng = Random(1220501 if varied else 1220500)
    z_stops = list(accumulate(lengths, initial=z_start))
    gap, cut = (.030, .010) if varied else (.015, .006)
    for row, (z0, z1) in enumerate(zip(z_stops, z_stops[1:])):
        x_stops = list(accumulate(width_rows[row % len(width_rows)], initial=x_start))
        for column, (x0, x1) in enumerate(zip(x_stops, x_stops[1:])):
            bounds = (x0 + (gap / 2 if column else 0),
                      x1 - (gap / 2 if column < len(x_stops) - 2 else 0),
                      z0 + (gap / 2 if row else 0),
                      z1 - (gap / 2 if row < len(lengths) - 1 else 0))
            corner = rng.uniform(.024, .051) if varied else 0
            tone = rng.uniform(.87, 1) if varied else rng.uniform(.95, 1)
            paved_piece(f'Slab {row + 1:02}.{column + 1:02}', profile, emit, bounds, surface,
                        tone, cut, corner)


def build_paving(variant, profile, emit):
    if variant not in ('p1', 'p2'):
        raise ValueError(f'Unknown paving sample: {variant}')
    varied = variant == 'p2'
    lengths = [.86, 1.18, .96, 1.05, .84, 1.07, .91, 1.13] if varied else [1.] * 8
    widths = [[.82, 1.02, .77, .99], [.66, .92, 1.12, .90],
              [1.05, .79, .94, .82], [.73, 1.10, .84, .93]] if varied else [[.90] * 4]
    bed(profile, emit, -1.8, 1.8, 11, 19, profile.deck, .012 if varied else .009)
    pave_rows(profile, emit, -1.8, 11, lengths, widths, profile.deck, varied=varied)


def foundation_courses(profile, emit, edge, surface):
    tones = [.90, .94, .90, .97]
    for side in (-1, 1):
        x0, x1 = sorted((side * edge, side * 4.3))
        for course, (lo, hi) in enumerate(((-.50, .10), (.10, .62), (.62, 1.04))):
            z_stops = ([17, 18.15, 19.52, 20.64, 21] if course % 2 == 0 else [17, 17.63, 18.98, 20.30, 21])
            for i, (a, b) in enumerate(zip(z_stops, z_stops[1:])):
                tone = tones[(i + course) % len(tones)]
                ribbon_box(f'Foundation course {side}/{course}/{i}', profile, emit, x0, x1,
                           a + (.011 if a > 17 else 0), b - (.011 if b < 21 else 0),
                           lambda _, top=hi: top - .009, lambda _, floor=lo: floor + .009,
                           'stone_body', 'FOUNDATION', tone)
        ribbon_box(f'Raking apron fascia {side}', profile, emit, x0, x1, 17, 21,
                   lambda z: surface(z) - .079, lambda _: 1.053, 'stone_body', 'FOUNDATION', .91)


def build_approach(profile, emit):
    def surface(z):
        return profile.deck(min(z, 21.0))

    ribbon_box('Approach core', profile, emit, -4.265, 4.265, 17, 21,
               lambda z: surface(z) - .043, lambda _: -.50, 'stone_body', 'FOUNDATION', .86)
    ribbon_box('Representative bank apron', profile, emit, -4.3, 4.3, 21, 23,
               lambda z: surface(z) - .040, lambda _: .70, 'stone_body', 'FOUNDATION', .88)
    foundation_courses(profile, emit, 4.245, surface)
    for side in (-1, 1):
        x0, x1 = sorted((side * 3.94, side * 4.3))
        ribbon_box(f'Landing edge stone {side}', profile, emit, x0, x1, 17, 23,
                   surface, lambda z: surface(z) - .08, 'stone_arch_trim', 'FOUNDATION', .96)
    bed(profile, emit, -3.94, 3.94, 17, 23, surface, .009)
    # Continue one course across Z 21 so the transition is flush at the shared landing datum.
    pave_rows(profile, emit, -3.94, 17, [1., 1.50, 1., 1., .50, 1.], [[7.88 / 7] * 7], surface)

    for station in (18., 20., 21.):
        ribbon_box(f'Bank-side timber post {station:g}', profile, emit, -4.30, -4.14, station - .08, station + .08,
                   lambda z: surface(z) + 1.04, lambda z: surface(z) - .018, 'timber_rail', 'RAIL_POSTS', .96)
    for station, end in ((18., 20.), (20., 21.)):
        for level in (.31, .90):
            ribbon_box(f'Terminal rail {station:g}/{level:g}', profile, emit, -4.265, -4.175, station + .08, end - .08,
                       lambda z: surface(z) + level + .048, lambda z: surface(z) + level - .048,
                       'timber_rail', 'RAIL_BEAMS', .98)
