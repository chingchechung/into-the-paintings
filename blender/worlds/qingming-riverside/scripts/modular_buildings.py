"""Phase 12C.1 only. Use the landmark exporter and its original, metric materials."""
from functools import partial
from importlib import import_module
import json
from pathlib import Path
import sys

from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from landmark_kit import Kit
from landmark_materials import SWATCHES
from landmark_samples import build

WOOD_ROLE = 'timber_frame'


class OrdinaryKit(Kit):
    def __init__(self, emit, stations, *, level):
        super().__init__(emit, stations)
        self.roof_profile = [(3, 6, True), (2, 4, False), (1, 2, False)][level]

    def threshold(self, x, z, width, height, depth, role, tone=1):
        self.box('Stone step', role, (x, height/2, z), (width, height, depth), tone)

    def window(self, x, y, z, width, height, lod, shutters=False):
        # Keep a constant stile section and vary clear light width per panel.
        inset = .135 * width if shutters and lod == 0 else 0
        w = width - 2*inset
        self.box('Screen shadow', WOOD_ROLE, (x,y,z+.012), (w,height,.024), (.24,.32,.36))
        if lod == 2:
            return
        for side in (-1, 1):
            self.box('Window stile', WOOD_ROLE, (x+side*(w-.056)/2,y,z+.046),
                     (.056,height,.044), 1.26)
            self.box('Window rail', WOOD_ROLE, (x,y+side*(height-.064)/2,z+.047),
                     (w-.112,.064,.046), 1.18)
            if inset:
                self.box('Folded shutter', WOOD_ROLE, (x+side*(width-inset)/2,y,z+.041),
                         (inset-.012,height*.98,.082), .91)
        if lod == 1:
            self.box('Central stile', WOOD_ROLE, (x,y,z+.036), (.036,height-.128,.024), 1.01)
            return
        for i in range(4):
            self.box('Stock mullion', WOOD_ROLE, (x+(i-1.5)*(w-.112)/5,y,z+.039),
                     (.032,height-.128,.030), 1.1)
        self.box('Glazing bar', WOOD_ROLE, (x,y+.05,z+.062), (w-.112,.032,.019), 1.28)

    def door(self, x, y, z, width, height, lod):
        self.box('Closed leaves', WOOD_ROLE, (x,y+height/2,z+.013), (width,height,.026), .59)
        if lod == 2:
            return
        for side in (-1, 1):
            self.box('Door jamb', WOOD_ROLE, (x+side*(width-.075)/2,y+height/2,z+.052),
                     (.075,height,.052), 1.2)
            self.box('Leaf rail', WOOD_ROLE, (x,y+height*(.5+side*.41),z+.037),
                     (width-.15,.081,.022), 1.05)
        self.box('Closing stile', WOOD_ROLE, (x,y+height/2,z+.057), (.04,height,.018), .4)
        if not lod:
            for side in (-1, 1):
                self.box('Door stud', WOOD_ROLE, (x+side*.084, y+.46*height,z+.052), (.061,.088,.052), (.52,.64,.48))
                for i in (1, 2):
                    self.box('Plank lap', WOOD_ROLE, (x+side*i*(width-.15)/6,y+height/2,z+.033),
                             (.016,height,.014), .39)


def link_parts(batches):
    # The saved .blend still has independently editable pieces. Share a single
    # object-space member in the GLB and use metric instance transforms.
    members = [m for m in batches[WOOD_ROLE] if m.name.startswith('Stock mullion')]
    if not members:
        return
    template = members[0].data
    for obj in members:
        center = sum((v.co for v in obj.data.vertices), Vector()) / len(obj.data.vertices)
        size = max(v.co.z for v in obj.data.vertices) - min(v.co.z for v in obj.data.vertices)
        obj.location = center
        obj.scale.z = size
        obj['component'] = 'screen-stile'
        if obj == members[0]:
            for v in template.vertices:
                v.co -= center
                v.co.z /= size
            # Common UV origin and grain. Window height changes only the stile length.
            for loop in template.loops:
                v = template.vertices[loop.vertex_index].co
                n = template.polygons[loop.index//4].normal
                axes = (v.x,v.y) if abs(n.z)>.5 else (v.z,v.y if abs(n.x)>.5 else v.x)
                template.uv_layers.active.data[loop.index].uv = axes
        obj.data = template
    batches[WOOD_ROLE] = [m for m in batches[WOOD_ROLE] if m not in members]


def generate(config, target):
    # These overrides live in this disposable Blender process only.
    SWATCHES.update(lime_wall='E4D6B9', timber_frame='805337', roof_tile='58605F',
                    stone_threshold='BAAF99', wall_infill='DDC49A', awning='B5905C')
    for row in config:
        name = row['id']
        profile = dict(stations=[], specs={name:[row['family'],row['pivot'],row['yaw'],row['envelope']]})
        module = 'modular_house' if row['family']=='rural-houses' else 'modular_shop'
        for level in range(3):
            factory = partial(OrdinaryKit, level=level)
            factory.lod, factory.module = level, module
            factory.assemble = lambda kit: import_module(module).build(kit,row,level)
            factory.link_parts = link_parts
            build(name,profile,target,False,production=factory)


if __name__ == '__main__':
    config, target = map(Path,sys.argv[sys.argv.index('--')+1:])
    generate(json.loads(config.read_text('utf8')),target.resolve())
