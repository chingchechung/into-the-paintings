import {quayGoods,coil} from './quay-goods.js';
import {basket} from './village-props.js';

const wood=0x77472e,lip=0xb77a49,ink=0x443539,tea=0x985636,ivory=0xf0dfbb;
const glazes=[0x578585,0x8a4334,0xecd3a4,0x646c4c],sides=[-1,1],tau=Math.PI*2;

function bowl(g,x,y,z,glaze=ivory){
  g.lathe(x,y,z,[[0,.07],[.038,.073],[.117,.14],[.133,.14]],glaze,9);
  g.lathe(x,y+.13,z,[[0,.113],[.008,.111]],tea,9);
  g.rod([x-.149,y+.144,z-.072],[x+.15,y+.144,z+.023],.009,ink,.009,4);
}
function pot(g,x,y,z,glaze){
  g.lathe(x,y,z,[[0,.109],[.117,.153],[.223,.137],[.273,.076],[.291,.095]],glaze,9);
  g.lathe(x,y+.291,z,[[0,.074],[.004,.074]],ink,9);
}
function table(g,w,h,d){
  for(const a of sides)for(const b of sides)g.box(a*(w/2-.112),h/2,b*(d/2-.085),.078,h,.078,wood);
  g.box(0,h-.052,0,w,.1,d,lip);
  g.box(0,h-.146,0,w-.136,.092,d-.095,wood);
}
function parasol(g,x,z,r,c){
  const h=2.88,n=20;
  g.rod([x,0,z],[x,h+.146,z],.049,wood,.037);
  const p=(i,s,y)=>[x+s*Math.cos(i*tau/n),y,z+s*Math.sin(i*tau/n)];
  for(let i=0;i<n;i++){
    const a=p(i,r,h-.502),b=p(i+1,r,h-.502),u=p(i,.36,h-.08),v=p(i+1,.36,h-.08);
    // Alternating folds and visible ribs on the underside.
    g.panel(u,v,b,a,i%2?c[0]:c[1]);
    g.panel(a,b,v,u,c[2]);
    g.rod([x,h-.261,z],a,.014,wood,.011,4);
    g.rod(a,b,.018,c[2],.018,4);
  }
  g.lathe(x,h,z,[[-.093,.39],[.018,.058]],c[1],n);
  g.oval(x,h+.094,z,.089,.096,.089,0x943c24,6);
}
function flowerCart(g){
  g.rod([-.698,.491,0],[.698,.491,0],.074,wood);
  for(const s of sides){
    const p=i=>[s*.62,.49+.451*Math.cos(i*tau/14),.451*Math.sin(i*tau/14)];
    for(let i=0;i<14;i++){
      g.rod(p(i),p(i+1),.043,wood,.043,5);
      g.rod([s*.62,.49,0],p(i),.017,lip,.017,4);
    }
    g.rod([s*.249,.999,-1.402],[s*.381,.627,.86],.042,wood);
  }
  g.box(0,.681,0,1.03,.099,1.608,lip);
  for(let i=0;i<4;i++){
    const x=(i%2-.5)*.49,z=i<2?-.342:.342;
    g.lathe(x,.738,z,[[0,.167],[.44,.223]],0xa57449,8,.1);
    for(const h of [.076,.39])g.lathe(x,.735+h,z,[[0,.223],[.032,.223]],wood);
    for(let k=0;k<5;k++){
      const a=(i*3+k)*2.393,X=x+.398*Math.cos(a),Z=z+.446*Math.sin(a),h=1.823+.439*Math.cos(i+3*k);
      g.rod([x,1.14,z],[X,h,Z],.019,0x78613f,.009,4);
      for(const side of sides){
        g.oval(X+.093*side,h-.06,Z,.142,.058,.093,k%2?0x697942:0x94a657,5);
        g.oval(X+.094*side,h+.046,Z+.057*side,.069,.084,.069,[0xce6547,0xede1aa,0xedac48][(k+i)%3],5);
      }
    }
  }
}

