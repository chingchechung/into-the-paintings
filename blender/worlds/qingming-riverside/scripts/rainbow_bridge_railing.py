"""Author timber railing samples against the accepted Rainbow Bridge deck."""

from math import cos, dist, hypot, pi, sin


RAIL_X = -4.22
POST_STATIONS = (10.0, 12.0, 14.0, 16.0)


def _chamfered_rectangle(width, height, edge):
    x, y = width / 2, height / 2
    return [(-x + edge, -y), (x - edge, -y), (x, -y + edge), (x, y - edge),
            (x - edge, y), (-x + edge, y), (-x, y - edge), (-x, -y + edge)]


def _timber(emit, name, rings, cross_axes, collection, tone):
    """Skin ordered section loops and place side UV U along the timber."""
    count = len(rings[0])
    vertices = [point for ring in rings for point in ring]
    first = tuple(reversed(range(count)))
    last = tuple(range(len(vertices) - count, len(vertices)))
    faces = [first, last]
    a, b = cross_axes
    uv = [[(vertices[index][a], vertices[index][b]) for index in face] for face in faces]
    v = [0.0]
    for index, origin in enumerate(rings[0]):
        next_point = rings[0][(index + 1) % count]
        v.append(v[-1] + hypot(next_point[a] - origin[a], next_point[b] - origin[b]))
    def center(ring):
        return tuple(sum(point[axis] for point in ring) / count for axis in range(3))

    u = [0.0]
    for near, far in zip(rings, rings[1:]):
        u.append(u[-1] + dist(center(near), center(far)))
    for section in range(len(rings) - 1):
        for index in range(count):
            near = section * count
            far = near + count
            neighbor = (index + 1) % count
            faces.append((near + index, near + neighbor, far + neighbor, far + index))
            uv.append(((u[section], v[index]), (u[section], v[index + 1]),
                       (u[section + 1], v[index + 1]), (u[section + 1], v[index])))
    emit(name, vertices, faces, 'timber_rail', collection, tone=tone, uv=uv)


def _post(profile, emit, name, z, detailed, tone):
    if detailed:
        sections = [(-.015, .156), (.095, .156), (.119, .132), (.918, .132),
                    (.951, .156), (1.014, .156), (1.038, .128)]
    else:
        sections = [(-.015, .142), (1.015, .142), (1.038, .128)]
    rings = []
    for height, width in sections:
        cross = reversed(_chamfered_rectangle(width, width, .006 if detailed else .004))
        rings.append([(RAIL_X + dx, profile.deck(z + dz) + height, z + dz) for dx, dz in cross])
    _timber(emit, name, rings, (0, 2), 'RAIL_POSTS', tone)


def _rail(profile, emit, name, start, end, low, high, width, height, bevel, tone):
    cross = _chamfered_rectangle(width, height, bevel)
    rings = []
    for z in profile.stations_between(start, end):
        section_y = profile.deck(z) + low + (high - low) * ((z - start) / (end - start))
        rings.append([(RAIL_X + dx, section_y + dy, z) for dx, dy in cross])
    _timber(emit, name, rings, (0, 1), 'RAIL_BEAMS', tone)


def _peg(profile, emit, name, z, level):
    # This pair of short end-grain surfaces lies in the post width envelope.
    y = profile.deck(z) + level
    offsets = [(cos(angle * pi / 4), sin(angle * pi / 4)) for angle in range(8)]
    for side in (-1, 1):
        ends = sorted((RAIL_X + side * .062, RAIL_X + side * .077))
        rings = [[(x, y + dy * .013, z + dz * .013) for dy, dz in offsets] for x in ends]
        _timber(emit, f'{name}, side {side:+d}', rings, (1, 2), 'RAIL_BEAMS', .81)


def build_railing(variant, profile, emit):
    """Build one three-bay variant inside the proxy rail envelope."""
    if variant not in {'r1', 'r2'}:
        raise ValueError(f'Unknown timber railing sample {variant!r}')
    detailed = variant == 'r2'
    for index, z in enumerate(POST_STATIONS):
        _post(profile, emit, f'Post {index + 1}', z, detailed, (.98, .94, .99, .95)[index])
        if detailed:
            _peg(profile, emit, f'Upper rail through-peg {index + 1}', z, .885)
            _peg(profile, emit, f'Lower rail through-peg {index + 1}', z, .32)
    for index, (start, end) in enumerate(zip(POST_STATIONS, POST_STATIONS[1:])):
        for label, level, width, height, edge in (
            ('Top rail', .887, .101 if detailed else .092, .10 if detailed else .082, .014 if detailed else .004),
            ('Lower rail', .320, .071 if detailed else .086, .078 if detailed else .081, .008 if detailed else .004),
        ):
            _rail(profile, emit, f'{label}, bay {index + 1}', start + .046, end - .046,
                  level, level, width, height, edge, (.95, .98, .93)[index])
    _rail(profile, emit, 'Middle-bay diagonal brace', 12.045, 13.955, .344, .864,
          .061 if detailed else .054, .062 if detailed else .054, .007 if detailed else .003, .90)
