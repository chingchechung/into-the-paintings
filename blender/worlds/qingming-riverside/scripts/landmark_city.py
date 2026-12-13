"""R3 gate and detachable wall studies. Metres, local Y up and +Z forward."""

from math import cos, pi, sin, sqrt
from random import Random


# The runtime samples a half ellipse at 20 intervals in handscroll-city.js.
# Local X runs toward decreasing world Z after the single +pi/2 placement.
SPRING = 2.80
HALF = 2.80
RISE = 2.10
DEPTH = 3.60
BED = 3.535
COPING = 7.40
PIER = 7.25
STONE = 'wall_masonry'
TRIM = 'stone_trim'
FRAME = 'timber_frame'
BLUE = 'painted_fascia'
LEAF = 'door_timber'


def _arch(i, offset=0):
    theta = i * pi / 20
    return (-(HALF + offset) * cos(theta), SPRING + (RISE + offset) * sin(theta))


def _stone(k, label, points, z0, z1, tone):
    """Extrude a counter-clockwise XY profile, including the exposed returns."""
    a, b = sorted((z0, z1))
    vertices = [(x, y, z) for z in (a, b) for x, y in points]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7)]
    for i in range(4):
        j = (i + 1) % 4
        faces.append((i, j, j + 4, i + 4))
    k.mesh(label, TRIM, vertices, faces, tone=tone)


def _barrel(k):
    # Continuous masonry above the exact piecewise-linear intrados. The two
    # terminal 65 mm returns are the inner band, including its horizontal joints.
    for i in range(20):
        a, b = _arch(i), _arch(i + 1)
        _stone(k, f'Vault web {i:02}', [a, b, (b[0], COPING), (a[0], COPING)],
               -BED, BED, (.34, .36, .36))
    for side in (-1, 1):
        k.box('Gate pier', STONE, (side * (PIER + HALF + .02) / 2, COPING / 2, 0),
              (PIER - HALF - .02, COPING, BED * 2), tone=.50)
        k.box('Spring return', STONE, (side * (HALF + .01), (SPRING+COPING) / 2, 0),
              (.02, COPING-SPRING, BED * 2), tone=.50)
        # Carry the pale plinth and the darker courses through the recess.
        for row in range(7):
            joints = [-BED, *(i*1.44 + .56*(row%2) for i in range(-2, 3)), BED]
            for j, (a, b) in enumerate(zip(joints, joints[1:])):
                k.box('Tunnel lining', TRIM if row < 3 else STONE,
                      (side * (HALF+.01), (row+.5)*.4, (a+b)/2),
                      (.02, .4, b-a), tone=.69 + ((j*3+row) % 4)*.034)
        for band, (lower, upper, face) in enumerate([
            (0, .155, DEPTH), (.167, .358, 3.584), (.370, .535, 3.598)
        ]):
            for i in range(20):
                inset = .016 if band else 0
                a, b = i + inset, i + 1 - inset
                points = [_arch(a, lower), _arch(b, lower), _arch(b, upper), _arch(a, upper)]
                shade = (.84, .72, .82)[band] + ((i * 13 + band) % 7 - 3) * .022
                _stone(k, f'Portal {side} ring {band + 1} block {i + 1}', points,
                       side * BED, side * face, shade)
            for jamb in (-1, 1):
                for row in range(7):
                    k.box('Jamb return', TRIM, (jamb * (HALF + (lower + upper) / 2),
                          (row + .5) * .4, side * (BED + face) / 2),
                          (upper - lower, .388 if band else .4, face - BED),
                          tone=(.82, .74, .81)[band] + .055 * (row % 2))


def _course_edge(y):
    # Stop the thin facing beneath the relief of the outer ring. The ring
    # covers the chord across each horizontal course near the arch haunch.
    t = max(0, y - SPRING) / (RISE + .485)
    return (HALF + .485) * sqrt(max(0, 1 - t*t))


