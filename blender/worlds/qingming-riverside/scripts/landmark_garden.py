"""Review-only Jinming Pool assemblies, local metres above the existing walking surface."""

from itertools import product


SIDES = (-1, 1)
RED = 'vermilion_timber'
BLUE = 'painted_fascia'
STONE = 'stone_plinth'
WOOD = 'painted_timber'
GREEN = 'roof_tile_green'
GOLD = 'roof_tile_gold'

# Linear tints on the kit's two garden wood paints.
OCHRE = (1.12, 4.15, 2.38)
JADE = (.14, 2.24, 4.1)


def _plinth(k, x, z, gate=False):
    """Course joint, recessed neck and sloping stone shoulder below a round post."""
    size = .98 if gate else .48
    height = .52 if gate else .24
    for name, bottom, top, footprint, tone in (
        ('Foot course', 0, .26, 1, .86),
        ('Joint', .25, .34, .90, .58),
        ('Die', .33, .74, .95, 1.0),
    ):
        k.box(name, STONE, (x, height * (top + bottom) / 2, z),
              (size * footprint, height * (top - bottom), size * footprint), tone=tone)
    cap = [(x + dx * size * half, y * height, z + dz * size * half)
           for y, half in ((.73, .49), (1, .37))
           for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    k.mesh('Dressed shoulder', STONE, cap,
           [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2),
            (2, 6, 7, 3), (3, 7, 4, 0)], tone=1.08)


