"""S1 shop exteriors. Local metric +Z faces the lane. No runtime scaling."""

WOOD, WALL, ROOF, SHADE = 'timber_frame', 'wall_infill', 'roof_tile', 'awning'
STONE = (.57, .64, .78)


def _canopy(k, style, width, depth, tone, door_x, lod):
    """Only posted shades use the registered pair of street-side supports."""
    front = depth / 2
    if style == 'bare':
        # A short blind rolled at the door head leaves the rafters exposed.
        k.box('Furled blind', SHADE, (door_x, 2.48, front - .019), (1.86, .115, .20), tone)
        if lod == 0:
            for sign in (-1, 1):
                k.box('Blind tie', WOOD, (door_x + .69 * sign, 2.48, front - .015), (.038, .13, .22), .64)
        return
    posted = style == 'posted'
    reach = 1.215 if posted else .52
    extension = .82 * width if posted else .75 * width
    top, lip = (2.76, 2.45) if posted else (2.67, 2.51)
    start = front + .027
    end = front + reach
    if posted:
        for sign in (-1, 1):
            k.post('Street shade post', WOOD, (sign * .38 * width, 0, front + .99),
                   .095, 2.32, .93, sides=8)
        k.box('Shade crossbar', WOOD, (0, 2.369, front + .99), (extension, .12, .134), .81)
    # Mark panel joins with a narrow raised seam in the near model.
    k.beam('Sloping shade', SHADE, (0, top, start), (0, lip, end), extension, .062, tone)
    k.box('Hem', SHADE, (0, lip - .067, end), (extension, .15, .048),
          tuple(.75 * v for v in tone))
    if lod == 0:
        divisions = round(extension / 1.12)
        for i in range(divisions + 1):
            x = (i / divisions - .5) * (extension - .055)
            k.beam('Canvas seam', SHADE, (x, top + .032, start), (x, lip + .032, end),
                   .025, .012, tuple(1.28 * v for v in tone))
        for sign in (-1, 1):
            x = sign * (extension / 2 - .078)
            k.beam('Shade arm', WOOD, (x, top - .054, front - .013),
                   (x, lip - .054, end), .069, .081, .9)
    k.box('Blind head', WOOD, (0, top, front - .031), (extension + .12, .14, .193), .83)


def _ends(k, w, d, eave, lod):
    """Short return walls and high vents are visible from side lanes."""
    for sign in (-1, 1):
        x = sign * (w / 2 - .032)
        k.box('Tie beam', WOOD, (x, eave - .155, 0), (.20, .19, d - .16), .91)
        if lod == 2:
            continue
        k.box('End rail', WOOD, (x, .87, 0), (.145, .092, d - .17), .76)
        length = min(2.01, .45 * d)
        k.box('Side vent', WOOD, (x, 1.73, 0), (.138, .76, length), .22)
        for y in (1.33, 2.13):
            k.box('Vent rail', WOOD, (x, y, 0), (.19, .091, length + .14), 1.02)
        for i in range(-3, 4, 1 if lod == 0 else 6):
            k.box('Vent stile', WOOD, (x, 1.73, i * length / 6), (.175, .735, .056), .94)
        if lod == 0:
            for side in (-1, 1):
                k.box('End stud', WOOD, (x, eave / 2, side * d * .32), (.16, eave - .28, .136), .96)


