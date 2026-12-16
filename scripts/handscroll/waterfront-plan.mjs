// Regenerate the metric site plan from actual collision footprints and placements.
import {writeFile} from 'node:fs/promises';
import {createEastReach} from '../../src/worlds/qingming-riverside/handscroll-east.js';
import {groundY} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {waterfrontLayout} from '../../src/worlds/qingming-riverside/waterfront-layout.js';
import {waterfrontViews} from '../../tests/waterfront-probes.mjs';

const X=x=>Math.round((x-272)*100)/10+53,Z=z=>Math.round(z*100)/10+554;
const ink='#213e3c',clay='#a44029',gold='#e9b45a',leaf='#6f925d',paper='#faf6ea';
const rows=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1356 1080" width="1356" height="1080">
<title>R4 大木橋及兩岸 · 15–17</title>
<rect width="100%" height="100%" fill="${paper}"/>
<g font-family="Segoe UI, Microsoft JhengHei, sans-serif" fill="${ink}">`];
function text(x,y,label,size=15,fill=ink,weight=400){
  rows.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${label}</text>`);
}
function rect(x,z,w,d,fill,yaw=0,r=0){
  rows.push(`<rect transform="translate(${X(x)} ${Z(z)}) rotate(${Math.round(-yaw*180/Math.PI)})" x="${-5*w}" y="${-5*d}" width="${10*w}" height="${10*d}" rx="${r}" fill="${fill}"/>`);
}
function dot(x,z,r,fill){
  rows.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="${r}" fill="${fill}"/>`);
}
text(53,51,'R4   /   大木橋與兩岸生活',31,ink,700);
text(53,83,'圖區 15 – 17     ·     平面配置     /     X 向右，Z 向下     /     單位 m',17);
text(897,81,'10 m');
rows.push('<path d="M903 90h100" stroke="#213e3c" stroke-width="5"/>');
rect(319.5,0,95,90,'#eae2cc');
rect(319.5,0,95,26,'#acceca');
rect(346,29,4,32,'#acceca');
for(const x of [272,288,304,320,336,352,367])text(X(x)-11,121,String(x),13);
for(const z of [-40,-24,-13,0,13,24,40])text(14,Z(z)+5,String(z),13);
rect(296,-24,48,4.4,'#d3bb96');
rect(343.5,24,47,4.4,'#d3bb96');
rect(320,0,9,42,'#c5976c');
rect(346,24.5,4,7,'#c5976c');
rect(300,11.2,4,3.6,'#c5976c');
for(const f of createEastReach({groundY}).footprints){
  if(f.x<272||f.x>367||Math.abs(f.z)>45)continue;
  if(f.halfWidth)rect(f.x,f.z,f.halfWidth*2,f.halfDepth*2,'#95866e',f.yaw);
  else dot(f.x,f.z,7,'#91a577');
}
const actors=[];
waterfrontLayout((name,build)=>build({
  actor:(role,x,z)=>actors.push([x,z]),block(){},
  item:(key,x,z,yaw=0,w=0,d=0)=>{
    if(['bankTree','bamboo'].includes(key))dot(x,z,key==='bankTree'?13:7,leaf);
    else if(['passenger','workboat'].includes(key))rect(x,z,9.68,2.58,clay,0,12);
    else if(key==='landingSteps')rect(x,z+Math.sign(-z)*1.33,3.72,2.66,'#a48765');
    else if(key==='stoneApron')rect(x,z,8.85,.38,ink);
    else if(key==='teaShed')rect(x,z,5.17,3.47,'#b46240');
    else if(key==='liftNet')rect(x,z+3.68,3.32,3.32,'#468184',0,4);
    else rect(x,z,w||.5,d||.5,w>4?'#b46240':gold,yaw);
  }
}));
for(const [x,z] of actors){ dot(x,z,3.9,paper);dot(x,z,3,ink); }
rows.push('<path d="M53 314H533V794H1003" stroke="#faf6ea" stroke-width="5" fill="none" stroke-dasharray="10 5"/>');
text(61,348,'R3 →',14);
text(949,833,'→ R5',14);
text(85,566,'水面',18,'#346568');
text(85,591,'岸外石階及船隻僅供觀賞',14,'#346568');
dot(330,25,8,'#644386');
text(X(330)-15,Z(25)+26,'Q04',14,'#644386',600);
const keys=[['approach','橋頭'],['crest','橋頂'],['scrolls','山牆掛畫'],['net','吊網'],['moon','圓窗和水階'],
  ['landing','裝卸'],['meal','棚下飲食'],['yard','作業院落']];
text(1035,132,'步行觀察點',22,ink,600);
for(const [i,[key,title]] of keys.entries()){
  const [,x,z]=waterfrontViews.find(v=>v[0]===key);
  const labelZ=key==='yard'?z+2.2:z;
  if(labelZ!==z)rect(x,z+1.1,.18,2.2,clay);
  dot(x,labelZ,12,paper);dot(x,labelZ,10,clay);
  text(X(x)-4,Z(labelZ)+5,String(i+1),14,paper,700);
  text(1035,173+i*47,(i+1)+'    '+title,17,ink,600);
  text(1087,192+i*47,key,14,clay);
}
text(1035,590,'圖例',22,ink,600);
for(const [i,[c,caption]] of [[clay,'新增建物及船隻'],['#95866e','既有固定建物與設施'],[ink,'新增人物'],[gold,'工作物件及馱隊'],[leaf,'樹木與竹叢'],['#644386','原答題點']].entries()){
  rows.push(`<circle cx="1044" cy="${627+i*36}" r="7" fill="${c}"/>`);
  text(1063,633+i*36,caption,16);
}
text(1035,875,'白色虛線沿用既有主路',16,ink,600);
text(1035,905,'橋面 9 × 42 m',16);
text(1035,932,'保留中央 4.4 m 通道',16);
text(1035,959,'未增加可行走地形',16);
text(53,1053,'12C.4F    /    既有地物選繪，人物及植栽以符號表示。兩側圖框為分區界線，並非牆體。',16);
await writeFile('docs/research/qingming-riverside/phase-12c4f-waterfront.svg',rows.join('\n')+'\n</g></svg>\n');
