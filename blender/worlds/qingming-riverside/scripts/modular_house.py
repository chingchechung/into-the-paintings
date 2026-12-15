"""H1. Closed dwellings and field stores in the shared Y-up authoring frame."""

TIMBER = 'timber_frame'
TILE = 'roof_tile'
WALL = 'lime_wall'
STONE = 'stone_threshold'


def _gable(k, lod, span, run, wall_end, front, base, peak, tone, ridge):
    """Bowed double pitch. The plaster ends and tile rolls use the same stations."""
    steps = (4, 2, 2)[lod]
    skin = .115
    height = peak - base - skin - .11
    profile = [(base + height * t * (.58 + .42*t), run * (1-t))
               for t in (i/steps for i in range(steps+1))]
    # Each half runs from the drip edge to the ridge. Rotate the opposite
    # slope by half a turn to preserve winding through the return.
    for s in (-1, 1):
        verts, faces = [], []

        def quad(*points):
            n = len(verts)
            verts.extend((s*x, y, s*z) for x, y, z in points)
            faces.append((n, n+1, n+2, n+3))

        groups = list(zip(profile, profile[1:]))
        quad((-span, base, run), (span, base, run),
             (span, base+skin, run), (-span, base+skin, run))
        for (y, z), (h, q) in groups:
            quad((-span, y+skin, z), (span, y+skin, z), (span, h+skin, q), (-span, h+skin, q))
            quad((span, y, z), (-span, y, z), (-span, h, q), (span, h, q))
            for e in (-1, 1):
                x = e * span
                edge = [(x, y+skin, z), (x, y, z), (x, h, q), (x, h+skin, q)]
                quad(*(edge if e > 0 else reversed(edge)))
                if lod == 0:
                    k.beam('Barge board', TIMBER, (x-e*.052, y-.038, s*z),
                           (x-e*.052, h-.038, s*q), .092, .088, .73)
        k.mesh('Swept clay roof', TILE, verts, faces, tone)

        # Stop the gable at the wall, leaving the underside of each eave open.
        verts, faces = [], []
        x = wall_end
        for (y, z), (h, q) in groups:
            if q >= front:
                continue
            if z > front:
                y += (h-y)*(z-front)/(z-q)
                z = front
                quad((-x, base-.02, front), (x, base-.02, front),
                     (x, y, front), (-x, y, front))
            quad((x, base-.02, z), (x, base-.02, q), (x, h, q), (x, y, z))
            quad((x, base-.02, -q), (x, base-.02, -z), (x, y, -z), (x, h, -q))
        k.mesh('Limewashed gable', WALL, verts, faces, .86)

        if lod == 0:
            verts, faces = [], []
            count = round(2*span/.32)
            for i in range(count):
                x = span*((2*i+1)/count-1)
                half = .046
                for (y, z), (h, q) in groups:
                    a, b = y+skin, h+skin
                    quad((x-half, a, z), (x, a+.042, z), (x, b+.042, q), (x-half, b, q))
                    quad((x, a+.042, z), (x+half, a, z), (x+half, b, q), (x, b+.042, q))
                n = len(verts)
                verts.extend([(s*(x-half), base+skin, s*run), (s*(x+half), base+skin, s*run),
                              (s*x, base+skin+.042, s*run)])
                faces.append((n,n+1,n+2))
            k.mesh('Tile laps', TILE, verts, faces, tone*1.24)
    k.box('Ridge capping', TILE, (0, peak-.065, 0), (ridge, .13, .19), tone*1.18)


