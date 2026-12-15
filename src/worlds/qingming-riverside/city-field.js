import {wood,ink,gold,stone,plaster,sides,gateway,post,roof,rail,sheet} from './city-craft.js';

// Small, two-pose ceremonial ranks. Separate boots, cuffs, sash and hat
// distinguish the files at walking distance without a per-person update.
function uniform(g,fold){
  const red=fold?0xb53c2b:0xa13324,skin=0xe4aa79;
  for(const s of sides){
    const x=.105*s;
    g.rod([x,.06,.04*s],[x,.59,0],.069,ink,.099,5);
    g.box(x,.051,.051+s*.04,.15,.102,.26,ink);
    const elbow=[s*.276,.976,.088],hand=[s*(fold?.037:.21),fold?1.082:.83,fold?.255:.215];
    g.rod([s*.157,1.281,0],elbow,.123,red,.092,5);
    g.rod(elbow,hand,.092,red,.074,5);
    g.rod(hand,[hand[0],hand[1],hand[2]+.08],.068,skin,.048,5);
  }
  g.lathe(0,0,0,[[.457,.283,.224],[.96,.185,.148],[1.31,.238,.14],[1.404,.109]],red,8,.05);
  g.lathe(0,0,0,[[.925,.208,.164],[1.017,.207,.165]],ink);
  g.rod([.1,1.359,.095],[-.115,1.139,.147],.021,gold,.021,4);
  g.lathe(0,0,0,[[1.36,.086],[1.45,.135,.141,.025],[1.64,.125]],skin);
  for(const s of sides)g.box(.05*s,1.526,.153,.038,.015,.012,ink);
  g.lathe(0,0,0,[[1.564,.205],[1.614,.211],[1.68,.13]],ink);
  g.lathe(0,0,0,[[1.611,.204],[1.744,.051],[1.786,.024]],red);
}
function horse(g){
  const clay=0x935538;
  g.lathe(0,0,0,[[.747,.2,.61],[1.064,.366,.911],[1.303,.32,.831],[1.405,.142,.682]],clay);
  for(const s of sides){
    for(const l of sides){
      const knee=[s*.198,.506,l*.603+s*.115];
      g.rod([s*.179,1.089,l*.57],knee,.153,clay,.068);
      g.rod(knee,[s*.198,.09,l*.61+s*.131],.068,ink,.047);
      g.box(s*.198,.056,l*.61+s*.131,.137,.112,.174,ink);
    }
    g.rod([s*.07,1.87,1.02],[s*.112,2.053,1.056],.048,clay,.018);
    g.oval(.143*s,1.755,1.128,.032,.042,.039,ink,5);
    g.rod([s*.12,1.47,1.344],[s*.241,1.16,.605],.022,gold);
  }
  g.rod([0,1.159,.555],[0,1.796,.986],.314,clay,.176);
  g.rod([0,1.834,.997],[0,1.451,1.406],.191,clay,.121);
  g.oval(0,1.457,1.4,.128,.096,.137,ink);
  g.rod([0,1.824,.908],[0,1.326,.327],.132,ink,.096);
  g.rod([0,1.245,-.827],[-.118,.36,-1.106],.078,ink,.112);
  g.oval(0,1.325,0,.395,.125,.425,0x9b2c20);
}
function streamer(g,tint){
  g.rod([0,0,0],[0,4.53,0],.052,ink,.036);
  g.oval(0,4.54,0,.084,.156,.084,gold);
  const p=(t,h)=>[t*1.39,h-.182*t,.176*Math.sin(t*6)];
  for(let i=0;i<5;i++){
    const a=i/5,b=a+.2;
    for(const [y,d,c] of [[4.348,.078,gold],[4.27,.791,tint],[3.479,.078,gold]])
      sheet(g,p(a,y),p(b,y),p(b,y-d),p(a,y-d),c);
  }
}

