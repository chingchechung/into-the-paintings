// Rebuild only the ignored, offline atlas. No server, external assets or CDN.
import assert from 'node:assert/strict';
import {readFile,writeFile,copyFile,access} from 'node:fs/promises';
import {anchors,courtyard,sections,artworkX} from '../../src/worlds/qingming-riverside/handscroll-mapping.js';
import rows from '../../docs/research/qingming-riverside/phase-12c4a-coverage.json' with {type:'json'};

const dir='.review-output/phase-12c4a/gallery';
const all=[...anchors,courtyard];
const num=i=>String(i).padStart(2,'0');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const percent=n=>(n*100).toFixed(1)+'%';
// CSS percentages are fractions of the overflow, not the image dimensions.
const centred=(u,scale)=>percent(Math.max(0,Math.min(1,(u*scale-.5)/(scale-1))));
const pages=[];
assert.equal(rows.length,22);
await copyFile('docs/research/qingming-riverside/phase-12c4a-layout.svg',dir+'/layout.svg');
for(const row of rows){
  const {tile,regions,title,visible,world,gaps,next,items,manualPages}=row;
  const id=num(tile), src='../artwork/tiles/'+id+'.jpg', shot='world/'+id+'.jpg';
  await Promise.all([src,shot].map(f=>access(dir+'/'+f)));
  const camera=JSON.parse(await readFile(dir+'/world/'+id+'.json','utf8'));
  assert.equal(camera.tile,tile);
  const matching=all.filter(a=>a.tile===tile);
  assert(matching.length);
  const [u,v]=row.focus;
  const missing=items.filter(i=>i.status==='MISSING').map(i=>escape(i.label));
  pages.push(`<article id="t${id}" data-regions="${regions.join(' ')}">
    <header><span class="folio">${id}</span><div><small>${regions.join(' · ')}　／　卷面左起 ${percent(artworkX(tile,u))}</small>
      <h2>${escape(title)}</h2></div><a href="#top">回到卷首 ↑</a></header>
    <div class="pair">
      <figure><a href="${src}" target="_blank" rel="noopener"><img alt="原圖段 ${id}" src="${src}"></a>
      <figcaption>故宮清院本　·　圖 ${id} 原方向　／　點圖另開預覽</figcaption></figure>
      <figure><a href="${shot}" target="_blank" rel="noopener"><img src="${shot}" alt="${escape(camera.title)}"></a>
      <figcaption>實景　·　${escape(camera.title)}　／　相機 XYZ (${camera.pose.position.map(n=>n.toFixed(1)).join(', ')}) m</figcaption></figure>
    </div>
    <div class="detail">
      <figure><div class="focus" tabindex="0" role="img" aria-label="圖 ${id} 局部，可用滑鼠調整"
        style="background-image:url(${src});background-position:${centred(u,3)} ${centred(v,3*1.86*2036/(tile===22?3024:3080))}"></div>
        <figcaption>局部放大　·　原圖 (${percent(u)}, ${percent(v)})　／　移動滑鼠可查閱</figcaption>
      </figure>
      <div><h3>直接觀察</h3><p>${escape(visible)}</p>
        ${manualPages?`<p class="note">故宮教師手冊對照　印刷頁 ${escape(manualPages)}，用途仍須按個案判讀。</p>`:''}
        <h3>現有世界</h3><p>${escape(world)}</p><p>${escape(gaps)}</p>
        <p class="missing"><b>MISSING</b>　${missing.join('、')}</p>
        <h3>建議研究方向</h3><p>${escape(next)}</p>
      </div>
    </div>
    <details><summary>展開分項判讀及地標座標　·　${items.length} 筆</summary>
    <table><thead><tr><th>項目</th><th>主題</th><th>狀態</th><th>判讀</th></tr></thead><tbody>
    ${items.map(i=>`<tr><td>${escape(i.category)}</td><td>${escape(i.label)}</td><td class="${i.status}">${i.status}</td><td>${escape(i.note)}</td></tr>`).join('')}
    </tbody></table><h3>參照點　·　世界 XZ（公尺）</h3>
    ${matching.map(a=>`<p><code>${a.id}</code>　(${a.world.join(', ')})　${a.support}　／　可信度 ${({high:'高',medium:'中',low:'低'})[a.confidence]}</p>`).join('')}
    <small>參照點代表對應地段。缺失場景的照片僅顯示該處現況。物件中心未必可站立。</small></details>
    </article>`);
}
await writeFile(dir+'/index.html',`<!doctype html>
<html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>清明上河圖・卷中與眼前</title>
<style>
*{box-sizing:border-box}html{scroll-padding-top:7rem}body{margin:auto;background:#f6f1e6;color:#243934;font:16px/1.65 system-ui,sans-serif}
main,.wrap{width:min(94%,1440px);margin:auto}a{color:inherit}small,figcaption,.note{color:#645d4d;font-size:.85rem}
.hero{background:#173832;color:#fffae8;padding:2.4rem 0 1.4rem}.hero small,.hero b{color:#f1ce8d}
h1,h2,.folio{font-family:Georgia,'Noto Serif TC',serif;font-weight:500;margin:0;letter-spacing:.05em}
h1{font-size:clamp(28px,3vw,48px)}h2{font-size:1.8rem}h3,p{margin:.3rem 0 .65rem}h3{font-size:1rem;color:#356158}
nav{position:sticky;top:0;z-index:1;background:#fffaf0;box-shadow:0 2px 8px #43381b1c;padding:.5rem 0}
nav .wrap{display:flex;gap:.5rem;align-items:center;overflow:auto;white-space:nowrap}
button,select{font:inherit;padding:.3rem .8rem;border:1px solid #c8b995;background:transparent;color:inherit;border-radius:.35rem;cursor:pointer}
button[aria-pressed=true]{background:#235049;color:white}select{margin-left:auto}
.banner{width:100%;display:block;margin-top:.9rem}article{margin:1.6rem 0 3.5rem;border-top:2px solid #867353}
header{display:flex;align-items:center;gap:1.5rem;padding:.8rem 0}header a{margin-left:auto;font-size:.85rem}.folio{font-size:3rem;color:#aa4c33}
.pair,.detail{display:grid;gap:1.5rem;grid-template-columns:1fr 1fr}.detail{margin-top:1.5rem;grid-template-columns:2fr 3fr}
figure{margin:0}img{display:block;width:100%}.pair img{aspect-ratio:1.50;object-fit:contain;background:#1a2e2d}
.focus{aspect-ratio:1.86;background-size:300% auto;background-repeat:no-repeat;cursor:zoom-in}
figcaption{margin:.4rem 0}.missing,.MISSING{color:#923927}.missing{padding:.35rem .65rem;background:#ab4c2811;border-left:2px solid #ad5033}
details{border:1px solid #cebf9f;border-radius:.3rem;padding:.8rem 1rem;margin:1rem 0;overflow:auto}summary{cursor:pointer;font-weight:600}
table{width:100%;margin:1rem auto;border-collapse:collapse;text-align:left;font-size:.9rem}td,th{padding:.45rem;border-bottom:1px solid #d8cbb1}
@media(max-width:800px){.pair,.detail{grid-template-columns:1fr}h2{font-size:1.2rem}}
</style>
<body id="top"><div class="hero"><div class="wrap"><small>走進名畫　／　清院本　·　1736　　館藏 3782　　僅供本機研究及驗收</small>
<h1>清明上河圖　卷中與眼前</h1>
<p>由右向左讀卷，從鄉野走向金明池。全卷 22 圖，六區可交疊。右欄為實際瀏覽器畫面，部分高視角用來觀察建築群。</p>
<img class="banner" src="../artwork/4096.jpg" alt="全卷，由右向左"></div></div>
<nav><div class="wrap"><button data-region="all" aria-pressed="true">全卷 01–22</button>
${sections.map(s=>`<button data-region="${s.id}" aria-pressed="false">${s.name}</button>`).join('')}
<select aria-label="跳至圖號"><option value="">選圖</option>${rows.map(r=>`<option value="t${num(r.tile)}">${num(r.tile)}　${escape(r.title)}</option>`).join('')}</select></div></nav>
<main>
<details id="layout"><summary>六區世界配置圖　／　現有主路與地標、四處支路提案</summary>
<a href="layout.svg"><img src="layout.svg" alt="六區世界配置圖"></a></details>
<p class="note">原畫由教師提供，圖段含裝裱邊界。人物數量為目視概估。歷史解說與候選地點詳見 <a href="../../../docs/phase-12c4a-missing-landmarks.md">地標考證</a>。開發提案尚未實作。</p>
<p class="note">COMPLETE 已有代表性　·　PARTIAL 部分完成　·　PROXY 簡化替代　·　MISSING 缺少　·　UNCERTAIN 待考　·　OUT OF SCOPE 建議不納入</p>
${pages.join('\n')}</main>
<script>
const select=document.querySelector('select'), buttons=document.querySelectorAll('[data-region]');
function filter(region){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.region===region));
  for(const a of document.querySelectorAll('article'))a.hidden=region!=='all'&&!a.dataset.regions.split(' ').includes(region);
}
for(const b of buttons)b.onclick=()=>{filter(b.dataset.region);select.value='';document.querySelector('article:not([hidden])').scrollIntoView()};
select.onchange=()=>{if(select.value){filter('all');document.getElementById(select.value).scrollIntoView()}};
for(const el of document.querySelectorAll('.focus')){
  const original=el.style.backgroundPosition;
  el.onpointermove=e=>{const r=el.getBoundingClientRect();el.style.backgroundPosition=100*(e.clientX-r.left)/r.width+'% '+100*(e.clientY-r.top)/r.height+'%'};
  el.onpointerleave=()=>el.style.backgroundPosition=original;
}
</script></body></html>`);
