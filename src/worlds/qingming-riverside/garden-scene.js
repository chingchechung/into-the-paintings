import {carving} from './village-craft.js';
import {actorParts,dressActors} from './village-actors.js';
import {pack} from './market-scene.js';
import {quayGoods} from './quay-goods.js';
import {passenger} from './waterfront-craft.js';
import {fixedHerd,createDeer,herd,browsers} from './garden-deer.js';
import {gardenLayout} from './garden-layout.js';
import {damHeight,courtHeight} from './handscroll-layout.js';
import * as palace from './garden-architecture.js';
import * as park from './garden-landscape.js';

const models={...quayGoods,...palace,...park,passenger};
const repeat=new Set(['pine','willow','shrub','blossom','crag','arcade','curtainWall','portal','damHouse']);
const dyes=[0xe9edd7,0xffebcf,0xe7e4dc,0xcbe1ed,0xffebeb,0xf7ffef];
const stone=0xd4c4a1,red=0x9a4231;
function fence(g,a,b,n,base,h=.86,paint=red){
  const x=i=>a[0]+(b[0]-a[0])*i/n,z=i=>a[1]+(b[1]-a[1])*i/n;
  for(let i=0;i<=n;i++){
    const y=base(x(i),z(i));
    g.box(x(i),y+h/2,z(i),.129,h,.13,paint);
    g.box(x(i),y+h,z(i),.149,.072,.149,stone);
    if(i===n)break;
    for(const dy of [.244,.773])g.rod([x(i),y+dy,z(i)],[x(i+1),base(x(i+1),z(i+1))+dy,z(i+1)],.05,paint,.05,5);
  }
}
const grass=()=>1.2;
function details(g,name){
  if(name==='meadow'){
    g.box(385,1.184,51,20,.042,20,0x96a357);
    for(let i=0;i<12;i++){
      const x=385+6.24*Math.cos(i*2.197),z=51+7.04*Math.sin(i*1.23);
      g.oval(x,1.198,z,2.34,.02,1.656,i%3?0x899b52:0xa3a961,10);
    }
    fixedHerd(g);
    for(const s of [-1,1]){
      fence(g,[385+s*10,41],[385+s*10,61],12,grass);
      fence(g,[375,51+s*10],[395,51+s*10],12,grass);
    }
    for(let i=0;i<55;i++){
      const x=385+9.13*Math.sin(i*2.38),z=51+9.12*Math.cos(i*4.11);
      for(let n=-2;n<=2;n++)g.rod([x+n*.035,1.2,z],[x+n*.112,1.36+.04*n,z+.048],.023,i%2?0x6b813a:0x80974a,.006,3);
    }
    for(const [x,z,w,h,d] of [[377.88,50,2.66,.781,4.02],[383,59.57,5.314,.58,1.221],[391,42.658,3.699,.444,1.483]])
      g.oval(x,1.194,z,w,h,d,0x94a756,9);
  }
  if(name==='dam'){
    for(const z of [47.102,50.898]){
      fence(g,[405,z],[410,z],4,damHeight);
      fence(g,[410,z],[422.75,z],9,damHeight);
      for(let i=0;i<18;i++){
        const x=405.5+i,y=damHeight(x);
        g.box(x,y-.189,z,1.02,.348,.233,stone);
        if(i%2)g.box(x,y*.5,z,.226,y+.025,.234,0x8c6950);
      }
    }
    for(let i=0;i<12;i++)g.box(405+i*.411,damHeight(405+i*.411)+.01,49,.088,.019,3.72,stone);
  }
  if(name==='threshold'){
    g.box(398.5,1.203,33.64,3.633,.03,14.812,0xc7b895);
    for(let i=0;i<9;i++)g.box(398.5,1.222,31.2+i*.656,3.62,.01,.054,0x95846e);
  }
  if(name==='water'){
    g.box(449.123,.435,61.71,1.145,.214,3.619,0xb7986a);
    for(const z of [60.112,63.31])g.box(449.402,.414,z,.18,1.28,.18,0x81563f);
    for(let i=0;i<16;i++){
      const x=432+i*1.659;
      g.box(x,.667,63.973,1.631,.843,.178,0x97876f);
      g.box(x,1.135,63.937,1.647,.129,.285,stone);
    }
  }
  if(name==='outlook'){
    g.box(503.28,2.677,25,5.334,3.029,11.892,0x8a7d69);
    for(let i=0;i<15;i++){
      const h=3.01-.2*i;
      g.box(500.47-i*.355,1.18+h/2,25,.358,h,4.82,stone);
    }
    for(const s of [-1,1]){
      g.place({x:503,y:1.18,z:25+10*s,yaw:Math.PI/2},()=>palace.curtainWall(g));
      g.rod([500.72,4.66,25+s*2.459],[495.32,1.64,25+s*2.459],.176,stone);
    }
  }
  if(name==='forecourt'){
    // The inclined approach shares the actual solver profile. The pale
    // horizontal bands are flush joints, with no physical stair lips.
    g.place({x:427,y:1.8,z:73,pitch:-Math.atan(.2)},()=>{
      g.box(0,-.012,0,6.09,.057,6.12,stone);
      for(let i=0;i<10;i++)g.box(0,.018,i*.612-3,5.8,.012,.05,0x96856e);
      for(const s of [-1,1])g.box(s*3.09,.021,0,.189,.122,6.12,0xc1ad8b);
    });
    g.box(427,2.389,85.701,22.67,.058,11.071,0xc7b88e);
    g.box(427,2.398,78.03,5.8,.043,4.053,stone);
    g.box(443.583,2.387,87,10.57,.057,3.726,0xb8ad8d);
    for(let i=0;i<8;i++)g.box(427,2.423,80.725+i*1.413,22.5,.012,.026,0x9c9278);
  }
  if(name==='gallery'){
    g.box(453.968,2.39,77.908,26.542,.052,3.461,0xcfb99b);
    for(let i=0;i<20;i++)g.box(441.24+i*1.34,2.42,77.908,.048,.015,3.45,0xb2997d);
    for(const x of [443,464])fence(g,[x-3.5,76.04],[x+3.5,76.04],5,courtHeight,.94,stone);
  }
  if(name==='tower'){
    g.box(455.55,2.393,86.657,13.437,.055,12.363,0xbfb28d);
    // Continuous coping along the outer limits gives a visible boundary.
    for(const x of [405,470]){
      g.place({x,y:1.8,z:73,pitch:-Math.atan(.2)},()=>g.box(0,-.624,0,.211,1.228,6.12,0x89745d));
      fence(g,[x,70],[x,76],4,courtHeight,.936,stone);
      fence(g,[x,76],[x,105],16,courtHeight,.936,stone);
      g.box(x,1.765,90.5,.218,1.29,29,0x89745d);
    }
    g.box(437.5,1.782,104.87,65,1.26,.251,0x89745d);
    for(let i=0;i<8;i++){
      g.place({x:409.49+i*8,y:2.399,z:105.18},()=>palace.curtainWall(g));
    }
  }
}