def _lintel(k, x, bottom, span, panels, central=False):
    # Two painted faces keep the approach readable in either walking direction.
    d = .52 if central else .40
    k.box('Lower tie', RED, (x, bottom + .06, 0), (span, .12, d + .05), tone=.78)
    k.box('Painted band', BLUE, (x, bottom + .27, 0), (span - .08, .32, d))
    k.box('Upper tie', RED, (x, bottom + .46, 0), (span + .05, .09, d + .08))
    pitch = (span - .24) / panels
    for side in SIDES:
        for i in range(panels):
            px = x + (i - (panels - 1) / 2) * pitch
            k.box('Ochre inset', RED, (px, bottom + .27, side * (d / 2 + .006)),
                  (pitch - .057, .245, .028), tone=OCHRE)
    if central:
        # The warm panel visible in tile 18 is deliberately unlettered.
        k.box('Upper field', BLUE, (0, 5.145, 0), (5.96, .42, .47), tone=.83)
        k.box('Blank panel frame', RED, (0, 5.15, 0), (3.54, .40, .565), tone=.67)
        k.box('Blank panel', RED, (0, 5.15, 0), (3.39, .304, .60), tone=(1.17, 1.8, 1.45))
    level = 5.33 if central else 4.18
    for i in range(panels // 2 + 1):
        offset = (i / (panels // 2) - .5) * (span - .62)
        k.bracket('Eave block', BLUE, (x + offset, level, 0), .51, .33, 1.34, tone=1.05)
    k.box('Eave purlin', RED, (x, level + .253, 0), (span + .22, .115, 1.4), tone=.84)


def gateway(k):
    """Four red columns and bilateral braces at the exact R5 support coordinates."""
    for s, (station, brace_top, post_top) in product(SIDES, ((3.12, 4.05, 5.48), (6.1, 3, 4.33))):
        x = s * station
        _plinth(k, x, 0, gate=True)
        k.post('Vermilion pillar', RED, (x, .50, 0), .16, post_top - .50, sides=16)
        k.post('Stone socket', STONE, (x, .51, 0), .237, .09, tone=.88)
        k.post('Painted foot', RED, (x, .585, 0), .181, .12, tone=.62)
        k.post('Beam collar', BLUE, (x, brace_top - .14, 0), .185, .11)
        k.bracket('Capital', BLUE, (x, post_top - .25, 0), .73, .36, .96)
        bx = x + s * .58
        for side in SIDES:
            bz = side * .92
            k.box('Brace sill', STONE, (bx, .093, bz), (.43, .186, .46), tone=.75)
            k.box('Brace bearing', STONE, (bx, .214, bz), (.36, .092, .39))
            k.beam('Raking timber', RED, (bx, .219, bz), (x, brace_top, 0), .15, tone=.92)
    _lintel(k, 0, 4.44, 6.92, 12, central=True)
    k.roof('Principal canopy', 'tile_roof', (0, 5.565, 0), 7.72, 4, 1.155, 5.3,
           lift=.20, ribs=22, tone=(1.12, 1.04, 1.06))
    for s in SIDES:
        _lintel(k, s * 4.61, 3.69, 3.40, 6)
        k.roof('Wing', 'tile_roof', (s * 4.87, 4.43, 0), 4.26, 3.16, .77, 2.4,
               lift=.13, ribs=12)
        # A short roof rises above each inner support between wing and central ridges.
        k.box('Shoulder seat', BLUE, (s * 3.22, 5.035, 0), (1.23, .185, 1.32))
        k.roof('Shoulder', 'tile_roof', (s * 3.22, 5.09, 0), 1.86, 2.55, .435, .85,
               lift=.085, ribs=6, tone=1.08)


def _pavilion_frame(k, width, depth, clearance):
    """Separate grid and canopy records for each footprint in handscroll-east.js."""
    a, b = width * .39, depth * .37
    for sx, sz in product(SIDES, repeat=2):
        x, z = sx * a, sz * b
        _plinth(k, x, z)
        k.post('Lacquered column', WOOD, (x, .23, z), .125, clearance - .15, sides=16)
        k.post('Foot collar', WOOD, (x, .235, z), .146, .10, tone=.65)
        k.post('Neck ring', WOOD, (x, clearance - .125, z), .143, .07, tone=JADE)
        k.bracket('Corner bracket', WOOD, (x, clearance + .013, z), .67, .46, .66, tone=JADE)
        k.beam('Corner rafter', WOOD, (x, clearance + .245, z),
               (sx * (width / 2 + .21), clearance + .53, sz * (depth / 2 + .30)),
               .11, tone=.78)
    for side in SIDES:
        x, z = side * a, side * b
        k.box('Long tie', WOOD, (0, clearance + .092, z), (width - .62, .172, .19), tone=.82)
        k.box('Side tie', WOOD, (x, clearance + .113, 0), (.185, .195, depth - .65), tone=.91)
        k.box('Long fascia', WOOD, (0, clearance + .267, z), (width, .216, .32), tone=JADE)
        k.box('Side fascia', WOOD, (x, clearance + .275, 0), (.314, .198, depth), tone=JADE)
        k.box('Long reveal', WOOD, (0, clearance + .364, z), (width + .03, .048, .342), tone=.92)
        k.box('Side reveal', WOOD, (x, clearance + .368, 0), (.338, .046, depth + .035), tone=.86)
        for t in (-.58, 0, .58):
            k.bracket('Front support', WOOD, (a * t, clearance + .146, z),
                      .4, .27, .75, tone=(.25, 2.65, 4.86))
            k.bracket('Side support', WOOD, (x, clearance + .155, b * t),
                      .72, .263, .39, tone=(.25, 2.65, 4.86))
    k.box('Central crossing tie', WOOD, (0, clearance + .068, 0), (.154, .136, 2 * b + .08), tone=.69)
    # The light timber ceiling remains visible when entering from the path.
    k.box('Ceiling', WOOD, (0, clearance + .343, 0), (2 * a, .08, 2 * b), tone=(.84, 1.53, 1.26))
    for i in range(-4, 5):
        k.box('Rafter', WOOD, (i * a / 5, clearance + .246, 0), (.092, .139, depth + .32), tone=.85)
    for z in (-.53 * b, 0, .53 * b):
        k.box('Crossbeam', WOOD, (0, clearance + .155, z), (width + .07, .112, .115), tone=.87)


def island(k):
    """Single low canopy, green pan tiles and restrained ochre glazed ridge ends."""
    _pavilion_frame(k, 6.2, 5.2, 2.855)
    k.roof('Island canopy', GREEN, (0, 3.215, 0), 6.84, 6.05, .965, 3.25,
           lift=.19, ribs=20)
    k.box('Crest cap', GOLD, (0, 4.164, 0), (3.36, .076, .147), tone=.95)
    for s in SIDES:
        k.post('Ridge end', GOLD, (s * 1.67, 4.10, 0), .097, .12, sides=8)


def outlook(k):
    """Taller two-tier shelter over the existing terrace, with a closed upper drum."""
    _pavilion_frame(k, 10.6, 8.4, 3.655)
    k.roof('Lower skirt', GOLD, (0, 4.015, 0), 11.24, 9.25, .975, 5.42,
           lift=.22, ribs=26, tone=.9)
    k.box('Upper drum', WOOD, (0, 4.805, 0), (6.46, 1.065, 4.17), tone=JADE)
    for s in SIDES:
        k.box('Upper tie', WOOD, (0, 4.66, s * 2.09), (6.82, .121, .17), tone=.77)
        k.box('Upper return', WOOD, (s * 3.22, 4.665, 0), (.17, .132, 4.51), tone=.72)
        for i in range(-3, 4):
            k.box('Upper mullion', WOOD, (1.06 * i, 4.896, s * 2.10), (.109, .755, .16))
            k.bracket('Upper block', WOOD, (1.06 * i, 5.029, s * 2.1), .52, .324, .87,
                      tone=(.23, 2.7, 5.53))
        for j in (-1, 0, 1):
            k.box('Return mullion', WOOD, (s * 3.235, 4.89, j * 1.04), (.16, .747, .106))
            k.bracket('Return block', WOOD, (s * 3.23, 5.04, j * 1.04), .87, .32, .49,
                      tone=(.23, 2.7, 5.53))
    k.roof('Outlook canopy', GREEN, (0, 5.239, 0), 9.22, 6.96, 1.545, .72,
           lift=.255, ribs=22)
    for name, y, radius, height, tone in (
        ('Crown seat', 6.61, .231, .164, .87),
        ('Crown stem', 6.76, .105, .25, .94),
        ('Glazed knop', 6.94, .161, .12, 1.06),
        ('Cap', 7.047, .085, .053, .97),
    ):
        k.post(name, GOLD, (0, y, 0), radius, height, tone=tone)