def build(k, c, lod):
    """Keep human-scale joinery independent of bay spacing and roof width."""
    w, d, h = c['width'], c['depth'], c['height']
    variant, bays = c['variant'], c['bays']
    compact = variant == 'compact'
    store = variant == 'outbuilding'
    seed = c['seed']
    wood = (.71 if store else .88) + (seed % 9)*.022
    lime = (.79 if store else .94) + (seed % 5)*.018
    clay = (.82 if compact else .96) + (seed % 7)*.018
    eave = h - (1.42 if compact else 1.34 if store else 1.62)
    front, end = d/2-.099, w/2-.075
    spacing = 2*end/bays
    # Each sill sits on the shallow stone skirt, all within the body solid.
    k.box('Rubble footing', STONE, (0,.095,0), (w+.12,.19,d+.11), .69)
    k.box('Plaster infill', WALL, (0,(eave+.17)/2,0), (2*end,eave-.21,2*front), lime)
    if lod < 2:
        k.box('Stone lip', STONE, (0,.194,0), (w+.15,.04,d+.15), .87)
    if compact:
        k.roof('Cottage', TILE, (0,eave,0), w+c.get('roof_pad', .89),d+.94,h-eave,w*.67,
               lift=.055, ribs=round(w/.31), tone=clay)
    else:
        _gable(k, lod, w/2+.49, d/2+.55, end, front, eave, h, clay, w+(.66 if store else .90))

    for side in (-1, 1):
        k.box('Wall plate', TIMBER, (0,eave-.075,side*front), (w+.37,.19,.19), wood*.84)
        k.box('Side tie', TIMBER, (side*end,eave-.081,0), (.16,.17,d), wood)
        for i in range(bays+1):
            x = -end + i*spacing
            k.box('Bay post', TIMBER, (x,(eave+.05)/2,side*front),
                  (.154,eave-.33,.158), wood)
            if lod == 0:
                k.box('Post foot', STONE, (x,.30,side*front), (.226,.18,.20), .79)
            if lod < 2:
                k.box('Projecting tie', TIMBER, (x,eave-.10,side*(front+.25)),
                      (.126,.127,.68), wood*1.12)
        if lod < 2:
            k.box('End stud', TIMBER, (side*end,eave/2,0), (.134,eave-.32,.15), wood)
            k.box('Side light', TIMBER, (side*(end+.016),1.52,-.68), (.044,.86,1.06), .22)
            for y in (1.12,1.92):
                k.box('Side light rail', TIMBER, (side*(end+.048),y,-.68), (.065,.087,1.21), wood)
            if lod == 0:
                for z in (-1.2,-.94,-.68,-.42,-.16):
                    k.box('Side light bar', TIMBER, (side*(end+.054),1.52,z), (.048,.73,.048), wood)
                for i in range(bays):
                    x = -end+(i+.5)*spacing
                    k.box('Rafter end', TIMBER, (x,eave-.04,side*(front+.27)), (.09,.104,.54), wood)
        if not compact and lod < 2:
            k.box('Gable stud', TIMBER, (side*end,(h+eave-.21)/2,0), (.13,h-eave-.21,.128), wood)

    entry = 0 if compact else bays//2
    for i in range(bays):
        x = -end + (i+.5)*spacing
        if i == entry:
            width = min(2.04 if store else 1.48, spacing-.40)
            k.threshold(x,front+.123,width+.23,.23,.19,STONE,.98)
            k.door(x,.23,front,width,2.03,lod)
            if lod == 0:
                k.box('Door head', TIMBER, (x,2.34,front+.067), (width+.27,.112,.155), wood)
                if not store:
                    for direction in (-1,1):
                        k.beam('Lintel knee', TIMBER, (x+direction*(spacing/2-.035),eave-.51,front),
                               (x+direction*(spacing/2-.42),eave-.14,front), .093,.09,wood)
        else:
            width = min(2.02 if not store else 1.27, spacing-.43)
            k.window(x,1.65 if store else 1.53,front,width,.82 if store else 1.23,lod,
                     shutters=not store and i == 0)
            if lod < 2:
                k.box('Window sill', TIMBER, (x,1.186 if store else .86,front+.06),
                      (width+.112,.092,.146), wood)
        if lod < 2:
            k.box('Back vent', TIMBER, (x,1.76,-front-.014), (1.1,.62,.042), .24)
            if lod == 0:
                for dx in (-.55,-.275,0,.275,.55):
                    k.box('Vent stile', TIMBER, (x+dx,1.76,-front-.04), (.045,.64,.059), wood)
                for y in (1.46,2.06):
                    k.box('Vent rail', TIMBER, (x,y,-front-.058), (1.20,.061,.079), wood)
