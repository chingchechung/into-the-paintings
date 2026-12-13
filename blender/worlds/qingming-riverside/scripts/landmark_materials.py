"""Neutral, repeatable microstructure. Colour is assigned in linear vertex space."""
from random import Random
from math import sqrt
import bpy

from rainbow_bridge_materials import SIZE, _byte, _png, material_nodes
from rainbow_bridge_production_materials import tile_field

# Display-referred authored palette, independent of the museum pixels.
SWATCHES = {
    'deck_planks':'AD8963', 'frame_timber':'78553C', 'rail_timber':'805F42',
    'stone_footing':'BDAE94', 'stone_coping':'A79B84', 'stone_trim':'CEBFA3',
    'wall_masonry':'948B79', 'timber_frame':'8B5437', 'door_timber':'774335',
    'painted_fascia':'426E70', 'tile_roof':'51605C', 'vermilion_timber':'AE4730',
    'painted_timber':'9E4935', 'stone_plinth':'C3B6A0', 'roof_tile_green':'497467',
    'roof_tile_gold':'BD9248', 'roof_tile':'547766', 'wall_infill':'E4CFAB',
    'colored_timber':'A44D36', 'warm_wall':'DEB588', 'stone_podium':'C9BDA5',
    'corbel_trim':'40716E',
}
WOOD = {k for k in SWATCHES if 'timber' in k} | {'deck_planks','painted_fascia','corbel_trim'}


def maps(folder, wood):
    # Periodic value noise, lengthwise turbulence for grain. Use the same
    # three neutral maps across every compatible role and every variant.
    rng = Random(173615 if wood else 173611)
    scales = [(3,17),(5,39),(13,79),(19,124)] if wood else [(4,5),(9,12),(27,23),(67,71)]
    fields = [tile_field(rng, *s) for s in scales]
    drift = tile_field(rng, 4, 5)
    values = []
    for i in range(SIZE*SIZE):
        u, v = i%SIZE/SIZE, (i//SIZE)/SIZE
        v += .04 * drift(u,v)
        values.append(sum(a*f(u,v) for a,f in zip((.43,.31,.17,.09),fields)))
    pixels = {key:bytearray() for key in ('albedo','normal','roughness')}
    for i, value in enumerate(values):
        row, x = divmod(i, SIZE)
        dx = .62*(values[row*SIZE+(x+1)%SIZE]-values[row*SIZE+(x-1)%SIZE])
        dy = .62*(values[(i+SIZE)%len(values)]-values[i-SIZE])
        n = sqrt(1+dx*dx+dy*dy)
        pixels['normal'].extend(map(_byte, (.5-.5*dx/n, .5+.5*dy/n, .5+.5/n)))
        pixels['roughness'].extend((255,_byte((.72 if wood else .81)+.065*value),0))
        pixels['albedo'].extend([_byte(.93+(.124 if wood else .073)*value)]*3)
    images = {}
    for key, data in pixels.items():
        path = folder / (('grain-' if wood else 'mineral-')+key+'.png')
        _png(path,data)
        image = bpy.data.images.load(str(path), check_existing=False)
        image.colorspace_settings.name = 'sRGB' if key == 'albedo' else 'Non-Color'
        image.pack()
        images[key] = image
    return images


def swatch(role):
    return tuple(int(SWATCHES[role][i:i+2],16)/255 for i in (0,2,4))


def colour(role, tone):
    def linear(c):
        return ((c+.055)/1.055)**2.4
    weights = (tone,)*3 if isinstance(tone,(float,int)) else tone
    return [max(0,min(1,linear(c)*t/linear(.93))) for c,t in zip(swatch(role),weights)]


def material(role, images):
    wood = role in WOOD
    return material_nodes(role,swatch(role),.72 if wood else .81,.27 if wood else .32,images)
