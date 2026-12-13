"""Full-width P1 paving, R1 side rails and A1 landings in runtime world metres."""

from random import Random

from rainbow_bridge_paving import clip_z, station_list
from rainbow_bridge_railing import _timber


LANDING = 21.0
EDGE = 4.30
AISLE = 1.80
RAIL_X = 4.22
BED_RECESS = .009
SLAB_GAP = .015
SLAB_BEVEL = .006
TERMINAL = LANDING - .072
POSTS = (-TERMINAL, *range(-20, 21, 2), TERMINAL)


def deck_skin(profile, emit, name, a, b, x0, x1, height, slot, tone):
    """An upward skin with no hidden underside, split at each actual slope break."""
    vertices = [(x, height(z), z) for z in station_list(profile, a, b) for x in (x0, x1)]
    faces = [(i, i + 2, i + 3, i + 1) for i in range(0, len(vertices) - 2, 2)]
    emit(name, vertices, faces, slot, 'PAVING', tone=tone)


def bevelled_slab(profile, emit, name, x0, x1, z0, z1, tone):
    """P1's rectangular shallow edge bevel with a hidden bottom omitted."""
    cut = SLAB_BEVEL
    rim = [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]
    top = [(x0 + cut, z0 + cut), (x0 + cut, z1 - cut),
           (x1 - cut, z1 - cut), (x1 - cut, z0 + cut)]
    vertices, faces = [], []

    def surface(outline, edge_height):
        low = min(z for _, z in outline)
        high = max(z for _, z in outline)
        stops = station_list(profile, low, high)
        for start, end in zip(stops, stops[1:]):
            if end - start < 1e-8:
                continue
            clipped = clip_z(clip_z(outline, start, 1), end, -1)
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(clipped, clipped[1:] + clipped[:1]))
            if abs(area) <= 1e-10:
                continue
            faces.append(tuple(range(len(vertices), len(vertices) + len(clipped))))
            vertices.extend((x, profile.deck(z) + edge_height(x, z), z) for x, z in clipped)

    surface(top, lambda _x, _z: 0)
    offsets = (lambda x, _z: x - x0, lambda _x, z: z1 - z,
               lambda x, _z: x1 - x, lambda _x, z: z - z0)
    for i, edge in enumerate(offsets):
        j = (i + 1) % 4
        surface([rim[i], rim[j], top[j], top[i]], lambda x, z: .004 * (edge(x, z) / cut - 1))
    emit(name, vertices, faces, 'stone_paving', 'PAVING', tone=tone)


def columns(lod, coping_width):
    shoulder = EDGE - coping_width
    negative = ([-shoulder, -shoulder + (shoulder - AISLE) / 2, -AISLE] if lod == 0
                else [-shoulder, -AISLE])
    centre = [-.9, 0, .9] if lod == 0 else [0]
    stops = negative + centre + [-x for x in reversed(negative)]
    if coping_width:
        stops = [-EDGE, *stops, EDGE]
    return stops


def paving(profile, emit, lod):
    rng = Random(1220500)
    if lod < 2:
        def bed(z):
            # Keep the entire last row attached to the original bank seaming
            # line, including the gaps between stones at Z ±21.
            return profile.deck(z) - BED_RECESS * min(1, (LANDING - abs(z)) / .5)

        deck_skin(profile, emit, 'Continuous recessed slab bedding', -LANDING, LANDING,
                  -EDGE, EDGE, bed, 'stone_paving', .84)
    rows = list(range(-21, 22)) if lod == 0 else list(range(-21, 22, 2))
    # Near and far quays meet the bridge at the same elevation. Their coping
    # starts at different rows and uses a slightly different edge width.
    for i, (a, b) in enumerate(zip(rows, rows[1:])):
        coping = .36 if a >= 15 else .32 if b <= -17 else 0
        stops = ([-EDGE, -EDGE + coping, EDGE - coping, EDGE] if coping and lod == 2
                 else [-EDGE, EDGE] if lod == 2 else columns(lod, coping))
        for j, (left, right) in enumerate(zip(stops, stops[1:])):
            trim = coping and (left == -EDGE or right == EDGE)
            if lod == 2 or trim:
                x0, x1 = left, right
                z0, z1 = a, b
            else:
                gap = SLAB_GAP / 2
                x0 = left + (gap if left > -EDGE else 0)
                x1 = right - (gap if right < EDGE else 0)
                # Keep a square flush leading edge at the bank, including at
                # forced LOD switches. Joints inboard of the seam are recessed.
                z0 = a + (gap if a != -LANDING else 0)
                z1 = b - (gap if b != LANDING else 0)
            slot = 'stone_arch_trim' if trim else 'stone_paving'
            name = f'{"Landing coping" if trim else "Regular slab"} {i + 1:02}.{j + 1:02}'
            tone = .96 if trim else rng.uniform(.947, 1.0)
            central = left >= -AISLE and right <= AISLE
            if lod == 0 and central and a != -LANDING and b != LANDING:
                bevelled_slab(profile, emit, name, x0, x1, z0, z1, tone)
            else:
                deck_skin(profile, emit, name, z0, z1, x0, x1, profile.deck, slot, tone)


def rail_stations(profile, start, end, control_points, tolerance):
    """Retain supports and select profile breaks until each chord meets tolerance."""
    def fit(a, b):
        ya, yb = profile.deck(a), profile.deck(b)
        stops = profile.stations_between(a, b)[1:-1]
        drift, point = max(((abs(profile.deck(z) - (ya + (yb - ya) * (z - a) / (b - a))), z)
                            for z in stops), default=(0, a))
        return fit(a, point) + fit(point, b) if drift > tolerance else [b]

    stations = [start]
    divisions = [start, *control_points, end]
    for a, b in zip(divisions, divisions[1:]):
        stations.extend(fit(a, b))
    return stations


