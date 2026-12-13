"""Closed palace court and waterfront candidate. All dimensions in local Y-up metres."""
import landmark_palace as approved


STONE, WALL, RED, TRIM, TILE = 'stone_podium', 'warm_wall', 'colored_timber', 'corbel_trim', 'roof_tile'
OCHRE = (4.96, 1.50, .50)


def _bay(k, wood, wall, x, face, bottom, width, height, door=False):
    """Preserve literal lattice up close, then read as a shadowed inset between posts."""
    if k.lod == 0:
        approved._screens(k, wood, wall, x, face, bottom, width, height, door)
        return
    sign = 1 if face > 0 else -1
    centre = bottom + height / 2
    k.box('Recessed door' if door else 'Shaded opening', wall,
          (x, centre, face + sign * .039), (width, height, .093),
          (.24, .11, .07) if door else (.23, .195, .155))
    if k.lod == 1:
        k.box('Central mullion', wood, (x, centre, face + sign * .10), (.077, height - .03, .07))
        k.box('Sill', wood, (x, bottom, face + sign * .058), (width + .18, .10, .20), .84)
        k.box('Leaf rail', wood, (x, bottom + .34 * height, face + sign * .09),
              (width - .03, .09, .076), 1.11)


def _end_screen(k, wood, wall, side, x, z, sill, width):
    k.box('Return screen', wall, (side * (x + .014), sill + .73, z),
          (.052, 1.46, width), (.19, .16, .12))
    bars = (7, 3, 0)[k.lod]
    for i in range(bars):
        offset = (i / (bars - 1) - .5) * (width - .045)
        k.box('Return stile', wood, (side * (x + .057), sill + .73, z + offset),
              (.070, 1.44, .048), 1.11)
    if not k.lod:
        for dy in (0, .92, 1.46):
            k.box('Return rail', wood, (side * (x + .078), sill + dy, z),
                  (.106, .083, width + .085), .92)


def _pedestal(k, role, width, back, front, height, run, steps):
    if k.lod < 2:
        approved._terrace(k, role, width, back, front, height, run, steps)
    else:
        k.box('Podium', role, (0, height / 2, (back + front) / 2),
              (width, height, front - back), .84)


def palace(k):
    if k.lod == 0:
        approved.palace(k)
        return
    _pedestal(k, STONE, 17.80, -4.95, 5.41, .76, .93, 4)
    k.box('Hall enclosure', WALL, (0, 2.80, 0), (14.90, 4.08, 7.10), (1, .92, .78))
    for sign in (-1, 1):
        z = sign * 4.14
        for x in (-7.75, -4.65, -1.55, 1.55, 4.65, 7.75):
            k.box('Column base', STONE, (x, .86, z), (.48, .20, .48))
            k.post('Gallery column', RED, (x, .96, z), .16, 3.14, .97)
            if k.lod == 1:
                k.bracket('Cross seat', TRIM, (x, 4.16, z), 1.06, .44, 1.17)
        for i in range(-2, 3):
            if sign == 1 or abs(i) < 2:
                door = sign == 1 and i == 0
                _bay(k, RED, WALL, i * 3.10, sign * 3.55, .85 if door else 1.33,
                     2.53, 2.93 if door else 2.45, door)
        k.box('Lintel', RED, (0, 4.06, z), (16.36, .28, .34), .85)
        k.box('Eave bearer', TRIM, (0, 4.51, z), (16.46, .66, .93), .83)
        k.box('End bearer', TRIM, (sign * 7.75, 4.52, 0), (.91, .65, 7.52), .77)
        for dz in (-2.28, 0, 2.28):
            _end_screen(k, RED, WALL, sign, 7.45, dz, 1.61, 1.63)
        if k.lod == 1:
            for dz in (-1.38, 1.38):
                k.post('End column', RED, (sign * 7.75, .76, dz), .16, 3.51)
            for i in range(-4, 5):
                k.box('Clerestory mullion', RED, (i * 1.54, 5.78, sign * 3.136), (.14, 1.35, .17))
        k.box('Upper fascia', TRIM, (0, 6.25, sign * 3.17), (13.10, .28, .30), 1.16)
        k.box('Upper return', TRIM, (sign * 6.32, 6.25, 0), (.30, .28, 6.04), 1.12)
    k.roof('Green skirt', TILE, (0, 4.80, 0), 18.30, 11.32, 1.17, 10.80, lift=.31)
    k.box('Clerestory', WALL, (0, 5.88, 0), (12.54, 1.60, 6.24), (.58, .45, .33))
    k.roof('Ochre crown', TILE, (0, 6.46, 0), 14.56, 8.15, 2.44, 8.29, lift=.30, tone=OCHRE)


