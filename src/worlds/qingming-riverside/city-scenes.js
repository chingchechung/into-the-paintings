// Authored metre placements drive coverage, collision and two shared
// materials. R3 shares the western library's lifetime and disposal.
import {carving} from './village-craft.js';
import {actorParts} from './village-actors.js';
import {villageProps} from './village-props.js';
import {pack} from './market-scene.js';
import {marketGoods} from './market-goods.js';
import {commerce} from './city-street.js';
import {estate} from './city-estate.js';
import {createCavalry} from './city-cavalry.js';
import {field} from './city-field.js';

export function createCityScenes(reach,lib,firstId){
  const before=lib.stats(),templates=new Map(),sectors={},counts={};
  let total=0,items=0,mounted;
  function shape(key,build){
    if(!templates.has(key)){
      const t=carving();
      build(t);
      templates.set(key,t.finish());
    }
    return templates.get(key);
  }
  function sector(name,at,build){
    const parent=reach.cells.find(c=>Math.abs(c.centerX-at)<=37.5);
    const root=lib.group('R3 · '+name,parent.group);
    const people=[],marks=[],solids=[],sets=new Map();
    function block(id,x,z,w,d,yaw=0){
      reach.footprints.push({id:'city-'+name+'-'+id,x,z,halfWidth:w/2,halfDepth:d/2,yaw,minY:1,maxY:10});
    }
    function figure(look,x,z,yaw,h,lift,kind){
      const id=firstId+total++;
      counts[name]=(counts[name]??0)+1;
      return {look,x,y:lift,z,yaw,id,region:'R3',role:name,kind,
        scale:[h*(.95+.04*(id%4)),h,h],tint:[0xfff5e7,0xdceaf5,0xf1dec3,0xffffff,0xede3cf][id%5]};
    }
    function cavalry(){
      // Reserve the six original IDs in place, including their costume tints.
      const riders=Array.from({length:6},(_,i)=>figure(i%3?'herder':'rider',0,0,0,.93,.974,'dynamic'));
      mounted=createCavalry(root,lib,riders);
      reach.footprints.push(mounted.obstacle);
      items+=riders.length;
    }
    function person(look,x,z,yaw=0,h=1,lift=0,pose){
      const row=figure(look,x,z,yaw,h,1.2+lift,'static');
      if(pose){
        if(!sets.has(look))sets.set(look,{pose,rows:[]});
        sets.get(look).rows.push(row);
      }else people.push(row);
      if(lift<.08){
        marks.push({...row,support:()=>row.y});
        const carry=['boxes','porter'].includes(look),sit=['bench','sitter','diner'].includes(look);
        block(look,x,z,(sit?.67:.55)*h,(carry?2.2:sit?.78:.5)*h,yaw);
      }
    }
    function item(key,x,z,w,d,yaw=0,build=marketGoods[key]??villageProps[key],lift=0){
      const p={x,y:1.2+lift,z,width:w,depth:d,yaw,support:()=>1.2+lift};
      solids.push(g=>g.stamp(shape('prop-'+key,build),p));
      if(w&&d){
        block(key,x,z,w,d,yaw);
        marks.push(p);
      }
      items++;
    }
    const decor=fn=>solids.push(g=>g.place({y:1.2},fn));
    build({block,person,item,decor,cavalry});
    if(solids.length)lib.fixed(root,'city-'+name,g=>solids.forEach(fn=>fn(g)));
    if(people.length){
      const spans=[];
      const mesh=lib.fixed(root,'city-'+name+'-people',g=>{
        for(const [key,part] of actorParts(people)){
          const t=shape(key,part.build);
          for(const row of part.rows)spans.push({...g.stamp(t,row),row});
        }
      });
      mesh.userData.citySpans=spans;
    }
    for(const [key,{pose,rows}] of sets){
      lib.instances(root,'city-'+key,pose,rows).userData.cityActors=rows;
    }
    if(marks.length)lib.contacts(root,'city-'+name+'-contacts',.034,marks);
    for(const child of root.children){
      child.userData.bankSide=-1;
      // Leave vertex alpha on the contact marks and keep per-instance tints.
      if(!child.isInstancedMesh&&!child.material.transparent)pack(child.geometry);
    }
    sectors[name]={people:counts[name]??0,batches:root.children.length};
  }
  field(sector);
  commerce(sector);
  estate(sector);
  for(const t of templates.values())t.dispose();
  const stats=lib.stats();
  return {static:total-mounted.count,dynamic:mounted.count,semi:0,sectors,items,
    updateCavalry:mounted.update,templates:templates.size,
    ...Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v-before[k]]))};
}
