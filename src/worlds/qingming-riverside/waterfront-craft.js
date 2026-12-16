import {wood,ink,gold,sides,sheet} from './city-craft.js';
import {quayGoods,coil} from './quay-goods.js';
import {basket} from './village-props.js';

const ochre=0xb4834c,teal=0x346069,tau=2*Math.PI;
export function camel(g){
  const coat=0xb88955,hair=0x805334;
  g.oval(0,1.23,0,.394,.508,1.05,coat,10);
  for(const s of sides){
    g.oval(0,1.655,.402*s,.283,.353,.325,hair);
    for(const d of sides){
      const z=.683*d+.125*s,knee=[s*.218,.572,z+.069*d];
      g.rod([s*.19,1.288,d*.641],knee,.165,coat,.078,7);
      g.rod(knee,[s*.213,.101,z-.175*s],.073,hair,.049);
      g.oval(s*.213,.073,z-.175*s+.049,.099,.072,.157,hair);
    }
    g.rod([0,1.92,s*.405],[.535*s,1.38,s*.273],.03,ink);
    g.box(.447*s,1.41,0,.316,.61,.923,0x8c4831);
    basket(g,.548*s,1.208,0,.329,[0xc59d68,0xceb57b,0xa88a64]);
    g.oval(.542*s,1.609,0,.306,.191,.315,0xd1b279);
  }
  g.rod([0,1.308,.677],[0,1.382,1.127],.311,coat,.195,8);
  g.rod([0,1.36,1.076],[0,2.217,1.319],.213,coat,.147,9);
  g.oval(0,2.207,1.44,.161,.171,.324,coat);
  g.oval(0,2.153,1.685,.14,.11,.156,hair);
  for(const s of sides){
    g.oval(.137*s,2.245,1.496,.027,.027,.025,ink,5);
    g.rod([.09*s,2.28,1.305],[.138*s,2.43,1.224],.046,hair,.021);
    g.rod([.138*s,2.16,1.638],[.16*s,2.197,1.304],.022,0x9f3824);
  }
  g.rod([0,1.393,-.915],[.077,.565,-1.124],.049,hair,.078);
}

export function liftNet(g){
  const pole=[0,3.13,3.68];
  for(const s of sides)g.rod([s*.43,0,-.12],[0,2.17,.48],.059,wood);
  g.rod([0,.818,-.986],pole,.071,ochre,.041);
  g.rod(pole,[0,2.577,3.68],.018,ink);
  const point=(i,j)=>[i*.415,-.891+.025*(i*i+j*j),3.68+j*.415];
  for(let i=-4;i<=4;i++){
    for(let j=-4;j<4;j++){
      g.rod(point(i,j),point(i,j+1),.013,0x82684c,.013,4);
      g.rod(point(j,i),point(j+1,i),.013,0x82684c,.013,4);
    }
  }
  for(const i of sides)for(const j of sides){
    const elbow=[1.21*i,1.88,3.68+1.21*j];
    g.rod([0,2.577,3.68],elbow,.033,wood);
    g.rod(elbow,point(i*4,j*4),.03,wood,.018);
  }
}

export function bankTree(g){
  const bark=0x65503c;
  g.lathe(0,0,0,[[0,.516],[.65,.28],[2.29,.249,.223,.14],[3.975,.196,.183,-.15]],bark,8,.12);
  for(let i=0;i<7;i++){
    const a=i*2.41,h=3.72+i*.329,x=1.87*Math.cos(a),z=1.644*Math.sin(a);
    g.rod([0,2.33+i*.163,.08],[x*.7,h-.598,z*.7],.142,bark,.077,6);
    g.rod([x*.7,h-.598,z*.7],[x,h,z],.084,bark,.046,5);
    for(let n=0;n<3;n++)g.oval(x+.67*Math.cos(n*2+a),h+.55*n,z+.83*Math.sin(n*2+a),
      1.316,.883,1.178,[0x476450,0x72844a,0x8f9653,0x486c55][(i+n)%4],7);
  }
}