def _portico(k, columns, z, floor, eave, width):
    """Covered walk framing. End at the bearer so all three LODs remain connected."""
    sign = 1 if z > 0 else -1
    for x in columns:
        if k.lod:
            k.box('Plinth', STONE, (x, floor + .11, z), (.43, .22, .43), .91)
        else:
            k.post('Drum', STONE, (x, floor, z), .244, .15, .91)
            k.post('Collar', STONE, (x, floor + .15, z), .187, .07, 1.10)
        k.post('Portico column', RED, (x, floor + .22, z), .141, eave - floor - .80, 1.04)
        k.bracket('Shoulder', TRIM, (x, eave - .48, z), .85, .31, .66)
    k.box('Architrave', RED, (0, eave - .57, z), (width, .22, .30), .84)
    k.box('Eave purlin', TRIM, (0, eave - .067, z), (width + .04, .24, .56))
    if k.lod == 0:
        for a, b in zip(columns, columns[1:]):
            k.box('Painted field', TRIM, ((a + b) / 2, eave - .57, z + sign * .16),
                  (b - a - .45, .14, .044), .88)
            k.box('Painted rule', WALL, ((a + b) / 2, eave - .57, z + sign * .187),
                  (b - a - .58, .036, .018), (.89, .64, .25))


def wing(k):
    """Three gallery bays, green lower eave, low ochre hip facing the pool precinct."""
    _pedestal(k, STONE, 10.80, -3.90, 3.90, .66, .67, 3)
    k.box('Wing enclosure', WALL, (0, 2.32, 0), (8.64, 3.32, 5.12), (1.06, .94, .8))
    for sign in (-1, 1):
        _portico(k, (-4.41, -1.47, 1.47, 4.41), sign * 3.05, .66, 3.96, 9.74)
        for i in (-1, 0, 1):
            door = i == 0 and sign == 1
            _bay(k, RED, WALL, i * 2.94, sign * 2.56, .77 if door else 1.18,
                 2.24, 2.31 if door else 1.90, door)
        for z in (-1.18, 1.18):
            _end_screen(k, RED, WALL, sign, 4.32, z, 1.38, 1.54)
        k.box('End plate', TRIM, (sign * 4.41, 3.83, 0), (.53, .34, 5.61), .84)
        k.box('Lantern band', TRIM, (0, 5.14, sign * 2.02), (8.38, .23, .16))
        if not k.lod:
            for i in range(-3, 4):
                k.box('High light division', RED, (i * 1.28, 4.92, sign * 1.99), (.14, .65, .13))
            for i in range(-8, 9):
                x = i * .55
                k.beam('Eave tail', RED, (x, 3.89, sign * 3.25),
                       (x, 3.95 + .23 * (x / 5.65)**2, sign * 4.08), .078, .10)
    k.roof('Green lower hip', TILE, (0, 3.96, 0), 11.30, 8.32, .96, 6.17, lift=.23, ribs=18)
    k.box('Lantern enclosure', WALL, (0, 4.80, 0), (8.04, 1.00, 3.96), (.60, .48, .35))
    k.roof('Low ochre hip', TILE, (0, 5.19, 0), 9.13, 5.33, 1.925, 5.67,
           lift=.22, ribs=14, tone=OCHRE)


