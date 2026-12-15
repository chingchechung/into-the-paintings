// Private press proof. Never copy these files to the runtime.
import {copyFile,cp,readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';

const base='.review-output/phase-12c4d',old='.review-output/phase-12c4c';
const dir=base+'/gallery';
const crops=[
  [8,18,967,619,653],
  [8,392,586,794,381],
  [8,1456,941,1141,389],
  [8,2100,720,837,304],
  [9,2025,1408,933,423],
  [9,1155,1093,617,359],
  [9,2633,1203,447,516],
];
async function sources(p){
  await mkdir(base,{recursive:true});
  for(const [index,[tile,x,y,width,height]] of crops.entries()){
    await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+tile+'.jpg').href);
    assert.deepEqual(await p.locator('img').evaluate(i=>[i.width,i.height]),[3080,2036]);
    await p.screenshot({path:base+'/detail-'+index+'.png',clip:{x,y,width,height}});
  }
}
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  await sources(p);
  if(!process.argv.includes('--sources'))await buildGallery(p);
}finally{await browser.close();}

async function buildGallery(p){
  const sets=['prior','sparse','dense'];
  const names=['PR #22','A　疏','B　密・建議版'];
  const rows=await Promise.all(sets.map(async dir=>{
    const data=JSON.parse(await readFile(base+'/'+dir+'/report.json','utf8'));
    assert.deepEqual(data.errors,[]);
    return data.runs.filter(r=>r.quality==='review');
  }));
  assert.equal(rows[0].length,26);
  for(const [i,r] of rows[0].entries()){
    for(const set of rows){
      assert.equal(set[i].name,r.name);
      assert.deepEqual(set[i].pose,r.pose);
      assert.equal(set[i].fov,r.name==='C2'?50:62);
      assert.equal(set[i].support.eyeHeight,1.66);
    }
  }
  await mkdir(dir,{recursive:true});
  for(const f of ['gallery/world','gallery/layout.svg','gallery/r1.svg','gallery/r2a.svg',
    'r1','pr20','candidate','control',...[1,2,3,4].map(n=>'study-'+n+'.png'),
    ...Array.from({length:9},(_,i)=>'source-'+i+'.png')]){
    await cp(old+'/'+f,base+'/'+f,{recursive:true});
  }
  await copyFile('docs/research/qingming-riverside/phase-12c4d-market.svg',dir+'/market.svg');
  const fig=(f,title)=>'<figure><a href="'+f+'" target="_blank" rel="noopener"><img src="'+f+'" alt="'+title+'"></a><figcaption>'+title+'</figcaption></figure>';
  function sequence(id,title){
    const n=rows[0].findIndex(r=>r.name===id);
    const {pose,fov}=rows[0][n];
    return '<h3>'+title+'　<small>XZ ('+pose.position[0]+', '+pose.position[2]+') m　／　'+fov+'°</small></h3>'+
      '<section class="trio">'+sets.map((d,i)=>{
        const {depthVisible,atLeast16px}=rows[i][n].count;
        return fig('../'+d+'/'+id+'.jpg',names[i]+'　·　'+depthVisible+' 人　／　'+atLeast16px+' 人達 16 像素');
      }).join('')+'</section>';
  }
  const plates=[
    ['08','C2','原畫觀察點　虹橋與船',
      '從兩端的挑擔、花木車走到橋側傘棚。櫃前有人看貨，肩側有人讓路。橋下船員與捆包隨船轉向，岸邊有人停步望水。',
      '花木種類、貨捆內容及人物身分待考。未逐一復原騎隊、轎輿、長桅與牽索。保留中央坡道、主船航線與橋拱輪廓。',
      [[0,'花木、挑箱與坡道'],[1,'棚頂、幡與橋頂人群'],[2,'船上貨捆與人物'],[3,'沿堤觀看及牲畜']],
      [['arrive','由河岸走近虹橋'],['near','近岸市街'],['close','推車與攤前交談'],['foot','正面走上橋頭'],
        ['up','沿坡向前'],['counter','側看攤位'],['crown','橋頂往對岸'],['home','橋頂回望近岸'],
        ['down','沿坡下行'],['back','回身上坡'],['opposite','對岸橋頭'],['water','橋側看河面']]],
    ['09','eating','橋市外緣　兩傘之間',
      '循原畫右下角的雙傘、坐客和器皿，將兩組食桌放在近岸店前空地。過橋看斜棚、繫貨與搬運，再沿街走向城門。',
      '飲食品項、布卷材質和店舖用途均為詮釋。未複製花船與儀仗。校場、練兵及城門方向的特色場面留至 R3（12C.4E）。',
      [[4,'雙傘下的食桌與坐客'],[5,'樹間船影與旗幡'],[6,'鋪前攤席']],
      [['silk','卷貨與攤席'],['boats','由河岸望船'],['pier','近岸碼頭'],['bank','對岸接貨'],
        ['far','對岸市集'],['east','棚側待運'],['bend','轉角與水牛'],['leave','往城門方向離開市集']]],
  ];
  const original=await readFile(old+'/gallery/index.html','utf8');
  let html=original.replace('08–22 保留上版圖文。','08–09 對照 PR #22 及兩種市集密度。10–22 保留原有圖文。')
    .replace('</style>','.trio{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:1rem;margin-bottom:1.4rem}.trio img{aspect-ratio:16/9}</style>')
    .replace('<main>','<main><details><summary>虹橋市集　／　配置圖與兩岸步行導覽</summary><a href="market.svg"><img style="max-width:1150px;margin:auto" src="market.svg" alt="虹橋市集配置"></a><a href="#t08">橋頭、橋頂和船</a>　·　<a href="#t09">雙傘食桌、碼頭和街角</a></details>');
  for(const [id,name,title,added,deferred,details,walk] of plates){
    const begin=html.indexOf('<article id="t'+id+'"'),end=html.indexOf('</article>',begin);
    const row=html.slice(begin,end);
    assert(begin>0&&end>begin&&row.includes('<div class="pair">')&&row.includes('<div class="detail">'));
    const current=row.slice(0,row.indexOf('<div class="pair">'))+
      '<section class="pair more">'+fig('../detail-'+details[0][0]+'.png','原畫局部　／　'+details[0][1])+
      '<div class="changes"><h3>步行看點</h3><p>'+added+'</p><h3>簡化與待考</h3><p>'+deferred+'</p>'+
      '<a href="../artwork/tiles/'+id+'.jpg">原圖段</a>　·　<a href="market.svg">配置圖</a>　·　<a href="world/'+id+'.jpg">PR #20 舊景</a></div></section>'+
      '<p class="note">眼高 1.66 m　／　Review 水面 B　／　全畫面可見人數含遠景。第二個數字只計覆蓋至少 16 像素者。點圖可檢視原尺寸。</p>'+
      sequence(name,title)+'<details><summary>同站位步行對照　／　'+walk.length+' 組</summary>'+
      walk.map(v=>sequence(...v)).join('')+'</details><details><summary>更多原畫局部</summary><section class="extra">'+
      details.slice(1).map(([n,t])=>fig('../detail-'+n+'.png',t)).join('')+'</section></details>'+
      row.slice(row.indexOf('<div class="detail">')).replace('現有世界','PR #20 舊版世界').replace('建議研究方向','上版研究提案').replace('展開分項判讀','展開 PR #20 分項判讀');
    html=html.slice(0,begin)+current+html.slice(end);
  }
  const unchanged=s=>s.slice(s.indexOf('<article id="t01"'),s.indexOf('<article id="t08"'))+s.slice(s.indexOf('<article id="t10"'));
  assert.equal(unchanged(original),unchanged(html));
  await writeFile(dir+'/index.html',html);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R2b]');
  // Plate 10 retains the cross-reference at the R3 seam in the 4A index.
  assert.deepEqual(await p.locator('article:visible').evaluateAll(nodes=>nodes.map(n=>n.id)),['t08','t09','t10']);
  for(const id of ['08','09']){
    await p.selectOption('select','t'+id);
    await p.screenshot({path:base+'/atlas-'+id+'.png'});
  }
  await p.goto(pathToFileURL(dir+'/market.svg').href);
  await p.locator('svg').screenshot({path:base+'/plan-check.png'});
  console.log('22 plates, unchanged 01–07 and 10–22, decoded',html.match(/<img /g).length,'images');
}
