import { ruralLayout } from './rural-layout.js';
import { createVillageLibrary } from './village-craft.js';
import { dressActors } from './village-actors.js';
import { villageProps } from './village-props.js';

const leaves=[0x748148,0x818c55,0x667a46,0x94a157,0x657656];
function willow(g){
  const bark=0x715644;
  g.rod([0,0,0],[.24,2.02,0],.196,bark,.139);
  for(let i=0;i<7;i++){
    const a=i*2.4, x=Math.cos(a), z=Math.sin(a), h=3.57+.71*Math.sin(i*2);
    g.rod([.18,1.75,0],[x*.92,h-.28,z*.92],.093,bark,.051);
    g.oval(x,h,z,1.13,.84,1.028,leaves[i%5],7);
    for(let j=-2;j<=2;j++){
      const u=x*1.78+j*.183*z,v=z*1.78-j*.183*x;
      g.rod([u,h,v],[u+.156,h-1.572-.56*Math.cos(i*2+j),v],.087,leaves[(i+j+5)%5],.009,4);
    }
  }
}

function kite(g,hand,top,wing,color){
  g.rod(hand,top,.008,0x6c5038,.009,4);
  const [x,y,z]=top;
  const left=[x-wing,y+.18,z],right=[x+wing,y+.14,z],peak=[x,y+.56,z+.13],tail=[x,y-.44,z-.13];
  g.panel(left,peak,right,tail,color);
  g.panel(tail,right,peak,left,color);
  g.rod(left,right,.025,0x392e2b);
  g.rod(peak,tail,.023,0xc89849);
  let p=tail;
  for(let i=1;i<9;i++){
    const q=[x+i*.158,y-.445-i*.173,z-.133+.22*Math.sin(i)];
    g.rod(p,q,.048,i%2?color:0xede0b7,.042,4);
    p=q;
  }
}

// Plate 01. Connect the short existing ridges behind the oxen with three
// inset beds. The muted silt colour suggests moisture without another water pass.
function fieldBeds(g,y){
  for(const [x,z,width,depth,soil] of [
    [-241.04,28.6,2.12,1.00,0x92946a],
    [-234.23,29.89,3.16,2.78,0x879162],
    [-229.46,30.24,3.36,2.84,0x999458],
  ]){
    g.box(x,y-.013,z,width,.052,depth,soil);
    for(const side of [-1,1]){
      g.box(x,y+.017,z+side*depth/2,width+.16,.075,.125,0xb6a16c);
      g.box(x+side*width/2,y+.015,z,.13,.068,depth-.12,0xa99a63);
    }
    for(let j=0;j<Math.floor(depth/.45);j++){
      for(let i=0;i<Math.floor(width/.41);i++){
        const u=x-width/2+.29+.41*i+.041*Math.cos(j*3+i);
        const v=z-depth/2+.29+.45*j+.035*Math.sin(i*5);
        const h=.17+.095*Math.cos(i*3+j)**2;
        for(const s of [-1,1]){
          g.rod([u,y,v],[u+s*.097,y+h+s*.031,v+.055*s],.037,leaves[(i+2*j+s+5)%5],.003,3);
        }
      }
    }
  }
}

