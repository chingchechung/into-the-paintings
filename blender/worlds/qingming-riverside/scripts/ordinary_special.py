"""The two inns, open court and round-window building. Metres, +Z front, Y up."""
from math import cos, pi, sin, sqrt, tau

from modular_shop import _canopy, _ends

WOOD, TILE, STONE = 'timber_frame', 'roof_tile', 'stone_threshold'
LIME, WALL = 'lime_wall', 'wall_infill'


def inn(k, c, lod):
    """Five bays. The city gallery projects over the existing posted cloth shade."""
    w, d, h = c['width'], c['depth'], c['height']
    city = c['id'] == 'city-inn-proxy'
    eave = (h - 1)/1.19
    dz = d/2
    face, span = dz - .105, (w-.22)/5
    stain = (.92, .78, .64) if city else (.82, .93, .91)
    k.threshold(0, 0, w+.15, .22, d+.072, STONE, .72)
    k.threshold(0, dz+.035, 2.18, .195, .178, STONE, 1.13)
    k.box('Rendered lower hall', WALL, (0, 1.58, 0), (w-.14, 2.76, face*2), 1.10)
    gallery = 2.95
    # A shallow loft at the western inn leaves its roof below the city gallery.
    recess = .29 if city else .026
    k.box('Enclosed loft', WALL, (0, (gallery+eave)/2, -recess/2),
          (w-.20, eave-gallery, 2*face-recess), (.96, 1.02, 1.10))
    _ends(k, w, d, eave, lod)
    for sign in (-1, 1):
        for y, high, reach in ((.28, .14, .16), (2.39, .26, .27), (gallery, .185, .32),
                               (eave-.115, .23, .28)):
            k.box('Hall tie', WOOD, (0, y, sign*face), (w+.04, high, reach), stain)
        if lod < 2:
            k.box('Eave shadow', WOOD, (0, eave-.047, sign*(dz+.19)), (w+.57,.11,.62), .61)
            for i in range(11 if lod == 0 else 6):
                x = (i/(10 if lod == 0 else 5)-.5)*(w-.18)
                k.box('Rafter end', WOOD, (x,eave-.135,sign*(dz+.20)), (.125,.12,.67), 1.25)
        if city:
            k.box('Upper return band', WOOD, (sign*(w/2-.03),gallery,0), (.195,.18,d), .83)
            if lod < 2:
                for z in (-d*.22, d*.22):
                    k.box('Side screen', WOOD, (sign*(w/2-.012),4.34,z), (.11,1.47,1.68), .29)
                    for j in range(-2, 3, 1 if lod == 0 else 4):
                        k.box('Side screen bar', WOOD, (sign*(w/2+.053),4.34,z+.42*j),
                              (.061,1.49,.056), 1.14)
    for index in range(6):
        x = (index-2.5)*span
        for side in (1, -1):
            k.box('Bearing post', WOOD, (x,(eave+.18)/2,side*(face+.017)), (.18,eave-.19,.199), stain)
            if lod < 2:
                k.box('Column shoe', STONE, (x,.372,side*face), (.236,.30,.238), .86)
            if lod == 0:
                k.box('Eave block', WOOD, (x,eave-.246,side*(face+.13)), (.33,.16,.49), .94)
        if city:
            k.box('Gallery upright', WOOD, (x,4.32,dz+.337), (.14,2.82,.14), 1.13)
            if lod < 2:
                k.beam('Gallery knee', WOOD, (x,5.14,dz+.338), (x,5.66,dz-.184), .122,.106,1.03)
                k.box('Gallery joist', WOOD, (x,2.87,dz+.14), (.129,.118,.775), .95)
        if index == 5:
            continue
        x += span/2
        if index == 2:
            k.door(x, .22, face, 1.82, 2.03, lod)
        else:
            k.window(x, 1.52, face, span-.31, 1.36, lod, shutters=index in (0,4))
            if lod < 2:
                k.box('Sill', WOOD, (x,.79,face+.111), (span-.106,.127,.213), .83)
                k.box('Wooden apron', WOOD, (x,.534,face+.012), (span-.27,.34,.06), 1.26)
        k.window(x, 4.43 if city else 3.23, face-recess, span-.38,
                 1.68 if city else .36, lod, shutters=city and index != 2)
        if lod < 2:
            k.box('Rear shutter', WOOD, (x,1.65,-face-.017), (span*.63,1.14,.095), .66)
            if city:
                k.box('Rear loft shutter', WOOD, (x,4.36,-face-.022), (span*.69,1.32,.084), .45)
                for dx in (-.35, .35):
                    k.box('Baluster', WOOD, (x+dx*span,3.50,dz+.377), (.065,.89,.062), .94)
                if lod == 0:
                    for dx in (-.25,0,.25):
                        k.box('Baluster', WOOD, (x+dx*span,3.50,dz+.377), (.042,.89,.042), .91)
                    for hand in (-1,1):
                        k.beam('Railing panel brace', WOOD, (x+hand*.72,3.21,dz+.403),
                               (x-hand*.72,3.85,dz+.403), .04,.046,1.09)
    if city:
        k.box('Gallery floor', WOOD, (0,3.01,dz+.056), (w+.26,.135,.936), .84)
        for y in (3.17, 3.94):
            k.box('Gallery rail', WOOD, (0,y,dz+.376), (w-.042,.11,.126), 1.04)
        for s in (-1,1):
            k.box('Rail return', WOOD, (s*(w/2-.11),3.94,dz-.016), (.13,.11,.786), .85)
    _canopy(k, c['awning'], w, d, (.59,.82,.99) if city else (1.13,.93,.67), 0, lod)
    k.roof('Inn gray tiles', TILE, (0,eave,0), w+.924,d+1.10,h-eave,w-(2.66 if city else .67),
           lift=.138 if city else .083, ribs=33 if city else 27, tone=(.89,1.04,1.07))


