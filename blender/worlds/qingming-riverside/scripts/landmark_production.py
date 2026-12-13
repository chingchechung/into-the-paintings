"""Author all production variants in the same metric frame as the approved studies."""
import argparse
from functools import partial
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from landmark_samples import build, GROUPS, Kit

FAMILIES = dict(GROUPS, north='city', wing='palace', south='palace')


class ProductionKit(Kit):
    def __init__(self, emit, stations, *, lod):
        super().__init__(emit, stations)
        self.lod = lod
        self.roof_profile = (Kit.roof_profile, (2, 4, False), (1, 2, False))[lod]

    def post(self, name, role, base, radius, height, tone=1, sides=12):
        super().post(name, role, base, radius, height, tone,
                     min(sides, (sides, 8, 6)[self.lod]))

    def bracket(self, name, role, base, width=.8, height=.36, depth=.68, tone=1):
        if not self.lod:
            return super().bracket(name, role, base, width, height, depth, tone)
        x,y,z = base
        self.box(name, role, (x,y+height/2,z), (width*.82,height,depth*.86), tone)

    def panel(self, name, role, center, width, height, tone=1):
        if not self.lod:
            return super().panel(name, role, center, width, height, tone)
        x,y,z = center
        for u in ((-.46,0,.46) if self.lod == 1 else (0,)):
            self.box(name, role, (x+u*width,y,z), (.055,height,.06), tone)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('profile', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--only', choices=list(FAMILIES), nargs='+')
    parser.add_argument('--lod', type=int, choices=range(3), nargs='+')
    parser.add_argument('--renders', action='store_true')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    config = json.loads(args.profile.read_text(encoding='utf8'))
    for variant in args.only or config['specs']:
        for lod in args.lod or range(3):
            factory = partial(ProductionKit, lod=lod)
            factory.lod = lod
            factory.module = 'production_' + FAMILIES[variant]
            build(variant, config, args.output.resolve(), args.renders and lod == 0, production=factory)