def south(k):
    """Closed garden gate. A shorter rear eave clears the central hall at every detail."""
    # Recessed stair faces the public approach (-Z), with solid coping behind it.
    if k.lod == 2:
        k.box('Plinth', STONE, (0, .31, 0), (10.30, .62, 5.68), .84)
    else:
        k.box('Plinth', STONE, (0, .246, .25), (10.21, .492, 5.10), .73)
        k.box('Coping', STONE, (0, .556, .27), (10.30, .128, 5.14), 1.05)
        for side in (-1, 1):
            k.box('Stair cheek', STONE, (side * 3.275, .31, -2.57), (3.69, .62, .54), .91)
        for i in range(3):
            h = .62 * (i + 1) / 3
            k.box('Garden step', STONE, (0, h / 2, -2.75 + .18 * i), (2.86, h, .18), .88 + i * .08)
    k.box('Gatehouse enclosure', WALL, (0, 2.17, -.43), (8.72, 3.10, 3.14), (1.06, .91, .75))
    for sign in (-1, 1):
        _portico(k, (-4.36, -1.66, 1.66, 4.36), -.43 + sign * 2.09, .62, 3.69, 9.49)
        front = -.43 + sign * 1.57
        _bay(k, RED, WALL, 0, front, .72, 2.83, 2.19, True)
        for x in (-3.01, 3.01):
            _bay(k, RED, WALL, x, front, 1.10, 1.79, 1.81)
        _end_screen(k, RED, WALL, sign, 4.36, -.43, 1.22, 1.82)
        k.box('Gate return', TRIM, (sign * 4.36, 3.57, -.43), (.52, .33, 3.65), .88)
        if not k.lod:
            for i in range(-8, 9):
                x = .55 * i
                k.beam('Eave tail', RED, (x, 3.60, -.43 + sign * 2.26),
                       (x, 3.68 + .21 * (x / 5.40)**2, -.43 + sign * 2.52), .082, .099)
    k.roof('Gate hip', TILE, (0, 3.69, -.43), 10.80, 5.18, 2.116, 7.16, lift=.21, ribs=19)
    k.box('Ochre ridge binding', TILE, (0, 5.63, -.43), (7.34, .19, .212), OCHRE)


def songzhu(k):
    if k.lod == 0:
        approved.songzhu(k)
        return
    stone, wood, wall = 'stone_plinth', 'timber_frame', 'wall_infill'
    _pedestal(k, stone, 14.34, -4.56, 4.56, .37, .45, 2)
    k.box('Infill', wall, (0, 2.305, 0), (12.64, 3.87, 6.80), (.93, .95, .91))
    for sign in (-1, 1):
        z = sign * 4.06
        for i in range(-2, 3):
            if sign == 1 or i % 2:
                door = sign == 1 and i == 0
                _bay(k, wood, wall, i * 2.54, sign * 3.40, .46 if door else 1.02,
                     2.08, 2.78 if door else 2.18, door)
            if sign == 1 and i:
                k.box('Rail', wood, (i * 2.54, 1.23, z), (2.39, .089, .098), .92)
                if k.lod == 1:
                    for j in (-1, 0, 1):
                        k.box('Picket', wood, (2.54 * i + .61 * j, .78, z), (.071, .82, .071))
        for i in (-5, -3, -1, 1, 3, 5):
            x = 1.27 * i
            k.box('Pier', stone, (x, .492, z), (.385, .244, .385), .79)
            k.post('Timber support', wood, (x, .614, z), .116, 2.946, 1.03)
            k.bracket('Simple seat', wood, (x, 3.68, z), .91, .37, .70, .83)
        k.box('Lintel', wood, (0, 3.56, z), (13.69, .26, .25), .74)
        k.box('Purlin', wood, (0, 4.11, z), (14.04, .17, .34), 1.21)
        for dz in (-2.28, 0, 2.28):
            _end_screen(k, wood, wall, sign, 6.32, dz, 1.38, 1.63)
            k.beam('Propped shutter', wood, (sign * 6.30, 3.00, dz),
                   (sign * 7.06, 2.73, dz), 1.82, .076, 1.50)
    k.roof('Grey gable', 'tile_roof', (0, 4.185, 0), 14.897, 9.94, 2.289, 14.60,
           lift=.115, tone=(1.46, 1.21, 1.15))
