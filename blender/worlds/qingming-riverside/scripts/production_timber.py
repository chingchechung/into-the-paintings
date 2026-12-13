"""Two complete timber bents and matching ramps, derived from landmark_timber.py."""
from random import Random

FRAME, RAIL, DECK, STONE = 'frame_timber', 'rail_timber', 'deck_planks', 'stone_footing'
SIDES = (-1, 1)
POSTS = (-20.89, -19, -17, -15, -13, -10, -7, -3.5, 0, 3.5, 7, 10, 13, 15, 17, 19, 20.89)


def _deck(k, rng):
    """Use the exported timberHeight stations on both faces of every cross board."""
    def strip(name, a, b, top, base, role, tone):
        verts = [(x, k.deck(z) - h, z) for z in (a, b)
                 for x, h in ((-4.5, base), (4.5, base), (4.5, top), (-4.5, top))]
        faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                 (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        k.mesh(name, role, verts, faces, tone)

    for (a, _), (b, _) in zip(k.stations, k.stations[1:]):
        strip('Bearer', a, b, .012, .26, FRAME, .83)
        if k.lod == 2:
            strip('Deck run', a, b, 0, .012, DECK, .96)
            continue
        # Keep the 1/3 m board spacing. Recesses become flush dark seams at
        # walking distance so the visual top and continuous support agree.
        count = round((b - a) * 3)
        for i in range(count):
            left = a + (b - a) * i / count
            right = a + (b - a) * (i + 1) / count
            joint = .008 if k.lod == 0 and i + 1 < count else 0
            strip('Cross plank', left, right - joint, 0, .012, DECK, rng.uniform(.79, 1.13))
            if joint:
                strip('Board joint', right - joint, right, 0, .012, DECK, .49)


def _landing(k, sign, rng):
    # Stone meets the landward side of the ±13 m waterline.
    k.box('Landing revetment', STONE, (0, -.715, 17.02 * sign), (8.98, 1.41, 7.96), .7)
    if k.lod == 0:
        for row in range(4):
            x = -4.5
            while x < 4.49:
                end = min(4.5, x + (.75 if x == -4.5 and row % 2 else 1.5))
                k.box('Landing facing', STONE, ((x + end) / 2, -.166 - .325 * row, 13.04 * sign),
                      (end - x - .012, .314, .08), rng.uniform(.79, .94))
                x = end
    else:
        k.box('Landing facing', STONE, (0, -.6535, 13.04 * sign), (8.988, 1.289, .08), .87)
    count = 1 if k.lod == 2 else 8
    pitch = 8 / count
    for i in range(count):
        k.box('Quay flag', STONE, (0, -.022, (13 + (i + .5) * pitch) * sign),
              (8.99, .044, pitch - .015), .86 + i % 3 * .06)


def _trestles(k, sign, rng):
    for hand in SIDES:
        x = 4.37 * hand
        for a, b in ((7.56, 13), (13, 20.92)):
            k.beam('Edge stringer', FRAME, (x, k.deck(sign * a) - .36, sign * a),
                   (x, k.deck(sign * b) - .36, sign * b), .215, .24, .9)
        k.beam('Cantilever knee', FRAME, (3.9 * hand, .61, 9.8 * sign),
               (3.9 * hand, 2.45, 7.62 * sign), .195, .21)
        k.beam('Trestle sill', FRAME, (3.9 * hand, -.01, 9.8 * sign),
               (3.9 * hand, -.01, 15 * sign), .18, .17)
        k.beam('Sway brace', FRAME, (3.75 * hand, .03, 15 * sign),
               (3.75 * hand, 2.26, 9.8 * sign), .17, .17)

    for station in (9.8, 15, 18.3):
        z = sign * station
        h = k.deck(z) - .39
        k.box('Bearing across width', FRAME, (0, h, z), (8.74, .28, .32))
        for x in (-3.9, -1.28, 1.28, 3.9):
            base = -1.42 if station < 13 else -.14
            if k.lod < 2:
                k.box('Quay shoe', STONE, (x, base + .28, z), (.81, .56, .82))
                k.box('Saddle', STONE, (x, base + .57, z), (.68, .11, .69), 1.14)
            else:
                k.box('Quay shoe', STONE, (x, base + .30, z), (.81, .60, .82))
            k.box('Squared pile', FRAME, (x, (h + base + .53) / 2, z),
                  (.37, h - base - .53, .39), rng.uniform(.72, 1))
            if station >= 17:
                continue
            if k.lod < 2:
                k.box('Header block', FRAME, (x, h - .23, z), (.76, .19, .47), 1.08)
                k.box('Foot collar', FRAME, (x, base + .695, z), (.455, .14, .46), .81)
            # The two transverse frames on each bank carry identical knees.
            for hand in SIDES:
                if abs(x + hand) <= 4:
                    k.beam('Knee brace', FRAME, (x, max(h - 1.24, base + .72), z),
                           (x + hand * 1.07, h - .11, z), .18, .17)


def _rails(k, side, rng):
    x = 4.37 * side
    for z in POSTS:
        h = k.deck(z)
        if k.lod == 2:
            k.box('Capped baluster', RAIL, (x, h + .558, z), (.19, 1.196, .18), .93)
            continue
        k.box('Square baluster', RAIL, (x, h + .52, z), (.178, 1.12, .18), rng.uniform(.85, 1.08))
        k.box('Head cap', RAIL, (x, h + 1.116, z), (.19, .08, .215), .78)
        if abs(z) >= 7 and k.lod == 0:
            k.box('Toe block', RAIL, (x, h + .126, z), (.19, .22, .21 if abs(z) > 20 else .32), .73)
            k.box('Shoulder', RAIL, (x, h + .953, z), (.19, .065, .216), 1.25)
    # Continuous rails keep both pitch breaks. Only the nearest view needs
    # individual lengths and the intermediate ties on each approach.
    nodes = POSTS if k.lod == 0 else (POSTS[0], -13, 13, POSTS[-1])
    for a, b in zip(nodes, nodes[1:]):
        for level, section in ((.32, .075), (.67, .087), (1.047, .136)):
            k.beam('Raking handrail' if level > 1 else 'Lower rail', RAIL,
                   (x, k.deck(a) + level, a), (x, k.deck(b) + level, b),
                   section, section * .87, 1.32 if level > 1 else .91)
        if k.lod == 0 and min(abs(a), abs(b)) >= 7:
            z = (a + b) / 2
            k.box('Mid rail tie', RAIL, (x, k.deck(z) + .66, z), (.09, .705, .078), .84)


def timber(k):
    _deck(k, Random(151736))
    for side in SIDES:
        # A change in stone count must not alter the tint on a kept timber.
        _landing(k, side, Random(151746 + side))
        _trestles(k, side, Random(151756 + side))
        _rails(k, side, Random(151766 + side))