def _facings(k, half, portal):
    """Staggered long brick rows and three courses of pale footing stone."""
    rng = Random(173611)
    footing = TRIM if portal else 'stone_footing'

    def local(x, y, z):
        return (x, y, z) if portal else (z, y, -x)

    for side in (-1, 1):
        for row in range(3):
            start = -half
            while start < half:
                end = min(half, start + (1.65 if row % 2 == 0 or start > -half else .85))
                if half - end < .45:
                    end = half
                intervals = [(start, end)]
                if portal:
                    intervals = [(start, min(end, -3.335)), (max(start, 3.335), end)]
                for a, b in intervals:
                    if b - a < .025:
                        continue
                    size = (b - a - .014, .383, .065)
                    k.box('Pale footing ashlar', footing,
                          local((a+b) / 2, .2 + .4 * row, side * (BED + .0325)),
                          size if portal else size[::-1], tone=rng.uniform(.89, 1.05))
                start = end

        # Use a shallow bevel at the top of each brick. A full-depth block
        # per brick would waste four hidden faces per visible brick.
        for row in range(24):
            bottom = 1.2 + row * (COPING - 1.2) / 24 + .006
            top = 1.2 + (row + 1) * (COPING - 1.2) / 24 - .006
            for hand in (-1, 1):
                a = _course_edge(bottom) if portal else 0
                b = _course_edge(top) if portal else 0
                first = True
                while a < half:
                    pitch = .95 if (row + hand) % 2 or not first else .50
                    end = min(half, a + pitch)
                    if half - end < .25:
                        end = half
                    z = side * (BED + .011)
                    vertices = [
                        local(hand * (a + .006), bottom, z),
                        local(hand * (end - .006), bottom, z),
                        local(hand * (end - .006), top - .009, z),
                        local(hand * (b + .006), top - .009, z),
                        local(hand * (end - .006), top, side * BED),
                        local(hand * (b + .006), top, side * BED),
                    ]
                    faces = [(0, 1, 2, 3), (3, 2, 4, 5)]
                    if side * hand < 0:
                        faces = [tuple(reversed(face)) for face in faces]
                    k.mesh(f'Facing course {row + 1:02}', STONE, vertices, faces,
                           tone=rng.uniform(.81, 1.02))
                    first = False
                    a = b = end


def _battlements(k, half, count, portal):
    role = TRIM if portal else 'stone_coping'

    def piece(name, x, y, z, w, h, d, tone):
        xyz, size = ((x, y, z), (w, h, d)) if portal else ((z, y, -x), (d, h, w))
        k.box(name, role, xyz, size, tone=tone)

    piece('Coping', 0, 7.50, 0, half*2, .20, 7.2, .71)
    pitch = half * 2 / count
    for side in (-1, 1):
        edge = side * 3.32
        piece('Continuous parapet sill', 0, 7.656, edge, half*2, .112, .56, .69)
        for i in range(count):
            x = -half + (i + .5) * pitch
            w = pitch * .68
            piece('Merlon', x, 7.93, edge, w, .436, .48, .86)
            piece('Merlon cap', x, 8.184, edge, w+.05, .072, .53, .91)


def wall(k):
    """Short detachable southern flank. The other flank stays a proxy."""
    k.box('Flank bed', STONE, (0, COPING / 2, -.006), (BED*2, COPING, 3.738), tone=.50)
    _facings(k, 1.875, False)
    _battlements(k, 1.875, 2, False)
    # The -Z end butts against the gate. The exposed +Z end has a footing
    # and alternating long headers that can be removed on internal joins.
    for row in range(3):
        k.box('Footing return', 'stone_footing', (0, row * .4 + .2, 1.84),
              (7.19, .373, .07), tone=.96)
    for i in range(8):
        k.box('End header', STONE, (0, 1.2 + (i + .5) * .775, 1.842),
              (7.075, .760, .066), tone=.80 + .06 * (i % 2))



def _leaf(k, side):
    """Stud crowns and plank rails stay inside the 180 mm collision strip."""
    k.box('Held-open leaf', LEAF, (side * 2.746, 1.4, -2.33), (.088, 2.8, 2.28), tone=.52)
    for index in range(8):
        k.box('Leaf board', LEAF, (side * 2.687, 1.4, -3.47 + (index + .5) * .285),
              (.030, 2.78, .278), tone=.83 + ((index*7) % 5) * .045)
    for z in (-3.406, -1.254):
        k.box('End stile', FRAME, (side * 2.655, 1.4, z), (.034, 2.8, .117), tone=.76)
    for i in range(6):
        y = .32 + i * .45
        k.box('Leaf batten', LEAF, (side * 2.66, y, -2.33), (.027, .102, 2.03), tone=.75)
        for dz in (.35, .90, 1.47, 2.02):
            # Octagonal domed studs face into the passage on each side.
            vertices = [(side * x, y + r*cos(j*pi/4), dz - DEPTH + r*sin(j*pi/4))
                        for x, r in ((2.652, .070), (2.624, .053)) for j in range(8)]
            vertices.append((side * 2.61, y, dz - DEPTH))
            faces = []
            for j in range(8):
                n = (j + 1) % 8
                faces.extend([(j, j+8, n+8, n), (j+8, 16, n+8)])
            if side < 0:
                faces = [tuple(reversed(f)) for f in faces]
            k.mesh('Stud', LEAF, vertices, faces, tone=(.40, .53, .59))


