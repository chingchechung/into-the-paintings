import { dressActors } from './village-actors.js';
import { vergeClump } from './village-craft.js';
import { quayGoods } from './quay-goods.js';
import { fitVessel, raft, rigging, towRope } from './river-moorings.js';
import { riverCraft, riversideLayout } from './riverside-layout.js';

// Partial timber frame on masonry, after the silhouette beside the channel
// on 06. Its use is uncertain. No access to the stepped scenic base.
function trestle(g){
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    g.box((j-2.5)*.868,.231+i*.445,0,.862,.442,3.206+.041*Math.sin(i+j),[0x9e907b,0x938572,0xa39881][(i+j)%3]);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])g.rod([1.686*s,1.74,1.181*t],[1.686*s,4.945,1.181*t],.115,0x735135);
    g.box(0,4.883,1.183*s,3.772,.132,.129,0x503d32);
    g.rod([1.727*s,4.922,-1.205],[1.727*s,5.983,0],.084,0x594533);
    g.rod([1.727*s,4.922,1.205],[1.727*s,5.983,0],.084,0x594533);
    g.rod([2.534*s,0,2.125],[1.694*s,4.992,1.149],.091,0x735135);
    g.box(1.671*s,3.286,0,.092,2.95,2.331,0xad8a5a);
    for(let i=0;i<5;i++){
      g.box(0,5.922-i*.276,s*(.166+i*.341),4.369,.281,.465,i%2?0x756a55:0x867553);
      g.box(s*(.691+i*.177),3.172,1.13,.164,2.845,.097,i%2?0xad895c:0xc39e65);
    }
  }
  for(let i=0;i<5;i++)g.box(0,.166+i*.334,2.113-i*.134,1.435,.334,.263,0xa09889);
  g.box(0,5.991,0,4.446,.213,.322,0x685d4c);
}

// Small objects are kept in local batches, with separate bounds on both
// banks. Repeated silhouette recipes share the village geometry cache.
const repeat=new Set(['sack','bound','reeds','cartload','barrels','hoop','fruit','jar','basket','wares','loads','rope']);
// Only the nearest 26–30 m of frontage share an instance group. Never
// combine the far towpath with its near-bank freight just because X agrees.
const segments=['stores','landing','raft','berth','tow'];
function sector({x,z}){
  if(z< -2)return 'tow';
  if(x< -119)return 'stores';
  if(x< -103)return 'landing';
  if(x< -84)return 'raft';
  return 'berth';
}
function bankside(g,zone){
  // 04 → 05. Follow the willows toward the stacked reeds, leaving the
  // loading apron and the step from the theatre loop open.
  if(zone==='stores'){
    for(const [x,z,length,h] of [
      [-151.35,19.83,2.6,.57],[-147.74,20.12,1.56,.43],[-143.7,16.31,2.12,.66],
      [-150.4,28.5,1.96,.42],[-147.8,29.15,2.32,.63],[-144.7,28.35,1.28,.38],
    ])g.place({y:1.2},bed=>vergeClump(bed,x,z,length,h,true));
  }
  const clumps={
    stores:[[-147.4,17],[-143,18.3],[-141,30.68],[-129,30.55],[-138,14.04]],
    landing:[[-123,14.1],[-109,29.25],[-107,20.79]],
    tow:[[-117,-19.86],[-122.6,-19.2],[-111,-19.8],[-129.74,-16.51]],
    raft:[[-102.38,16.288],[-96,29.07],[-90.67,30.81],[-87.31,17.13]],
    berth:[[-77.79,15],[-69.82,15.116],[-64.55,27.42],[-56.6,17.32]],
  };
  for(const [x,z] of clumps[zone]){
    for(let i=-3;i<=3;i++){
      const h=.338+.27*Math.sin(x+i*2)**2;
      const a=x+i*.268,b=z+.21*Math.sin(i*17);
      g.oval(a,1.312,b,.457,h*.569,.318,i%2?0x75814b:0x929959,5);
      for(const s of [-1,1])g.rod([a,1.22,b],[a+s*.156,1.2+h,b-.089],.052,0x809253,.005,3);
    }
  }
  // Low work surfaces and poles at the margin of the stop, separate
  // from the moving shoulder. Existing cargo blocks remain collision owners.
  if(zone==='landing'){
    for(const [x,z] of [[-119.5,17.1],[-117.9,15.45],[-120.1,15.1],[-106.8,15.7],[-106.5,18.4]]){
      for(const offset of [-.487,.487])g.box(x+offset,1.599,z-.08*offset,.05,.815,.909,0x71523b,.08);
    }
  }
}