def court(k, c, lod):
    """Keep the existing paved floor, front gap and return paths around the rear hall."""
    k.box('Paved court', STONE, (0,.014,0), (13,.028,6.8), .81)
    for solid in c['solids']:
        if solid['id'] != 'city-courtyard-wall':
            continue
        x, z = solid['x']-c['pivot'][0], solid['z']-c['pivot'][2]
        w, d = solid['halfWidth']*2, solid['halfDepth']*2
        side = w < d
        k.box('Garden wall', LIME, (x,1.102,z), (w-.036,1.856,d-.036), 1.03)
        k.threshold(x,z,w,.22,d,STONE,.63)
        k.box('Coping', TILE, (x,2.041 if side else 2.038,z), (w,.125,d), .82)
        k.box('Coping ridge', TILE, (x,2.139 if side else 2.135,z), (w-.16,.111,d-.16), 1.13)
        if lod == 0:
            n = round(max(w,d)/.37)
            for i in range(n):
                a = ((i+.5)/n-.5)*(max(w,d)-.16)
                k.box('Coping lap', TILE, (x if side else x+a,2.122 if side else 2.119,z+a if side else z),
                      (.517,.033,.054) if side else (.054,.033,.36), 1.34)
        if z > 3 and lod < 2:
            # A shallow, closed trellis set into the plaster face.
            k.box('Lattice ground', WOOD, (x,1.37,z+.173), (1.49,.54,.016), .39)
            for y in (1.072,1.667):
                k.box('Trellis border', STONE, (x,y,z+.171), (1.6,.055,.047), .86)
            for j in range(-6,7,1 if lod == 0 else 3):
                k.box('Trellis bar', WOOD, (x+j*.119,1.37,z+.186), (.031,.55,.016), 1.27)
    for s in (-1,1):
        k.post('Court gate post', WOOD, (s*2.42,0,3.4), .165,2.08,.88,sides=12)
        k.box('Gate capital', WOOD, (s*2.42,2.197,3.4), (.314,.282,.272), 1.21)
        if lod < 2:
            k.beam('Gate knee', WOOD, (s*2.42,2.31,3.456), (s*1.83,2.58,3.456), .094,.108, .98)
            k.box('Gate purlin seat', WOOD, (s*2.42,2.591,3.095), (.24,.15,.914), .78)
    k.box('Entry lintel', WOOD, (0,2.46,3.4), (5.42,.276,.249), .83)
    k.roof('Gate roof', TILE, (0,2.58,3.056), 5.90,1.057,.548,5.22,lift=.061,ribs=18)

    k.threshold(0,-1.8,8.028,.186,2.574,STONE,.88)
    k.box('Hall infill', LIME, (0,1.365,-1.8), (7.765,2.42,2.296), .94)
    k.threshold(0,-.606,1.89,.215,.206,STONE,1.16)
    k.door(0,.215,-.652,1.678,2.04,lod)
    for s in (-1,1):
        k.window(s*2.57,1.47,-.652,2.01,1.18,lod,shutters=True)
        if lod < 2:
            k.box('Hall sill', WOOD, (s*2.57,.847,-.599), (2.158,.096,.18), .83)
        for z in (-2.96,-.62):
            k.box('Hall bearing post', WOOD, (s*3.86,1.331,z), (.18,2.41,.186), .97)
            k.box('Hall inner post', WOOD, (s*1.285,1.331,z), (.145,2.41,.168), .84)
        k.box('Hall tie', WOOD, (0,2.419,-1.8+s*1.19), (8.28,.20,.26), .86)
        if lod == 0:
            for j in range(-7,8):
                k.box('Hall rafter', WOOD, (j*.566,2.501,-1.8+s*1.375), (.076,.094,.651), 1.17)
    k.roof('Residential hall', TILE, (0,2.55,-1.8), 8.764,3.426,c['height']-2.55,
           7.82, lift=.112, ribs=28, tone=(1.07,1.11,1.06))


