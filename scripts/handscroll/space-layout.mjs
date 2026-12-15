// Rebuild the documentation plate from the accepted plan. No artwork files.
import { writeFile } from 'node:fs/promises';
import { regions, routePoints, routeStation, riverReach, poolBounds, primaryRoads } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { structures } from '../../src/worlds/qingming-riverside/architecture-catalog.js';
import { landmarks } from '../../src/worlds/qingming-riverside/landmark-registry.js';
import { roads } from '../architecture/ordinary-profile.mjs';

const ink='#183f42', paper='#fffaf0', path='#ae4620', trial='#764173';
const X=x=>1040-2*x, Z=z=>388+2*z;
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1620" height="830" viewBox="0 0 1620 830" role="img" aria-labelledby="title desc">
<title id="title">清院本六區配置研究 · 12C.4A</title>
<desc id="desc">從右向左沿橘色主路自鄉野往金明池，經虹橋與大木橋換岸。紫色虛線是尚未實作的側向延伸構想，深綠數字是現有地標。</desc>
<rect width="1620" height="830" fill="${paper}"/>
<g font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" fill="${ink}">`];
function label(x,y,t,size=17,color=ink,anchor='start'){
  svg.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}">${t}</text>`);
}
function rect(x,z,w,h,fill,opts=''){
  svg.push(`<rect x="${X(x+w)}" y="${Z(z)}" width="${2*w}" height="${2*h}" fill="${fill}" ${opts}/>`);
}
function line(points,c,w,dash=''){
  const pts=points.map(([x,z])=>[X(x),Z(z)].join(',')).join(' ');
  svg.push(`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-dasharray="${dash||'none'}"/>`);
}
const zones=['鄉野戲臺','河岸聚落','虹橋市集','城門與商街','松竹堂與碼頭','金明池園林'];
label(60,57,'清明上河圖（清院本）   /   六區空間對照',33);
label(1560,56,'12C.4A     •     由右向左閱讀    ←  +X      ↓  +Z',20,ink,'end');
label(60,98,'━━   主路 '+routeStation(...routePoints.at(-1)).toFixed(3)+' m',19,path);
label(300,98,'━━   支路      ■   建築外框      ●   現有地標',19);
label(744,98,'┄┄   方案 B 提案範圍與支線（未實作）',19,trial);
line([[-243,-146],[-193,-146]],ink,4);
label(X(-218),89,'50 m',16,ink,'middle');
regions.forEach(({id,minX,maxX},i)=>{
  const center=X((maxX+minX)/2);
  rect(minX,-51,maxX-minX,102,i%2?'#ece5ce':'#e8eddb');
  line([[maxX,-111],[maxX,82]],'#c8c5b7',1,'3 5');
  label(center,146,id+'   '+zones[i],20,ink,'middle');
  label(center,170,minX+' … '+maxX+' m',15,ink,'middle');
});
const r=riverReach,p=poolBounds;
rect(370,51,120,19,'#ece5ce');
rect(-261,-r.halfWidth,r.maxX+261,2*r.halfWidth,'#91c6c9');
rect(p.minX,p.minZ,p.maxX-p.minX,p.maxZ-p.minZ,'#91c6c9');
for(const {pivot:[x,,z],size,envelope,yaw} of [...structures,...landmarks]){
  const [w,,h]=size??envelope;
  rect(x-w/2,z-h/2,w,h,size?'#806335':'#b59768',`transform="rotate(${yaw*180/Math.PI} ${X(x)} ${Z(z)})"`);
}
for(const {points} of roads.slice(primaryRoads.length))line(points,ink,3);
line(routePoints,path,6);
const proposed=[
  ['校場',54,-88,36,37,[[72,-24],[72,-51]]],
  ['府第',229,-81,29,30,[[231,-40],[231,-51]]],
  ['廟埕',-191,53,35,20,[[-157,34],[-157,53]]],
  ['宮苑',405,70,65,35,[[398,24],[398,67],[433,67],[433,70]]]
];
for(const [name,x,z,w,h,pts] of proposed){
  rect(x,z,w,h,'#f3e1ec',`stroke="${trial}" stroke-width="2" stroke-dasharray="6 3"`);
  line(pts,trial,3,'5 3');
  label(X(x+w/2),Z(z+h/2)+6,name,18,trial,'middle');
}
const stops=[
  ['戲臺',-168,43.6,-50,13],['西碼頭',-113,10.5,0,-47],
  ['虹橋',0,0,30,-7],['城門與城牆',111,-24,-36,-51],
  ['商街',177,-24,0,44],['住宅院落',243,-46,-36,80],
  ['松竹堂',288,-37,0,-48],['大木橋',320,0,32,-15],
  ['工作碼頭',300,11.2,0,50],['園門',386,24,30,-41],
  ['池中亭',439,47.1,32,-28],['宮殿群',476,49,-2,61],
  ['觀景臺',480,24.7,0,-48]
];
function pin(x,y,n){
  svg.push(`<circle cx="${x}" cy="${y}" r="14" fill="${ink}"/>`);
  label(x,y+5,n,15,paper,'middle');
}
stops.forEach(([name,x,z,dx,dz],i)=>{
  const a=X(x)+dx,b=Z(z)+dz;
  line([[x,z],[x-dx/2,z+dz/2]],ink,1.6);
  svg.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="4" fill="${ink}"/>`);
  pin(a,b,i+1);
  const u=76+(i%5)*308,v=650+Math.floor(i/5)*48;
  pin(u,v,i+1);
  label(u+24,v+6,`${name}   (${x}, ${z})`,18);
});
label(60,805,'座標單位為公尺 (X, Z)    /    地標依位置合併標示    /    色帶表示區域，不代表可行走或可建築面積    /    橋面沿主路標示',17);
svg.push('</g></svg>');
await writeFile(new URL('../../docs/research/qingming-riverside/phase-12c4a-layout.svg',import.meta.url),svg.join('\n')+'\n');
