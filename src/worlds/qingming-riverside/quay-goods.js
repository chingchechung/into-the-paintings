import { basket, villageProps } from './village-props.js';

const wood=0x704b35,oak=0xaa7444,rope=0x896139,light=0xe3ba75,clay=0x95513a,ink=0x403734;
const sides=[-1,1],tau=Math.PI*2;

export function coil(g,x,y,z,r){
  for(let j=0;j<3;j++){
    const d=r*(1-.23*j);
    const p=a=>[x+Math.sin(a)*d,y+.028,z+Math.cos(a)*d];
    for(let i=0;i<10;i++)g.rod(p(i*tau/10),p((i+1)*tau/10),r*.083,rope,r*.083,4);
  }
}
function wrap(g,x,y,z,w,h,d,color){
  g.lathe(x,y,z,[[0,w*.78,d*.79],[h*.23,w,d],[h*.76,w*.957,d],[h,w*.747,d*.76]],color,10);
  for(const s of sides){
    const p=x+s*w*.445;
    g.rod([p,y+.006,z-d*.77],[p,y+.28*h,z-d*.951],.014,rope);
    g.rod([p,y+.28*h,z-d*.951],[p,y+.767*h,z-d*.941],.014,rope);
    g.rod([p,y+.767*h,z-d*.941],[p,y+h,z-d*.64],.014,rope);
    g.rod([p,y+h,z-d*.64],[p,y+h,z+d*.64],.014,rope);
    g.rod([p,y+h,z+d*.64],[p,y+.78*h,z+d*.941],.014,rope);
    g.rod([p,y+.78*h,z+d*.941],[p,y+.215*h,z+d*.946],.014,rope);
    g.rod([p,y+.215*h,z+d*.946],[p,y,z+d*.72],.014,rope);
  }
}
function cartload(g){
  for(const s of sides){
    const point=a=>[s*.705,.542+.516*Math.sin(a),.516*Math.cos(a)];
    for(let i=0;i<14;i++){
      const p=point(tau*i/14);
      g.rod(p,point(tau*(i+1)/14),.045,wood);
      g.rod([s*.705,.542,0],p,.017,oak,.022,4);
    }
    g.rod([s*.265,.927,-1.45],[s*.437,.623,1.31],.039,wood);
  }
  g.rod([-.81,.542,0],[.81,.542,0],.094,wood);
  g.box(0,.656,0,1.21,.107,1.734,oak);
  wrap(g,0,.712,0,.586,.969,.825,0xc29451);
  g.rod([0,.689,.827],[0,1.68,.641],.022,rope);
  g.rod([0,1.68,.641],[0,1.68,-.641],.022,rope);
  g.rod([0,1.68,-.641],[0,.689,-.827],.022,rope);
}
function beams(g,x,z,w,d,h){
  for(const s of sides){
    for(const t of sides)g.box(x+s*(w-.12)/2,h/2,z+t*(d-.12)/2,.077,h,.077,wood);
    g.box(x,h-.06,z+s*(d-.12)/2,w,.113,.086,wood);
    g.box(x+s*(w-.12)/2,h-.04,z,.092,.1,d,wood);
  }
}
function shelter(g,w,d,h,color){
  beams(g,0,0,w,d,h);
  for(let i=0;i<9;i++){
    const x=(i-4)*(w+.3)/9;
    const top=h+.069+.222*(1-((i-4)/4)**2);
    g.box(x,top,0,(w+.3)/9+.019,.112,d+.32,i%2?color:0xc99857);
    g.box(x,top-.106,-d*.5-.129,(w+.3)/9+.01,.176,.043,i%2?0x475e63:0x506c74);
  }
}
function table(g,w,d){
  beams(g,0,0,w,d,.806);
  g.box(0,.815,0,w,.083,d,oak);
}
function pitcher(g,x,y,z,r,c){
  g.lathe(x,y,z,[[0,r*.63],[r*1.4,r],[r*1.83,r*.71],[2.08*r,r*.4],[2.35*r,r*.48]],c,9);
  g.lathe(x,y,z,[[r*2.35,r*.42],[r*2.38,r*.407]],ink);
}
function livestock(g,x,z,yaw,scale){
  g.place({x,z,yaw,scale},p=>{
    p.oval(0,.421,0,.207,.252,.466,0x796653,7);
    p.oval(0,.361,.412,.179,.185,.19,0x6b5a4a,7);
    p.rod([0,.339,.479],[0,.255,.687],.133,0x806856,.075);
    for(const s of sides){
      p.rod([s*.114,.469,.424],[s*.15,.581,.359],.066,0x543d31,.009);
      p.oval(s*.129,.383,.544,.022,.025,.018,ink,5);
      for(const t of sides)p.rod([s*.122,.337,t*.259],[s*.119,0,t*.28],.068,0x544338,.041,5);
    }
    p.rod([0,.492,-.374],[.066,.602,-.494],.019,wood);
  });
}
export const quayGoods={
  ...villageProps,cartload,
  sack(g){wrap(g,0,0,0,.484,.32,.28,0xe5cd9e);},
  bound(g){wrap(g,0,0,0,.509,.921,.519,0xc59b58);},
  fruit(g){basket(g,0,0,0,.255,[0xe79039,0x9b4327,0xe3c050]);},
  rope(g){coil(g,0,0,0,.366);},
  skid(g){
    for(const s of sides)g.box(.752*s,.048,0,.121,.095,1.205,wood);
    for(let i=-2;i<=2;i++)g.box(0,.116,i*.242,1.986,.056,.225,oak);
  },
  reeds(g){
    for(let i=0;i<3;i++)for(let j=i;j<5;j++){
      const h=.079+i*.136,z=(j-2-.5*i)*.161;
      g.rod([-1.311+.093*Math.sin(j),h,z],[1.27+.072*Math.cos(i+j),h,z],.078,(i+j)%2?0xafa056:0xc4a262,.066);
      g.rod([-1.324+.093*Math.sin(j),h,z],[-1.305+.093*Math.sin(j),h,z],.047,wood);
    }
    for(const x of [-.91,.86]){
      for(const s of sides)g.rod([x,.04,s*.409],[x,.445,s*.245],.026,rope);
      g.rod([x,.444,-.245],[x,.444,.245],.027,rope);
    }
  },
  hoop(g){
    for(const i of [-1,0,1]){
      const x=i*.401;
      g.lathe(x,0,0,[[0,.161],[.29,.203],[.599,.174]],oak,10,.056);
      for(const h of [.099,.456,.558])g.lathe(x,0,0,[[h,.193],[h+.038,.195]],wood,10);
    }
  },
  barrels(g){
    pitcher(g,-.294,0,.076,.287,clay);
    pitcher(g,.324,0,.088,.221,0x515347);
    pitcher(g,.114,0,-.238,.136,0xb38252);
  },
  shade(g){
    shelter(g,3.36,1.633,2.357,light);
    for(let i=0;i<3;i++)wrap(g,-.94+i*.98,0,-.08,.478,.596,.58,i===1?0xad854e:0xd8b473);
    wrap(g,.491,.593,-.124,.634,.488,.425,0x758283);
  },
  tripod(g){
    for(const s of sides)g.rod([0,0,s*.836],[0,3.17,-s*.118],.088,wood,.055,7);
    g.rod([-.62,2.62,0],[.62,2.62,0],.071,oak);
    for(const y of [2.78,2.93,3.08])g.box(0,y,0,.182,.066,.297,rope);
  },
  reedBooth(g){
    shelter(g,1.334,1.49,1.835,0xc69d61);
    g.box(0,.044,0,1.359,.09,1.492,oak);
    g.box(0,.825,.69,1.264,1.53,.044,0xb78c55);
    for(const s of sides)g.box(.621*s,.368,0,.034,.614,1.39,0xc79f5e);
    g.box(0,.673,-.703,1.344,.094,.286,wood);
    for(let i=-4;i<=4;i++){
      for(const s of sides)g.box(.642*s,.359,i*.134,.021,.566,.012,wood);
    }
    for(const s of sides){
      g.box(.649*s,.667,0,.027,.069,1.389,wood);
      g.box(.649*s,1.579,0,.039,.044,1.389,wood);
    }
    g.box(-.354,.746,-.72,.267,.04,.217,0xe1d4ae);
    pitcher(g,.44,.728,-.703,.073,0x496569);
  },
  benchwork(g){
    table(g,2.14,.77);
    for(let i=-2;i<=2;i++)g.box(-.032,.883,i*.115,1.832,.047,.078,i%2?light:0xaf914b);
    coil(g,.568,.954,-.029,.205);
    g.rod([-.59,.921,-.251],[-.32,.921,.25],.048,wood);
  },
  innTable(g){
    table(g,1.67,.806);
    pitcher(g,.088,.857,.112,.127,0x426061);
    for(const x of [-.473,.526]){
      g.lathe(x,.859,-.083,[[0,.076],[.115,.141]],0xe7ddbd);
      g.lathe(x,.972,-.083,[[0,.125],[.009,.123]],0xa96732);
    }
  },
  drying(g){
    for(const s of sides)g.box(1.499*s,1.094,0,.084,2.189,.091,wood);
    g.rod([-1.59,1.972,0],[1.59,1.972,0],.043,oak);
    for(const [i,c] of [0x577585,0xe4cea9,0x854e3e,0x73755a].entries()){
      const x=-1.015+i*.679,h=.83+.23*Math.sin(i*1.6);
      g.box(x,1.985-h/2,0,.541,h,.063,c,.073*i);
      g.box(x,1.911,-.019,.55,.189,.087,c,.073*i);
    }
  },
  pen(g){
    for(const s of sides){
      for(let i=-2;i<=2;i++)g.box(i*1.041,.424,s*1.065,.053,.848,.053,wood);
      for(const h of [.27,.662]){
        g.box(0,h,s*1.065,4.231,.053,.057,oak);
        g.box(2.087*s,h,0,.054,.053,2.131,oak);
      }
    }
    for(const a of [[-1.49,-.29,1.83,.93],[-.53,.496,2.64,.88],[.316,-.458,-1.29,1.03],[1.353,.14,-.22,.831]])livestock(g,...a);
  },
  rolls(g){
    table(g,1.702,.732);
    for(const [i,c] of [0x5e8388,0xbb8647,0x9f4c35,0xccaf78].entries()){
      const x=i*.376-.551;
      g.rod([x,1.017,-.35],[x,1.017,.35],.157,c,.157,9);
      g.rod([x,1.017,-.37],[x,1.017,-.348],.054,wood);
      g.rod([x,1.017,-.089],[x,1.017,.018],.164,light,.164,9);
    }
    for(let i=0;i<2;i++)g.rod([i*.369-.367,1.264,-.32],[i*.369-.367,1.264,.314],.151,i?0xa96d50:0x486568,.151,9);
  },
  trader(g){
    shelter(g,2.941,1.81,2.486,0xcfaa76);
    table(g,2.361,.819);
    for(let i=-1;i<=1;i++)basket(g,.748*i,.857,0,.289,i<0?[0xc26127,light,0xbc9534]:undefined);
    pitcher(g,-1.009,0,-.555,.228,0x694c35);
  },
};