def _round_window(k, x, y, z, radius, lod):
    """Concentric stone reveals around a dark recess. The front faces +Z."""
    n = (28,18,12)[lod]
    ring = [(1,0),(.96,.053),(.83,.075),(.72,.072),(.69,.016)]
    if lod == 1:
        ring = [ring[j] for j in (0,2,4)]
    if lod == 2:
        ring = [(1,.025), (.69,.025)]
    verts = [(x+radius*r*cos(i*tau/n), y+radius*r*sin(i*tau/n), z+d)
             for r,d in ring for i in range(n)]
    faces = []
    for j in range(len(ring)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    k.mesh('Round stone reveal', STONE, verts, faces, (.69,.76,.87))
    k.mesh('Shuttered oculus', WOOD, verts[-n:], [tuple(range(n))], (.23,.40,.39))
    if lod == 0:
        for i in range(-2,3):
            delta = i*.233*radius
            chord = 2*sqrt((radius*.69)**2-delta**2)
            k.box('Round light bars', WOOD, (x+delta,y,z+.029), (.029,chord,.036), 1.19)
        k.box('Round light tie', WOOD, (x,y,z+.044), (1.39*radius,.039,.031), 1.04)


def _cap(k, height, lod):
    """An ellipsoidal shell with shared rings, a single pole and raised seams."""
    n, levels = [(40,10), (24,6), (16,4)][lod]
    def point(i, j, relief=0):
        u, v = i*tau/n, j*pi/(2*levels)
        return ((2.7+relief)*sin(u)*cos(v), height-1.45+(1.45+relief)*sin(v),
                (2.34+relief)*cos(u)*cos(v))
    vertices = [point(i,j) for j in range(levels) for i in range(n)]
    top = len(vertices)
    vertices.append((0,height,0))
    faces = []
    for j in range(levels):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1)%n
            faces.append((a,b,b+n,a+n) if j+1<levels else (a,b,top))
    k.mesh('Pale ribbed cap', TILE, vertices, faces, (3.15,2.93,2.74))
    if lod < 2:
        count = 8 if lod == 0 else 4
        for r in range(count):
            rib = [point(r*n/count+i, j, .035*(1-(j/levels)**4) if i==0 else -.003)
                   for j in range(levels) for i in (-.098,0,.098)]
            quads = [(i,i+1,i+4,i+3) for i in range(len(rib)-3) if i%3<2]
            k.mesh('Raised cap rib', TILE, rib, quads, (1.74,1.75,1.53))


