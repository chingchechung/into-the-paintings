import { basket } from './village-props.js';
import { Matrix4 } from 'three';
import { aroundPivot } from './village-craft.js';

const ink=0x352f33, skin=0xd89c70, silk=0xf1ddae, ochre=0xc69346, wood=0x834933, red=0xb63429;
// Coat, lower garment, headwear, arm gesture. Feet are fixed even on animated figures.
const dress={
  vendor:[0x807054,0x3e4849,'cap','offer'],buyer:[0x477579,0x684236,'bun','receive'],
  diner:[0x7f805d,ink,'cap','eat'],boatman:[0x5a7478,ink,'bun','pole'],
  boxes:[0x86553e,ink,'cap','boxes'],
  sitter:[0x526f80,ink,'cap','rest'], bench:[0x965645,0x473d43,'bun','rest'],
  indigo:[0x3d6175,0x4c4958,'cap','fold'], sage:[0x748471,0x485044,'cap','back'],
  plum:[0x855769,0x4b4650,'bun','fold'], rust:[0xb47344,0x3c5259,'bun','talk'],
  straw:[0xb7a077,0x45414c,'hat','back'], child:[0x9f5340,0x436276,'bun','talk'],
  herder:[0x577a91,0x474053,'bun','ride'], rider:[0xc49a59,0x334452,'hat','ride'],
  hoe:[0x7f684e,0x45535b,'hat','dig'], flyer:[0x6087a1,ink,'bun','point'],
  carrier:[0x485a70,ink,'cap','carry'], bearer:[0x737e79,ink,'cap','carry'],
  drummer:[0x9d4435,ink,'cap','beat'], flute:[0x586477,ink,'cap','play'],
  banner:[0xbc663c,ink,'cap','flag'], lead:[0x9f2724,0xce8532,'crown','perform'],
  dan:[0x3c9292,0xca5052,'flower','dance'], music:[0x60637c,ink,'cap','play'],
  percussion:[0x784638,ink,'cap','beat'],
  porter:[0x547689,ink,'bun','yoke'], sackman:[0x767a5e,ink,'cap','sack'],
  crate:[0x9d6441,ink,'cap','box'],push:[0x657b88,ink,'bun','push'],
  pull:[0x8a5937,ink,'hat','rope'], pullBlue:[0x486d7b,ink,'bun','rope'],
  haul:[0x697555,ink,'hat','push'], tool:[0x517880,ink,'cap','tool'],
};

function head(g,hat,h){
  g.rod([0,h-.23,0],[0,h,0],.074,skin);
  g.lathe(0,h,0,[[-.142,.077,.078,.034],[-.043,.124,.125,.01],[.095,.13,.122],[.155,.08]],skin,10);
  for(const s of [-1,1]){
    g.oval(s*.124,h-.035,0,.022,.042,.021,skin,5);
    g.box(s*.052,h-.031,.129,.033,.012,.014,ink,-s*.29);
    g.box(s*.057,h-.003,.126,.052,.011,.012,wood,-s*.29);
  }
  g.rod([0,h-.015,.126],[0,h-.067,.145],.013,0xc88660,.021,5);
  g.box(0,h-.098,.127,.046,.009,.012,0x8f4534);
  g.lathe(0,h,0,[[.017,.135,.139],[.115,.144,.142],[.17,.088]],ink,10);
  g.oval(0,h-.018,-.095,.114,.12,.062,ink);
  if(hat==='bun'||hat==='flower')g.oval(0,h+.127,-.114,.086,.09,.089,ink);
  if(hat==='cap'){
    g.lathe(0,h,0,[[.046,.149],[.115,.148],[.184,.071]],0x2e3841);
    g.oval(0,h+.187,0,.03,.028,.03,0x933628,6);
  }
  if(hat==='hat')g.lathe(0,h,0,[[.053,.347],[.08,.34],[.231,.084]],0xe1b467,14,.044);
  if(hat==='flower'||hat==='crown'){
    g.lathe(0,h,0,[[.045,.148],[.18,.165],[.23,.08]],hat==='flower'?ink:red,12);
    for(let i=-2;i<=2;i++){
      const y=h+.26-.056*Math.abs(i);
      g.rod([i*.055,h+.07,.09],[i*.101,y,.117],.015,ochre);
      g.oval(i*.101,y,.117,.06,.065,.06,i%2?red:silk,6);
    }
    for(const s of [-1,1])g.rod([s*.18,h+.14,.1],[s*.2,h-.14,.09],.016,ochre,.032);
  }
}

