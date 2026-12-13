"""Group D exterior studies. Coordinates are local metres with +Z toward the public face."""


def _terrace(k, stone, width, back, front, top, run, steps):
    """Cut the stair into the apron so no steps extend past the collider."""
    edge = front - run
    opening = 3.02
    for label, bottom, thickness, inset, shade in (
        ('Foot', 0, .20, .01, .79),
        ('Body', .20, .61, .065, .64),
        ('Coping', .81, .19, 0, 1.06),
    ):
        y = (bottom + thickness / 2) * top
        k.box(label + ' course', stone, (0, y, (back + inset + edge) / 2),
              (width - 2 * inset, thickness * top, edge - back - inset), shade)
        apron = (width - opening) / 2 - inset
        for side in (-1, 1):
            k.box(label + ' apron', stone, (side * (opening + apron) / 2, y, (edge + front - inset) / 2),
                  (apron, thickness * top, run - inset), shade)
    for i in range(steps):
        height = top * (steps - i) / steps
        k.box('Inset step', stone, (0, height / 2, edge + (i + .5) * run / steps),
              (opening, height, run / steps), 1.05 - .045 * i)


def _screens(k, wood, wall, x, face, base, width, height, door=False):
    """Paired leaf and sill. Recessed backs keep every door and window closed."""
    side = 1 if face > 0 else -1
    panel_y = base + .64 * height
    pane_h = .64 * height
    k.box('Screen reveal', wood, (x, base + height / 2, face + side * .032),
          (width + .10, height + .10, .08), .55)
    for leaf in (-1, 1):
        cx = x + leaf * .25 * width
        k.box('Leaf', wood, (cx, base + height / 2, face + side * .076),
              (width / 2 - .016, height, .045), .91 if door else 1.16)
        k.box('Inset field', wall, (cx, base + .16 * height, face + side * .102),
              (width / 2 - .18, height * .32 - .16, .026), (.25, .13, .084))
        k.box('Screen backing', wall, (cx, panel_y, face + side * .107),
              (width / 2 - .06, pane_h - .04, .032), (.11, .095, .078) if door else (.34, .34, .31))
        k.panel('Lattice', wood, (cx, panel_y, face + side * .15), width / 2 - .045, pane_h, 1.24)
        if door:
            k.box('Door pull', wood, (x + leaf * .094, base + .32 * height, face + side * .172),
                  (.044, .32, .067), .36)
    k.box('Threshold' if door else 'Sill', wood, (x, base - .045, face + side * .099),
          (width + .20, .10, .22), .72)


def _side_bays(k, wood, wall, face, sill, canopy):
    """End walls face the pool at the palace and the street approach in R4."""
    for sign in (-1, 1):
        for z in (-2.28, 0, 2.28):
            k.box('End window inset', wall, (sign * (face + .015), sill + .78, z),
                  (.06, 1.56, 1.63), (.19, .16, .12))
            for j in range(-3, 4):
                k.box('End window stile', wood, (sign * (face + .07), sill + .78, z + j * .26),
                      (.075, 1.51, .10 if abs(j) == 3 else .039), 1.17)
            for dy in (0, .99, 1.56):
                k.box('End window rail', wood, (sign * (face + .083), sill + dy, z),
                      (.12, .088, 1.75), .92)
            if canopy:
                # Shallow propped shutters from the working waterfront study.
                for j in (-1, 0, 1):
                    k.beam('Weather board', wood, (sign * (face + .085), sill + 1.62, z + j * .61),
                           (sign * 7.06, sill + 1.35, z + j * .61), .598, .064, 1.56 - j * .11)
                for side in (-1, 1):
                    k.beam('Shutter stay', wood, (sign * (face + .06), sill + .61, z + side * .76),
                           (sign * 7.0, sill + 1.35, z + side * .76), .045)


