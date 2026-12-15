// Draw original, shareable site plans. Only the private atlas includes art.
import {writeFile} from 'node:fs/promises';
import {Scene} from 'three';
import {createRiversideArchitecture} from '../../src/worlds/qingming-riverside/architecture-prototype.js';
import {createRainbowBridge} from '../../src/worlds/qingming-riverside/bridge-prototype.js';
import {createRiversideLandscape} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {marketLayout} from '../../src/worlds/qingming-riverside/market-layout.js';
import {prototypeBoatPoses} from '../../src/worlds/qingming-riverside/river-prototype.js';
import {primaryRoads} from '../../src/worlds/qingming-riverside/handscroll-layout.js';

const site=createRiversideArchitecture(),bridge=createRainbowBridge(site.createMarketStalls);
const trees=createRiversideLandscape(new Scene(),{width:172}).footprints;
const [cargo,skiff]=prototypeBoatPoses(6);
const X=x=>Math.round((x+52)*100)/10,Y=z=>Math.round((41-z)*100)/10;
const ink='#153f3e',rust='#bc4932',gold='#b57532',canopy='#886748';
function rect(x,z,w,d,c,yaw=0){
  return `<rect x="${X(x-w/2)}" y="${Y(z+d/2)}" width="${(10*w).toFixed(2)}" height="${(10*d).toFixed(2)}" fill="${c}" transform="rotate(${(yaw*180/Math.PI).toFixed(1)} ${X(x)} ${Y(z)})"/>`;
}
function dot(x,z,r,c){
  return `<circle cx="${X(x)}" cy="${Y(z)}" r="${r}" fill="${c}" stroke="#fff9e7" stroke-width=".8"/>`;
}
function panel(density,y){
  const {actors,items}=marketLayout(density||'A');
  const points=primaryRoads.find(r=>r.region==='R2b').points;
  const shapes=[rect(0,0,104,82,'#dcdfc2'),rect(0,0,104,26,'#a4cbc7'),rect(0,0,8.6,42,'#bcb398'),
    `<polyline points="${points.map(([x,z])=>X(x)+','+Y(z)).join(' ')}" fill="none" stroke="#efd6a6" stroke-width="36"/>`,
    rect(cargo.x,cargo.z,13.8,3.85,'#557977'),rect(skiff.x,skiff.z,6.3,2.12,'#557977',skiff.yaw),
    ...site.dockSupports.map(d=>rect((d.minX+d.maxX)/2,(d.minZ+d.maxZ)/2,2.45,3.68,canopy)),
    ...trees.filter(o=>Math.abs(o.x)<51&&Math.abs(o.z)<40).map(o=>dot(o.x,o.z,7,'#7f9561')),
    ...[...site.footprints,...bridge.footprints].filter(o=>['shop-wall','counter-top'].includes(o.id)&&Math.abs(o.z)<38)
      .map(o=>rect(o.x,o.z,2*o.halfWidth,2*o.halfDepth,o.id==='shop-wall'?'#776456':canopy,o.yaw)),
    dot(-22.6,23.4,5,'#3b6fa2'),dot(-19.4,18.5,5,'#73569a')];
  if(density){
    for(const p of items)shapes.push(rect(p.x,p.z,p.width,p.depth,gold,p.yaw));
    for(const a of actors){
      const ship=a.zone==='cargo'?cargo:a.zone==='skiff'?skiff:null;
      const c=Math.cos(ship?.yaw||0),s=Math.sin(ship?.yaw||0);
      const x=(ship?.x||0)+c*a.x+s*a.z,z=(ship?.z||0)+c*a.z-s*a.x;
      shapes.push(dot(x,z,3.91,a.kind==='semi'?rust:ink));
    }
  }
  const title=density?'方案 '+density+'　／　新增 '+actors.length+' 人':'PR #22　／　保留既有建築、棚攤與通道';
  return `<g transform="translate(54,${y})"><text y="-16" font-size="21" font-weight="bold">${title}</text>
    ${shapes.join('\n    ')}
    <g font-size="15" text-anchor="middle">
      <text x="51" y="179">R2a →</text><text x="266" y="102">茶食傘棚</text>
      <text x="442" y="80">花木輪車</text><text x="593" y="78">布卷與地攤</text>
      <text x="280" y="221">C2</text><text x="331" y="248">Q01</text><text x="725" y="307">碼頭</text>
      <text x="383" y="412">貨船</text><text x="620" y="416">虹橋</text>
      <text x="273" y="524">接貨</text><text x="596" y="520">岸邊圍觀</text>
      <text x="648" y="772">布棚食肆</text><text x="880" y="774">牲畜與挑運</text><text x="989" y="655">→ R3</text>
    </g></g>`;
}
await writeFile('docs/research/qingming-riverside/phase-12c4d-market.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1148" height="2810" viewBox="0 0 1148 2810">
<title>虹橋市集　08–09</title><desc>Three plans at the same scale. The orange central path crosses from the upper near bank to the lower far bank.</desc>
<rect width="1148" height="2810" fill="#fff9e7"/>
<g font-family="system-ui,sans-serif" fill="${ink}">
<text x="54" y="43" font-size="26">清明上河圖　／　虹橋與兩岸市集　08—09</text>
<text x="1094" y="40" text-anchor="end">+X →　+Z ↑　／　104 m</text>
<text x="54" y="77" font-size="15">共用定位標籤　　深綠點為新增固定人物，紅點為低頻動作人物，黃褐色為新增物件。圖中省略原有行人。</text>
${panel(null,143)}${panel('A',1042)}${panel('B',1941)}
<text x="54" y="2791" font-size="15">藍點為原畫視角，紫點為 Q01。船位取第六秒。人物點略放大。校場與城門方向保留至後續階段。</text></g>
</svg>\n`);