def build(k, c, lod):
    w, d, h = c['width'], c['depth'], c['height']
    bays, variant, seed = c['bays'], c['variant'], c['seed']
    front = d / 2 - .10
    eave = c.get('eave', (h - 1) / 1.19)
    span = (w - .22) / bays
    # Keep the human-scale door independent of shop width or the taller loft.
    door = 0 if variant == 'workshop' else (bays - 1) // 2
    if bays % 2 == 0 and seed % 2:
        door = bays - door - 1
    xs = [(i - bays / 2) * span for i in range(bays + 1)]
    door_x = xs[door] + span / 2
    plaster = (.92, 1.0, 1.08)[seed % 3]
    stain = (.84, 1.04, 1.18)[(seed // 3) % 3]
    cloth = ((.53, .73, .96), (1.08, .95, .74), (.94, .64, .54))[seed % 3]

    k.threshold(0, 0, w + .104, .186, d + .045, WALL, STONE)
    k.threshold(door_x, front + .13, 1.94, .169, .175, WALL, (.8, .87, .99))
    k.box('Lime infill', WALL, (0, (eave + .225) / 2, 0),
          (w - .118, eave - .145, 2 * front), plaster)
    for side in (-1, 1):
        z = side * (front + .023)
        k.box('Lower tie', WOOD, (0, .234, z), (w, .125, .14), .73)
        k.box('Wall plate', WOOD, (0, eave - .116, z), (w + .18, .237, .254), stain)
        k.box('Transom rail', WOOD, (0, 2.339, z), (w + .032, .15, .194), .72)
        for x in xs:
            k.box('Bay upright', WOOD, (x, (eave + .17) / 2, z),
                  (.17, eave - .19, .187), c.get('upright', stain))
            if lod == 0:
                k.box('Purlin seat', WOOD, (x, eave - .209, z + .096 * side), (.255, .153, .425), .87)
                k.box('Stud foot', WALL, (x, .31, z), (.228, .26, .234), STONE)
        if lod != 2:
            k.box('Eave lining', WOOD, (0, eave - .035, side * (d / 2 + .22)),
                  (w + .43, .108, .55), .75)
        if lod == 0:
            for i in range(2 * bays + 1):
                x = xs[0] + i * span / 2
                k.box('Exposed rafter', WOOD, (x, eave - .097, z + .325 * side),
                      (.108, .117, .562), 1.15)
    _ends(k, w, d, eave, lod)
    for i in range(bays):
        x = xs[i] + span / 2
        if i == door:
            k.door(x, .197, front, 1.73, 2.06, lod)
        else:
            k.window(x, 1.567, front, min(span - .34, 2.45), 1.26, lod,
                     shutters=(i + seed) % 2 == 0 or variant == 'quay')
            if lod != 2:
                k.box('Counter apron', WOOD, (x, .59, front + .015), (span - .16, .58, .082), 1.28)
                k.box('Counter sill', WOOD, (x, .903, front + .094), (span - .09, .096, .218), .74)
                if lod == 0:
                    for sign in (-1, 1):
                        k.box('Apron stile', WOOD, (x + sign * span * .31, .58, front + .06),
                              (.061, .56, .067), .84)
        if eave > 3.34:
            # Taller shops have a row of enclosed storage loft screens.
            y = (2.84 + eave - .26) / 2
            k.box('Loft screen', WOOD, (x, y, front + .009),
                  (span - .37, eave - 3.13, .093), .31)
            if lod != 2:
                for j in range(-2, 3, 1 if lod == 0 else 2):
                    k.box('Loft grille', WOOD, (x + j * (span - .4) / 4, y, front + .059),
                          (.069, eave - 3.07, .084), 1.12)
        if lod != 2 and (i + 1) % 2:
            k.box('Rear panel', WOOD, (x, 1.65, -front - .004), (1.42, 1.17, .11), .53)
            if lod == 0:
                for j in (-1, 0, 1):
                    k.box('Rear shutter', WOOD, (x + j * .45, 1.65, -front - .065), (.411, 1.08, .07), .98)
    _canopy(k, c['awning'], w, d, cloth, door_x, lod)
    # Small hip returns on the quay, a near-gable at the work and street fronts.
    setback = {'quay': 1.25, 'workshop': .21, 'narrow': .32, 'wide': .55}[variant]
    k.roof('Ash tile', ROOF, (0, eave, 0), w + c.get('roof_pad', .88), d + c.get('roof_run', 1.10), h - eave,
           w + c.get('roof_pad', .88) - 2 * setback, lift=c.get('lift', .083 if variant == 'quay' else .053),
           ribs=round(w * 1.86), tone=(1.16, 1, .95))