export function bamboo(g){
  for(let i=0;i<9;i++){
    const x=.087*(i-4),z=.32*Math.sin(i*2.3),h=2.54+.156*i;
    g.rod([x,0,z],[x*2.331,h,z],.032,0x777539,.019,5);
    for(let j=0;j<6;j++){
      const d=j%2?1:-1,y=h*(1-j*.086);
      const a=x*2.331*y/h;
      sheet(g,[a,y,z],[a+d*.293,y+.13,z+.121],[a+d*.478,y-.054,z+.19],
        [a+d*.26,y+.038,z+.067],i%2?0x43634c:0x717e46,0x516438);
    }
  }
}

// Two craft share a planked hull. The passenger awning has red bench
// rails, while the longer working boat carries mats, lidded jars and line.
function hull(g){
  const point=(i,s,k)=>{
    const t=i/6;
    return [4.84*t,.468*Math.abs(t)**4+[.65,.282,-.357][k],s*(1-.666*t*t)*[1.29,1.137,.69][k]];
  };
  for(let i=-6;i<6;i++){
    for(const s of sides){
      for(let k=0;k<2;k++)sheet(g,point(i,s,k),point(i+1,s,k),point(i+1,s,k+1),point(i,s,k+1),
        k?0x563c2b:i%2?0xa9764a:0xa37349,wood);
      g.rod(point(i,s,0),point(i+1,s,0),.054,ink);
      g.rod(point(i,s,1),point(i+1,s,1),.037,ochre);
    }
  }
  for(const s of sides){
    const i=6*s;
    sheet(g,point(i,-1,0),point(i,1,0),point(i,1,2),point(i,-1,2),wood,wood);
  }
  for(let i=-12;i<=12;i++){
    const t=i/12;
    g.box(4.55*t,.515+.42*t**6,0,.384,.098,2.49*(1-.602*t*t),i%2?0xc2905c:0xb78454);
  }
}
function canopy(g,x,w,c){
  for(const s of sides){
    for(const t of sides)g.box(x+s*(w/2-.153),1.604,t*.859,.089,2.1,.077,c);
    g.box(x,2.509,s*.91,w,.211,.084,c);
  }
  for(let i=-5;i<5;i++)g.place({z:i*.203+.101,y:2.827-.012*(i+.5)**2,pitch:.118*(i+.5)},()=>{
    g.box(x,0,0,w+.22,.102,.228,i%2?0xb59760:0xceb076);
  });
}
export function passenger(g){
  hull(g);
  canopy(g,0,3.73,teal);
  for(const s of sides){
    for(const y of [.711,1.133])g.box(0,y,s*.89,3.55,.073,.064,0x953821);
    for(let i=-3;i<=3;i++)g.box(.502*i,.927,s*.89,.046,.421,.041,wood);
  }
  g.rod([-2.527,1.713,.35],[-6.646,-.073,1.774],.059,wood);
  g.rod([-6.646,-.073,1.774],[-5.83,.282,1.52],.093,ochre);
}
export function workboat(g){
  hull(g);
  canopy(g,-.78,3.554,wood);
  g.place({x:-1.58,y:.567,z:.033},quayGoods.barrels);
  g.place({x:.196,y:.57},quayGoods.hoop);
  for(let j=0;j<3;j++)g.box(1.636,.722+j*.285,-.19,.899,.264,.94,0xa6472f,.03*j);
  coil(g,2.37,.585,.353,.304);
  g.lathe(-.69,2.885,0,[[0,.456],[.487,.379],[.597,.296]],ochre,12,.08);
  for(const y of [2.936,3.226,3.441])g.lathe(-.69,y,0,[[0,.48-(y-2.89)*.273],[.036,.47-(y-2.89)*.273]],ink);
  g.rod([2.236,.868,.813],[4.535,2.189,.666],.04,gold);
  g.rod([-2.66,1.608,.12],[-5.46,-.162,-1.517],.048,wood);
}