export function createRiversideScene(cells,footprints,lib,firstId){
  const initial=lib.stats(),updates=[];
  const {actors,items}=riversideLayout(firstId);
  for(const a of actors){
    if(a.y!==1.2)continue; // deck or booth already carries the collision
    const base={id:'bank-'+a.zone+'-'+a.id,x:a.x,z:a.z,minY:1.2,maxY:3.1};
    if(a.look==='porter'){
      footprints.push({...base,yaw:a.yaw,halfWidth:.365,halfDepth:1.126*a.scale[2]});
    }else{
      const radius=['sitter','bench','crate','sackman','pull','pullBlue'].includes(a.look)?.405:.311;
      footprints.push({...base,radius});
    }
  }
  for(const p of items){
    if(!p.width)continue;
    footprints.push({id:'bank-'+p.key,x:p.x,z:p.z,yaw:p.yaw,halfWidth:p.width/2,halfDepth:p.depth/2,minY:1.2,maxY:3});
  }
  for(const zone of segments){
    const cell=cells[['stores','landing','tow'].includes(zone)?2:3];
    const root=lib.group('R2a · '+zone,cell.group);
    const people=actors.filter(a=>sector(a)===zone),goods=items.filter(p=>sector(p)===zone);
    const unshared=goods.filter(p=>!repeat.has(p.key));
    lib.fixed(root,'equipment-'+zone,g=>{
      bankside(g,zone);
      for(const p of unshared)g.place(p,p.key==='trestle'?trestle:quayGoods[p.key]);
    });
    const repeated=goods.filter(p=>repeat.has(p.key));
    for(const key of new Set(repeated.map(p=>p.key))){
      lib.instances(root,key,quayGoods[key],repeated.filter(p=>p.key===key));
    }
    const contacts=[...people.filter(a=>a.y===1.2),...goods.filter(p=>p.width)];
    if(contacts.length)lib.contacts(root,'feet-'+zone,1.235,contacts);
    updates.push({root,animate:dressActors(lib,root,people)});
  }
  // The mirror ray crosses Y=0 between the eye and the object. If both
  // are inland on the same bank it cannot hit the 26 m river. Leave a
  // margin for disturbed UVs and head motion. Deck/mixed groups stay live.
  for(const {root} of updates)root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const shape=mesh.isInstancedMesh?mesh:mesh.geometry;
    shape.computeBoundingBox();
    const {min,max}=shape.boundingBox;
    if(min.z>14.5)mesh.userData.bankSide=1;
    if(max.z< -14.5)mesh.userData.bankSide=-1;
  });
  // Splitting hulls from the shore prevents a distant fitting from
  // admitting an entire waterfront into either camera's frustum.
  const landing=cells[2].group,bank=cells[3].group;
  for(let i=0;i<riverCraft.length;i++)lib.fixed(i<2?landing:bank,'mooring-'+i,g=>fitVessel(g,i));
  lib.fixed(landing,'lifting-line',rigging);
  lib.fixed(landing,'tow-line',towRope);
  lib.fixed(bank,'sheltered-raft',raft);
  const stats=lib.stats();
  const delta=Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v-initial[k]]));
  const state={...delta,semi:actors.filter(a=>a.kind==='semi').length,static:actors.filter(a=>a.kind==='static').length,
    items:items.length,sharedTotals:stats};
  return {
    state:()=>state,
    update(time){
      for(const {root,animate} of updates)if(root.parent.visible)animate(time);
    },
  };
}
