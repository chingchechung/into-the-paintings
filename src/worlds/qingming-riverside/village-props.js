const bark=0x634637, rim=0xa66c37, straw=0xd4ac64, cord=0x836038, bright=0xe6c67e;
const red=0xb33528, gilt=0xebb04c, azure=0x355370, dark=0x3e3431;
const sides=[-1,1];

export function basket(g,x=0,y=0,z=0,r=.249,produce=[0x89a151,0xca6836,0x89a151]){
  g.lathe(x,y,z,[[0,r*.76],[.26,r],[.36,r*.98]],straw,12,.075);
  for(const h of [.054,.239,.35]){
    const w=h<.1?r*.84:r;
    g.lathe(x,y,z,[[h,w],[h+.029,w]],cord,12);
  }
  g.lathe(x,y,z,[[.36,r*.91],[.378,r*.91]],bark,12);
  for(let i=-1;i<=1;i++)g.oval(x+.1*i,y+.39,z-.033*i,.077,.062,.082,produce[i+1],6);
}

function buffalo(g){
  const grey=0x655d55,coat=0x786e63;
  g.oval(0,.964,0,.46,.471,.98,grey,12);
  g.oval(0,1.058,.473,.434,.418,.49,coat);
  for(const s of sides){
    for(const d of sides){
      const z=d*.588-.073*s;
      g.rod([s*.24,.99,z],[s*.247,.43,z+.079*d],.178,grey,.085,8);
      g.rod([s*.247,.44,z+.079*d],[s*.235,.081,z],.09,coat,.061);
      g.oval(s*.235,.07,z+.023,.079,.081,.125,dark);
    }
    g.rod([s*.132,1.19,1.082],[s*.398,1.075,.949],.078,grey,.024);
    const root=[s*.162,1.277,1.067],bend=[s*.48,1.33,.891];
    g.rod(root,bend,.083,0xc4a77b,.056,8);
    g.rod(bend,[s*.542,1.484,.685],.056,dark,.006,8);
    g.oval(s*.185,1.139,1.212,.035,.036,.035,0x221f20);
    g.oval(s*.081,.85,1.506,.026,.02,.025,dark);
  }
  g.rod([0,1.143,.55],[0,1.157,1.062],.286,grey,.22,10);
  g.rod([0,1.228,1.071],[0,.862,1.36],.232,coat,.146,10);
  g.oval(0,.817,1.365,.189,.115,.171,0x463b38);
  g.rod([0,1.081,-.874],[.083,.452,-1.042],.038,grey,.018);
  g.oval(.098,.394,-1.05,.039,.143,.044,dark);
}

function chair(g){
  for(const s of sides){
    g.box(0,1.327,s*.58,3.78,.069,.066,bark);
    g.box(.583*s,1.308,0,.089,.096,1.33,cord);
  }
  g.box(0,1.28,0,1.36,.143,1.09,azure);
  g.box(0,1.79,0,1.24,1,.99,red);
  for(const s of sides){
    for(const t of sides)g.box(s*.623,1.799,t*.501,.052,1.074,.054,gilt);
    for(let i=-4;i<=4;i++){
      g.box(i*.128,1.73,s*.51,.115,.78,.051,i%2?0xa12424:0xbc3530,i*.047);
    }
    for(const h of [1.43,2.142])g.box(0,h,s*.539,1.231,.043,.044,gilt);
    g.oval(0,1.81,s*.546,.192,.193,.02,gilt);
    g.oval(0,1.81,s*.563,.128,.128,.02,red);
  }
  g.lathe(0,0,0,[[2.186,.71,.596],[2.256,.926,.783],[2.317,.916,.77]],azure,8);
  g.lathe(0,0,0,[[2.32,.926,.783],[2.49,.56,.461],[2.65,.141,.124]],red,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
    const corner=[.926*x,2.319,.783*z];
    g.rod(corner,[.13*x,2.66,.113*z],.026,gilt);
    g.rod(corner,[x*.928,1.993,z*.785],.016,bright,.039);
    g.oval(x*.928,2.235,z*.785,.062,.078,.062,red);
  }
  g.oval(0,2.701,0,.114,.124,.114,gilt);
  for(let i=-2;i<=2;i++)g.oval(i*.085,2.881-Math.abs(i)*.04,.018,.078,.091,.09,i%2?bright:red);
}