function costume(g,look,sit,mount){
  const [coat,trouser,,pose]=dress[look];
  const dy=sit?-.37:0;
  const stage=pose==='perform'||pose==='dance';
  const hem=stage?.146:sit?.8:({plum:.32,indigo:.425,sage:.46,rust:.5})[look]??.56;
  if(sit&&!mount){
    g.box(0,.435,0,.42,.065,.355,wood);
    for(const x of [-.15,.15])for(const z of [-.115,.115])g.box(x,.21,z,.046,.42,.046,wood);
  }
  for(const s of [-1,1]){
    const k=sit?(mount?.43:.15):.105;
    const toe=sit?(mount?.175:.375):s*.062;
    if(sit)g.rod([s*.095,.55,0],[s*k,.48,toe],.127,coat,.099);
    g.rod([s*k,sit?.49:.71,sit?toe:0],[s*k,.106,toe-.038],.096,trouser,.073);
    g.rod([s*k,.175,toe-.028],[s*k,.082,toe-.032],.076,silk);
    g.oval(s*k,.065,toe+.043,.084,.065,.146,ink);
    g.box(s*k,.015,toe+.035,.131,.028,.192,0x473932);
  }
  g.place({pitch:lean(look),pivot:.66},()=>{
    const trim=stage?0xf5c659:silk;
    g.lathe(0,dy,0,[[hem,.294,.235],[.955,.194,.146],[1.25,.222,.154],
      [1.343,.233,.131],[1.405,.103,.088]],coat,12,.09);
    g.lathe(0,dy,0,[[hem,.301,.241],[hem+.04,.296,.234]],stage?ochre:trouser,12,.08);
    g.lathe(0,dy,0,[[.955,.204,.15],[1.028,.203,.156]],stage?ochre:ink,10);
    if(!sit){
      g.rod([-.11,.977,-.13],[-.137,hem+.061,-.184],.014,trouser,.018);
      g.rod([-.085,.977,-.135],[-.05,hem+.148,-.206],.012,trouser,.014);
    }
    g.rod([-.1,1.395+dy,.075],[.105,1.166+dy,.14],.021,trim);
    g.rod([.1,1.396+dy,.075],[0,1.262+dy,.15],.02,trim);
    if(stage){
      for(const s of [-1,1])g.rod([s*.072,.96,.135],[s*.13,.22,.199],.023,trim);
      g.oval(0,1.116,.15,.076,.069,.02,ochre);
    }
    for(const s of [-1,1]){
      const far=s===1;
      const [x,y,z]=({
        offer:[.164,1.072,.412],receive:far?[.173,1.018,.396]:[.128,1.066,.29],
        eat:far?[.09,1.39,.207]:[.034,1.22,.289],pole:far?[.22,1.34,.39]:[-.22,.862,.29],
        boxes:far?[.165,1.366,.37]:[.224,.93,.13],
        yoke:far?[.165,1.366,.37]:[.224,.93,.13],sack:far?[.195,1.482,-.256]:[.25,.92,.28],
        box:[.294,1.009,.324],push:[.254,1.027,.369],tool:far?[.19,1.28,.33]:[.19,.895,.448],
        rope:far?[.236,1.38,.32]:[-.2,1.346,.49],
        rest:[.157,.93,.36],ride:[.12,.94,.33],fold:[-.03,1.03+(.06*s),.227],back:[.05,.89,-.229],
        talk:far?[.31,1.274,.32]:[.212,.83,.1],point:far?[.094,1.69,.49]:[.184,1.08,.275],
        carry:[.15,1.32,.276],play:[.17,1.385,.194],beat:[.23,1.21,.32],
        dig:[.17+s*.12,1.14+s*.19,.235],flag:far?[.346,1.246,.185]:[.22,.868,.084],
        dance:far?[.69,1.42,.113]:[.09,1.26,.261],perform:far?[.3,1.1,.261]:[.6,1.56,.252],
      })[pose];
      const end=[x*s,y+dy,z],elbow=[s*(stage?.414:.287),dy+.983+(y-.85)*.32,z*.41];
      g.rod([s*.171,1.275+dy,0],elbow,.108,coat,.095);
      g.rod(elbow,end,.097,coat,stage?.169:.092,8);
      g.rod(end,end.map((v,i)=>v+.14*(elbow[i]-v)),stage?.171:.094,trim,stage?.164:.094);
      g.oval(end[0],end[1],end[2]+.04,.056,.066,.068,skin,6);
      if(stage)g.rod(end,[end[0]+s*.05,end[1]-.38,end[2]+.07],.118,silk,.072);
    }
    if(pose==='offer'||pose==='eat'){
      const h=pose==='eat'?.871:1.113,z=pose==='eat'?.351:.454;
      g.lathe(0,h,z,[[0,.064],[.092,.133],[.113,.131]],0xe3dbc1,9);
      g.lathe(0,h+.113,z,[[0,.114],[.008,.114]],0x955836,9);
    }
    if(pose==='pole')g.rod([.22,.26,-.37],[.22,1.668,.627],.025,wood);
    if(pose==='boxes'){
      g.rod([.17,1.347,-.938],[.17,1.347,.938],.029,wood);
      for(const s of [-1,1]){
        const z=.866*s;
        for(const side of [-1,1]){
          g.rod([.17,1.342,z],[.17+side*.2,.61,z],.014,ink);
          g.box(.17+side*.174,.428,z,.031,.401,.417,ink);
        }
        g.box(.17,.425,z,.492,.381,.402,0xb17952);
        g.box(.17,.592,z,.51,.051,.427,0x773831);
        g.box(.417,.494,z,.016,.069,.092,ochre);
      }
    }
    if(pose==='yoke'){
      g.rod([.17,1.344,-.998],[.17,1.344,.998],.023,ochre);
      for(const s of [-1,1]){
        for(const side of [-1,1])g.rod([.17,1.343,s*.89],[.17+side*.185,.724,s*.89],.011,wood);
        basket(g,.17,.38,s*.89,.205);
      }
    }
    if(pose==='sack'){
      g.oval(0,1.385,-.319,.422,.255,.223,0xd9b679);
      g.rod([0,1.57,-.319],[0,1.705,-.33],.046,silk,.084);
    }
    if(pose==='box'){
      g.box(0,1.007,.393,.547,.382,.419,0xb57f4c);
      for(const s of [-1,1])g.box(.191*s,1.007,.393,.034,.401,.446,wood);
    }
    if(pose==='tool')g.rod([.19,1.335,.323],[.159,.94,.621],.032,wood,.049);
    if(pose==='play')g.rod([-.31,1.385+dy,.207],[.47,1.385+dy,.207],.018,ochre);
    if(pose==='beat'){
      g.lathe(0,dy,.36,[[.78,.23],[.93,.253],[1.05,.23]],red,12);
      g.lathe(0,dy,.36,[[1.045,.235],[1.072,.235]],silk,12);
      for(const s of [-1,1])g.rod([s*.255,1.26+dy,.32],[s*.075,1.09+dy,.421],.015,wood);
    }
    if(pose==='dig'){
      g.rod([-.58,.082,.27],[.45,1.479,.27],.022,wood);
      g.box(-.57,.078,.34,.188,.139,.038,ink);
    }
    if(pose==='flag'){
      g.rod([.35,.37,.22],[.35,3.24,.22],.026,wood);
      g.box(.35,2.57,0,.039,1.03,.54,red);
      for(const h of [2.11,2.98])g.box(.35,h,0,.049,.042,.555,ochre);
      g.oval(.35,3.26,.22,.081,.104,.081,ochre);
    }
  });
}

