// The same coordinates serve runtime placement and this public schematic.
import {writeFile} from 'node:fs/promises';
import {createWestReach} from '../../src/worlds/qingming-riverside/handscroll-west.js';
import {groundY} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {riverCraft,riversideLayout} from '../../src/worlds/qingming-riverside/riverside-layout.js';
const {actors,items}=riversideLayout(48);
const west=createWestReach({groundY});
const X=x=>Math.round((x+152)*100)/10,Y=z=>Math.round((46-z)*100)/10;
const ink='#203f3a',tan='#ecd5a8',red='#b6381c',umber='#a5621f',teal='#14626c';
const dot=(x,z,r,c)=>`<circle cx="${X(x)}" cy="${Y(z)}" r="${r}" fill="${c}"/>`;
function rect(x,z,w,d,c,yaw=0){
  return `<rect x="${X(x-w/2)}" y="${Y(z+d/2)}" width="${Math.round(w*100)/10}" height="${Math.round(d*100)/10}" fill="${c}" transform="rotate(${(yaw*180/Math.PI).toFixed(1)} ${X(x)} ${Y(z)})"/>`;
}
function panel(after){
  const footprints=west.footprints.filter(o=>o.x>=-152&&o.x< -52&&o.z>=-36&&!o.id.startsWith('bank-'));
  const objects=[
    rect(-102,5,100,82,'#d7dbbc'),rect(-102,0,100,26,'#a3cac8'),
    rect(-102,24,100,5,tan),rect(-113,18.5,3.9,11,tan),rect(-113,10.5,6,5,'#ca925e'),
    ...footprints.map(o=>o.radius?dot(o.x,o.z,8,'#759065'):rect(o.x,o.z,o.halfWidth*2,o.halfDepth*2,'#64574a',o.yaw)),
    ...riverCraft.slice(0,after?4:3).map(({x,z,length,width},n)=>rect(x,z,length,width,n===3?teal:'#6c7770')),
    '<path d="M150 274h440m-440 18h440" stroke-dasharray="6 5" stroke="#90804e" fill="none"/>',
  ];
  if(after)objects.push(
    rect(-102.53,9.34,12.16,4.62,teal),
    ...items.map(o=>rect(o.x,o.z,o.width||.6,o.depth||.45,umber,o.yaw)),
    ...actors.map(a=>dot(a.x,a.z,4.1,a.kind==='semi'?red:ink)),
  );
  return `<g transform="translate(58,${after?1025:118})">
    <text y="-20" font-size="21" font-weight="bold">${after?'B　12C.4C　／　利用原有路肩、碼頭及河面':'A　PR #21　／　保留河道、道路、船隻及既有建築'}</text>
    ${objects.join('\n    ')}
    <g font-size="15" text-anchor="middle">
      <g fill="white"><text x="150" y="110">倉房</text><text x="310" y="132">貨棧</text>
        <text x="510" y="137">客舍</text><text x="656" y="105">民宅</text><text x="795" y="150">商鋪</text>
        <text x="240" y="312">作坊</text><text x="183" y="721">對岸長屋</text><text x="570" y="730">對岸店屋</text>
      </g>
      <text x="50" y="225">R1 →</text><text x="200" y="225">待運與推車</text>
      <text x="390" y="225">↓ 碼頭支路</text><text x="665" y="225">沿岸前行</text><text x="946" y="225">→ R2b</text>
      <text x="310" y="426">05　碼頭與貨船</text><text x="496" y="426">06　木筏</text><text x="703" y="426">07　雙桅</text>
      <text x="492" y="643">牽繩隊列</text><text x="919" y="488">河面寬 26 m</text>
    </g>
  </g>`;
}
await writeFile('docs/research/qingming-riverside/phase-12c4c-r2a-layout.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1116" height="1970" viewBox="0 0 1116 1970">
  <title>河岸與水運　05–07</title><desc>PR #21 and R2a additions, X −152 to −52 metres. Both banks retain their original extent.</desc>
  <rect width="1116" height="1970" fill="#faf6eb"/>
  <g font-family="system-ui,sans-serif" fill="${ink}">
    <text x="58" y="49" font-size="28">清明上河圖　／　河岸與水運　　05—07</text>
    <text x="1058" y="47" text-anchor="end" font-size="16">世界座標　+X →　+Z ↑　　100 m</text>
    ${panel(false)}
    ${panel(true)}
    <g transform="translate(58,1890)" font-size="16">
      <circle r="6" fill="${red}"/><text x="12" y="6">低頻動作</text><circle cx="137" r="6"/><text x="150" y="6">固定人物</text>
      <rect x="264" y="-6" width="12" height="12" fill="${umber}"/><text x="288" y="6">貨物與設施</text>
      <rect x="410" y="-6" width="12" height="12" fill="${teal}"/><text x="435" y="6">新增船筏</text>
      <path d="M550 0h62" stroke-dasharray="6 5" stroke="#90804e"/><text x="624" y="6">既有人物動線</text>
      <path d="M900 0h100m-100 -5v10m100 -10v10" stroke="${ink}" stroke-width="2"/><text x="932" y="-9">10 m</text>
      <text y="40" font-size="15">兩圖共用場景定位標籤。人物與樹冠放大，船隻以外框表示。未繪行船、移動人物及細件。圖號標示取材主題。</text>
    </g>
  </g>
</svg>\n`);
