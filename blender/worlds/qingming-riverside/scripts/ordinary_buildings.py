"""Metric production exteriors for the registered Qingming hosts only."""
from functools import partial
import json
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import landmark_samples
from landmark_materials import SWATCHES, maps
from modular_buildings import OrdinaryKit, link_parts
import modular_house
import modular_shop


class ProductionKit(OrdinaryKit):
    """Place the reserved sign at the actual closed door, including handed variants."""
    def door(self, x, y, z, width, height, lod):
        super().door(x, y, z, width, height, lod)
        self.entry_x = x

    def blank_sign(self, row, lod):
        inn = row['type'] == 'inn'
        face = row['depth']/2
        width, height = (2.06, .27) if inn else (1.68, .17)
        y = 2.39 if inn else 2.33
        self.box(row['sign'], 'timber_frame', (self.entry_x, y, face+.048),
                 (width, height, .065), (.53, .49, .43))
        if lod == 0:
            for side in (-1, 1):
                self.box('Sign edge', 'timber_frame', (self.entry_x, y+side*(height-.022)/2, face+.084),
                         (width, .022, .018), (1.65, 1.79, 1.56))


def assemble(kit, row, level):
    if row['type'] == 'H1':
        modular_house.build(kit, row, level)
    elif row['type'] == 'S1':
        modular_shop.build(kit, row, level)
    else:
        from ordinary_special import SPECIALISTS
        SPECIALISTS[row['type']](kit, row, level)
    if row['sign']:
        kit.blank_sign(row, level)


def repeated_maps():
    """Regenerate the two original fields once per export process, reusing only PNG bytes."""
    fields = {}

    def packed(folder, wood):
        if wood not in fields:
            images = maps(folder, wood)
            fields[wood] = [(key, image.name, bytes(image.packed_file.data),
                             image.colorspace_settings.name) for key, image in images.items()]
            return images
        images = {}
        for key, name, payload, space in fields[wood]:
            path = folder/name
            path.write_bytes(payload)
            image = bpy.data.images.load(str(path), check_existing=False)
            image.colorspace_settings.name = space
            image.pack()
            images[key] = image
        return images
    return packed


def generate(config, target, groups):
    # These are the accepted H1/S1 overrides for this disposable process only.
    SWATCHES.update(lime_wall='E4D6B9', timber_frame='805337', roof_tile='58605F',
                    stone_threshold='BAAF99', wall_infill='DDC49A', awning='B5905C')
    landmark_samples.maps = repeated_maps()
    for row in config:
        if groups and row['type'] not in groups:
            continue
        name = row['id']
        profile = dict(stations=[], specs={name:[row['family'],row['pivot'],row['yaw'],row['envelope']]})
        for level in range(3):
            factory = partial(ProductionKit, level=level)
            factory.lod, factory.module = level, 'ordinary_buildings'
            factory.assemble = partial(assemble, row=row, level=level)
            factory.link_parts = link_parts
            landmark_samples.build(name, profile, target, False, production=factory)


if __name__ == '__main__':
    config, target, *groups = sys.argv[sys.argv.index('--')+1:]
    generate(json.loads(Path(config).read_bytes()), Path(target).resolve(), groups)