def palace(k):
    """One five-bay central hall. Leave the wing and south gate as independent proxies."""
    stone, wall = 'stone_podium', 'warm_wall'
    red, jade = 'colored_timber', 'corbel_trim'
    # The greybox south-gate coping reaches world Z 43.985. Keep the back at 44.05.
    _terrace(k, stone, 17.80, -4.95, 5.41, .76, .93, 4)
    for sign in (-1, 1):
        for i in range(6):
            x = sign * (1.66 + i * 1.216)
            k.box('Panel pier', stone, (x, .384, 5.36), (.115, .465, .063), .93)
            k.box('Podium panel', stone, (x + sign * .56, .384, 5.349), (.87, .29, .032), .81)
            k.box('Poolside pier', stone, (sign * 8.853, .384, -4.29 + 1.70 * i), (.06, .465, .14), 1.02)
    k.box('Hall enclosure', wall, (0, 2.80, 0), (14.90, 4.08, 7.1), (1, .92, .78))
    _side_bays(k, red, wall, 7.45, 1.61, False)

    # A painted lintel and two ranges of interlocking block seats carry the first eave.
    columns = (-7.75, -4.65, -1.55, 1.55, 4.65, 7.75)
    for sign in (-1, 1):
        z = sign * 4.14
        for x in columns:
            k.post('Stone drum', stone, (x, .76, z), .27, .135, .93)
            k.post('Drum collar', stone, (x, .895, z), .216, .079, 1.10)
            k.post('Gallery column', red, (x, .974, z), .16, 3.126, .97)
            k.bracket('Cross seat', jade, (x, 4.19, z), 1.06, .42, 1.01)
            k.box('Capital block', red, (x, 4.51, z), (.35, .19, 1.10), 1.16)
        for i in range(-2, 3):
            x = 3.10 * i
            if sign == 1 or abs(i) < 2:
                door = sign == 1 and i == 0
                _screens(k, red, wall, x, sign * 3.55, .85 if door else 1.33, 2.53,
                         2.93 if door else 2.45, door)
            k.box('Beam inset', jade, (x, 4.068, z + sign * .171), (2.47, .149, .044), .84)
            k.box('Ochre rule', wall, (x, 4.068, z + sign * .192), (2.27, .032, .018), (.89, .64, .25))
        k.box('Main lintel', red, (0, 4.06, z), (16.36, .28, .34), .85)
        k.box('Eave bearer', jade, (0, 4.722, z), (16.46, .244, 1.12), .83)
        for i in range(-13, 14):
            x = .591 * i
            k.beam('Rafter tail', red, (x, 4.72, z + sign * .51),
                   (x, 4.78 + .31 * (x / 9.15)**2, sign * 5.57), .10, .106, .8)
        # The end capitals and columns are visible from the pool.
        for dz in (-1.38, 1.38):
            px = sign * 7.75
            k.post('End drum', stone, (px, .76, dz), .26, .195)
            k.post('End column', red, (px, .955, dz), .16, 3.145)
            k.bracket('End seat', jade, (px, 4.19, dz), 1.06, .42, 1.01)
        k.box('End lintel', red, (sign * 7.75, 4.06, 0), (.33, .27, 7.98), .92)
        k.box('End bearer', jade, (sign * 7.75, 4.724, 0), (.95, .24, 7.16), .77)
        for i in range(-6, 7):
            dz = .574 * i
            k.beam('End rafter', red, (sign * 8.13, 4.72, dz),
                   (sign * 9.04, 4.78 + .31 * (dz / 5.66)**2, dz), .10, .106, .8)

    k.roof('Green skirt', 'roof_tile', (0, 4.80, 0), 18.30, 11.32, 1.17, 10.8, lift=.31, ribs=26)
    k.box('Clerestory', wall, (0, 5.88, 0), (12.54, 1.6, 6.24), (.58, .45, .33))
    for sign in (-1, 1):
        for i in range(-4, 5):
            k.box('Clerestory mullion', red, (i * 1.54, 5.78, sign * 3.136), (.14, 1.35, .17), .97)
        k.box('Upper fascia', jade, (0, 6.25, sign * 3.17), (13.10, .28, .30), 1.16)
        k.box('Upper fascia rule', wall, (0, 6.29, sign * 3.33), (13.02, .044, .026), (.87, .62, .29))
        for x in columns:
            k.bracket('Upper seat', jade, (.79 * x, 6.34, sign * 3.24), .64, .358, .6, .8)
        # Carry the upper frame around the pool-facing return.
        for dz in (-3.04, -1.52, 0, 1.52, 3.04):
            k.box('Clerestory end stud', red, (sign * 6.286, 5.786, dz), (.17, 1.35, .14), .99)
        for dz in (-1.52, 0, 1.52):
            k.bracket('Upper end seat', jade, (sign * 6.345, 6.34, dz), .58, .358, .61, .82)
        k.box('Upper return', jade, (sign * 6.32, 6.25, 0), (.30, .28, 6.04), 1.12)
        k.box('Upper return rule', wall, (sign * 6.48, 6.29, 0), (.026, .044, 6.008), (.87, .62, .29))
    k.roof('Ochre crown', 'roof_tile', (0, 6.46, 0), 14.56, 8.15, 2.44, 8.29,
           lift=.30, ribs=22, tone=(4.96, 1.5, .50))


