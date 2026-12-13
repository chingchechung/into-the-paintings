"""Tile 15 study. Full outline, with the near trestle and change of slope worked up."""
from random import Random


def timber(k):
    rng = Random(151736)
    frame, rail, deck = 'frame_timber', 'rail_timber', 'deck_planks'
    # Cross boards sit on a continuous subdeck. Shallow seams have a solid floor.
    for start, end, count in ((-21,-13,24),(-13,13,78),(13,21,24)):
        def plank(a,b,top,base,role,tone):
            vertices = [(x,k.deck(z)-h,z) for z in (a,b)
                        for x,h in ((-4.5,base),(4.5,base),(4.5,top),(-4.5,top))]
            faces = [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
            k.mesh('Bearer' if role == frame else 'Cross plank',role,vertices,faces,tone)
        plank(start,end,.012,.26,frame,.83)
        for i in range(count):
            a,b = (start+(end-start)*j/count for j in (i,i+1))
            plank(a+.004 if i else a,b-.004 if i<count-1 else b,0,.012,deck,rng.uniform(.79,1.13))

    for sign in (-1,1):
        # A pale revetment closes the terrain cut below each ramp. The inner
        # face starts at the existing water boundary, beyond the trestle bay.
        k.box('Landing revetment','stone_footing',(0,-.715,17.02*sign),(8.98,1.41,7.96),.7)
        for row in range(4):
            x = -4.5
            while x < 4.49:
                end = min(4.5,x+(.75 if x==-4.5 and row%2 else 1.5))
                k.box('Landing facing','stone_footing',((x+end)/2,-.166-.325*row,13.04*sign),
                      (end-x-.012,.314,.08),rng.uniform(.79,.94))
                x = end
        for i in range(8):
            k.box('Quay flag','stone_footing',(0,-.022,(13.5+i)*sign),(8.99,.044,.985),.86+i%3*.06)
        # Subdeck carries the centre bay. Deeper stiffeners start over the knees.
        for hand in (-1,1):
            x = 4.37*hand
            for a,b in ((7.56,13),(13,20.92)):
                k.beam('Edge stringer',frame,(x,k.deck(sign*a)-.36,sign*a),
                       (x,k.deck(sign*b)-.36,sign*b),.215,.24,.9)
            k.beam('Cantilever knee',frame,(3.9*hand,.61,9.8*sign),
                   (3.9*hand,2.45,7.62*sign),.195,.21)
            k.beam('Trestle sill',frame,(3.9*hand,-.01,9.8*sign),
                   (3.9*hand,-.01,15*sign),.18,.17)
            k.beam('Sway brace',frame,(3.75*hand,.03,15*sign),
                   (3.75*hand,2.26,9.8*sign),.17,.17)
        for z in (sign*9.8,sign*15,sign*18.3):
            h = k.deck(z)-.39
            k.box('Bearing across width',frame,(0,h,z),(8.74,.28,.32))
            for x in (-3.9,-1.28,1.28,3.9):
                base = -1.42 if abs(z)<13 else -.14
                k.box('Quay shoe','stone_footing',(x,base+.28,z),(.81,.56,.82))
                k.box('Saddle','stone_footing',(x,base+.57,z),(.68,.11,.69),1.14)
                k.box('Squared pile',frame,(x,(h+base+.53)/2,z),(.37,h-base-.53,.39),rng.uniform(.72,1))
                if z>0 and z<17:
                    k.box('Header block',frame,(x,h-.23,z),(.76,.19,.47),1.08)
                    for hand in (-1,1):
                        if abs(x+hand)>4:
                            continue
                        k.beam('Knee brace',frame,(x,h-1.24,z),(x+hand*1.07,h-.11,z),.18,.17)
                    k.box('Foot collar',frame,(x,base+.695,z),(.455,.14,.46),.81)

    posts = [-20.89,-19,-17,-15,-13,-10,-7,-3.5,0,3.5,7,10,13,15,17,19,20.89]
    for side in (-1,1):
        x = 4.37*side
        for z in posts:
            top = k.deck(z)
            k.box('Square baluster',rail,(x,top+.53,z),(.178,1.1,.18),rng.uniform(.85,1.08))
            k.box('Head cap',rail,(x,top+1.116,z),(.19,.08,.215),.78)
            if z>=7:
                k.box('Toe block',rail,(x,top+.126,z),(.19,.22,.21 if z>20 else .32),.73)
                k.box('Shoulder',rail,(x,top+.953,z),(.19,.065,.216),1.25)
        for a,b in zip(posts,posts[1:]):
            for level, section in ((.32,.075),(.67,.087),(1.047,.136)):
                k.beam('Raking handrail' if level>1 else 'Lower rail', rail,
                       (x,k.deck(a)+level,a),(x,k.deck(b)+level,b),section,section*.87,
                       1.32 if level>1 else .91)
            if a>=7:
                z = (a+b)/2
                k.box('Mid rail tie',rail,(x,k.deck(z)+.66,z),(.09,.705,.078),.84)
