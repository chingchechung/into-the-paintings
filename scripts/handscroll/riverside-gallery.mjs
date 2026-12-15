// All photographs and artwork remain in the ignored local tree.
import assert from 'node:assert/strict';
import {copyFile,cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const base='.review-output/phase-12c4c',old='.review-output/phase-12c4b',dir=base+'/gallery';
const crops=[[5,1710,1580,1050,405],[5,12,848,921,352],[5,2050,280,458,940],[6,544,1500,944,345],[6,1220,920,362,122],[6,550,474,370,340],[7,0,689,888,665],[7,779,842,699,158],[7,1965,1650,949,271]];
const plates=[
  ['05','05','碼頭交接','近岸木板、篷頂與斜撐木架旁有人接貨，走到板端可看見船上人員。回頭可見推車、挑擔和門前待運的捆包。',
    '木構可能連著橋道。此處取裝卸意象，未確定為吊具。只取部分帆索，未重現全幅船隊或畜力。',['近岸棚架與推車','大船、遮篷與器皿','帆面與橫桁']],
  ['06','raft','木筏與牽繩隊列','近看並排圓木、草棚、晾衣及坐在筏上的人。隔岸可見一行人前傾拉繩，後方石座上架著木構。',
    '以單一水道容納兩岸呼應。未挖支流或另架橋。木架用途、人物職業與岸上工序屬詮釋。',['筏上的起居','對岸牽繩','石座與木架']],
  ['07','berth','雙桅停船與岸上轉運','從堤欄後望向雙桅船與船上搬運者，路肩有挑擔、推車和貨捆。轉身可見店外交易桌與布卷。',
    '借用既有商店與堤欄表現水陸分層。省略遠牆、園門、第二道水面及完整車隊。貨種與鋪面經營內容未確定。',['船上向岸邊遞送','沿堤挑運','堤下車馬']],
];
const extras=[['entry','從 R1 入河岸'],['forward','沿河岸往虹橋'],['reverse','回望來路'],['store','棚前待運'],
  ['wheel','門前推車'],['workshop','作坊工作桌'],['cargo','堆貨與搬運'],['transfer','碼頭側邊接貨'],
  ['alongside','在碼頭前緣看船'],['06','近岸筏頭'],['tow','遠望對岸'],['crossbank','牽繩的人'],
  ['inn','客舍桌邊'],['shop','店前交易'],['07','岸邊轉運'],['lane','商店街路肩'],['market','往虹橋市集']];
const figure=(file,title)=>`<figure><a href="${file}" target="_blank" rel="noopener"><img src="${file}" alt="${title}"></a><figcaption>${title}</figcaption></figure>`;
const data=async run=>JSON.parse(await readFile(base+'/'+run+'/report.json','utf8')).runs.filter(r=>r.quality==='review');
const [before,after]=await Promise.all(['control','candidate'].map(data));
assert.equal(before.length,26);
assert.equal(after.length,before.length);
for(const [i,r] of before.entries()){
  assert.equal(r.name,after[i].name);
  assert.deepEqual(r.pose,after[i].pose);
  if(i<21)for(const row of [r,after[i]]){
    assert.equal(row.fov,62);
    assert.equal(row.support.eyeHeight,1.66);
  }
}
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  for(const [n,[id,x,y,width,height]] of crops.entries()){
    await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+id+'.jpg').href);
    assert.equal(await p.locator('img').evaluate(e=>e.width),3080);
    await p.screenshot({path:base+'/source-'+n+'.png',clip:{x,y,width,height}});
  }
  await mkdir(dir,{recursive:true});
  for(const item of ['gallery/world','gallery/layout.svg','gallery/r1.svg','r1','pr20',...[1,2,3,4].map(n=>'study-'+n+'.png')]){
    await cp(old+'/'+item,base+'/'+item,{recursive:true});
  }
  await copyFile('docs/research/qingming-riverside/phase-12c4c-r2a-layout.svg',dir+'/r2a.svg');
  const original=await readFile(old+'/gallery/index.html','utf8');
  let page=original.replace('01–04 為同一站位、同一方向的步行視角。05–22 保留上版圖文。',
    '01–04 保留已驗收的鄉野場景。05–07 對照 PR #21 和本次河岸復原，站位與方向相同。08–22 保留上版圖文。')
    .replace('<main>',`<main><details><summary>河岸與水運　／　前後配置圖與十七個步行視角</summary>
      <a href="r2a.svg"><img src="r2a.svg" alt="R2a 配置圖" style="max-width:1040px;margin:auto"></a>
      <section class="extra">${extras.map(([n,t])=>figure('../candidate/'+n+'.jpg',t)).join('')}</section></details>`);
  for(const [i,[id,name,scene,work,missing,labels]] of plates.entries()){
    const {pose}=after.find(r=>r.name===name);
    const start=page.indexOf('<article id="t'+id+'"'),end=page.indexOf('</article>',start);
    assert(start>0&&end>start);
    const row=page.slice(start,end);
    const current=row.slice(0,row.indexOf('<div class="pair">'))+
      `<section class="pair comparison">${figure('../control/'+name+'.jpg','PR #21　／　改善前')}${figure('../candidate/'+name+'.jpg','12C.4C　／　'+scene)}</section>
      <p class="note">站位 XZ (${pose.position[0]}, ${pose.position[2]}) m　／　眼高 1.66 m　／　步行視野 62°　／　點圖開啟原尺寸</p>
      <section class="pair more">${figure('../source-'+3*i+'.png','原畫局部　／　'+labels[0])}
      <div class="changes"><h3>從路上看</h3><p>${work}</p><h3>簡化與待考</h3><p>${missing}</p>
      <a href="../artwork/tiles/${id}.jpg">查看原圖段</a>　·　<a href="world/${id}.jpg">PR #20 取景</a></div></section>
      <details><summary>更多原畫細節</summary><section class="pair more">${[1,2].map(j=>figure('../source-'+(3*i+j)+'.png',labels[j])).join('')}</section></details>`+
      row.slice(row.indexOf('<div class="detail">')).replace('現有世界','PR #20 舊版世界').replace('建議研究方向','上版研究提案').replace('展開分項判讀','展開 PR #20 分項判讀');
    page=page.slice(0,start)+current+page.slice(end);
  }
  const early=s=>s.slice(s.indexOf('<article id="t01"'),s.indexOf('<article id="t05"'));
  const late=s=>s.slice(s.indexOf('<article id="t08"'));
  assert.equal(early(page),early(original));
  assert.equal(late(page),late(original));
  await writeFile(dir+'/index.html',page);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R2a]');
  assert.equal(await p.locator('article:visible').count(),3);
  await p.selectOption('select','t05');
  await p.screenshot({path:base+'/atlas-check.png'});
  await p.goto(pathToFileURL(dir+'/r2a.svg').href);
  await p.locator('svg').screenshot({path:base+'/plan-check.png'});
  console.log('22 plates, 01–04 and 08–22 intact, decoded',page.match(/<img /g).length,'images');
}finally{await browser.close();}