def songzhu(k):
    """R4 candidate. Low stone, restrained chestnut frontage and a long grey ridge."""
    stone, wood, wall = 'stone_plinth', 'timber_frame', 'wall_infill'
    _terrace(k, stone, 14.34, -4.56, 4.56, .37, .45, 2)
    k.box('Infill', wall, (0, 2.305, 0), (12.64, 3.87, 6.80), (.93, .95, .91))
    _side_bays(k, wood, wall, 6.32, 1.38, True)
    for sign in (-1, 1):
        z = sign * 4.06
        for i in range(-2, 3):
            x = 2.54 * i
            door = i == 0 and sign == 1
            if sign == 1 or i % 2:
                _screens(k, wood, wall, x, sign * 3.40, .46 if door else 1.02,
                         2.08, 2.78 if door else 2.18, door)
            if sign == 1 and i:
                # Low balustrade interrupted at the paired central door.
                for h in (.54, 1.23):
                    k.box('Walk rail', wood, (x, h, z), (2.39, .089, .098), .92)
                for j in range(-3, 4):
                    k.box('Picket', wood, (x + .302 * j, .88, z), (.052, .636, .052), 1.14)
        for i in (-5, -3, -1, 1, 3, 5):
            x = 1.27 * i
            k.box('Pier', stone, (x, .492, z), (.385, .244, .385), .79)
            k.post('Timber support', wood, (x, .614, z), .116, 2.946, 1.03)
            k.bracket('Simple seat', wood, (x, 3.69, z), .91, .34, .70, .83)
            k.box('Wall stud', wood, (x * .981, 1.94, sign * 3.419), (.142, 3.13, .13), 1.19)
        k.box('Lintel', wood, (0, 3.56, z), (13.69, .26, .25), .74)
        k.box('Purlin', wood, (0, 4.11, z), (14.04, .17, .34), 1.21)
        k.box('End plate', wood, (sign * 6.35, 3.56, 0), (.225, .24, 7.91), 1.15)
        for i in range(-12, 13):
            x = .552 * i
            k.beam('Rafter', wood, (x, 4.099, z + .135 * sign),
                   (x, 4.153 + .115 * (x / 7.45)**2, sign * 4.90), .086, .12, .88)
        for dz in (-3.36, -1.14, 1.14, 3.36):
            k.box('End beam', wood, (sign * 6.319, 1.937, dz), (.165, 3.144, .154), .87)
    # Leave room within the 15 m envelope for the almost vertical hip rolls.
    k.roof('Grey gable', 'tile_roof', (0, 4.185, 0), 14.897, 9.94, 2.289, 14.60,
           lift=.115, ribs=32, tone=(1.46, 1.21, 1.15))
