"""Jinming Pool. Retain the approved bays and eave lines at all distances."""
from itertools import product

import landmark_garden as sample
from landmark_garden import BLUE, GOLD, GREEN, JADE, RED, SIDES, STONE, WOOD


def gateway(k):
    """Four vermilion posts and eight braced feet outside the promenade."""
    if k.lod < 2:
        sample.gateway(k)
        if k.lod == 0:
            # Wrap the ends of the central and wing ridges below their crest lines.
            for side in SIDES:
                k.box('Principal ridge ferrule', 'tile_roof', (side * 2.655, 6.64, 0),
                      (.13, .147, .209), tone=1.3)
                for wing in SIDES:
                    k.box('Wing ridge ferrule', 'tile_roof', (wing * 4.87 + side * 1.20, 5.141, 0),
                          (.105, .109, .193), tone=1.24)
        return

    # At distance combine the stone courses. Keep the original sill footprints,
    # raking members, high central opening, blank panel and five roof volumes.
    for sign, (station, height, brace) in product(SIDES, ((3.12, 5.48, 4.05), (6.1, 4.33, 3.0))):
        x = sign * station
        k.box('Column plinth', STONE, (x, .26, 0), (.98, .52, .98))
        k.post('Vermilion pillar', RED, (x, .5, 0), .16, height - .5)
        k.bracket('Capital', BLUE, (x, height - .25, 0), .73, .36, .96)
        for side in SIDES:
            bx, bz = x + sign * .58, side * .92
            k.box('Brace sill', STONE, (bx, .13, bz), (.43, .26, .46), tone=.85)
            k.beam('Raking timber', RED, (bx, .219, bz), (x, brace, 0), .15, tone=.92)
    sample._lintel(k, 0, 4.44, 6.92, 6, central=True)
    k.roof('Principal canopy', 'tile_roof', (0, 5.565, 0), 7.72, 4, 1.155, 5.3,
           lift=.20, tone=(1.12, 1.04, 1.06))
    for sign in SIDES:
        sample._lintel(k, sign * 4.61, 3.69, 3.40, 2)
        k.roof('Wing', 'tile_roof', (sign * 4.87, 4.43, 0), 4.26, 3.16, .77, 2.4, lift=.13)
        k.box('Shoulder seat', BLUE, (sign * 3.22, 5.035, 0), (1.23, .185, 1.32))
        k.roof('Shoulder', 'tile_roof', (sign * 3.22, 5.09, 0), 1.86, 2.55, .435, .85,
               lift=.085, tone=1.08)


def _distant_frame(k, width, depth, clearance):
    # Keep both through-bays clear. The crossing tie sets the exact canopy datum.
    a, b = width * .39, depth * .37
    for sx, sz in product(SIDES, repeat=2):
        x, z = sx * a, sz * b
        k.box('Plinth', STONE, (x, .12, z), (.48, .24, .48))
        k.post('Lacquered column', WOOD, (x, .23, z), .125, clearance - .15)
        k.bracket('Corner bracket', WOOD, (x, clearance + .013, z), .67, .46, .66, tone=JADE)
    for sign in SIDES:
        x, z = sign * a, sign * b
        k.box('Long tie', WOOD, (0, clearance + .092, z), (width - .62, .172, .19), tone=.82)
        k.box('Side tie', WOOD, (x, clearance + .113, 0), (.185, .195, depth - .65), tone=.91)
        k.box('Long fascia', WOOD, (0, clearance + .267, z), (width, .216, .32), tone=JADE)
        k.box('Side fascia', WOOD, (x, clearance + .275, 0), (.314, .198, depth), tone=JADE)
    k.box('Central crossing tie', WOOD, (0, clearance + .068, 0), (.154, .136, 2*b + .08), tone=.69)
    k.box('Ceiling', WOOD, (0, clearance + .343, 0), (2*a, .08, 2*b), tone=(.84, 1.53, 1.26))


def island(k):
    if k.lod < 2:
        sample.island(k)
        return
    _distant_frame(k, 6.2, 5.2, 2.855)
    k.roof('Island canopy', GREEN, (0, 3.215, 0), 6.84, 6.05, .965, 3.25, lift=.19)
    k.box('Crest cap', GOLD, (0, 4.164, 0), (3.36, .076, .147), tone=.95)
    for sign in SIDES:
        k.post('Ridge end', GOLD, (sign * 1.67, 4.1, 0), .097, .12)


def outlook(k):
    if k.lod < 2:
        sample.outlook(k)
        return
    _distant_frame(k, 10.6, 8.4, 3.655)
    k.roof('Lower skirt', GOLD, (0, 4.015, 0), 11.24, 9.25, .975, 5.42, lift=.22, tone=.9)
    k.box('Upper drum', WOOD, (0, 4.805, 0), (6.46, 1.065, 4.17), tone=JADE)
    for sign in SIDES:
        k.box('Upper tie', WOOD, (0, 4.66, sign * 2.09), (6.82, .121, .17), tone=.77)
        for i in (-3, 0, 3):
            k.box('Upper mullion', WOOD, (1.06 * i, 4.896, sign * 2.10), (.109, .755, .16))
    k.roof('Outlook canopy', GREEN, (0, 5.239, 0), 9.22, 6.96, 1.545, .72, lift=.255)
    k.post('Crown seat', GOLD, (0, 6.61, 0), .231, .164, tone=.87)
    k.post('Finial', GOLD, (0, 6.76, 0), .123, .34)
