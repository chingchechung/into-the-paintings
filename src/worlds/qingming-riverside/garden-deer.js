// Local +Z is forward. The two small groups leave most of the meadow open.
import {DynamicDrawUsage,Matrix4,Sphere,Vector3} from 'three';
import {ink,sides} from './city-craft.js';

const fur=0xb67644,cream=0xf4dcaf,dark=0x70432b,tau=2*Math.PI;
export const herd=[
  // x, z, yaw, relative size, neck angle, coat
  [379,45.4,.79,.96,.38],[380.63,46.13,-1.67,.58,.65],
  [382.11,44.19,2.14,.93,.12],
  [385.67,50.68,1.99,1.176,.23,'white'],
  [384.16,53.67,-.54,1.03,1.762],[382.76,55.26,1.51,.92,.48],
  [387.992,47.71,1.43,1.024,.32],
];
export const browsers=[[390.54,49.44,.18],[391.875,47.131,2.12]];
const radius=2.41,cx=389.93,cz=55.435,stride=tau*radius/16;

// A smooth, periodic distance clock with a rest before the next cycle.
export function deerPosition(time,out){
  const t=(time%40+40)%40,phase=Math.min(1,t/34);
  const a=tau*phase-Math.sin(tau*phase);
  out.x=cx+radius*Math.sin(a);
  out.z=cz+radius*Math.cos(a);
  out.yaw=Math.PI/2+a;
  out.distance=a*radius;
  return out;
}
function body(g,white=false){
  const c=white?0xe0cfab:fur;
  g.oval(0,.813,0,.225,.281,.648,c,9);
  g.oval(0,.888,-.39,.223,.245,.28,c,8);
  g.oval(0,.706,-.04,.186,.157,.457,cream,8);
  g.oval(0,.89,-.61,.119,.154,.09,cream,6);
  g.rod([0,.996,-.61],[0,.795,-.716],.079,c,.03);
  if(!white)for(const s of sides)for(let i=0;i<8;i++){
    const z=.366-i*.111;
    const offset=.209-.127*z*z;
    g.oval(s*offset,.908+.047*Math.sin(i*3.8),z,.022,.028,.032,cream,4);
  }
}
function neck(g,white=false){
  const c=white?0xe0cfab:fur;
  g.rod([0,0,0],[0,.473,.331],.183,c,.097,8);
  g.rod([0,-.045,.104],[0,.39,.393],.119,cream,.057);
  g.oval(0,.497,.368,.123,.148,.198,c);
  g.rod([0,.496,.46],[0,.376,.727],.115,c,.072,8);
  g.oval(0,.382,.728,.077,.057,.071,ink,7);
  for(const s of sides){
    g.oval(s*.107,.528,.455,.032,.028,.028,ink,6);
    g.rod([s*.067,.571,.32],[s*.235,.749,.247],.067,c,.028);
    g.rod([s*.076,.59,.347],[s*.216,.731,.284],.034,0xc98f78,.018);
    if(white){
      g.rod([s*.064,.599,.385],[s*.239,.923,.194],.031,dark,.022);
      g.rod([s*.208,.861,.23],[s*.25,1.021,.388],.024,dark,.012);
      g.rod([s*.224,.899,.212],[s*.39,.998,.155],.024,dark,.012);
      g.rod([s*.127,.716,.327],[s*.146,.849,.478],.027,dark,.009);
    }
  }
}
export function fixedHerd(g){
  for(const [x,z,yaw,scale,pitch,coat] of herd)g.place({x,y:1.2,z,yaw,scale},()=>{
    body(g,!!coat);
    g.place({y:.874,z:.369,pitch},()=>neck(g,!!coat));
    for(const s of sides)for(const k of sides){
      const c=coat?cream:fur;
      const knee=[s*.116,.428,k*.382-k*.057];
      const ankle=[s*.117,.078,k*.371+s*.082];
      g.rod([s*.112,.825,k*.366],knee,.081,c,.048,6);
      g.rod(knee,ankle,.046,c,.027,5);
      g.oval(ankle[0],.051,ankle[2]+.019,.057,.052,.084,ink,5);
    }
  });
}

