// Freestanding additions on existing ground. Local +Z is the public front.
import {wood,ink,green,stone,plaster,sides,post,roof,sheet} from './city-craft.js';

const clay=0x98513a,reed=0xc69d59,slate=0x586365,linen=0xf1dfae;
const tau=2*Math.PI;

// A curved gable with an exposed end frame. The slope is sampled at the
// tile seams, with dark verge caps, staggered grey ribs and a raised ridge.
function gable(g,w,h,d,rise,mat=false){
  const a=w/2+.38,b=d/2+.53;
  const y=t=>h+rise*(1-t)**1.45;
  for(const s of sides){
    const point=(t,z)=>[s*t*a,y(t),z];
    for(let i=0;i<4;i++){
      const u=i/4,v=u+.25;
      sheet(g,point(u,-b),point(v,-b),point(v,b),point(u,b),mat?reed:slate,ink);
      for(const end of sides){
        const z=end*d/2;
        sheet(g,point(u,z),point(v,z),[v*s*a,h-.04,z],[u*s*a,h-.04,z],plaster,plaster);
        g.rod(point(u,b*end),point(v,b*end),.094,ink,.094,6);
        g.rod(point(u,z+.032*end),point(v,z+.032*end),.069,wood,.069,5);
      }
      const n=Math.ceil(d/(mat?.69:.28));
      for(let j=1;j<n;j++){
        const z=b*(2*j/n-1);
        g.rod(point(u,z),point(v,z),.036,mat?0x856039:j%3?0x777d75:0x919385,.036,4);
      }
    }
    g.box(a*s,h-.04,0,.12,.16,2*b+.06,ink);
  }
  for(const end of sides)g.box(0,h-.07,end*(d/2+.052),w,.143,.135,wood);
  g.rod([0,h+rise, -b-.21],[0,h+rise,b+.21],.121,mat?wood:ink,.121,7);
  g.box(0,h+rise*.46,d/2+.056,.112,rise,.133,wood);
}

function screen(g,x,z,w,h){
  g.box(x,h/2,z,w,h,.145,wood);
  g.box(x,h*.593,z+.075,w-.16,h*.61,.061,0x645445);
  g.box(x,h*.586,z+.114,w-.27,h*.54,.036,0xe8d3a2);
  for(let i=-3;i<=3;i++)g.box(x+w*i*.104,h*.59,z+.152,.043,h*.595,.055,wood);
  for(const y of [.27,.39,.78,.88])g.box(x,y*h,z+.152,w-.15,.054,.06,wood);
  g.box(x,h*.15,z+.076,w-.26,h*.167,.051,0xa8794e);
}

// The aperture is open all the way through the wall. Build four corners
// around a circular reveal, then continue the plaster to the eaves.
function aperture(g,x,y,z,r,lattice){
  const ring=(i,depth,outer=false)=>{
    const c=Math.cos(tau*i/32),s=Math.sin(tau*i/32);
    const d=outer?(r+.045)/Math.max(Math.abs(c),Math.abs(s)):r;
    return [x+c*d,y+s*d,z+depth];
  };
  for(let i=0;i<32;i++){
    const a=ring(i,.12),b=ring(i+1,.12);
    sheet(g,a,b,ring(i+1,.12,true),ring(i,.12,true),plaster,plaster);
    sheet(g,a,b,ring(i+1,-.12),ring(i,-.12),stone,stone);
    g.rod(a,b,.048,ink,.048,6);
    if(lattice&&i%4===0)g.rod(a,ring(i+10,.12),.027,wood,.027,5);
  }
}

