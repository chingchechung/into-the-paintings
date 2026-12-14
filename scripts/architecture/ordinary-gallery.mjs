import assert from 'node:assert/strict';
import { access,readFile,writeFile } from 'node:fs/promises';
import { buildings } from '../../src/worlds/qingming-riverside/modular-building-registry.js';

const dir = 'docs/evidence/phase-12c2/views/';
const {shots} = JSON.parse(await readFile(dir+'captures.json'));
const names = new Set(shots.map(s=>s.name));
const hosts = new Set(buildings.map(p=>p.id));
const pairs = shots.filter(s=>names.has(s.name+'-proxy'));
assert.equal(pairs.filter(s=>hosts.has(s.name)).length,34);
for (const shot of shots) {
  assert(/^[a-z0-9-]+$/.test(shot.name));
  await access(dir+shot.name+'.jpg');
}
const captions = {canonical:'虹橋原畫視角',fields:'田野與果園',village:'農舍與村落',settlement:'河岸聚落',
  'store-workshop':'碼頭店舖與工坊',water:'水面倒影','street-east':'商街向東','street-west':'商街向西',
  'side-street':'城內側街',posted:'189 號棚架','working-bank':'作業河岸'};
const groups = [
  ['全景與街道',pairs.filter(s=>!hosts.has(s.name))],
  ...['H1','S1','inn','court','dome'].map(k=>[k,pairs.filter(s=>buildings.find(p=>p.id===s.name)?.type===k)]),
  ['專項與操作',shots.filter(s=>!pairs.includes(s)&&!s.name.endsWith('-proxy'))],
];
const options = groups.map(([title,list])=>`<optgroup label="${title}">${list.map(s=>
  `<option value="${s.name}" data-pair="${pairs.includes(s)}" data-view="${s.fov}° · ${s.quality} · Water ${s.water.toUpperCase()} · ${Object.keys(s.lods).length} 棟">${captions[s.name]??s.name}</option>`).join('\n')}</optgroup>`).join('\n');
const html = `<!doctype html>
<html lang="zh-Hant">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>清明上河圖 · 建築對照</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:2.5vw;max-width:1550px;background:#192725;color:#fff9e8;font:16px/1.6 system-ui,sans-serif}
header,nav,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.6rem}
h1{font:normal clamp(1.5rem,3.4vw,2.5rem) serif;margin:.4rem 0 1rem}
a,small{color:#d3c699}small{letter-spacing:.14em}button,select{background:#243935;border:1px solid #68847b;color:inherit;font:inherit;padding:.42rem .8rem;border-radius:.3rem}
button,select,input{cursor:pointer}select{max-width:68vw}button:hover{background:#405d56}
figure{position:relative;margin:1rem 0;aspect-ratio:16/9;background:#13201f;overflow:hidden}
img{position:absolute;inset:0;width:100%;height:100%}#before{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
#edge{position:absolute;left:var(--split);height:100%;width:2px;background:#fff8d5}
label{display:flex;align-items:center;gap:.8rem;flex:1}input{flex:1;accent-color:#d4b56f}
footer{margin-top:.8rem;color:#c5d0cb;font-size:.9rem} [hidden]{display:none}
</style>
<small>走進名畫　/　GATE 12C.2　/　瀏覽器實景</small>
<header><h1>清明上河圖　建築對照</h1>
<nav><button id="prev" aria-label="上一張">←</button><select id="scene" aria-label="選擇視角">${options}</select><button id="next" aria-label="下一張">→</button></nav></header>
<figure><img id="after" alt="製作版實景"><img id="before" alt="原有建築實景"><span id="edge"></span></figure>
<label>原有建築<input type="range" aria-label="調整對照分界" value="50" min="0" max="100">製作版</label>
<footer><span id="note"></span><a href="captures.json">相機與 LOD 紀錄</a></footer>
<script>
const find = s=>document.querySelector(s);
const menu = find('#scene'), range = find('input');
function display() {
  const opt = menu.selectedOptions[0], pair = opt.dataset.pair==='true';
  find('#after').src = opt.value+'.jpg';
  if (pair) find('#before').src=opt.value+'-proxy.jpg';
  for (const sel of ['#before','#edge','label']) find(sel).hidden=!pair;
  find('#note').textContent=(menu.selectedIndex+1)+' / '+menu.length+'　'+opt.dataset.view;
}
function advance(d) { menu.selectedIndex=(menu.selectedIndex+d+menu.length)%menu.length; display(); }
find('#next').onclick=()=>advance(1);
find('#prev').onclick=()=>advance(-1);
menu.onchange=display;
range.oninput=()=>find('figure').style.setProperty('--split',range.value+'%');
range.oninput();
display();
</script>
</html>`;
await writeFile(dir+'index.html',html+'\n');
console.log(pairs.length,'matched pairs and',shots.length-pairs.length*2,'additional views');
