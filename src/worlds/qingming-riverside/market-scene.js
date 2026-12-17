import {BufferAttribute} from 'three';
import {actorParts,dressActors} from './village-actors.js';
import {carving} from './village-craft.js';
import {deckHeight} from './bridge-prototype.js';
import {groundY} from './landscape-prototype.js';
import {marketLayout,marketDensity} from './market-layout.js';
import {display,marketGoods,vesselStock} from './market-goods.js';

const onBoat=z=>z==='cargo'||z==='skiff';
const deck=(_,z)=>deckHeight(z);
const pier=()=>1.2;

// Same paving lift as bankPath. Existing dock planks are flush at 1.2.
function bank(x,z){
  const d=Math.abs(z);
  const raised=Math.abs(x)>4.3?(d>=17.5&&d<=23.5?.04:0):d>=21&&d<=23.5?.016*(d-21):0;
  return groundY(x,z)+raised;
}
export function marketSupport(zone){
  if(zone==='bridge')return deck;
  if(!onBoat(zone))return bank;
  // Interpolate the same 17 stations as the original hull's deck strip.
  const large=zone==='cargo',half=large?6.9:3.15;
  function level(i){
    const t=i/8;
    return (.47+.43*Math.abs(t)**3+.12*Math.max(0,t)**2)*(large?1:.75)-.055;
  }
  return x=>{
    const u=x/half*8,i=Math.floor(u);
    return level(i)+(level(i+1)-level(i))*(u-i);
  };
}

function obstacles(actors,items){
  const out=[];
  for(const p of [...actors,...items]){
    if(onBoat(p.zone))continue;
    const {x,y,z,yaw,look}=p;
    const base={id:'market-'+(look?look+'-'+p.serial:p.key),x,z,yaw,minY:y-.3,maxY:y+2.1};
    if(!look){
      out.push({...base,halfWidth:p.width/2,halfDepth:p.depth/2});
      if(p.key==='awning')for(const a of [-1,1])for(const b of [-1,1]){
        out.push({...base,id:'market-shade-post',radius:.05,
          x:x+a*1.708*Math.cos(yaw)+b*.875*Math.sin(yaw),
          z:z+b*.875*Math.cos(yaw)-a*1.708*Math.sin(yaw)});
      }
    }else if(look==='boxes'||look==='porter'){
      out.push({...base,halfWidth:.414*p.scale[0],halfDepth:1.11*p.scale[2]});
    }else{
      const seated=['bench','sitter','diner'].includes(look);
      out.push({...base,radius:p.scale[1]*(seated?.392:look==='sackman'?.39:.305)});
    }
  }
  return out;
}

// Preserve vertex positions and the full village costume silhouettes. Only
// pack normalized normals and dyes in large, immutable market batches.
export function pack(geo){
  for(const [key,scale,Stream] of [['normal',127,Int8Array],['color',255,Uint8Array]]){
    const values=geo.attributes[key].array;
    const packed=new Stream(values.length);
    for(let i=0;i<values.length;i++)packed[i]=Math.round(values[i]*scale);
    geo.setAttribute(key,new BufferAttribute(packed,3,true));
  }
}