def _storey(k, bottom, eave, w, d, upper):
    """Two distinct timber storeys, central screens, painted bracket bands."""
    middle = (eave + bottom) / 2
    height = eave - bottom
    k.box('Ochre infill', TRIM, (0, middle, 0), (w-.69, height, d-.74),
          tone=(1.04, .85, .55))
    k.box('Masonry wainscot', STONE, (0, bottom+.23, 0),
          (w-.58, .46, d-.64), tone=.70)
    for side in (-1, 1):
        z = side * d / 2
        for i in range(6):
            x = w * (i / 5 - .5)
            k.post('Tower column', FRAME, (x, bottom, z), .137 if upper else .16,
                   height - .27, tone=(1.55, 1.08, .85), sides=10)
            k.box('Column base', TRIM, (x, bottom+.081, z), (.39, .162, .39))
            k.bracket('Painted corbel', BLUE, (x, eave-.38, z), .81, .40, .77, tone=1.17)
            if i < 5:
                k.box('Fascia inset', FRAME, (x+w/10, eave-.257, z+side*.176),
                      (w/5-.46, .040, .037), tone=1.43)
        for sign in (-1, 1):
            k.post('Return post', FRAME, (side*w/2, bottom, sign*d/6),
                   .129, height - .27, tone=(1.55, 1.08, .85), sides=10)
        k.box('Blue return', BLUE, (side*w/2, eave-.16, 0), (.32, .36, d-.26))
        k.box('Painted lintel', BLUE, (0, eave-.16, z), (w+.49, .38, .33), tone=1.11)
        k.box('Eave shadow edge', FRAME, (0, eave-.024, z+side*.19), (w+.76, .072, .17), tone=.83)
        for i in (-1, 1):
            x = i*(w/20-.022)
            k.box('Closed inner screen', LEAF, (x, middle-.125, z-side*.268),
                  (w/10-.051, height-.25, .24), tone=.59)
            k.panel('Upper lattice', FRAME, (x, middle+.10, z-side*.12), w/10-.100,
                    height-.88, tone=(1.79, 1.48, 1.05))
            k.box('Screen bottom', FRAME, (x, bottom+.28, z-side*.125),
                  (w/10-.135, .445, .057), tone=1.34)
        if upper:
            k.box('Balcony sill', LEAF, (0, bottom+.14, z+side*.32), (w+.72, .28, .12))
            k.box('Return sill', LEAF, (side*(w/2+.29), bottom+.14, 0), (.14, .28, d+.50))
            k.box('Balcony rail', FRAME, (0, bottom+.52, z+side*.32), (w+.81, .072, .116), tone=1.46)
            k.box('Return rail', FRAME, (side*(w/2+.29), bottom+.52, 0), (.102, .071, d+.54), tone=1.46)
            for j in range(13):
                x = (w+.58) * (j/12-.5)
                k.box('Baluster', BLUE, (x, bottom+.38, z+side*.32), (.066, .31, .067))
            for j in range(1, 7):
                k.box('Return baluster', BLUE, (side*(w/2+.29), bottom+.38, (d+.64)*(j/7-.5)),
                      (.066, .31, .067))


def _tower(k):
    k.box('Lower storey step', TRIM, (0, 7.71, 0), (12.85, .22, 5.94), tone=.79)
    _storey(k, 7.82, 10.55, 11.50, 5.14, False)
    k.roof('Lower swept skirt', 'tile_roof', (0, 10.55, 0), 14.38, 10.36,
           1.28, 8.44, lift=.26, ribs=26, tone=1.24)
    k.box('Balcony plinth', BLUE, (0, 11.28, 0), (10.91, 1, 6.56), tone=.84)
    k.box('Balcony boards', FRAME, (0, 11.81, 0), (11.11, .11, 6.74), tone=1.49)
    _storey(k, 11.86, 13.80, 10.05, 5.68, True)
    k.roof('Upper swept skirt', 'tile_roof', (0, 13.80, 0), 12.81, 9.69,
           .84, 7.48, lift=.21, ribs=24, tone=1.24)
    k.box('Ridge storey wall plate', BLUE, (0, 14.32, 0), (10.09, .49, 6.89))
    k.box('Header fillet', FRAME, (0, 14.51, 0), (10.18, .087, 6.95), tone=1.52)
    k.roof('Tall ridge', 'tile_roof', (0, 14.54, 0), 10.42, 7.88,
           2.26, 10.12, lift=.245, ribs=26, tone=1.35)
    # Warm gable cheeks above the second skirt. Keep their painted field blank.
    for side in (-1, 1):
        vertices = [(x*side, y, z) for x in (5.02, 5.232)
                    for y, z in ((14.66, -2.97), (16.40, 0), (14.66, 2.97))]
        faces = [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]
        if side < 0:
            faces = [tuple(reversed(f)) for f in faces]
        k.mesh('Gable cheek', TRIM, vertices, faces, tone=(1.08, .75, .46))
        for sign in (-1, 1):
            k.beam('Raking bargeboard', 'tile_roof', (side*5.24, 14.72, sign*3.10),
                   (side*5.24, 16.46, 0), .165, .157, tone=.94)
        k.box('Gable sill', BLUE, (side*5.20, 14.675, 0), (.22, .175, 6.26))


def gate(k):
    """Portal study and tower massing. No flank geometry or player supports."""
    _barrel(k)
    _facings(k, PIER, True)
    _battlements(k, PIER, 7, True)
    for side in (-1, 1):
        _leaf(k, side)
    _tower(k)
