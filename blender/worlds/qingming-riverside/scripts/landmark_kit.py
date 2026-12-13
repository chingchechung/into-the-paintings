"""Small construction kit for the four Qing Court landmark studies (local Y up)."""

from math import cos, sin, tau
from mathutils import Vector


def shade(tone, amount):
    return tuple(t * amount for t in tone) if isinstance(tone, (tuple, list)) else tone * amount


class Kit:
    # The historical samples keep four steps, eight edge intervals and all rolls.
    roof_profile = (4, 8, True)

    def __init__(self, emit, stations):
        self.emit = emit
        self.stations = stations

    def deck(self, z):
        for (a, ya), (b, yb) in zip(self.stations, self.stations[1:]):
            if a <= z <= b:
                return ya + (yb - ya) * (z - a) / (b - a)
        raise ValueError(f'Outside timber landing: {z}')

    def mesh(self, name, role, vertices, faces, tone=1):
        self.emit(name, role, vertices, faces, tone)

    def box(self, name, role, center, size, tone=1):
        axes = [Vector(axis) * (.5 * d) for axis, d in zip(((1,0,0), (0,1,0), (0,0,1)), size)]
        self._solid(name, role, Vector(center), axes, tone)

    def _solid(self, name, role, center, axes, tone):
        a, b, c = axes
        vertices = [center + i*a + j*b + k*c for k in (-1, 1)
                    for i, j in ((-1,-1), (1,-1), (1,1), (-1,1))]
        faces = [(3,2,1,0), (4,5,6,7), (0,1,5,4), (1,2,6,5), (2,3,7,6), (3,0,4,7)]
        self.emit(name, role, vertices, faces, tone, max(axes, key=lambda v: v.length).normalized())

    def beam(self, name, role, start, end, width, depth=None, tone=1):
        axis = (Vector(end) - Vector(start)) * .5
        up = Vector((0,1,0)) if abs(axis.normalized().y) < .999 else Vector((0,0,1))
        across = up.cross(axis).normalized() * (.5 * width)
        vertical = axis.cross(across).normalized() * (.5 * (depth or width))
        self._solid(name, role, Vector(start) + axis, (across, vertical, axis), tone)

    def post(self, name, role, base, radius, height, tone=1, sides=12):
        x,y,z = base
        vertices = [(x+radius*cos(i*tau/sides), h, z+radius*sin(i*tau/sides))
                    for h in (y,y+height) for i in range(sides)]
        faces = [tuple(range(sides)), tuple(reversed(range(sides, 2*sides)))]
        for i in range(sides):
            j = (i+1) % sides
            faces.append((i,i+sides,j+sides,j))
        self.emit(name, role, vertices, faces, tone, Vector((0,1,0)))

    def bracket(self, name, role, base, width=.8, height=.36, depth=.68, tone=1):
        x,y,z = base
        for i, (w,d,v) in enumerate(((.4,.44,.72), (.56,.88,.93), (.8,.64,.84), (1,1,1.08))):
            self.box(name + ' shoulder', role, (x,y+(i+.5)*height/4,z),
                     (width*w,height/4,depth*d), shade(tone,v))

    def panel(self, name, role, center, width, height, tone=1):
        x,y,z = center
        for i in range(6):
            self.box(name + ' stile', role, (x+(i/5-.5)*(width-.042),y,z),
                     (.042 if i in (0,5) else .024,height-.02,.058), tone)
        for i in (0,.22,.78,1):
            self.box(name + ' rail', role, (x,y+(i-.5)*(height-.05),z),
                     (width+.01,.05,.08), shade(tone,1.12))

    def roof(self, name, role, center, width, depth, rise, ridge, lift=.20, ribs=16, tone=1):
        """Four continuous hip slopes, a bowed eave and tapered rolls on the long slopes."""
        x,y,z = center
        assert 0 < ridge < width and min(rise, depth) > 0
        def point(u,v,t):
            return Vector((x+u*(width*(1-t)+ridge*t)/2,
                           y+rise*(.13+.74*t*(.52+.48*t))+lift*(u*v*(1-t))**2,
                           z+v*depth*(1-t)/2))

        # Front, back and returns share their exact corner curves. A flat closing
        # plane under the ridge keeps the assembly opaque from inside the bays.
        verts, faces = [], []
        def face(*points):
            unique = []
            for p in points:
                if p not in unique:
                    unique.append(p)
            if len(unique) >= 3:
                faces.append(tuple(range(len(verts),len(verts)+len(unique))))
                verts.extend(unique)

        steps, intervals, rolls = self.roof_profile
        for side in (-1,1):
            for end in (False, True):
                def corner(u,t):
                    return point(side,-side*u,t) if end else point(side*u,side,t)
                for i in range(intervals):
                    a,b = 2*i/intervals-1,2*(i+1)/intervals-1
                    p,q = corner(a,0),corner(b,0)
                    r,s = p-Vector((0,.13*rise,0)), q-Vector((0,.13*rise,0))
                    face(r,s,q,p)
                    face(s,r,Vector((x,y,z)))
                    for j in range(steps):
                        t,nt = j/steps,(j+1)/steps
                        # Roof top normal points upward on all four sides.
                        face(corner(a,t),corner(b,t),corner(b,nt),corner(a,nt))
            if not rolls:
                continue
            for hand in (-1,1):
                for j in range(steps):
                    a,b = point(hand,side,j/steps),point(hand,side,(j+1)/steps)
                    if not j:
                        a += (b-a).normalized()*.13
                    self.beam(name+' hip roll', role, a,b,.093,.092,shade(tone,1.28))

            # Narrow half-round tile laps stop before the ridge cap.
            for i in range(ribs):
                u = side*((i+.5)*2/ribs-1)
                radius = min(.045, .34*ridge/ribs)
                for j in range(steps):
                    a,b = point(u,side,j/steps), point(u,side,(j+1)/steps)
                    if not j:
                        dx = Vector((side*radius,0,0))
                        face(a-dx,a+dx,a+Vector((0,.042,0)))
                    for h in (-1,1):
                        offset = Vector((side*h*radius,0,0))
                        top = Vector((0,.042,0))
                        quad = (a+offset,a+top,b+top,b+offset)
                        face(*(quad if h < 0 else reversed(quad)))
        self.mesh(name+' courses',role,verts,faces,tone)
        self.box(name+' ridge',role,(x,y+rise*.921,z),(ridge+.06,rise*.158,.16),shade(tone,1.19))