export function createDeer(lib,root){
  const meshes=[];
  function part(key,build,count){
    const mesh=lib.instances(root,'r5-deer-'+key,build,Array(count).fill({x:0,y:0,z:0}));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.boundingSphere=new Sphere(new Vector3(390,2,52),7.66);
    meshes.push(mesh);
    return mesh;
  }
  const bodies=part('body',body,3),heads=part('neck',neck,3);
  const top=part('thigh',g=>g.rod([0,0,0],[0,-1,0],.082,fur,.046,6),12);
  const shin=part('leg',g=>g.rod([0,0,0],[0,-1,0],.045,fur,.028,5),12);
  const feet=part('hoof',g=>g.oval(0,.045,.02,.053,.046,.078,ink,5),12);
  const base=new Matrix4(),local=new Matrix4(),m=new Matrix4();
  const pos={},print={};
  const joint=(mesh,index,x,y,z,toX,toY,toZ,yaw)=>{
    const dx=toX-x,dy=toY-y,dz=toZ-z;
    m.makeRotationY(yaw).setPosition(x,y,z);
    // Fit local -Y between the endpoints. Feet keep their stance print.
    m.elements[4]=-dx;m.elements[5]=-dy;m.elements[6]=-dz;
    mesh.setMatrixAt(index,m);
  };
  function pose(i,x,z,yaw,time,travel=0){
    const a=tau*travel/stride,walk=i===2;
    const rise=walk?.014*Math.sin(2*a):0;
    base.makeRotationY(yaw).setPosition(x,1.2+rise,z);
    const stance=walk?Math.min(1,travel*2,(tau*radius-travel)*2):0;
    if(walk||!initialized)bodies.setMatrixAt(i,base);
    const drink=walk?.21+.12*Math.sin(time*1.9):.251+1.518*(.5+.5*Math.sin(time*.621+i*2.57));
    local.makeRotationY(.23*Math.sin(time*.911+2*i)).multiply(m.makeRotationX(drink));
    local.setPosition(0,.874,.369);
    heads.setMatrixAt(i,m.multiplyMatrices(base,local));
    if(!walk&&initialized)return;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(let j=0;j<4;j++){
      const side=j%2?1:-1,front=j<2?1:-1,u=side*.121,v=front*.361;
      const index=i*4+j;
      const t=(travel/stride+j*.25)%1,swing=Math.max(0,(t-.62)/.38);
      const step=walk?stance*stride*(.31-t+swing*swing*(3-2*swing)):0;
      const lift=walk?.109*stance*Math.sin(swing*Math.PI)**2:0;
      const beta=yaw+step/radius;
      if(walk){
        print.x=cx-radius*Math.cos(beta);
        print.z=cz+radius*Math.sin(beta);
      }else{print.x=x;print.z=z;}
      const fx=print.x+u*Math.cos(beta)+v*Math.sin(beta),fz=print.z-u*Math.sin(beta)+v*Math.cos(beta);
      const hx=x+u*c+v*s,hz=z-u*s+v*c;
      const kx=.5*(fx+hx)+front*(.053+lift)*s,kz=.5*(fz+hz)+front*(.053+lift)*c;
      joint(top,index,hx,1.999+rise,hz,kx,1.623+lift*.66,kz,yaw);
      joint(shin,index,kx,1.623+lift*.66,kz,fx,1.277+lift,fz,yaw);
      feet.setMatrixAt(index,m.makeRotationY(beta).setPosition(fx,1.2+lift,fz));
    }
  }
  let last,initialized=false;
  function update(time){
    if(last===time||!root.parent.visible)return;
    last=time;
    for(let i=0;i<2;i++){
      const p=browsers[i];
      pose(i,p[0],p[1],p[2],time);
    }
    deerPosition(time,pos);
    pose(2,pos.x,pos.z,pos.yaw,time,pos.distance);
    initialized=true;
    for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return update;
}