export function createMarketScene({cell,library,boats,bridge,architecture,density=marketDensity,firstId}){
  const before=library.stats(),templates=new Map(),updates=[];
  const {actors,items}=marketLayout(density,firstId);
  const counters=[];
  // Read the actual, staggered stall anchors. Keep the pre-existing vessels
  // along the front edge of every counter and fill only the rear strip.
  for(const [zone,host] of [['bridge',bridge],['shops',architecture]]){
    for(const top of host.footprints.filter(p=>p.id==='counter-top')){
      const {yaw,z,x}=top;
      const height=typeof top.maxY==='function'?top.maxY:()=>top.maxY;
      counters.push({zone,yaw,x:x-.219*Math.cos(yaw),z:z+.219*Math.sin(yaw),height});
    }
  }
  const sectors=new Map();
  for(const p of [...actors,...items,...counters]){
    const vessel=onBoat(p.zone);
    const surface=p.height||marketSupport(p.zone);
    const support=!vessel&&Math.abs(p.z)<13&&p.zone!=='bridge'?pier:surface;
    p.y=support(p.x,p.z);
    p.support=support;
    const key=vessel?p.zone:p.zone==='bridge'?'span'+Math.floor((p.z+21)/10.5):
      (p.z>0?'near':'far')+Math.floor((p.x+53)/17)+(Math.abs(p.z)<16?'edge':'lane');
    if(!sectors.has(key))sectors.set(key,{people:[],goods:[],tops:[]});
    const group=sectors.get(key);
    (p.look?group.people:p.key?group.goods:group.tops).push(p);
  }
  const footprints=obstacles(actors,items);
  function template(key,build){
    if(!templates.has(key)){
      const g=carving();
      build(g);
      templates.set(key,g.finish());
    }
    return templates.get(key);
  }
  for(const [key,{people,goods,tops}] of sectors){
    const vessel=onBoat(key);
    const parent=vessel?boats[key==='cargo'?0:1]:cell.group;
    const root=library.group('R2b · '+key,parent);
    const parts=actorParts(people),spans=[],moving=new Map();
    // Repeated static poses are stamped from shared indexed templates.
    // The only per-frame matrices belong to the moving heads.
    if(people.length){
      const mesh=library.fixed(root,'market-people-'+key,g=>{
        for(const [name,part] of parts){
          if(name.endsWith('-semi')){moving.set(name,part);continue;}
          const shape=template(name,part.build);
          for(const row of part.rows){
            const span=g.stamp(shape,row,name.startsWith('head-')?null:row.support);
            spans.push({...span,row:{id:row.id,kind:row.kind,role:row.role,region:row.region}});
          }
        }
      });
      mesh.userData.marketSpans=spans;
      pack(mesh.geometry);
      if(moving.size)updates.push(dressActors(library,root,people,moving));
    }
    if(goods.length||tops.length||vessel){
      const mesh=library.fixed(root,'market-goods-'+key,g=>{
        for(const p of goods){
          g.stamp(template(p.key,marketGoods[p.key]),p,p.support);
          if(p.key==='skid'){
            for(const a of [-1,1])for(const b of [-1,1]){
              g.place({x:p.x+.479*a,y:p.y+.143,z:p.z+.25*b,yaw:p.yaw+b*.05,scale:.91},marketGoods.sack);
            }
          }
        }
        for(const p of tops){
          const variant=counters.indexOf(p)%5;
          g.stamp(template('display'+variant,t=>display(t,variant)),p,p.support);
        }
        if(vessel)vesselStock(g,key==='cargo');
      });
      pack(mesh.geometry);
    }
    if(!vessel&&people.length+goods.length){
      // Contact marks follow the entire incline, including the two ramps.
      library.contacts(root,'market-shadow-'+key,.009,[...people,...goods]);
    }
    for(const mesh of root.children){
      if(vessel){mesh.layers.enable(2);continue;}
      const shape=mesh.isInstancedMesh?mesh:mesh.geometry;
      shape.computeBoundingBox();
      const {min,max}=shape.boundingBox;
      if(min.z>14.5)mesh.userData.bankSide=1;
      if(max.z< -14.5)mesh.userData.bankSide=-1;
    }
  }
  for(const t of templates.values())t.dispose();
  const totals=library.stats();
  const state={density,sectors:sectors.size,items:items.length,counters:counters.length,templates:templates.size,
    static:actors.filter(p=>p.kind==='static').length,semi:actors.filter(p=>p.kind==='semi').length,
    ...Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,v-before[k]]))};
  return {footprints,state:()=>state,update(time){
    if(cell.group.visible)for(const update of updates)update(time);
  }};
}
