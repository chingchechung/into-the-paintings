import {sheet,ink,wood,gold,green,sides} from './city-craft.js';
import {passenger} from './waterfront-craft.js';

const bark=0x604432,leaf=0x486643;

// Tiered clusters on forked branches let light through the canopy.
function branches(g,bloom){
  const h=bloom?2.28:3.48;
  g.rod([0,-.04,0],[.28,h*.47,.15],.293,bark,.21,7);
  g.rod([.28,h*.47,.15],[-.06,h,.19],.224,bark,.139,7);
  for(let i=0;i<8;i++){
    const a=i*2.39,r=2.47-i*.157,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const y=h*(.63+i*.135),c=bloom?[0xdbaca4,0xe6beb3,0xba737d]:[0x214b41,leaf,0x638059];
    const start=i<3?[.28,h*.47,.15]:[-.06,h,.19];
    const mid=[x*.69,y-.51,z*.61];
    g.rod(start,mid,.126,bark,.07,6);
    for(const k of sides){
      const end=[x+k*.426,y,z+k*.378];
      g.rod(mid,end,.061,bark,.029,5);
      for(let j=0;j<3;j++){
        const u=end[0]+.483*Math.sin(j*2+i),v=end[2]+.424*Math.cos(j*2+i);
        if(bloom){
          g.rod(end,[u,y+.397,v],.028,bark,.011,4);
          g.lathe(u,y+.379,v,[[-.249,.136],[.014,.354],[.232,.16]],c[(i+j)%3],5);
          g.lathe(u-.15,y+.62,v+.124,[[-.102,.144],[.107,.089]],0xefceac,4);
        }else g.lathe(u,y+.177*j,v,[[-.346,.562,.462],[.016,.967,.743],[.348,.54,.396]],c[(i+j)%3],6);
      }
    }
  }
}
export function pine(g){branches(g,false);}
export function blossom(g){branches(g,true);}
export function willow(g){
  g.rod([0,0,0],[.59,2.79,0],.266,bark,.164,7);
  for(let i=0;i<8;i++){
    const x=2.14*Math.sin(i*2.4),z=1.47*Math.cos(i*2.4),y=4.27+.86*Math.sin(i);
    g.rod([.59,2.76,0],[x,y,z],.147,bark,.053,6);
    g.oval(x,y,z,1.03,.726,1.1,0x829457,6);
    for(let j=0;j<8;j++){
      const u=x+.771*Math.cos(j),v=z+.61*Math.sin(j);
      g.rod([u,y,v],[u-.37,y-1.67-.685*Math.cos(j*2+i),v+.23],.089,j%2?0x73935b:leaf,.012,4);
    }
  }
}

// Angular blue-green layers and warm exposed faces from the last sheet.
export function crag(g){
  // Broken ridges, notched shoulders and narrow veins of ochre.
  for(let i=0;i<8;i++){
    const a=i*2.39,x=.86*Math.cos(a),z=.76*Math.sin(a),h=i===0?6.47:3.073+2.148*Math.sin(i*1.42);
    const rings=[[0,1],[.34,.93],[.41,.648],[.8,.717],[.932,.473],[1,.121]];
    function vertex(j,k){
      const [t,r]=rings[j],u=a+k*Math.PI/3;
      return [x+.83*r*Math.cos(u)+t*.386*Math.sin(a*3),-.105+h*t+.185*t*Math.cos(2*u),
        z+.702*r*Math.sin(u)+.541*t*Math.cos(a)];
    }
    for(let k=0;k<6;k++){
      for(let j=0;j<5;j++){
        const shade=[0x365a54,0x517664,0x708567,0xa49b73,0x69857a,0x45695d][(k+i)%6];
        sheet(g,vertex(j,k),vertex(j+1,k),vertex(j+1,k+1),vertex(j,k+1),j===4?0x809365:shade);
      }
      if((i+k)%3===0)g.rod(vertex(2,k),vertex(3,k),.045,0xc6ae80,.017,4);
    }
    g.oval(x+.386*Math.sin(a*3),h-.16,z+.541*Math.cos(a),.196,.122,.224,leaf,5);
  }
}
export function reedBed(g){
  for(let i=0;i<38;i++){
    const x=1.51*Math.cos(i*2.4),z=.61*Math.sin(i*3.65);
    g.rod([x,0,z],[x+.13,.469+.224*Math.sin(i),z+.149],.039,i%2?leaf:0x8c963e,.004,3);
  }
}
export function shrub(g){
  for(let i=0;i<7;i++){
    const x=.864*Math.cos(i*2.31),z=.627*Math.sin(i*2.31);
    g.oval(x,.295,z,.687,.373+.165*Math.sin(i),.63,[0x607840,0x80914d,leaf][i%3],6);
    if(i%2)g.oval(x,.727,z,.191,.092,.174,0xe6b991,5);
  }
}
export function parasol(g){
  g.rod([0,0,0],[0,2.539,0],.039,wood);
  g.lathe(0,2.07,0,[[0,1.113],[.138,.898],[.366,.177],[.432,.078]],gold,12,.068);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    g.rod([0,2.511,0],[1.108*Math.cos(a),2.069,1.108*Math.sin(a)],.019,wood,.014,4);
  }
}
export function barge(g){
  passenger(g);
  for(const s of sides){
    g.rod([-4.226,1.019,1.047*s],[4.222,1.019,1.047*s],.041,gold);
    for(let i=-4;i<=4;i++)g.box(i,.861,1.037*s,.056,.517,.056,wood);
    g.rod([-.421,.67,s*.65],[-.421,7.348,0],.068,wood,.042);
    g.rod([-.421,7.248,0],[4*s,.919,0],.021,ink,.021,4);
    g.box(0,2.51,s*.948,4.04,.212,.082,0x325c73);
  }
  sheet(g,[-.427,7.352,0],[-1.356,7.169,-.184],[-1.343,6.842,-.184],[-.427,6.926,0],gold);
  sheet(g,[-1.356,7.169,-.184],[-2.78,6.659,.129],[-2.44,6.684,.1],[-1.343,6.842,-.184],gold);
}
export function skiff(g){
  for(const s of sides){
    for(let i=-4;i<4;i++){
      const p=(j,y)=>[j*.763,.394*(j/4)**4+y,s*(.936-.044*j*j)*(.893+y*.28)];
      sheet(g,p(i,.549),p(i+1,.549),p(i+1,-.284),p(i,-.284),wood);
      g.rod(p(i,.549),p(i+1,.549),.059,ink);
    }
  }
  for(let j=-7;j<=7;j++)g.box(j*.379,.426+.26*(j/7)**4,0,.391,.114,1.756-.022*j*j,0xba8750);
  g.rod([-1.68,1.478,.27],[-3.822,-.132,1.198],.043,wood);
  g.place({x:.56,y:.478,z:.36,scale:.85},()=>parasol(g));
}
export function flock(g){
  for(let i=0;i<6;i++){
    const x=i*2.3,y=.89*Math.sin(i*1.244),z=.774*Math.cos(i*1.667);
    g.oval(x,y,z,.084,.081,.291,0xefe5c6,5);
    for(const s of sides)sheet(g,[x,y,z+.116],[x+s*.497,y+.242,z],[x+s*.85,y+.05+.228*Math.cos(i),z-.257],
      [x+s*.418,y+.13,z-.17],0xf2ebd0);
  }
}