def post(profile, emit, name, x, z, lod, tone):
    sections = [(-.015, .142), (1.015, .142), (1.038, .128)] if lod == 0 else [(-.015, .142), (1.038, .142)]
    rings = []
    for height, width in sections:
        h = width / 2
        rings.append([(x + dx, profile.deck(z + dz) + height, z + dz)
                      for dx, dz in ((-h, h), (h, h), (h, -h), (-h, -h))])
    _timber(emit, name, rings, (0, 2), 'RAIL_POSTS', tone)


def beam(profile, emit, name, x, stations, low, high, width, height, bevel, tone):
    first, last = stations[0], stations[-1]
    w, h = width / 2, height / 2
    cross = [(-w, -h), (w, -h), (w, h), (-w, h)]
    if bevel:
        # A restrained break on the two upper edges. Faces below this are
        # square and the timber remains inside the original rail envelope.
        cross[2:4] = [(w, h - bevel), (w - bevel, h), (-w + bevel, h), (-w, h - bevel)]
    rings = []
    for z in stations:
        y = profile.deck(z) + low + (high - low) * (z - first) / (last - first)
        rings.append([(x + dx, y + dy, z) for dx, dy in cross])
    _timber(emit, name, rings, (0, 1), 'RAIL_BEAMS', tone)


def railing(profile, emit, lod):
    tolerances = (.008, .020, .040)
    for side in (-1, 1):
        side_name = 'west' if side < 0 else 'east'
        x = side * RAIL_X
        for index, z in enumerate(POSTS):
            terminal = index in (0, len(POSTS) - 1)
            name = f'{"Terminal" if terminal else "Rail"} post {side_name} {index + 1:02}'
            post(profile, emit, name, x, z, lod, (.98, .94, .99, .95)[index % 4])
        # Contiguous members close behind the posts instead of duplicating two
        # hidden end faces in each bay. The line still passes through every post.
        stations = rail_stations(profile, -TERMINAL, TERMINAL, POSTS[1:-1], tolerances[lod])
        for label, level, width, height, edge in (
            ('Upper', .887, .092, .082, .004 if lod == 0 else 0),
            ('Lower', .320, .086, .081, 0),
        ):
            beam(profile, emit, f'{label} rail {side_name}', x, stations, level, level, width, height, edge, .96)
        for start in range(-20, 20, 8 if lod == 2 else 4):
            stations = rail_stations(profile, start + .046, start + 1.954, (), tolerances[lod])
            beam(profile, emit, f'Diagonal brace {side_name} {start:+g}', x, stations, .344, .864, .054, .054, 0, .91)


def fascia(profile, emit, name, side, a, b, top, bottom, material, tone, *, inset=0):
    vertices, faces = [], []
    stops = sorted({*profile.stations_between(a, b),
                    *(z for z in (-17.5, -16.75, 16.75, 17.5) if a < z < b)})
    for z in stops:
        projection = .033 * max(0, min(1, (17.5 - abs(z)) / .75))
        x0, x1 = sorted((side * (4.263 - inset), side * (EDGE + projection - inset)))
        vertices.extend([(x0, top(z), z), (x1, top(z), z), (x1, bottom(z), z), (x0, bottom(z), z)])
    faces.append((0, 1, 2, 3))
    for i in range(0, len(vertices) - 4, 4):
        for j in range(4):
            start, next_point = i + j, i + (j + 1) % 4
            faces.append((start, start + 4, next_point + 4, next_point))
    faces.append(tuple(reversed(range(len(vertices) - 4, len(vertices)))))
    emit(name, vertices, faces, material, 'FOUNDATION', tone=tone)


def abutments(profile, emit, lod):
    # The exposed shoulder trims recede to the bridge width where the adjacent
    # bank paving begins. The three low ashlar courses then end below its surface.
    for bank, sign, breaks in (
        ('Near bank', 1, [14.6, 15.62, 16.69, 17.78, 18.92, 20.03, 21.]),
        ('Far bank', -1, [14.8, 15.95, 17.18, 18.34, 19.61, 21.]),
    ):
        a, b = sorted((sign * breaks[0], sign * breaks[-1]))
        for side in (-1, 1):
            if lod < 2:
                fascia(profile, emit, f'{bank} raking fascia {side:+d}', side, a, b,
                       lambda z: profile.deck(z) - .019, lambda z: profile.deck(z) - .18,
                       'stone_arch_trim', .94)
            if lod != 0:
                continue
            for row, (bottom, top) in enumerate(((.16, .46), (.48, .82), (.84, 1.183))):
                stations = (breaks if row % 2 == 0 else
                            [breaks[0], *((a + b) / 2 for a, b in zip(breaks, breaks[1:])), breaks[-1]])
                for index, (inner, outer) in enumerate(zip(stations, stations[1:])):
                    z0, z1 = sorted((sign * inner, sign * outer))
                    fascia(profile, emit, f'{bank} ashlar {side:+d}.{row + 1}.{index + 1}', side,
                           z0 + .012, z1 - .012, lambda _, y=top: y, lambda _, y=bottom: y,
                           'stone_body', (.91, .95, .93)[(row + index) % 3], inset=.003)


def build_deck(profile, emit, lod):
    paving(profile, emit, lod)
    railing(profile, emit, lod)
    abutments(profile, emit, lod)
