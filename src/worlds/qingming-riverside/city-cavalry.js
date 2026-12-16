// Six mounts use the existing village instance library and world clock.
// The two files are half a circuit apart on the east side of the field.
import {DynamicDrawUsage,Matrix4,Sphere,Vector3} from 'three';
import {PLAYER} from '../../player-config.js';
import {actorParts} from './village-actors.js';
import {gold,ink,sides} from './city-craft.js';

const cx=80,cz=-66.5,radius=3,straight=6,half=straight+Math.PI*radius;
const lap=2*half,speed=1.65,stride=lap/18,clay=0x935538;
export const cavalryPeriod=lap/speed;

// Distance along a straight, a tangent half circle and their point reflection.
// Store the tangent directly so there is no heading wrap to interpolate.
function track(p,distance){
  const d=(distance%lap+lap)%lap,sign=d<half?1:-1,u=d%half;
  const angle=Math.max(0,u-straight)/radius;
  p.sin=sign*Math.sin(angle);
  p.cos=-sign*Math.cos(angle);
  p.x=cx+radius*p.cos;
  p.z=cz+sign*(straight/2-Math.min(u,straight))-radius*p.sin;
}

function position(file,distance){
  for(let i=0;i<file.length;i++){
    const d=distance+(i<3?0:half)+7-4.1*(i%3);
    track(file[i],d);
    file[i].distance=d;
  }
}

function intersects(file,x,z,r){
  for(const p of file){
    const dx=x-p.x,dz=z-p.z;
    const across=Math.max(0,Math.abs(dx*p.cos-dz*p.sin)-.52);
    const along=Math.max(0,Math.abs(dx*p.sin+dz*p.cos-.16)-1.43);
    if(across*across+along*along<r*r)return true;
  }
  return false;
}

// Preserve the original clay coat, saddle, mane and fittings. The source
// model was one rigid carving, so split it at the neck, tail and leg joints.
function trunk(g){
  g.lathe(0,0,0,[[.747,.2,.61],[1.064,.366,.911],[1.303,.32,.831],[1.405,.142,.682]],clay);
  g.oval(0,1.325,0,.395,.125,.425,0x9b2c20);
}
function neck(g){
  for(const s of sides){
    g.rod([s*.07,1.87,1.02],[s*.112,2.053,1.056],.048,clay,.018);
    g.oval(.143*s,1.755,1.128,.032,.042,.039,ink,5);
    g.rod([s*.12,1.47,1.344],[s*.241,1.16,.605],.022,gold);
  }
  g.rod([0,1.159,.555],[0,1.796,.986],.314,clay,.176);
  g.rod([0,1.834,.997],[0,1.451,1.406],.191,clay,.121);
  g.oval(0,1.457,1.4,.128,.096,.137,ink);
  g.rod([0,1.824,.908],[0,1.326,.327],.132,ink,.096);
}

