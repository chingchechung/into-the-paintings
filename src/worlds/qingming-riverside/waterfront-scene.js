// One lifetime with the west-bank costume and prop library. Keep the
// ordinary building cells, bridge geometry and walking patches independent.
import {carving} from './village-craft.js';
import {actorParts,dressActors} from './village-actors.js';
import {pack} from './market-scene.js';
import {quayGoods} from './quay-goods.js';
import {timberHeight} from './handscroll-layout.js';
import * as buildings from './waterfront-buildings.js';
import * as craft from './waterfront-craft.js';
import {waterfrontLayout} from './waterfront-layout.js';

const bank=()=>1.2,span=(_,z)=>timberHeight(z);
const parts={...quayGoods,...buildings,...craft};
const instanced=new Set(['bankTree','bamboo','camel']);
const dyes=[0xf2dabe,0xe0eee5,0xfff3d9,0xf4e6e6,0xffffff,0xd4e0ee];

export function createWaterfront(reach,lib,firstId){
  const before=lib.stats(),cell=reach.cells.find(c=>c.id==='working-waterfront');
  const templates=new Map(),updates=[],inventory={},sectors={},footprints=[];
  let serial=0,semi=0;
  function shape(key,build){
    if(!templates.has(key)){
      const g=carving();
      build(g);
      templates.set(key,g.finish());
    }
    return templates.get(key);
  }
  function sector(name,layout){
    const root=lib.group('R4 · '+name,cell.group);
    const support=name==='deck'?span:bank;
    const people=[],items=[],marks=[],groups=new Map();
    function block(id,x,z,w,d,yaw=0){
      footprints.push({id:'r4-'+name+'-'+id,x,z,yaw,halfWidth:w/2,halfDepth:d/2,minY:1,maxY:10});
    }
    // Explicit Y marks a part on the water, steps or inside an enclosing
    // structure. Its support or building already excludes the player.
    function actor(look,x,z,yaw=0,h=1,moving=false,y){
      const id=firstId+serial++;
      const row={look,id,region:'R4',role:name,x,z,yaw,kind:moving?'semi':'static',
        scale:[h*(.94+.042*(id%4)),h,h],tint:dyes[id%dyes.length],
        y:y??support(x,z),support:y===undefined?support:null};
      people.push(row);
      if(moving)semi++;
      if(y!==undefined)return;
      const wide=['sackman','bench','sitter','diner'].includes(look);
      const load=['boxes','porter'].includes(look);
      block(look,x,z,(wide||load?.84:.62)*h,(load?2.32:wide?.92:.64)*h,yaw);
      marks.push(row);
    }
    function item(key,x,z,yaw=0,w=0,d=0,y,scale=1,tint=0xffffff){
      const row={key,x,z,yaw,y:y??support(x,z),scale,tint,width:w,depth:d,support:y===undefined?support:null};
      inventory[key]=(inventory[key]??0)+1;
      if(w&&d){
        block(key,x,z,w,d,yaw);
        if(w<3.4&&d<3.4)marks.push(row);
      }
      if(instanced.has(key)){
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(row);
      }else items.push(row);
    }
    layout({actor,item,block});
    const moving=new Map(),spans=[];
    if(people.length){
      const mesh=lib.fixed(root,'shore-people-'+name,g=>{
        for(const [key,part] of actorParts(people)){
          if(key.endsWith('-semi')){moving.set(key,part);continue;}
          const pose=shape(key,part.build);
          for(const row of part.rows){
            const range=g.stamp(pose,row,key.startsWith('head-')?null:row.support);
            spans.push({...range,row});
          }
        }
      });
      mesh.userData.waterfrontSpans=spans;
      pack(mesh.geometry);
      if(moving.size)updates.push(dressActors(lib,root,people,moving));
    }
    if(items.length){
      const mesh=lib.fixed(root,'shore-solids-'+name,g=>{
        for(const row of items)g.stamp(shape(row.key,parts[row.key]),row,row.support);
      });
      pack(mesh.geometry);
    }
    for(const [key,rows] of groups){
      const scenery=lib.instances(root,'shore-'+key,parts[key],rows);
      scenery.userData.worldBatch=true;
    }
    if(marks.length)lib.contacts(root,'shore-contact-'+name,.012,marks);
    for(const mesh of root.children){
      const bound=mesh.isInstancedMesh?mesh:mesh.geometry;
      bound.computeBoundingBox();
      if(bound.boundingBox.min.z>14.5)mesh.userData.bankSide=1;
      if(bound.boundingBox.max.z< -14.5)mesh.userData.bankSide=-1;
    }
    sectors[name]={people:people.length,batches:root.children.length};
  }
  waterfrontLayout(sector);
  for(const g of templates.values())g.dispose();
  reach.footprints.push(...footprints);
  const stats=lib.stats();
  const state={static:serial-semi,semi,dynamic:0,inventory,sectors,
    ...Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v-before[k]]))};
  return {state,update(time){
    if(cell.group.visible)for(const tick of updates)tick(time);
  }};
}
