// Regenerate the original, distributable before/after schematics from R1 data.
import {writeFile} from 'node:fs/promises';
import {createWestReach} from '../../src/worlds/qingming-riverside/handscroll-west.js';
import {groundY} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {ruralLayout} from '../../src/worlds/qingming-riverside/rural-layout.js';

const {actors,props}=ruralLayout();
const west=createWestReach({groundY});
const X=x=>Math.round((x+257)*100)/10,Y=z=>Math.round((51-z)*100)/10;
const tan='#ebd5a4',ink='#213e37',vermilion='#b4432b';
const circle=(x,z,r,color)=>`<circle cx="${X(x)}" cy="${Y(z)}" r="${r}" fill="${color}"/>`;
function rect(x,z,w,d,c,yaw=0){
  return `<rect x="${X(x-w/2)}" y="${Y(z+d/2)}" width="${Math.round(100*w)/10}" height="${Math.round(100*d)/10}" fill="${c}" transform="rotate(${(yaw*180/Math.PI).toFixed(1)} ${X(x)} ${Y(z)})"/>`;
}
function map(after){
  const solids=west.footprints.filter(o=>o.x<=-152&&o.z>13&&!o.id.startsWith('r1-'));
  const runs=west.roads.filter(r=>r.region==='R1');
  const scenery=[
    rect(-204.5,32,105,38,'#d2d6b5'),rect(-204.5,11,105,4,'#96bdba'),rect(-215,36,6,30,'#96bdba'),
    rect(-236,40,23,8,'#b4ba87'),rect(-207,40,8,8,'#b4ba87'),
    rect(-169.5,34.7,20.5,11.8,'#ceb581'),rect(-204.5,24,105,4.2,tan),
    ...runs.map(r=>`<polyline points="${r.points.map(([x,z])=>[X(x),Y(z)].join(',')).join(' ')}" fill="none" stroke="${tan}" stroke-width="${r.width*10}"/>`),
    rect(-215,24.5,6,7,'#bc8b56'),
    ...solids.map(o=>o.radius?circle(o.x,o.z,6,'#839766'):rect(o.x,o.z,2*o.halfWidth,2*o.halfDepth,
      o.id==='rural-stage-deck'?'#823f36':'#665647',o.yaw)),
    circle(-192,25.6,6,'#35788d'),
  ];
  if(after)scenery.push(
    rect(-190.22,38.6,1.95,6.44,tan),rect(-203.4,29.8,11.94,2.31,tan,.032),
    ...west.footprints.filter(o=>o.id==='r1-willow').map(o=>circle(o.x,o.z,9,'#517455')),
    ...props.map(o=>rect(o.x,o.z,Math.max(.4,o.width),Math.max(.4,o.depth),'#92541c',o.yaw)),
    ...actors.map(a=>circle(a.x,a.z,3.75,a.kind==='semi'?vermilion:ink)),
  );
  return `<g transform="translate(65,${after?612:116})">
    <text y="-18" font-size="21" font-weight="bold">${after?'B    R1  ·  原有腹地內配置':'A    PR #20  ·  主要道路和既有建築'}</text>
    ${scenery.join('\n    ')}
    <g fill="#fff" text-anchor="middle" font-size="14">
      <text x="220" y="38">田舍</text><text x="666" y="64">農宅</text><text x="890" y="78">戲臺</text>
    </g>
    <g font-size="14" text-anchor="middle">
      <text x="133" y="275">01　田野</text><text x="420" y="270">小橋</text>
      <text x="347" y="275">02　紙鳶</text><text x="536" y="275">03　村口</text>
      <text x="650" y="304">Q02</text><text x="890" y="275">04　戲臺環路</text><text x="1000" y="275">→ R2a</text>
      <text x="525" y="405">近岸　／　河面</text>
    </g>
  </g>`;
}
await writeFile('docs/research/qingming-riverside/phase-12c4b-r1-layout.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="1128" viewBox="0 0 1180 1128">
  <title>R1 · 01–04 近岸配置對照</title>
  <desc>Existing field loop and theater loop, unchanged main route and R1 additions in plan view. The center aisle remains clear.</desc>
  <rect width="1180" height="1128" fill="#faf6eb"/>
  <g font-family="system-ui,sans-serif" fill="${ink}">
    <text x="65" y="46" font-size="28">清明上河圖　／　鄉野至戲臺　　01—04</text>
    <text x="1115" y="45" text-anchor="end" font-size="16">世界座標　+X →　+Z ↑　　105 m</text>
    ${map(false)}
    ${map(true)}
    <g transform="translate(65,1070)" font-size="16">
      <circle r="6" fill="${vermilion}"/><text x="13" y="6">低頻動作</text>
      <circle cx="130" r="6"/><text x="144" y="6">固定人物</text>
      <rect x="260" y="-6" width="12" height="12" fill="#92541c"/><text x="285" y="6">生活物件</text>
      <circle cx="414" r="7" fill="#517455"/><text x="429" y="6">新增柳樹</text>
      <path d="M935 0h100m-100 -5v10m100 -10v10" stroke="${ink}" stroke-width="2"/><text x="962" y="-9">10 m</text>
      <text y="36" font-size="14">近岸示意，人物點和樹冠放大。未繪出既有移動人物及細部植栽。原有主路、環路、戲臺及岸線維持原位。</text>
    </g>
  </g>
</svg>\n`);
west.rural.dispose();