def dome(k, c, lod):
    """Stepped wings, five round lights and a pale cap observed on tile 13."""
    k.threshold(0,0,7.78,.276,5.535,STONE,.81)
    k.threshold(0,2.623,4.11,.304,.352,STONE,1.22)
    k.box('Main rendered volume', LIME, (0,2.765,0), (7.55,5.03,5.10), (.96,1.03,1.15))
    k.box('Upper drum', LIME, (0,5.94,0), (5.55,1.4,4.99), (.87,.95,1.07))
    k.box('Projecting central bay', LIME, (0,2.923,2.606), (4.86,5.317,.15), (.92,.99,1.11))
    if lod < 2:
        k.box('Plinth moulding', STONE, (0,.441,0), (7.75,.156,5.392), 1.16)
        k.box('Rear belt course', STONE, (0,3.556,-2.58), (7.769,.136,.193), 1.04)
        for s in (-1,1):
            k.box('Side belt', STONE, (s*3.78,3.556,0), (.191,.136,5.26), 1.05)
    for s in (-1,1):
        for z in (-2.437, 2.437):
            k.box('Corner pier', STONE, (s*3.718,2.743,z), (.299,5.017,.384), 1.09)
        k.box('Shoulder cornice', STONE, (s*3.337,5.33,0), (1.465,.234,5.463), 1.22)
        k.box('Wing coping', TILE, (s*3.318,5.481,0), (1.415,.086,5.409), (1.38,1.44,1.49))
        k.box('Engaged pilaster', STONE, (s*2.34,2.885,2.676), (.253,5.214,.204), 1.18)
        _round_window(k,s*3.06,4.292,2.551,.353,lod)
        if lod < 2:
            k.box('Pier cap', STONE, (s*2.34,5.519,2.685), (.398,.198,.294), .89)
            k.box('Pier foot', STONE, (s*2.34,.448,2.653), (.35,.371,.27), .89)
            for z in (-1.31,1.31):
                k.box('Flank relief', STONE, (s*3.767,2.772,z), (.115,4.91,.151), .96)
            k.window(s*1.558,1.697,2.681,1.015,1.956,lod,shutters=True)
    for x in (-1.45,0,1.45):
        _round_window(k,x,4.70,2.682,.619 if x==0 else .57,lod)
    k.door(0,.304,2.681,1.824,2.361,lod)
    k.box('Porch beam', WOOD, (0,2.958,2.741), (4.57,.246,.212), .95)
    k.box('Porch flashing', TILE, (0,3.181,2.785), (4.79,.223,.576), (1.73,1.87,1.64))
    k.box('Front ledge', STONE, (0,3.557,2.732), (5.06,.151,.297), 1.17)
    if lod == 0:
        for i in range(-6,7):
            k.box('Corbel', STONE, (i*.327,3.427,2.743), (.126,.164,.186), .87)
        for i in range(-5,6):
            k.box('Porch rafter', WOOD, (i*.405,3.012,2.855), (.082,.134,.349), 1.26)
    for y, w, d, high, tone in ((5.731,6.196,5.852,.273,.89), (6.529,6.546,6.02,.258,1.04),
                                (6.849,5.862,5.246,.34,1.14)):
        k.box('Drum course', STONE, (0,y,0), (w,high,d), tone)
        if lod < 2:
            k.box('Cornice fillet', TILE, (0,y+high/2-.037,0), (w+.11,.079,d+.09), (1.59,1.66,1.63))
    if lod == 0:
        for s in (-1,1):
            for i in range(-8,9):
                k.box('Drum dentil', STONE, (i*.334,6.308,s*2.617), (.156,.222,.289), .79)
                k.box('Return dentil', STONE, (s*2.919,6.308,i*.295), (.338,.222,.156), .79)
    _cap(k,c['height'],lod)


SPECIALISTS = {'inn':inn, 'court':court, 'dome':dome}