function roundFront(g,w,h,d,r,lattice){
  const a=r+.045,z=d/2,cy=h*.52;
  for(const s of sides)g.box((w/2+a)*s/2,h/2,z,w/2-a,h,.24,plaster);
  g.box(0,(cy-a)/2,z,2*a,cy-a,.24,plaster);
  g.box(0,(cy+a+h)/2,z,2*a,h-cy-a,.24,plaster);
  aperture(g,0,cy,z,r,lattice);
  g.box(0,.147,z,w,.294,.288,stone);
  for(const s of sides){
    g.box(s*w/2,h/2,0,.155,h,d,plaster);
    g.box(s*(w/2-.055),h/2,z+.13,.154,h,.159,wood);
  }
  g.box(0,h/2,-z,w,h,.2,plaster);
  // The approach sees the return wall before it sees the river opening.
  for(const s of sides){
    g.place({x:s*(w/2+.077),yaw:s*Math.PI/2},()=>screen(g,0,0,d*.61,h*.834));
    g.box(s*w/2,h/2,-z,.157,h,.244,wood);
    g.box(s*w/2,.138,0,.19,.276,d,stone);
  }
  g.place({z:-z-.107,yaw:Math.PI},()=>{
    for(const i of [-1,0,1])screen(g,i*w*.308,0,w*.301,h*.917);
  });
  gable(g,w,h,d,h*.35);
}

function blind(g,x,z,w,h,d){
  for(let i=0;i<8;i++){
    const v=i/8;
    g.box(x,h-.46*v,z+d*v,w,.071,d/7.7,i%2?0xc3985d:0xd5b379);
  }
  for(const s of sides){
    const u=x+s*(w/2-.114);
    g.rod([u,h+.03,z],[u,h-.444,z+d],.048,wood);
    g.rod([u,h-1.38,z],[u,h-.49,z+d*.92],.037,wood);
  }
  g.box(x,h-.477,z+d,w+.108,.105,.121,ink);
}

// Original relief motifs on separate hanging mounts. No exhibition pixels.
function scroll(g,x,y,w,h,i){
  const z=2.28;
  g.box(x,y+h/2,z,w,h,.075,[0xae9264,green,0x898a63,clay,0x6f8791][i]);
  g.box(x,y+h*.51,z+.047,w-.113,h*.819,.033,linen);
  for(const dy of [0,h])g.rod([x-w*.56,y+dy,z],[x+w*.56,y+dy,z],.047,ink);
  g.box(x+w*.275,y+h*.194,z+.067,.066,.089,.017,0xb73924);
  const point=(u,v)=>[x+w*u,y+h*v,z+.073];
  if(i%2===0){
    for(let n=0;n<3;n++){
      const v=.224+n*.093;
      const a=point(-.36,v-.04),b=point(-.16+n*.13,v+.19+.06*(i===2)),c=point(.36,v);
      sheet(g,a,b,c,point(.08,v-.027),[0x8e8058,0x68785b,0x59706a][n]);
    }
    g.oval(x-.186*w,y+h*.76,z+.075,w*.078,w*.078,.012,clay,8);
  }else{
    for(let n=0;n<5;n++){
      const v=.22+.111*n,u=.16*Math.sin(n*3+1);
      g.rod(point(0,.2),point(u,v+.15),.012,ink,.009,4);
      g.oval(x+u*w,y+h*(v+.15),z+.08,.069,.041,.013,n%2?clay:green,5);
    }
  }
}

export function pictureGable(g){
  const w=5.36,h=3.39,d=4.2;
  g.box(0,h/2,0,w,h,d,plaster);
  g.box(0,.139,0,w+.15,.278,d+.14,stone);
  for(const s of sides){
    g.box(s*2.603,h/2,2.143,.134,h,.12,wood);
    for(let i=-1;i<=1;i++)g.place({x:s*2.67,z:i*1.344,yaw:s*Math.PI/2},()=>screen(g,0,0,1.32,3.25));
  }
  gable(g,w,h,d,1.75);
  for(let i=0;i<5;i++){
    const dist=Math.abs(i-2);
    scroll(g,(i-2)*.942,.239+dist*.093,i===2?1.16:.79,3.736-dist*.694,i);
  }
  for(let i=-3;i<=3;i++){
    const x=i*.259;
    g.rod([x,.067,2.47],[x+.086,.067,3.42+.098*Math.cos(i)],.067,i%2?ink:0xaa723c);
  }
}