export function createCavalry(root,lib,riders){
  const count=riders.length,batches=[],seats=riders.map(()=>[]);
  function moving(mesh){
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    // Cover both turns, heads and tails for the entire lap, including mirrors.
    mesh.boundingSphere=new Sphere(new Vector3(cx,2.45,cz),8.65);
    batches.push(mesh);
    return mesh;
  }
  function part(name,build,n=count){
    return moving(lib.instances(root,'city-horse-'+name,build,Array(n).fill({x:0,y:0,z:0})));
  }
  const body=part('body',trunk),head=part('neck',neck);
  const tail=part('tail',g=>g.rod([0,0,0],[-.118,-.885,-.279],.078,ink,.112));
  const upper=part('upper',g=>g.rod([0,0,0],[0,-1,0],.153,clay,.068),4*count);
  const lower=part('lower',g=>g.rod([0,0,0],[0,-1,0],.069,ink,.047),4*count);
  const hooves=part('hoof',g=>g.box(0,.056,0,.137,.112,.174,ink),4*count);
  const shadow=moving(lib.contacts(root,'city-horse-wash',.034,[{x:0,z:0,width:.923,depth:3}],count));
  for(const [key,{build,rows}] of actorParts(riders)){
    const mesh=moving(lib.instances(root,'city-mounted-'+key,build,rows));
    mesh.userData.cityActors=rows;
    rows.forEach(({id},index)=>{
      const local=new Matrix4();
      mesh.getMatrixAt(index,local);
      seats[id-riders[0].id].push({mesh,index,local});
    });
  }

  const base=new Matrix4(),saddle=new Matrix4(),local=new Matrix4(),matrix=new Matrix4();
  const hip=new Vector3(),knee=new Vector3(),ankle=new Vector3(),foot={};
  // A rod points down local Y. Rotate its basis to the joint line and
  // stretch only its length. No per-frame geometry or skeleton allocation.
  const right=new Vector3(),up=new Vector3(),forward=new Vector3();
  function joint(mesh,i,a,b,p){
    up.subVectors(a,b);
    right.set(p.cos,0,-p.sin);
    forward.crossVectors(right,up).normalize();
    right.crossVectors(up,forward).normalize();
    mesh.setMatrixAt(i,matrix.makeBasis(right,up,forward).setPosition(a));
  }
  function leg(i,p,side,front,phase,rise){
    // Four-beat walk. A hoof stays on one world-space print for 60% of
    // the stride, including on bends. Ease forward and lift on recovery.
    const t=phase%1,swing=Math.max(0,(t-.6)/.4);
    const ease=swing*swing*(3-2*swing),lift=.145*Math.sin(Math.PI*swing)**2;
    track(foot,p.distance+stride*(.3-t+ease));
    const x=side*.198,z=front*.585;
    const fx=foot.x+x*foot.cos+z*foot.sin,fz=foot.z-x*foot.sin+z*foot.cos;
    hooves.setMatrixAt(i,matrix.makeRotationY(Math.atan2(foot.sin,foot.cos)).setPosition(fx,1.21+lift,fz));
    hip.set(p.x+x*p.cos+z*p.sin,2.21+rise,p.z-x*p.sin+z*p.cos);
    ankle.set(fx,1.309+lift,fz);
    // Bend the fore knee forward and the hind hock back in the swing.
    const bend=front*(.045+lift*1.12);
    knee.lerpVectors(hip,ankle,.56);
    knee.x+=bend*p.sin;
    knee.z+=bend*p.cos;
    joint(upper,i,hip,knee,p);
    joint(lower,i,knee,ankle,p);
  }
  function pose(p,i){
    const phase=p.distance/stride+i*.37+1,beat=phase*2*Math.PI;
    const rise=.023*Math.sin(beat*2);
    base.makeRotationY(Math.atan2(p.sin,p.cos)).setPosition(p.x,1.2,p.z);
    shadow.setMatrixAt(i,base);
    saddle.copy(base).setPosition(p.x,1.2+rise,p.z);
    body.setMatrixAt(i,saddle);
    for(const seat of seats[i])seat.mesh.setMatrixAt(seat.index,matrix.multiplyMatrices(saddle,seat.local));
    const nod=.059*Math.sin(beat*2-.85);
    local.makeRotationX(nod).setPosition(0,1.16*(1-Math.cos(nod))+.555*Math.sin(nod),
      .555*(1-Math.cos(nod))-1.16*Math.sin(nod));
    head.setMatrixAt(i,matrix.multiplyMatrices(saddle,local));
    local.makeRotationZ(.145*Math.sin(beat-.7)).setPosition(0,1.245,-.827);
    tail.setMatrixAt(i,matrix.multiplyMatrices(saddle,local));
    leg(i*4,p,-1,-1,phase,rise);
    leg(i*4+1,p,-1,1,phase+.75,rise);
    leg(i*4+2,p,1,-1,phase+.5,rise);
    leg(i*4+3,p,1,1,phase+.25,rise);
  }

  let file=riders.map(()=>({})),next=riders.map(()=>({})),last,delay=0;
  const obstacle={id:'city-riders-circuit',x:cx,z:cz,halfWidth:4,halfDepth:7.1,yaw:0,minY:1.2,maxY:3.8,
    overlapsPlayer:(x,z,r)=>intersects(file,x,z,r)};
  function update(time,player){
    if(time===last||!root.parent.visible)return;
    const dt=time-last;
    last=time;
    // An explicit review-clock seek should always produce the same pose.
    const advancing=dt>=0&&dt<=PLAYER.maxDelta+1e-6;
    if(!advancing)delay=0;
    position(next,(time-delay)*speed);
    if(player&&Math.abs(player.x-cx)<5&&Math.abs(player.z-cz)<8&&
        intersects(next,player.x,player.z,PLAYER.radius)){
      if(advancing)delay+=dt;
      return;
    }
    const previous=file;
    file=next;
    next=previous;
    file.forEach(pose);
    for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return {count,obstacle,update};
}