export function createGarden(reach,lib,firstId){
  const before=lib.stats(),inventory={},sectors={},ticks=[],templates=new Map(),blocks=[];
  let serial=0,semi=0;
  function pose(key,make){
    if(!templates.has(key)){
      const g=carving();
      make(g);
      templates.set(key,g.finish());
    }
    return templates.get(key);
  }
  function sector(name,support,build){
    const entry=['transfer','threshold','meadow'].includes(name);
    const root=lib.group('R5 · '+name,reach.cells[entry?1:2].group);
    const actors=[],fixed=[],groups=new Map(),shadows=[];
    function block(id,x,z,w,d,yaw=0){
      blocks.push({id:'r5-'+name+'-'+id,x,z,yaw,halfWidth:w/2,halfDepth:d/2,minY:1,maxY:22});
    }
    function item(key,x,z,yaw=0,w=0,d=0,scale=1,y=support(x,z)){
      const row={x,y,z,yaw,scale,key};
      if(w&&d)block(key,x,z,w,d,yaw);
      inventory[key]=(inventory[key]??0)+1;
      if(repeat.has(key)){
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(row);
      }else fixed.push(row);
    }
    function actor(look,x,z,yaw,h=1,turn=false,y){
      const id=firstId+serial++;
      const row={look,x,z,yaw,y:y??support(x,z),scale:[h*(.938+.038*(id%4)),h,h],
        tint:dyes[id%dyes.length],kind:turn?'semi':'static',role:name,region:'R5',id};
      actors.push(row);
      if(turn)semi++;
      if(y!==undefined&&!(name==='outlook'&&z<31))return;
      const load=look==='porter'||look==='boxes',sit=['sitter','music','bench'].includes(look);
      block(look,x,z,h*(load||sit?.88:.619),h*(load?2.28:sit?.92:.642),yaw);
      if(y===undefined)shadows.push({...row,support});
    }
    function gate(x,z,yaw){
      item('portal',x,z,yaw);
      for(const s of [-1,1])block('gate-side',x+s*3.028,z,2.33,3.429);
    }
    function arcade(x,z,yaw){
      item('arcade',x,z,yaw);
      for(const s of [-1,1])for(let i=-2;i<=2;i++)
        block('post',x+(yaw?1.528*s:3*i),z+(yaw?3*i:1.528*s),.44,.44);
    }
    build({actor,item,block,gate,arcade});
    if(name==='meadow'){
      ticks.push(createDeer(lib,root));
      for(const [x,z,yaw] of [...herd,...browsers])shadows.push({x,z,yaw,width:.77,depth:1.669,support});
    }
    if(name==='gallery')for(const x of [443,464])block('stone-rail',x,76.04,7.118,.144);
    const spans=[],heads=new Map();
    const mesh=lib.fixed(root,'r5-static-'+name,g=>{
      details(g,name);
      for(const row of fixed)g.stamp(pose(row.key,models[row.key]),row);
      for(const [key,part] of actorParts(actors)){
        if(key.endsWith('-semi')){heads.set(key,part);continue;}
        for(const row of part.rows)spans.push({...g.stamp(pose(key,part.build),row),row});
      }
    });
    mesh.userData.gardenSpans=spans;
    pack(mesh.geometry);
    if(heads.size)ticks.push(dressActors(lib,root,actors,heads));
    for(const [key,rows] of groups){
      const scenery=lib.instances(root,'r5-'+key,models[key],rows);
      scenery.userData.worldBatch=true;
    }
    if(shadows.length)lib.contacts(root,'r5-shadows-'+name,.035,shadows);
    sectors[name]={people:actors.length,batches:root.children.length};
  }
  gardenLayout(sector);
  for(const geo of templates.values())geo.dispose();
  reach.footprints.push(...blocks);
  const state={dynamic:0,semi,static:serial-semi,inventory,sectors,
    animals:{fixed:herd.length,graze:browsers.length,walk:1,birds:6},blocks:blocks.length,
    ...Object.fromEntries(Object.entries(lib.stats()).map(([k,v])=>[k,v-before[k]]))};
  return {state,update(time){
    if(reach.cells[1].group.visible||reach.cells[2].group.visible)for(const tick of ticks)tick(time);
  }};
}
