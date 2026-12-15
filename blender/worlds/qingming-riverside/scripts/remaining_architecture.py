"""LOD0-only metric exteriors. Positive Z faces the player in the common Y-up frame."""
from functools import partial
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import landmark_samples
from landmark_materials import SWATCHES
from ordinary_buildings import ProductionKit, repeated_maps
from modular_buildings import link_parts
import modular_house
import modular_shop

WOOD, TILE, STONE, LIME = 'timber_frame', 'roof_tile', 'stone_threshold', 'lime_wall'
WALL, SHADE = 'wall_infill', 'awning'
RED, GREEN = (1.23, .74, .62), (.36, 1.37, 1.46)


def gallery(k, p):
    """Five-bay upper gallery with a second shallow eave and recessed upper screens."""
    w, d = p['width'], p['depth']
    f, span = d/2-.1, (w-.22)/5
    accent = GREEN if p['pivot'][0] == 28 else RED
    k.threshold(0, 0, w+.26, .255, d+.12, WALL, (.64, .73, .82))
    k.threshold(0, f+.29, 2.05, .148, .509, WALL, .86)
    k.box('Main shop plaster', WALL, (0, 1.52, 0), (w-.12, 2.59, f*2), 1.02)
    k.box('Recessed loft', WALL, (0, 4.09, -.12), (w-.19, 2.65, f*2-.24), .93)
    for s in (-1, 1):
        for y, h in [(.34, .14), (2.43, .21), (2.89, .17), (5.27, .235)]:
            k.box('Front and rear girt', WOOD, (0, y, s*f), (w+.03, h, .187), .87)
        k.box('Return girt', WOOD, (s*(w/2-.08), 2.87, 0), (.2,.23,d-.12), accent)
        k.box('End corner', WOOD, (s*(w/2-.08),4.11,f-.22), (.17,2.57,.15), .96)
        for j in (-1,0,1):
            k.box('Side post', WOOD, (s*(w/2-.069),2.78, j*d*.29), (.16,5.09,.141), .96)
            for y in (1.56,4.17):
                k.box('Side shutter', WOOD, (s*(w/2-.065),y,(j+.39)*d*.25), (.102,1.03,.92), .43)
                for dz in (-.42,0,.42):
                    k.box('Shutter bar', WOOD, (s*(w/2-.011),y,(j+.39)*d*.25+dz), (.07,1.07,.05), 1.16)
    for j in range(6):
        x=(j-2.5)*span
        for s in (-1,1):
            k.box('Primary post', WOOD, (x,2.79,s*f), (.174,5.15,.18), accent)
            k.box('Eave bearing', WOOD, (x,5.19,s*(f+.245)), (.15,.154,.707), 1.12)
            k.box('Corbel', WOOD, (x,5.05,s*(f+.132)), (.254,.145,.386), .74)
        k.box('Gallery upright', WOOD, (x,3.99,f+.713), (.108,2.11,.107), accent)
        k.beam('Cantilever knee', WOOD, (x,2.25,f+.04),(x,2.61,f+.7),.093,.113,1.05)
        if j==5:
            continue
        x+=span/2
        if j==2:
            k.door(x,.255,f,min(span-.16,1.76),2.03,0)
        else:
            k.window(x,1.56,f,span-.23,1.26,0,j%2==0)
            k.box('Counter ledge', WOOD, (x,.891,f+.105), (span-.14,.096,.244), .91)
        k.window(x,4.21,f-.24,span-.30,1.45,0,j%2==1)
        for y in (1.58,4.18):
            k.box('Rear shutter', WOOD, (x,y,-f-.022), (span-.4,1.21,.071), .53)
            for dy in (-.44,.44):
                k.box('Shutter strap', WOOD, (x,y+dy,-f-.075), (span-.32,.08,.071), 1.1)
        for s in (-1,1):
            k.beam('Crossed apron',WOOD,(x-s*span*.42,3.09,f+.77),(x+s*span*.42,3.57,f+.77),.038,.043,1.28)
        k.box('Rail boss',WOOD,(x,3.33,f+.81),(.122,.122,.064),accent)
    k.box('Gallery boards',WOOD,(0,2.89,f+.28),(w+.12,.14,1.12),.88)
    for y in (3.04,3.63):
        k.box('Long rail',WOOD,(0,y,f+.755),(w,.108,.105),GREEN)
        for s in (-1,1):
            k.box('Rail end',WOOD,(s*(w/2-.125),y,f+.277),(.11,.108,.97),accent)
    k.box('Valance',SHADE,(0,2.49,f+1.095),(w-.13,.157,.069),(.72,.86,.83))
    k.roof('Lower shelter',TILE,(0,2.49,f),w+.65,2.26,.39,w-.32,lift=.073,ribs=18,tone=.85)
    k.roof('Upper sweep',TILE,(0,5.37,0),w+.96,d+1.10,2.21,w-.36,lift=.294,ribs=round(w*2.5),tone=1.04)


