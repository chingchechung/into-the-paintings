// All artwork, companion images and the HTML remain in the private directory.
import {copyFile,cp,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base='.review-output/phase-12c4e',old='.review-output/phase-12c4d',dir=base+'/gallery';
const crops=[[9,0,66,921,423],[9,1966,68,1083,388],[9,1069,463,707,284],[10,2175,143,900,462],[10,213,1360,803,497],[11,1969,984,1010,798],[11,263,1073,795,553],[12,383,814,833,539],[12,280,144,945,525],[13,777,28,569,390],[13,535,1354,1261,427],[13,1857,577,733,489],[14,4,1095,918,572],[14,696,214,1544,721],[14,1064,1382,873,454]];
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  for(const [i,[tile,x,y,width,height]] of crops.entries()){
    await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+tile+'.jpg').href);
    assert.deepEqual(await p.locator('img').evaluate(el=>[el.width,el.height]),[3080,2036]);
    await p.screenshot({path:base+'/city-'+i+'.png',clip:{x,y,width,height}});
  }
  await p.goto(pathToFileURL('docs/research/qingming-riverside/phase-12c4e-city.svg').href);
  await p.locator('svg').screenshot({path:base+'/plan.png'});
  if(!process.argv.includes('--sources'))await gallery(p);
}finally{await browser.close();}