export function field(sector){
  sector('palisade',66,({block,decor,person})=>{
    function fence(x,z,len,side=false){
      block('fence',x,z,side?.21:len,side?len:.21);
      decor(g=>g.place({x,z,yaw:side?Math.PI/2:0},()=>{
        const n=Math.round(len/.43);
        for(let i=0;i<=n;i++){
          const u=(i/n-.5)*len;
          g.box(u,.802,0,.134,1.604,.137,wood);
          if(i%4===0)g.box(u,1.64,0,.183,.11,.19,ink);
        }
        for(const h of [.46,1.31])g.box(0,h,0,len,.124,.124,ink);
      }));
    }
    fence(60,-51.21,9.4);fence(79,-51.21,19.4);
    fence(55.26,-65,27.6,true);fence(88.74,-65,27.6,true);
    fence(72,-78.74,33.45);
    decor(g=>{
      g.box(72,-.042,-65,34,.1,28,0xc7ae7e);
      g.box(67,-.024,-38.3,4.07,.093,26.96,0xbfa982);
      gateway(g,67,-51.21,4.6,3.92);
      for(const s of sides){
        g.box(67+s*2.1,.032,-38.3,.17,.056,26.9,stone);
        g.box(67+s*1.84,1.21,-51.21,.935,2.42,.16,wood);
      }
    });
    for(const x of [65.16,68.84])block('door',x,-51.21,1,.29);
    for(const [look,x,z,yaw] of [
      ['plum',63.2,-50.16,2.8],['child',63.96,-50,.8],['sage',64.86,-48.83,-1.84],
      ['rust',69.52,-49.36,2.81],['indigo',70.52,-49.48,-2.08],['straw',71.4,-50.39,3],
      ['flyer',69.83,-44.12,-2.62],['sitter',74.19,-45.22,3.1],['bearer',64,-36.44,2.93],
      ['indigo',64.59,-37.59,-.29],['child',70.23,-48.58,-2.69],['banner',62,-52.57,2.71],
    ])person(look,x,z,yaw,look==='child'?.74:1);
  });
  sector('files',64,({person,item})=>{
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      const n=i*7+j,fold=(i+j*3)%4!==0;
      person(fold?'fold':'salute',57.99+j*1.206+.09*Math.cos(n*2.1),
        -60.43-i*1.46-(i>=3?1.54:0)+.083*Math.sin(n*1.67),.122*Math.sin(n),
        .955+.062*Math.sin(n*4),0,g=>uniform(g,fold));
    }
    for(const x of [56.8,66.79])for(const z of [-60.4,-65.54,-70.77])
      item('vermilion',x,z,.17,.17,.34,g=>streamer(g,0xbe3926));
    person('drummer',64,-58.52,-2.89);
    person('banner',57.82,-58.97,-.23);
  });
  sector('riders',82,({item,person})=>{
    for(let i=0;i<6;i++){
      const x=78.56+(i%2)*3.87+.28*Math.sin(i),z=-69.77+Math.floor(i/2)*3.67+i%2;
      const yaw=-1.28+.24*Math.cos(i);
      item('horse',x,z,.923,3,yaw,horse);
      person(i%3?'herder':'rider',x,z,yaw,.93,.974);
    }
    for(const z of [-58,-64,-70])item('ochre',86,z,.19,.19,.22,g=>streamer(g,0xd09132));
    person('banner',78.33,-58.89,-1.24);
    person('sage',81.23,-58.43,-2.32);
    person('straw',82.36,-58.91,-1.95);
  });
  sector('rostrum',71,({decor,block,item,person})=>{
    block('dais',70,-75.8,10.2,4.72);
    decor(g=>{
      g.box(70,.815,-75.8,10,1.63,4.5,stone);
      g.box(70,1.655,-75.8,10.34,.19,4.67,plaster);
      g.box(70,.33,-75.8,10.19,.34,4.61,0x786e5f);
      for(const s of sides){
        const x=70+s*3.38;
        block('stair',x,-72.55,1.68,2);
        for(let i=0;i<8;i++)g.box(x,(8-i)*.103,-73.481+i*.236,1.65,(8-i)*.206,.237,0xbfb196);
        rail(g,x-.83,-77.83,2,.83,1.75);
        g.place({x:70+s*4.83,y:1.75,z:-77.81,yaw:-Math.PI/2},()=>rail(g,0,0,4,1));
        for(const z of [-77.53,-74.63])post(g,70+s*2.35,z,3.35,1.75);
      }
      rail(g,67.7,-73.64,5,.92,1.75,0xad3b27);
      roof(g,70,5.1,-76.04,6.57,4.83,1.37);
      g.box(70,3.12,-77.66,4.65,2.74,.16,wood);
      g.box(70,3.12,-77.56,3.91,2.37,.07,0xb69b68);
      for(let i=-2;i<=2;i++)g.box(70+i*.73,3.12,-77.51,.047,2.41,.067,wood);
      for(const x of [79,82,85])for(const z of [-77.7,-74.3]){
        post(g,x,z,3.56);
        block('pavilion',x,z,.425,.425);
      }
      roof(g,82,3.56,-76,7.99,5.06,1.52);
      g.box(82,1.56,-77.75,6.1,3.12,.23,plaster);
      block('screen',82,-77.75,6.1,.24);
    });
    for(const x of [63,76.55])item('vermilion',x,-76,.2,.2,.17,g=>streamer(g,0xbe3926));
    for(const [i,look] of ['indigo','rust','sage','plum','indigo'].entries())
      person(look,67.88+i*1.06,-75.64+.34*Math.sin(i),.37*Math.cos(i),1,1.75);
    for(const [i,look] of ['sitter','bench','buyer','indigo','plum'].entries())
      person(look,79.59+i*1.154,-75.23+.16*Math.sin(i),-.41+.66*Math.cos(i));
  });
}