// One rigid batch per existing R1 cell. Low relief and foliage are permeable.
function verge(g,west,y){
  if(west){
    fieldBeds(g,y);
    kite(g,[-220.998,y+1.43,30.59],[-225,8.73,40],.57,0xbc5553);
    kite(g,[-222.07,y+.89,29.87],[-229,9.65,41],.92,0x474444);
    for(const x of [-245,-239,-232]){
      g.box(x,y+.007,30.76,.295,.05,3.75,0xaa9a68,.24);
    }
  }else{
    g.box(-190.22,y+.003,38.6,1.95,.032,6.44,0xb8a47d);
    for(let i=0;i<6;i++)g.box(-190.22+.1*Math.sin(i),y+.024,36.55+i*.86,1.17,.021,.61,0xaa9e85,.089*Math.cos(i));
    g.box(-203.4,y+.006,29.8,11.94,.015,2.31,0xb39f79,.032);
  }
  const beds=west?[
    [-242,36.7,10,1.05],[-230.6,37.1,10,1.18],[-233.8,27.51,10,.51],[-245,31.91,5,.38],
    [-248,15.5,12,1.19],[-232,15,15,1.21],[-220,37.24,2,2],[-226,45.4,3,.83],
  ]:[
    [-208,37.4,7,1.73],[-207,17.5,7,1.52],[-198.6,40,3,2.18],[-193.68,36.59,3,.36],
    [-187,36.53,3,.36],[-184.59,40,1.07,5.3],[-180.1,41.68,3,.71],[-155.3,40.63,3,1.2],
    [-195.11,15.42,9,1.2],[-173,15.6,13,1.3],[-181.5,29.5,3.55,.7],
  ];
  for(const [x,z,width,depth] of beds){
    for(let i=0;i<width*3;i++){
      const u=x+width/2-i/3,v=z+Math.sin(i*7.14)*depth*.43;
      const h=.14+.19*Math.cos(i*2)**2;
      g.oval(u,y+.066,v,.42,h,.33,leaves[i%5],5);
      for(let j=-1;j<=1;j++){
        g.rod([u,y,v],[u+j*.188,y+h*1.72,v+.14*j],.051,leaves[(i+3)%5],.003,3);
      }
    }
  }
  // Broken fibres along the verges and between the crop strips leave
  // the middle of the lane bare. Stable across rebuilds and camera turns.
  for(let i=0;i<115;i++){
    const x=(west?-256:-211)+i*(west?.305:.466);
    const z=i%2?26.59+.29*Math.cos(i*.67):21.32+.46*Math.sin(i*2.71);
    if((x>-251&&x< -247)||(x>-226&&x< -222)||(x>-198&&x< -194)||x> -159)continue;
    for(let j=-1;j<=1;j++){
      const height=.061+.164*(Math.sin(i+j)**2);
      g.rod([x+j*.045,y,z],[x+j*.144,y+height,z-.04],.032,leaves[(i+1+j)%5],.001,3);
    }
  }
}

export function createRuralScene(cells,footprints,groundY,lib=createVillageLibrary()){
  const {actors,props}=ruralLayout(), updates=[];
  for(const [index,cell] of cells.slice(0,2).entries()){
    const west=index===0;
    const belongs=o=>west===(o.tile<3);
    const people=actors.filter(belongs),items=props.filter(belongs);
    const root=lib.group(west?'R1 meadow':'R1 procession and audience',cell.group);
    const y=groundY(cell.centerX,30);
    for(const a of people){
      a.y=y+a.above;
      // Compound exhibits have one envelope, including bearers, riders or the deck.
      if(['porter','herder','stage'].includes(a.role))continue;
      const radius=['bench','sitter','drummer'].includes(a.look)?.39:.292;
      footprints.push({id:'r1-person-'+a.id,x:a.x,z:a.z,radius,minY:y,maxY:y+1.9});
    }
    updates.push({root,animate:dressActors(lib,root,people)});
    for(const {x,z,width,depth,yaw,key} of items){
      footprints.push({id:'r1-'+key,x,z,halfWidth:width/2,halfDepth:depth/2,yaw,minY:y,maxY:y+1.8});
    }
    for(const key of new Set(items.map(row=>row.key))){
      const rows=items.filter(row=>row.key===key).map(row=>({...row,y:y+row.above}));
      lib.instances(root,key,villageProps[key],rows);
    }
    const trees=west?[[-247.1,18.6,1.34],[-235,17.16,1.07],[-228.05,44,1.27],[-220.31,39.2,1.48]]:
      [[-210.46,40.18,1.53],[-198.6,38.4,1.36],[-184.31,42.45,1.44],[-180.16,30.47,1.07],
        [-156.02,40.31,1.54],[-164.71,17.82,1.31]];
    lib.instances(root,'willow',willow,trees.map(([x,z,scale])=>{
      footprints.push({id:'r1-willow',x,z,radius:.215*scale,minY:y,maxY:y+2.5});
      return {x,y,z,scale,yaw:x};
    }));
    lib.fixed(root,'verge-'+index,g=>verge(g,west,y));
    if(!west)lib.contacts(root,'stage-shade',y+1.19,people.filter(a=>a.role==='stage'));
    lib.contacts(root,'contact-'+index,y+.034,[
      ...people.filter(a=>a.above<.39),...items.filter(p=>p.width>.43&&p.depth>.34),
      ...trees.map(([x,z])=>({x,z,width:1.96,depth:1.38})),
    ]);
  }
  const state={...lib.stats(),semi:actors.filter(a=>a.kind==='semi').length,
    static:actors.filter(a=>a.kind==='static').length,props:props.length};
  return {
    state:()=>state,
    update(time,x){
      for(const {root,animate} of updates){
        // Beyond the last R1 geometry plus the 143 m fog limit, skip the
        // entire addition. No camera-angle or per-person distance switching.
        root.visible=x< -8;
        if(root.visible&&root.parent.visible)animate(time);
      }
    },
    dispose:lib.dispose,
  };
}
