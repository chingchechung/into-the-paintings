"""Production R3 masonry crossing. Keep the approved local Y-up sample intact."""
from math import cos, pi, sin
from random import Random

from landmark_city import (BED, COPING, DEPTH, HALF, LEAF, PIER,
                           SPRING, STONE, TRIM, _arch, _battlements, _course_edge,
                           _leaf, _stone, _tower, gate as approved_gate)


def _portal(k):
    """Both lower-detail vaults use all 21 original, piecewise-linear stations."""
    # The web runs between the two inner rings. Their returns complete the
    # soffit to +/-3.6, including the first and last 65 mm of the tunnel.
    for i in range(20):
        a, b = _arch(i), _arch(i+1)
        _stone(k, 'Vault web', [a, b, (b[0], COPING), (a[0], COPING)],
               -BED, BED, (.53, .52, .50))
    for side in (-1, 1):
        k.box('Gate pier', STONE, (side*(PIER+HALF)/2, COPING/2, 0),
              (PIER-HALF, COPING, BED*2), tone=.67 if k.lod == 1 else .90)

    rings = [(0, .155, DEPTH, .84), (.155, .37, 3.584, .72), (.37, .535, 3.598, .82)]
    if k.lod == 2:
        rings = [(0, .535, DEPTH, .80)]
    for side in (-1, 1):
        for lower, upper, face, tone in rings:
            for i in range(20):
                points = [_arch(i, lower), _arch(i+1, lower),
                          _arch(i+1, upper), _arch(i, upper)]
                _stone(k, 'Portal band', points, side*BED, side*face, tone)
            for hand in (-1, 1):
                k.box('Jamb', TRIM, (hand*(HALF+(lower+upper)/2), SPRING/2, side*(BED+face)/2),
                      (upper-lower, SPRING, face-BED), tone=tone)
        for hand in (-1, 1):
            outer = HALF + .535
            k.box('Footing', TRIM, (hand*(PIER+outer)/2, .6, side*(BED+.03)),
                  (PIER-outer, 1.2, .06), tone=.94)
            if k.lod == 1:
                # Keep continuous courses across the piers. The arch covers
                # the inner edge at the haunches, just as on the near model.
                for j in range(24):
                    a = 1.2 + j*(COPING-1.2)/24+.006
                    b = 1.2 + (j+1)*(COPING-1.2)/24-.006
                    vertices = [(x*hand, y, side*(BED+.011)) for x, y in
                                ((_course_edge(a), a), (PIER, a), (PIER, b), (_course_edge(b), b))]
                    k.mesh('Running bond', STONE, vertices,
                           [(0, 1, 2, 3) if side*hand > 0 else (3, 2, 1, 0)],
                           tone=.89 + (j%3)*.025)


def _far_leaf(k, side):
    # Keep every stud centre and tip on the collision strip. Four facets
    # suffice for the distant relief against a continuous wooden leaf.
    k.box('Held-open leaf', LEAF, (side*2.73, 1.4, -2.33), (.12, 2.8, 2.28), tone=.82)
    for i in range(6):
        y = .32 + i*.45
        for offset in (.35, .90, 1.47, 2.02):
            z = offset-DEPTH
            points = [(side*2.67, y+.07*cos(j*pi/2), z+.07*sin(j*pi/2)) for j in range(4)]
            points.append((side*2.61, y, z))
            faces = [(j, 4, (j+1)%4) for j in range(4)]
            k.mesh('Stud', LEAF, points, faces if side > 0 else [f[::-1] for f in faces],
                   tone=(.40, .53, .59))


class _DistantTower:
    """Run the same tower layout with a reduced set of visible members."""

    def __init__(self, kit):
        self.kit = kit
        self.roof, self.beam, self.mesh = kit.roof, kit.beam, kit.mesh

    def box(self, name, role, center, size, tone=1):
        if name == 'Baluster' and .1 < abs(center[0]) < 5:
            return
        if name == 'Return baluster' and abs(center[2]) > .5:
            return
        if name not in ('Column base', 'Fascia inset', 'Screen bottom',
                        'Header fillet', 'Eave shadow edge'):
            self.kit.box(name, role, center, size, tone)

    def post(self, name, role, base, radius, height, tone, sides):
        x, y, z = base
        self.kit.box(name, role, (x, y+height/2, z), (2*radius, height, 2*radius), tone)

    def panel(self, *args, **kwargs):
        # The dark continuous screen behind the lattice remains.
        pass

    def bracket(self, *args, **kwargs):
        # Continuous painted lintels carry the colour at distance.
        pass