function cart(g){
  for(const s of sides){
    g.box(.32,.611,.42*s,2.69,.096,.077,bark);
    for(let i=0;i<12;i++){
      const p=a=>[-.42+Math.cos(a)*.55,.58+Math.sin(a)*.55,.75*s];
      g.rod(p(i*Math.PI/6),p((i+1)*Math.PI/6),.046,bark);
      g.rod([-.42,.58,.75*s],p(i*Math.PI/6),.018,rim);
    }
  }
  g.rod([-.42,.58,-.86],[-.42,.58,.86],.091,bark);
  g.box(-.42,.74,0,2.19,.157,1.272,rim);
  for(let i=-2;i<=2;i++){
    g.oval(-.42+i*.409,1.135,0,.356,.53,.651,straw);
    g.box(-.42+i*.409,1.17,0,.044,.748,1.309,cord);
  }
}

export const villageProps={
  buffalo,chair,cart,basket:g=>basket(g),
  loads(g){
    for(const s of sides)basket(g,.771*s);
    g.box(0,.482,0,2.066,.044,.043,bark);
  },
  sheaves(g){
    for(let i=-1;i<=1;i++){
      const x=i*.349;
      g.lathe(x,0,0,[[0,.211],[.491,.109],[.83,.163]],straw,10,.14);
      g.lathe(x,0,0,[[.449,.131],[.513,.122]],cord);
    }
  },
  wood(g){
    for(let i=0;i<4;i++)for(let j=i;j<6;j++){
      const y=.077+i*.116,z=(j-2.5-.5*i)*.143;
      g.rod([-.84,y,z],[.816+j*.013,y,z],.073,bark,.066);
      g.rod([-.73,y,z-.004],[-.859,y,z],.052,straw);
    }
    for(const s of sides)g.box(s*.529,.23,0,.046,.48,.86,cord);
  },
  jar(g){
    g.lathe(0,0,0,[[0,.15],[.32,.278],[.49,.257],[.574,.138],[.66,.162]],0x825236,12);
    g.lathe(0,0,0,[[.651,.177],[.687,.174]],dark,12);
  },
  fence(g){
    for(const y of [.237,.68])g.box(0,y,0,3.6,.061,.054,bark);
    for(let i=-6;i<=6;i++)g.rod([i*.28,0,0],[i*.28+.057,.844+.048*Math.cos(i),0],.048,rim,.037);
  },
  wares(g){
    g.box(0,.73,0,1.91,.076,.812,bark);
    for(const s of sides)for(const t of sides)g.box(s*.787,.36,t*.281,.079,.72,.071,rim);
    for(const i of [-1,0,1])basket(g,i*.544,.768,0,.212);
  },
  parasol(g){
    g.rod([0,0,0],[0,2.82,0],.041,bark);
    g.lathe(0,0,0,[[2.23,1.294],[2.308,1.294],[2.593,.811],[2.776,.082]],straw,16,.061);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      g.rod([0,2.282,0],[1.29*Math.cos(a),2.229,1.29*Math.sin(a)],.016,cord);
    }
    g.oval(0,2.8,0,.101,.102,.101,red);
  },
  flag(g){
    g.rod([0,0,0],[0,4.64,0],.051,bark,.033);
    g.oval(0,4.669,0,.087,.129,.087,gilt);
    g.box(0,4.411,0,1.058,.049,.051,bark);
    for(let i=-4;i<=4;i++){
      const l=1.806+.134*Math.sin(i*.83);
      g.box(i*.101,4.399-l/2,0,.103,l,.057,Math.abs(i)===4?azure:red);
      g.box(i*.101,4.459-l,0,.103,.091,.064,gilt);
    }
    g.oval(0,3.62,0,.275,.317,.05,gilt);
    g.oval(0,3.62,0,.209,.243,.061,red);
  },
};
