// Walkable additions are wholly inside the two 4A study boxes.
// Diagram coordinates use world X right, negative Z up.
import {writeFile} from 'node:fs/promises';
import {createCityReach} from '../../src/worlds/qingming-riverside/handscroll-city.js';
const original=createCityReach({groundY:()=>1.2});
const parts=[`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1170" viewBox="0 0 1500 1170">
<title>R3　校場、城門與府第</title><rect width="1500" height="1170" fill="#fff8e9"/>
<g font-family="system-ui,sans-serif" fill="#193d39"><text x="48" y="52" font-size="30">清明上河圖　／　從校場到府第　09—14</text>
<text x="48" y="88" font-size="18">灰褐　原有建築　　　淺綠　新增地面　　　青綠　新增建築　　　赭紅　活動　　　金色　可步行路線　　　藍點　觀察位置</text>`];
function panel(x,y,s,ox,oz,w,h){
  const X=u=>x+s*(u-ox),Y=v=>y+s*(v-oz);
  const rect=(a,b,c,d,fill='#997f69')=>parts.push(`<rect x="${X(a)}" y="${Y(b)}" width="${c*s}" height="${d*s}" fill="${fill}"/>`);
  const line=(points,width)=>parts.push(`<polyline points="${points.map(([a,b])=>X(a)+','+Y(b)).join(' ')}" fill="none" stroke="#f1bf6f" stroke-width="${width*s}" stroke-linejoin="round"/>`);
  const label=(a,b,t,size=16)=>parts.push(`<text text-anchor="middle" x="${X(a)}" y="${Y(b)}" font-size="${size}" stroke="#fff8e9" stroke-width="3" paint-order="stroke">${t}</text>`);
  const eye=(a,b)=>parts.push(`<circle cx="${X(a)}" cy="${Y(b)}" r="5" fill="#235891" stroke="#fff8e9"/>`);
  const newBuild=(...v)=>rect(...v,'#447d70'),activity=(...v)=>rect(...v,'#b85336');
  parts.push(`<clipPath id="frame-${x}-${y}"><rect x="${x}" y="${y}" width="${s*w}" height="${s*h}"/></clipPath><g clip-path="url(#frame-${x}-${y})">`);
  rect(ox,oz,w,h,'#ede5cf');
  rect(ox,-51,w,h-(-51-oz),'#ded7ba');
  for(const o of original.footprints)if(o.x>=ox&&o.x<=ox+w&&o.z>=oz&&o.z<=oz+h&&o.halfWidth&&o.id!=='city-gate-vault')
    rect(o.x-o.halfWidth,o.z-o.halfDepth,o.halfWidth*2,o.halfDepth*2);
  if(ox<92){
    rect(55,-79,34,28,'#bfd2af');
    line([[67,-24],[67,-39],[67,-47],[67,-55],[70,-59],[70,-73]],2.9);
    line([[67,-55],[84,-55],[85,-70]],1.6);
    newBuild(65,-78,10,4.5);
    newBuild(78,-78,8,4);
    newBuild(56,-52,9,2);
    newBuild(69,-52,19,2);
    for(const z of [-70,-64])for(let i=0;i<3;i++)activity(57.5,z+i*1.52,8,.65);
    // The two trios occupy opposite legs of one east-field circuit.
    parts.push(`<rect x="${X(77)}" y="${Y(-72.5)}" width="${6*s}" height="${12*s}" rx="${3*s}" fill="none" stroke="#b85336" stroke-width="${.44*s}"/>`);
    for(const x of [77,83]){
      const sign=x===77?-1:1;
      parts.push(`<path d="M${X(x-.65)} ${Y(-66.5-sign*.7)} l${s*.65} ${sign*s*1.4} l${s*.65} ${-sign*s*1.4}" fill="none" stroke="#b85336" stroke-width="${s*.42}"/>`);
    }
    eye(71.5,-66.5);
    for(const a of [[67,-54],[61,-57],[68,-64],[74,-71],[84,-54]])eye(...a);
  }
  if(ox+w>250){
    rect(229,-79,29,28,'#bfd2af');
    line([[231,-39.9],[233,-40],[233,-56],[244,-56],[244,-69.7],[252,-70.94],[254,-71]],2.1);
    line([[233,-57],[231.9,-61],[231.9,-75]],1.7);
    newBuild(229.5,-52,2,1.6);newBuild(234.5,-52,22.5,1.6);
    newBuild(240,-77,11,5);newBuild(230.5,-75,2.8,14);
    newBuild(235,-68,5,5);newBuild(251,-68.8,5,6.6);
    newBuild(234,-61.4,8.5,1);newBuild(245.5,-61.4,11,1);newBuild(249.2,-58.1,7.4,4.53);
    rect(234.1,-76.4,5.42,6.04,'#78aead');
    for(const a of [[233,-45],[233,-54],[244,-57],[244,-63],[231.9,-65],[237,-69],[253,-73]])eye(...a);
  }
  parts.push('</g>');
  return {line,label,eye,rect,activity};
}
const a=panel(54,125,6,46,-88,232,76);
a.rect(93,-51,6,38,'#77a9ab');
a.line([[46,-24],[278,-24]],4.3);
a.line([[142,-24],[142,-40],[231,-40],[231,-24]],2.5);
a.line([[231,-40],[243,-40],[243,-44]],2);
for(const u of [85,103,120,131,154,165,181,200,215,237,257])a.activity(u,-29,5,1.5);
for(const u of [57,88,100,120,143,180,210,230,267])a.eye(u,-24);
for(const [x,z,t] of [[72,-82,'09　校場'],[92,-41,'10　橋與車'],[112,-54,'11　城樓'],[166,-53,'客棧'],[193,-53,'13　圓頂'],[244,-82,'12–14　府第'],[68,-16,'虹橋來路 →'],[177,-16,'Q03　城內商業街'],[256,-15,'14　往大木橋 →']])a.label(x,z,t,17);
parts.push('<text x="52" y="626" font-size="22">09–10　／　校場　34 × 28 m</text><text x="838" y="626" font-size="22">12–14　／　府第　29 × 28 m</text>');
const b=panel(54,650,12.5,52,-81,49,38);
for(const t of [[70,-75,'觀禮臺'],[82,-75,'亭'],[61,-65,'隊列'],[80,-68,'騎隊'],[72,-62,'留白'],[67,-48,'欄門'],[87,-47,'觀禮'],[96,-45,'水道']])b.label(...t);
const c=panel(827,650,12.5,222,-81,41,38);
for(const t of [[245,-74,'主樓'],[237,-72,'池石'],[231.9,-67,'廊'],[244,-61,'圓門'],[244,-55,'前庭'],[253,-64,'側翼'],[237,-65,'亭'],[244,-46,'既有小院'],[233,-49,'彩門'],[254,-74,'後園']])c.label(...t);
parts.push('<text x="54" y="1154">上方為 −Z，右方為 +X。配置示意，觀察點與模型位置以實測為準。主路 840.344 m 不變。</text></g></svg>');
await writeFile('docs/research/qingming-riverside/phase-12c4e-city.svg',parts.join('\n')+'\n');