def gate(k):
    if k.lod == 0:
        approved_gate(k)
        # Ceramic end plates close the highest ridge against the raised cheeks.
        for side in (-1, 1):
            k.box('Fired ridge terminal', 'tile_roof', (5.104*side, 16.578, 0),
                  (.118, .344, .255), tone=1.19)
        return
    _portal(k)
    _battlements(k, PIER, 7, True)
    for side in (-1, 1):
        if k.lod == 1:
            _leaf(k, side)
        else:
            _far_leaf(k, side)
    _tower(k if k.lod == 1 else _DistantTower(k))


def _flank(k, length, count, exposed):
    """Continuous backing and two masonry skins. Only the free end has a cap."""
    half = length/2
    rng = Random(173611)

    def run(name, role, x, y, width, height, tone, inset=0):
        # Leave out the buried end face at the gate joint. The gate already
        # closes the matching section at +/-7.25 m on its local X axis.
        base, end = -exposed*half, exposed*(half-inset)
        verts = [(x+u*width/2, y+v*height/2, z) for z in (base, end)
                 for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        faces = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        k.mesh(name, role, verts, faces if exposed > 0 else [f[::-1] for f in faces], tone)

    run('Flank bed', STONE, 0, COPING/2, 2*BED, COPING, .55 if k.lod < 2 else .90, .012)
    run('Coping', 'stone_coping', 0, 7.50, 7.2, .20, .71)
    for side in (-1, 1):
        edge = side*3.32
        run('Parapet sill', 'stone_coping', edge, 7.656, .56, .112, .69)
        for i in range(count):
            center = -half + length*(i+.5)/count
            w = length/count*.68
            if k.lod == 2:
                k.box('Capped merlon', 'stone_coping', (edge, 7.966, center), (.50, .508, w), tone=.87)
            else:
                k.box('Merlon', 'stone_coping', (edge, 7.93, center), (.48, .436, w), tone=.86)
                k.box('Merlon cap', 'stone_coping', (edge, 8.184, center), (.53, .072, w+.05), tone=.91)

    if k.lod == 2:
        run('Footing', 'stone_footing', 0, .6, 7.2, 1.2, .96)
        k.box('Capped return', STONE, (0, 4.3, exposed*(half-.015)), (7.075, 6.2, .03), tone=.88)
        return

    # Each course has a shared substrate and independent front faces at
    # close range. Coarser courses span the whole flank at intermediate LOD.
    for side in (-1, 1):
        for row in range(27):
            pale = row < 3
            step = .4 if pale else (COPING-1.2)/24
            a = row*step if pale else 1.2+(row-3)*step
            b = a+step
            pitch = 1.65 if pale else .95
            role = 'stone_footing' if pale else STONE
            face = DEPTH if pale else BED+.011
            start = -half
            while start < half:
                next_joint = start + (.5*pitch if start == -half and row % 2 else pitch)
                end = half if k.lod == 1 or half-next_joint < .25 else next_joint
                # Keep the 12 mm recessed joints at the same height as the pier.
                verts = [(side*face, y, z) for y, z in ((a+.006, start+.006), (b-.006, start+.006),
                                                         (b-.006, end-.006), (a+.006, end-.006))]
                k.mesh('Footing block' if pale else 'Facing brick', role, verts,
                       [(0, 1, 2, 3) if side > 0 else (3, 2, 1, 0)],
                       tone=rng.uniform(.89, 1.05) if pale else rng.uniform(.81, 1.02))
                start = end
            # One bevel along the full course rather than a prism per block.
            verts = [(side*x, y, z) for x, y, z in (
                (face, b-.006, -half), (BED, b, -half), (BED, b, half), (face, b-.006, half))]
            k.mesh('Course bevel', role, verts, [(0, 1, 2, 3) if side > 0 else (3, 2, 1, 0)], tone=.84)
    for row in range(3):
        k.box('Footing return', 'stone_footing', (0, row*.4+.2, exposed*(half-.035)),
              (7.19, .373, .07), tone=.96)
    for i in range(8):
        k.box('End header', STONE, (0, 1.2+(i+.5)*.775, exposed*(half-.033)),
              (7.075, .760, .066), tone=.80+.06*(i%2))


def wall(k):
    _flank(k, 3.75, 2, 1)


def north(k):
    _flank(k, 19.75, 10, -1)