function lean(look){
  if(look==='pull'||look==='pullBlue')return .55;
  if(look==='sackman'||look==='push'||look==='haul'||look==='tool')return .23;
  return 0;
}

export function actorParts(actors){
  const parts=new Map();
  function add(key,row,build){
    if(!parts.has(key))parts.set(key,{rows:[],build});
    parts.get(key).rows.push(row);
  }
  for(const row of actors){
    const {look,kind}=row,hat=dress[look][2],mount=['herder','rider'].includes(look);
    const sit=mount||['sitter','bench','music','percussion','diner'].includes(look);
    const tilt=lean(look),pivot=sit?1.03:1.4;
    const forward=(pivot-.66)*Math.sin(tilt)*row.scale[2];
    const rise=tilt?.66+(pivot-.66)*Math.cos(tilt):pivot;
    add('costume-'+look,row,g=>costume(g,look,sit,mount));
    add('head-'+hat+'-'+kind,{...row,x:row.x+Math.sin(row.yaw)*forward,
      z:row.z+Math.cos(row.yaw)*forward,y:row.y+rise*row.scale[1]},g=>head(g,hat,.13));
  }
  return parts;
}

export function dressActors(lib,parent,actors,parts=actorParts(actors)){
  const motion=[];
  for(const [key,{rows,build}] of parts){
    const mesh=lib.instances(parent,key,build,rows);
    const keyName=rows[0].region==='R2b'?'marketActors':rows[0].region==='R2a'?'riverActors':'ruralActors';
    mesh.userData[keyName]=rows.map(({id,kind,role,region})=>({id,kind,role,region}));
    if(key.endsWith('-semi')){
      mesh.boundingSphere.radius+=.15;
      rows.forEach(({id},i)=>{
        const base=new Matrix4();
        mesh.getMatrixAt(i,base);
        motion.push({mesh,i,base,id,tick:-1});
      });
    }
  }
  return time=>{
    for(const m of motion){
      const tick=Math.floor(time*7+(m.id%7)/7);
      if(tick===m.tick)continue;
      m.tick=tick;
      const phase=tick/7+m.id*2.31;
      aroundPivot(m.mesh,m.i,m.base,.21*Math.sin(phase*1.05),.064*Math.sin(phase*1.87));
      m.mesh.instanceMatrix.needsUpdate=true;
    }
  };
}
