// Review drawing only. X increases to the right, +Z down as in earlier plans.
import {writeFile} from 'node:fs/promises';
import {createEastReach} from '../../src/worlds/qingming-riverside/handscroll-east.js';
import {groundY} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {handscrollSupports} from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import {gardenLayout} from '../../src/worlds/qingming-riverside/garden-layout.js';
import {herd,browsers,deerPosition} from '../../src/worlds/qingming-riverside/garden-deer.js';
import {gardenPaths} from '../../tests/garden-probes.mjs';

const X=x=>Math.round((x-365)*100)/10+56,Z=z=>Math.round(z*100)/10+64;
const ink='#193c3b',clay='#9d472e',leaf='#6f925d',paper='#faf6ea';
const rows=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1420 1250" width="1420" height="1250">
<title>R5 園林、雙亭與宮苑 · 18–22</title>
<rect width="100%" height="100%" fill="${paper}"/>
<g font-family="Segoe UI, Microsoft JhengHei, sans-serif" fill="${ink}">`];
function text(x,y,label,size=15,fill=ink,weight=400){
  rows.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${label}</text>`);
}
function rect(x,z,w,d,fill,yaw=0){
  rows.push(`<rect transform="translate(${X(x)} ${Z(z)}) rotate(${Math.round(-yaw*180/Math.PI)})" x="${-5*w}" y="${-5*d}" width="${10*w}" height="${10*d}" fill="${fill}"/>`);
}
function dot(x,z,r,fill){
  rows.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="${r}" fill="${fill}"/>`);
}
function line(path,color,width,dash='none'){
  const pts=path.map(([x,z])=>X(x)+','+Z(z)).join(' ');
  rows.push(`<polyline points="${pts}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" fill="none" stroke-linejoin="round"/>`);
}
text(56,52,'R5　／　鹿苑、雙亭與宮苑',31,ink,700);
text(940,49,'清院本　18 — 22　　　X 向右　·　Z 向下　　公尺',17);
rect(431,10,132,6,'#c3e1df');
rect(433.5,49,57,30,'#a6cfcd');
for(const p of handscrollSupports()){
  const {id,minZ,maxZ}=p,a=Math.max(365,p.minX),b=p.maxX;
  if(b<=a||minZ<13)continue;
  const added=/^garden-(court|dam|twins)/.test(id);
  rect((a+b)/2,(minZ+maxZ)/2,b-a,maxZ-minZ,added?'#d8e3c2':'#efe4c9');
}
rect(426,24,122,4.2,'#e2ca99');
for(const {x,z,halfWidth:w,halfDepth:d,radius,yaw} of createEastReach({groundY}).footprints){
  if(x<365||z<13)continue;
  if(radius)dot(x,z,radius*10,leaf);
  else if(w&&d)rect(x,z,2*w,2*d,'#a89179',yaw);
}
const people=[];
gardenLayout((name,height,build)=>build({
  block(id,x,z,w,d){rect(x,z,w,d,id==='deer-enclosure'?'#ccda9f':clay);},
  actor(k,x,z){people.push([x,z]);},
  gate(x,z){for(const s of [-1,1])rect(x+3*s,z,2.33,3.4,clay);},
  arcade(x,z,yaw){
    rect(x,z,13,3.35,'#c9ac84',yaw);
    for(const s of [-1,1])for(let i=-2;i<=2;i++)dot(x+(yaw?s*1.528:3*i),z+(yaw?3*i:s*1.528),2,clay);
  },
  item(k,x,z,yaw,w,d,scale=1){
    if(x>497||k==='flock')return;
    if(['pine','willow','shrub','blossom','crag'].includes(k))dot(x,z,10*scale,k==='crag'?'#708583':k==='blossom'?'#d18e84':leaf);
    else if(k==='damHouse')rect(x,z,4,3.4,'#9daf83');
    else if(k==='lakeHouse')rect(x,z,7.2,6,clay);
    else if(k==='barge'||k==='passenger'||k==='skiff')rect(x,z,k==='skiff'?6:9,2,'#857052',yaw);
    else if(w&&d)rect(x,z,w,d,clay,yaw);
  },
}));
for(const [x,z] of people)dot(x,z,2.75,ink);
for(const [x,z] of [...herd,...browsers])dot(x,z,5,clay);
line(Array.from({length:101},(_,i)=>{const p=deerPosition(i*.4,{});return [p.x,p.z];}),clay,2,'3 4');
for(const [key,path] of Object.entries(gardenPaths))line(path,key==='promenade'?'#934335':'#126965',4,'10 4');
for(const [x,z,label] of [[366,21.7,'R4 →'],[377.8,17.1,'木柵'],[392.5,21.4,'朱柱牌樓'],[402,32.8,'園門'],[383.3,53.4,'鹿苑'],[409,45.5,'雙亭支路'],[435,53.4,'池中亭'],[449,57.9,'高桅船'],[437,56.5,'水閣'],[478,18,'Q05  ·  終點亭'],[475,37.9,'南門'],[412,75,'宮苑入口'],[425,88.6,'前院'],[449,75,'沿池長廊'],[450,88.6,'高臺院']])
  {
    rows.push(`<rect x="${X(x)-3}" y="${Z(z)-15}" width="${label.length*16+6}" height="20" rx="3" fill="${paper}" opacity=".84"/>`);
    text(X(x),Z(z),label,16,ink,600);
  }
for(const [x,z,label] of [[473,49,'主殿'],[465,60,'側殿'],[424,98,'重簷樓殿'],[454,98,'高臺']])text(X(x),Z(z),label,15,paper,600);
for(let x=370;x<=490;x+=10)text(X(x)-10,111,x,14);
for(let z=10;z<=100;z+=10)text(23,Z(z)+5,z,14);
text(57,1160,'主路保持原線　·　青色虛線為可雙向通行的實測路徑，淺綠為新增地面。鹿苑、樓梯及船隻僅供觀賞。',18);
text(57,1206,'赭色為新結構　　褐色為既有建築　　深色圓點為人物　　鹿苑虛圈為鹿的活動範圍',16);
line([[479,109],[489,109]],ink,4);text(X(481.6),Z(109)-12,'10 m');
rows.push('</g></svg>');
await writeFile('docs/research/qingming-riverside/phase-12c4g-garden.svg',rows.join('\n')+'\n');
