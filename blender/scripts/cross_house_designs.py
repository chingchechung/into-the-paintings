"""Original Provençal house profiles for the two transverse streets.

Dimensions come from the accepted village anchors and their sampled footings.
Opening heights and exposed masonry patch centres are metres above the plinth.
Each facade's horizontal coordinate increases toward the viewer's right.
"""


CROSS_DESIGNS = {
    "first-cross-house": {
        "width": 8.3,
        "depth": 7.1,
        "foundation_depth": 0.4853818306072885,
        "wall_height": 6.9,
        "roof_rise": 2.05,
        "roof_type": "gable",
        "front_x": 0.0,
        "chimney_x": 1.21,
        "chimney_y": 1.76,
        "chimney_style": "raised-rim",
        "trim_style": "stringcourse",
        "wall_material": "plaster_ochre",
        "shutter_material": "shutter_oxblood",
        "shutter_style": "louvered",
        "shutter_width": 0.38,
        "facades": {
            # A central entry and three aligned upper bays establish the street elevation.
            "front": (
                ("entry", 0.00, 0.015, 1.14, 2.22, False, False),
                ("left ground-floor bay", -2.26, 1.03, 0.88, 1.22, False, False),
                ("right ground-floor bay", 2.26, 1.03, 0.88, 1.22, True, False),
                ("left upper bay", -2.26, 4.04, 0.91, 1.43, False, True),
                ("central upper bay", 0.00, 4.04, 0.91, 1.43, True, True),
                ("right upper bay", 2.26, 4.04, 0.91, 1.43, True, True),
            ),
            "rear": (
                ("rear lower casement", 1.76, 1.21, 0.70, 0.98, False, False),
                ("rear left upper casement", -1.76, 4.03, 0.71, 1.18, False, False),
                ("rear right upper casement", 1.76, 4.03, 0.71, 1.18, False, False),
            ),
            "left": (("left stair landing light", 0.61, 3.20, 0.59, 1.03, False, False),),
            "right": (("right upper side light", -0.74, 4.05, 0.68, 1.20, True, False),),
        },
    },
    "second-cross-house": {
        "width": 8.0,
        "depth": 6.8,
        "foundation_depth": 0.41057350060797305,
        "wall_height": 6.5,
        "roof_rise": 2.35,
        "roof_type": "gable",
        "front_x": 1.76,
        "chimney_x": -1.38,
        "chimney_y": -1.06,
        "chimney_style": "stone",
        "wall_material": "plaster_weathered",
        "wall_materials": {"left": "limestone"},
        "shutter_material": "shutter_charcoal",
        "shutter_style": "single",
        "shutter_width": 0.64,
        "masonry_patches": {
            "front": (
                (-3.10, 0.48, 1.04, 0.86),
                (-0.04, 0.49, 0.72, 0.87),
                (3.17, 2.79, 1.05, 1.08),
            ),
            "rear": ((-2.55, 0.65, 1.36, 1.17),),
            "right": ((1.71, 2.24, 1.04, 0.70),),
        },
        "facades": {
            # An off-centre entrance and smaller, staggered openings suggest an older dwelling.
            "front": (
                ("entry", 1.76, 0.015, 0.98, 2.04, False, False),
                ("lower workroom casement", -1.61, 1.12, 0.78, 0.94, True, True),
                ("tall upper casement", -2.33, 3.88, 0.77, 1.28, True, True),
                ("small upper casement", 0.78, 4.18, 0.60, 0.99, False, True),
            ),
            "rear": (
                ("rear pantry light", 1.84, 1.32, 0.54, 0.66, False, False),
                ("rear upper casement", -1.47, 3.75, 0.67, 1.06, False, True),
            ),
            "left": (
                ("left wall landing slit", -0.61, 3.07, 0.45, 0.94, False, False),
            ),
            "right": (
                ("right low casement", -1.27, 1.14, 0.57, 0.79, False, False),
                ("right upper casement", 1.41, 4.04, 0.67, 1.12, True, False),
            ),
        },
    },
}