export const marketGoods={
  ...quayGoods,flowerCart,
  tea(g){
    parasol(g,.04,.384,1.59,[0x527469,0x628373,0x405a4c]);
    table(g,1.783,.827,.78);
    for(const s of sides)bowl(g,.568*s,.826,.036);
    pot(g,.112,.826,-.098,0x487883);
    g.box(-.25,.84,-.16,.216,.033,.29,0x864d35);
  },
  snacks(g){
    parasol(g,.416,.362,1.537,[0xd8bc83,0xeed2a1,0xb68854]);
    table(g,1.47,.819,.733);
    pot(g,-.408,.816,-.073,0x916447);
    g.lathe(.195,.814,0,[[0,.209],[.062,.28]],0x4d6f65);
    for(let i=0;i<6;i++)g.oval(.195+.153*Math.sin(i),.931,.13*Math.cos(i),.074,.058,.079,ivory,6);
  },
  mat(g){
    g.box(0,.024,0,1.505,.042,.918,0xc59a5b);
    for(const s of sides)g.box(s*.695,.047,0,.057,.009,.916,0x845949);
    for(let i=0;i<5;i++)bowl(g,(i%3-1)*.373,.044,i<3?-.192:.16,glazes[i%4]);
  },
  pair(g){
    for(const s of sides){
      g.box(.26*s,.189,0,.44,.378,.391,0xbb7750);
      g.box(.26*s,.372,0,.461,.052,.398,0x6d442f);
      for(const t of sides)g.box(.26*s+t*.147,.195,0,.033,.404,.421,wood);
    }
  },
  bannerStand(g){
    g.box(0,.154,0,.39,.308,.39,wood);
    g.rod([0,0,0],[0,3.18,0],.046,lip);
    g.rod([-.389,3.021,0],[.393,3.021,0],.028,wood);
    g.box(.014,2.393,0,.574,1.254,.039,0x974f37);
    for(const h of [1.829,2.964])g.box(.014,h,0,.582,.064,.048,ivory);
    g.oval(0,3.183,0,.083,.104,.083,0xbc8745,6);
  },
  earthenware(g){
    table(g,1.817,.739,.801);
    for(let i=0;i<4;i++)pot(g,(i-1.5)*.392,.736,-.137,glazes[i]);
    for(const s of sides)bowl(g,.304*s,.736,.226);
  },
  awning(g){
    table(g,1.9,.821,.651);
    for(const s of sides){
      g.rod([1.708*s,0,-.875],[1.708*s,2.875,-.875],.049,wood);
      g.rod([1.708*s,0,.875],[1.708*s,2.539,.875],.049,wood);
      bowl(g,.54*s,.821,-.065,0x70948b);
    }
    const edge=(i,s)=>[.427*i,2.538+.187*(1-s)-.212*(1-(i/4)**2),.941*s];
    for(let i=-4;i<4;i++){
      const a=edge(i,-1),b=edge(i,1),c=edge(i+1,1),d=edge(i+1,-1);
      g.panel(a,b,c,d,i%2?0xe9ce94:0xdbc18b);
      g.panel(d,c,b,a,0xd1b887);
      g.panel(b,[b[0],b[1]-.165,b[2]],[c[0],c[1]-.165,c[2]],c,0x956344);
    }
    pot(g,0,.821,.054,0x6f865a);
  },
};

// Occupy the back of the original shallow counters, leaving their jars intact.
export function display(g,variant){
  if(variant===0){
    for(let i=0;i<3;i++)pot(g,0,0,(i-1)*.458,glazes[i]);
  }else if(variant===1){
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.334;
      g.rod([-.137,.126,z],[.141,.126,z],.122,glazes[i],.122,8);
      g.rod([-.012,.126,z],[.023,.126,z],.13,0xdba456,.13,8);
    }
  }else if(variant===2){
    for(const s of sides)g.place({z:.438*s,scale:.71},p=>basket(p,0,0,0,.21,s>0?[tea,0xf1ae53,tea]:undefined));
  }else if(variant===3){
    for(let i=-1;i<=1;i++)bowl(g,0,0,i*.431,i?ivory:0x658982);
  }else{
    for(let i=-2;i<=2;i++)g.box(.009,.056+.072*(i+2),.054*i,.304,.075,.799,glazes[(i+2)%4],.04*i);
  }
}
export function vesselStock(g,large){
  if(large){
    const h=1.392;
    for(const z of [-.342,.35]){
      for(const x of [-.612,.072]){
        g.box(x,h+.19,z,.635,.374,.582,0xc89a58);
        for(const s of sides)g.box(x+.167*s,h+.193,z,.031,.395,.596,wood);
      }
    }
    // Ropes and a low bundled yard stay inside the original beam and rig.
    g.rod([-1.91,.693,1.616],[1.94,.653,1.619],.023,wood);
    coil(g,-1.989,.435,-1.144,.249);
    pot(g,2.012,.435,-.565,0x845747);
  }else{
    coil(g,-1.281,.304,-.127,.204);
    pot(g,.56,.791,-.363,0x79835a);
  }
}
