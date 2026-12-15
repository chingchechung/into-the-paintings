// Extend a fresh private copy. The original 22 plates stay available for audit.
import assert from 'node:assert/strict';
import {access,copyFile,cp,readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const base='.review-output/phase-12c4b',old='.review-output/phase-12c4a/gallery',dir=base+'/gallery';
const titles=[
  ['牧牛與田埂','隔著田舍和木圍欄看兩名牧者。田邊有農具、收束的作物，靠水一側有載貨木車。','水田只以田埂和作物帶暗示。沒有新增水面或牽引牲畜，載物內容為詮釋。'],
  ['小橋邊的紙鳶','由小木橋望向兩條牽線與高低錯開的紙鳶。岸側挑擔歇腳，與放鳶小群保持距離。','風箏形制為近似。未重建所有遠舟和隨行者。'],
  ['村口紅轎','藍邊紅轎、四人抬杠、鼓笛及高幡沿路排列。穿過村口，可走到有柴垛、陶甕與籬門的農宅。','以一段定格行列指涉迎親。人物身分、農具用途及宅院位置是詮釋，遠亭與完整隨行隊伍尚缺。'],
  ['戲臺與觀眾','保留戲臺。扇形坐席與站立人群分列中道兩側，臺上有雙主角及伴奏，外側為傘攤和挑擔。','為通行保留中道，減少外圍人數。演目、角色和攤售內容未定，未增建推測的廟門。'],
];
const extras=[['forward','鄉道正向'],['reverse','鄉道反向'],['bank','岸邊歇腳'],['yard','農宅籬院'],
  ['approach','沿環路接近戲臺'],['side','戲臺外圍與傘攤'],['aisle','觀眾中道'],['departure','離開戲臺往 R2a']];
const figure=(file,title)=>`<figure><a href="${file}" target="_blank" rel="noopener"><img src="${file}" alt="${title}"></a><figcaption>${title}</figcaption></figure>`;
const data=async run=>JSON.parse(await readFile(base+'/'+run+'/report.json','utf8')).runs.filter(r=>r.quality==='review');
const [before,after]=await Promise.all(['pr20','r1'].map(data));
for(const [i,r] of before.entries()){
  assert.deepEqual(r.pose,after[i].pose);
  assert.equal(r.fov,after[i].fov);
  if(i<12)assert.equal(r.support.eyeHeight,1.66);
}
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  for(const [id,x,y,width,height] of [[1,770,1300,410,240],[2,2170,1080,350,165],[3,820,1370,750,290],[4,650,1150,630,435]]){
    const path=base+'/study-'+id+'.png';
    try{await access(path);}catch{
      await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+id+'.jpg').href);
      assert.equal(await p.locator('img').evaluate(e=>e.width),3080);
      await p.screenshot({path,clip:{x,y,width,height}});
    }
  }
  await cp(old,dir,{recursive:true,force:false,errorOnExist:true});
  await copyFile('docs/research/qingming-riverside/phase-12c4b-r1-layout.svg',dir+'/r1.svg');
  const original=await readFile(old+'/index.html','utf8');
  let page=original.replace('右欄為實際瀏覽器畫面，部分高視角用來觀察建築群。','01–04 為同一站位、同一方向的步行視角。05–22 保留上版圖文。')
    .replace('開發提案尚未實作。','下方各圖的歷史分項表保留 PR #20 判讀。')
    .replace('</style>',`.changes{background:#ecede1;padding:1rem;border-left:3px solid #496e53}
    .extra{display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:1rem}
    .comparison img{aspect-ratio:16/9}.more{margin:1.4rem 0}.more img{max-height:310px;object-fit:contain;background:#e7deca}
    </style>`)
    .replace('<main>',`<main><details><summary>鄉野至戲臺　／　改造前後配置圖與八個步行視角</summary>
      <a href="r1.svg"><img src="r1.svg" alt="R1 配置圖" style="max-width:890px;margin:auto"></a>
      <section class="extra">${extras.map(([n,t])=>figure('../r1/'+n+'.jpg',t)).join('')}</section></details>`);
  for(let i=0;i<4;i++){
    const {name,pose}=after[i], [scene,work,missing]=titles[i];
    const start=page.indexOf('<article id="t'+name+'"'),end=page.indexOf('</article>',start);
    assert(start>0&&end>start);
    const row=page.slice(start,end);
    const current=row.slice(0,row.indexOf('<div class="pair">'))+
      `<section class="pair comparison">${figure('../pr20/'+name+'.jpg','PR #20　／　改善前')}${figure('../r1/'+name+'.jpg','12C.4B　／　'+scene)}</section>
      <p class="note">站位 XZ (${pose.position[0]}, ${pose.position[2]}) m　／　眼高 1.66 m　／　步行視野 62°　／　點圖開啟原尺寸</p>
      <section class="pair more">${figure('../study-'+(i+1)+'.png','原畫局部　／　'+scene)}
      <div class="changes"><h3>可從路上辨識</h3><p>${work}</p><h3>簡化與待考</h3><p>${missing}</p>
      <a href="../artwork/tiles/${name}.jpg">查看原圖段</a>　·　<a href="world/${name}.jpg">上版圖錄取景</a></div></section>`+
      row.slice(row.indexOf('<div class="detail">')).replace('現有世界','PR #20 舊版世界').replace('建議研究方向','上版研究提案').replace('展開分項判讀','展開 PR #20 分項判讀');
    page=page.slice(0,start)+current+page.slice(end);
  }
  assert.equal(page.slice(page.indexOf('<article id="t05"')),original.slice(original.indexOf('<article id="t05"')));
  await writeFile(dir+'/index.html',page);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R1]');
  assert.equal(await p.locator('article:visible').count(),4);
  await p.selectOption('select','t04');
  await p.screenshot({path:base+'/atlas-check.png'});
  await p.goto(pathToFileURL(dir+'/r1.svg').href);
  await p.locator('svg').screenshot({path:base+'/plan-check.png'});
  console.log('Verified 22 articles, preserved 05–22 and decoded',page.match(/<img /g).length,'images.');
}finally{await browser.close();}