export function curios(g){
  roundFront(g,4.98,5.1,4.37,.835,true);
  for(let i=-1;i<=1;i++)screen(g,i*1.51,-1.92,1.48,4.8);
  blind(g,0,2.29,5.34,2.325,1.38);
  for(const s of sides)g.box(s*2.33,1.025,3.56,.1,2.05,.11,wood);
  g.box(0,.748,3.126,4.356,.159,.875,wood);
  for(const s of sides)g.box(s*1.942,.36,3.126,.174,.724,.6,ink);
  for(let i=-5;i<=5;i++){
    const x=i*.366,h=.29+.22*Math.cos(i*2.43);
    if(i===0||i===-3){
      for(let n=0;n<4;n++)g.box(x,.854+n*.071,3.13,.334,.054,.398,n%2?clay:ink,.028*n);
    }else{
      g.lathe(x,.833,3.13,[[0,.083],[h*.43,.157],[h*.8,.057],[h,.096]],i%3?0x618885:0xba753d,9);
      g.lathe(x,.84+h,3.13,[[0,.091],[.018,.094]],ink,8);
    }
  }
}

export function moonRoom(g){
  roundFront(g,4.72,3.55,3.43,1.18,false);
  for(let i=-1;i<=1;i++)screen(g,i*1.47,-1.49,1.44,3.39);
  for(const s of sides)g.box(1.745*s,1.672,.223,.113,3.344,.134,wood);
  g.box(0,2.96,.223,3.59,.29,.183,0x395966);
  g.box(-.654,.826,.059,1.15,.09,.686,wood);
  for(const s of sides)g.box(-.654+.441*s,.408,.059,.065,.816,.28,wood);
  g.lathe(-.693,.877,.05,[[0,.057],[.212,.101],[.27,.059]],green);
}

export function veranda(g){
  for(let i=-2;i<=2;i++)screen(g,i*1.507,-.487,1.502,3.056);
  g.box(0,1.5,-1.73,7.68,3,.181,plaster);
  for(const s of sides)g.box(s*3.74,1.493,-1.08,.15,2.99,1.33,wood);
  for(let i=-2;i<=2;i++)g.place({x:i*1.507,z:-1.832,yaw:Math.PI},()=>screen(g,0,0,1.493,2.856));
  for(let i=0;i<=5;i++){
    const x=-3.78+i*1.51;
    post(g,x,1.55,3.26,0,wood);
    if(i<5){
      for(const s of sides)g.rod([x,.478+s*.322,1.592],[x+1.51,.478-s*.322,1.592],.042,green,.042,5);
      for(const y of [.145,.837])g.box(x+.755,y,1.592,1.51,.083,.105,green);
    }
  }
  g.box(0,3.049,1.556,7.66,.263,.19,wood);
  roof(g,0,3.31,0,8.93,4.91,1.296,slate);
  for(const i of [-1,1])blind(g,i*2.27,1.57,2.955,2.968,.719);
}

export function teaShed(g){
  for(const s of sides)for(const z of [-1.49,1.43])post(g,2.49*s,z,3.16,0,wood);
  for(let i=-1;i<=1;i++)screen(g,i*1.624,-1.616,1.618,3.08);
  for(const i of [-2,2])g.box(i*1.229,.448,0,.151,.896,3.17,wood);
  g.box(0,3,1.457,5.23,.178,.224,wood);
  gable(g,5.07,3.124,3.24,1.238,true);
  blind(g,0,1.623,5.23,2.98,1.1);
  for(const s of sides)g.box(s*2.438,1.278,2.576,.113,2.556,.127,wood);
}

export function landingSteps(g){
  // The stair starts at the last dry edge. Below the quay these treads
  // are occupied waterfront scenery outside the walkable support.
  for(let i=0;i<8;i++){
    const y=-i*.151;
    g.box(0,y-.143,.165+i*.334,3.49,.278,.353,i%2?0xb9a98c:0xc9b694);
    for(const s of sides)g.box(s*1.817,y-.169,.167+i*.334,.182,.55,.35,stone);
  }
}

export function stoneApron(g){
  for(let i=0;i<10;i++){
    const x=i*.885-3.985;
    for(let k=0;k<3;k++)g.box(x+.095*(k%2),-.21-.4*k,.12,.872,.383,.366,
      [0x93836b,0xb09f80,0xbbab8b,0xa0917c][(i+k)%4]);
  }
}