def theater(k):
    """Clear apron, open trusses, screen returns and crossed rails. No new support."""
    k.box('Stage boards', WOOD, (0,1.061,0), (13,.238,7.8), 1.36)
    for i in range(-9,10):
        k.box('Floor joint',WOOD,(i*.67,1.18,0),(.014,.008,7.72),.62)
    for x in (-6.15,-2.13,2.13,6.15):
        for z in (-3.55,3.55):
            k.box('Stone shoe',STONE,(x,.128,z),(.43,.256,.43),.87)
            k.post('Stage post', WOOD,(x,.19,z),.148,4.16,RED,sides=10)
            k.box('Bracket cap',WOOD,(x,4.067,z),(.52,.21,.56),GREEN)
            for s in (-1,1):
                k.beam('Brace',WOOD,(x,3.55,z),(x+s*.57,4.11,z),.102,.125,1.1)
        k.box('Principal tie',WOOD,(x,4.274,0),(.19,.23,8.32),.83)
        for s in (-1,1):
            k.beam('Open truss',WOOD,(x,4.344,s*3.7),(x,5.71,0),.144,.12,.92)
        k.box('King post',WOOD,(x,5.01,0),(.18,1.45,.18),.82)
    for z in (-3.55,3.55):
        k.box('Plate',WOOD,(0,4.207,z),(13.63,.25,.21),RED)
        for x in (-4.14,0,4.14):
            for s in (-1,1):
                k.beam('Pier brace',WOOD,(x+s*1.84,.25,z),(x-s*1.84,.97,z),.116,.083,.84)
    k.box('Rear lime screen',LIME,(0,2.655,-3.5),(12.26,2.955,.20),(.94,.87,.69))
    for x in (-4.225,0,4.225):
        k.window(x,3.44,-3.383,3.28,.76,0)
        k.box('Stage apron',WOOD,(x,1.011,3.849),(4.11,.275,.08),RED)
        k.box('Valance',WOOD,(x,3.99,3.676),(4,.216,.115),GREEN)
        for j in range(-4,5):
            k.box('Trim block',WOOD,(x+j*.418,3.936,3.757),(.157,.096,.048),(1.67,1.56,.86))
    for s in (-1,1):
        k.box('Wing screen',LIME,(s*6.14,2.644,-2.1),(.143,2.99,2.9),.83)
        for y in (1.31,1.99):
            k.box('Gallery rail',WOOD,(s*4.14,y,3.79),(4.03,.101,.109),GREEN)
            k.box('Rail return',WOOD,(s*6.15,y,1.47),(.104,.101,4.48),RED)
        for j in range(4):
            x=s*(2.62+j)
            for hand in (-1,1):
                k.beam('Apron cross',WOOD,(x-hand*.47,1.341,3.79),(x+hand*.47,1.96,3.79),.047,.049,RED)
            k.box('Rail medallion',WOOD,(x,1.65,3.83),(.162,.162,.067),GREEN)
            k.box('Side baluster',WOOD,(s*6.15,1.563,j+.09),(.09,.77,.09),.96)
    k.roof('Canopy',TILE,(0,4.185,0),13.85,8.56,1.895,12.85,lift=.145,ribs=26,tone=(1.56,1.29,.91))


def assemble(k, p):
    if p['type']=='stage':
        theater(k)
    elif p['type']=='H1':
        modular_house.build(k, p, 0)
        if p['id']=='far-bank-long-house':
            # Five closed bays with transom vents and paired knee braces.
            f=p['depth']/2
            for i in range(-2,3):
                x=i*(p['width']-.15)/5
                k.window(x,3.26,f-.098,2.18,.54,0)
                for s in (-1,1):
                    k.beam('Deep knee',WOOD,(x+s*1.32,3.44,f-.05),(x+s*1.32,4.04,f+.38),.079,.09,.83)
        elif p['height']>6:
            for i in (-2,0,2):
                k.window(i*(p['width']-.15)/5,3.55,p['depth']/2-.098,1.36,.54,0)
    else:
        if p['variant']=='gallery':
            gallery(k,p)
        else:
            modular_shop.build(k,p,0)
            if p['region']=='R2b':
                # Bowed eave underpinnings in the near and far approaches.
                eave=p['eave']
                for i in range(p['bays']+1):
                    x=(i/p['bays']-.5)*(p['width']-.22)
                    k.beam('Knee',WOOD,(x,eave-.51,p['depth']/2),(x,eave-.125,p['depth']/2+.411),.072,.079,1.16)
        k.blank_sign(p,0)


def generate(config, target):
    SWATCHES.update(lime_wall='E4D6B9',timber_frame='805337',roof_tile='58605F',
                    stone_threshold='BAAF99',wall_infill='DDC49A',awning='B5905C')
    landmark_samples.maps = repeated_maps()
    for row in config:
        if row['region']=='R2b':
            if row['pivot'][0] in (-17,-22,42):
                row['upright']=GREEN
            row['lift']=.172
            row['eave']=2.64 if row['variant']=='narrow' else 3.04
        elif row['region']=='R3':
            row.update(roof_pad=.92, roof_run=1.14)
        # Two closely spaced north-bank gables must drain independently.
        elif row['id'] in ('waterside-school-candidate','overbank-timber-house'):
            row['roof_pad']=.55
        name=row['id']
        profile=dict(stations=[],specs={name:[row['family'],row['pivot'],row['yaw'],row['envelope']]})
        factory=partial(ProductionKit,level=0)
        factory.lod, factory.module=0,'remaining_architecture'
        factory.assemble=partial(assemble,p=row)
        factory.link_parts=link_parts
        landmark_samples.build(name,profile,target,False,production=factory)


if __name__=='__main__':
    config, target=sys.argv[sys.argv.index('--')+1:]
    generate(json.loads(Path(config).read_bytes()),Path(target).resolve())