async function gallery(p){
  const sets=['control23','city'],names=['PR #23　市集 B','R3　候選版'];
  const rows=await Promise.all(sets.map(async d=>{
    const r=JSON.parse(await readFile(base+'/'+d+'/report.json','utf8'));
    assert.deepEqual(r.errors,[]);
    return r.runs.filter(v=>v.quality==='review');
  }));
  assert.equal(rows[0].length,35);
  for(const [i,r] of rows[0].entries()){
    const b=rows[1][i];
    assert.equal(b.name,r.name);
    assert.deepEqual(b.pose,r.pose);
    assert.equal(b.fov,r.fov);
    if(i)assert(b.fov===62&&b.support.eyeHeight===1.66&&b.support.supportId);
  }
  for(const f of ['gallery/world','gallery/layout.svg','gallery/r1.svg','gallery/r2a.svg','gallery/market.svg',
    'r1','pr20','candidate','control','prior','sparse','dense',...[1,2,3,4].map(n=>'study-'+n+'.png'),
    ...Array.from({length:9},(_,i)=>'source-'+i+'.png'),...Array.from({length:7},(_,i)=>'detail-'+i+'.png')]){
    await cp(old+'/'+f,base+'/'+f,{recursive:true});
  }
  await copyFile('docs/research/qingming-riverside/phase-12c4e-city.svg',dir+'/city.svg');
  const fig=(f,title)=>'<figure><a href="'+f+'" target="_blank" rel="noopener"><img src="'+f+'" alt="'+title+'"></a><figcaption>'+title+'</figcaption></figure>';
  function sequence([id,title]){
    const n=rows[0].findIndex(r=>r.name===id);
    const [x,,z]=rows[1][n].pose.position;
    return '<h3>'+title+'　<small>XZ ('+x+', '+z+') m</small></h3><section class="pair">'+sets.map((d,i)=>{
      const {depthVisible,atLeast16px}=rows[i][n].count;
      const caveat=!i&&z< -51?'（舊版界外，僅供同位比對）':'';
      return fig('../'+d+'/'+id+'.jpg',names[i]+caveat+'　·　'+depthVisible+' 人　／　'+atLeast16px+' 人達 16 像素');
    }).join('')+'</section>';
  }
  const plates=[
    ['09','卷面上方的隊列和中間空地。走出虹橋街，循樹旁支路進入欄門，左見朱衣隊列，右見騎乘者，前方階臺形成視覺終點。',
      '臺上身分與隊列用途待考。旗面、服飾和隊數為詮釋。臺階只供觀看。',[0,1,2],
      [['field','欄門內全景'],['approach','虹橋街末端'],['path','岔路與欄門'],['ranks','正面看隊列'],['side','側向看隊列'],['horse','騎乘一側'],['platform','階臺前仰望']]],
    ['10','右上方觀禮建築與橋路行旅。沿校場外緣回到橋路，目光從空場轉向轎隊、短橋和長牆。',
      '保留原水道與橋面，重點在兩岸人群。未補齊所有船隻，棚亭用途未定。',[3,4],
      [['chair','轎隊與旗幡'],['wall','校場到城牆'],['crossing','轎隊旁走向橋口'],['turn','回望隊列與棚亭']]],
    ['11','城牆、券洞及轉折街道。橋後是休息與飲食，穿過城門後路旁有推車、封包和挑擔。',
      '城樓及城牆沿用既有模型。城內支街與小院作選擇性呈現，門內人物身分待考。',[5,6],
      [['tower','橋頭看城樓'],['gate','門外向城內'],['inside','穿過後回望'],['lane','支街與側院']]],
    ['12','華門前高柱與多層屋面，圓門後可見庭院與樓閣。轉入既有小院西側巷道，穿過門樓後向右走。',
      '院主、實際用途與房間順序未定。遊覽範圍包括前庭、內庭、廊下及園路，樓上和室內不開放。',[7,8],
      [['entry','府第正門'],['fore','前庭橫向視線'],['court','圓門望主樓'],['hall','內院與重檐']]],
    ['13','保留淡色圓頂與圓窗，沿街由藍色布架、客棧至車隊。支巷的花車與小群人物降低密度。',
      '圓頂建築身分與懸布用途未定。選取兩頭牛與一輛車，省略更長的車列。',[9,10,11],
      [['cart','牛車與車伕'],['domewide','淡色圓頂'],['dome','圓窗近看'],['shops','向東看布架和商店'],['inn','客棧棚下']]],
    ['14','店前飲食和挑箱人物交替出現。園林以廊下視線、池石、樹蔭及亭中用餐對照街市。',
      '後園與圖 12 合併詮釋。池面為靜態，沒有擴建下一區木橋或改動水面倒影。',[12,13,14],
      [['meal','棚下飲食'],['reverse','回看客棧方向'],['gallery','廊內步行'],['pond','池岸觀石'],['garden','園路與側翼'],['exit','往大木橋方向']]],
  ];
  const original=await readFile(old+'/gallery/index.html','utf8');
  let html=original.replace('10–22 保留原有圖文。','09 加入校場，10–14 對照 PR #23 和城內新景，15–22 保留原有圖文。')
    .replace('<main>','<main><details><summary>R3　／　從校場到府第</summary>'+fig('city.svg','點圖放大　·　支路及觀察位置')+'</details>');
  for(const [id,added,simplified,cuts,views] of plates){
    const begin=html.indexOf('<article id="t'+id+'"'),end=html.indexOf('</article>',begin);
    const row=html.slice(begin,end),head=row.indexOf('</header>')+9;
    assert(begin>0&&end>begin&&head>8);
    const body='<section class="pair more">'+fig('../city-'+cuts[0]+'.png','圖 '+id+' 原畫局部')+
      '<div class="changes"><h3>對照與走法</h3><p>'+added+'</p><h3>簡化與待考</h3><p>'+simplified+'</p>'+
      '<a href="../artwork/tiles/'+id+'.jpg">原圖段</a>　·　<a href="city.svg">R3 配置圖</a></div></section>'+
      '<p class="note">眼高 1.66 m　／　步行視角 62°　／　Review 水面 B　／　可見人數含遠景。第二個數字計算至少覆蓋 16 像素的人物。</p>'+
      sequence(views[0])+'<details><summary>更多步行對照與原畫局部</summary>'+
      views.slice(1).map(sequence).join('')+'<section class="extra">'+cuts.slice(1).map(c=>fig('../city-'+c+'.png','圖 '+id+' 局部')).join('')+'</section></details>';
    const earlier=id==='09'?row.slice(head):'<details><summary>原始盤點及 PR #20 畫面</summary>'+row.slice(head)+'</details>';
    html=html.slice(0,begin)+row.slice(0,head)+body+earlier+html.slice(end);
  }
  const unchanged=s=>s.slice(s.indexOf('<article id="t01"'),s.indexOf('<article id="t09"'))+s.slice(s.indexOf('<article id="t15"'));
  assert.equal(unchanged(original),unchanged(html));
  assert(html.includes(original.split('<article id="t09"')[1].split('</article>')[0].split('</header>')[1]));
  await writeFile(dir+'/index.html',html);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R3]');
  // The historical R3 filter includes the cross-reference to the next bridge on 15.
  assert(original.includes('<article id="t15" data-regions="R4 R3"'));
  assert.deepEqual(await p.locator('article:visible').evaluateAll(nodes=>nodes.map(n=>n.id)),[...plates.map(a=>'t'+a[0]),'t15']);
  for(const [id] of plates){
    await p.selectOption('select','t'+id);
    await p.screenshot({path:base+'/atlas-'+id+'.png'});
  }
  console.log('22 plates, unchanged 01–08 and 15–22, retained 09 A/B, decoded',html.match(/<img /g).length,'images');
}
