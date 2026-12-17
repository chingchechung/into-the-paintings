// Local research only. Preserve earlier editions and the private originals.
import {dirname,resolve,sep} from 'node:path';
import {constants,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base='.review-output/phase-12c4g',old='.review-output/phase-12c4f',dir=base+'/atlas';
const crops=[[18,1580,620,854,459],[18,2410,512,663,544],[18,1512,1093,1162,542],[18,980,227,772,565],[19,626,1519,838,433],[19,1319,212,846,584],[19,2305,1025,774,827],[20,1178,710,914,664],[20,1449,400,1134,519],[20,2174,795,844,598],[21,26,420,1046,797],[21,1494,472,1287,728],[21,807,1283,764,350],[22,1688,16,792,806],[22,1800,950,943,707],[22,849,244,929,1038],[22,2125,1523,900,506]];
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  if(process.argv.includes('--sources')){
    await mkdir(base+'/garden-crops');
    for(const [i,[tile,x,y,width,height]] of crops.entries()){
      await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+tile+'.jpg').href);
      assert.deepEqual(await p.locator('img').evaluate(el=>[el.width,el.height]),[tile===22?3024:3080,2036]);
      await p.screenshot({path:base+'/garden-crops/'+i+'.jpg',quality:96,clip:{x,y,width,height}});
    }
  }else await gallery(p);
}finally{await browser.close();}

async function gallery(p){
  const sets=['before','candidate5'];
  const reports=await Promise.all(sets.map(async d=>JSON.parse(await readFile(base+'/'+d+'/report.json','utf8'))));
  const rows=reports.map(r=>r.runs.filter(v=>v.quality==='review'));
  for(const report of reports)assert.deepEqual(report.viewport,reports[0].viewport);
  const original=await readFile(old+'/atlas-r4/index.html','utf8');
  await mkdir(dir);
  const refs=new Set(Array.from(original.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1]));
  for(const file of refs){
    if(file.startsWith('#')||file.endsWith('.md'))continue;
    const src=resolve(old,'atlas-r4',file),dest=resolve(dir,file);
    assert(src.startsWith(resolve(old)+sep)&&dest.startsWith(resolve(base)+sep));
    if(file.startsWith('../artwork/')||process.argv.includes('--reuse')&&file.startsWith('../')){
      assert((await readFile(src)).equals(await readFile(dest)));
    }else{
      await mkdir(dirname(dest),{recursive:true});
      await copyFile(src,dest,constants.COPYFILE_EXCL);
    }
  }
  await copyFile('docs/research/qingming-riverside/phase-12c4g-garden.svg',dir+'/garden.svg');
  const fig=(f,title)=>'<figure><a href="'+f+'" target="_blank" rel="noopener"><img src="'+f+'" alt="'+title+'"></a><figcaption>'+title+'</figcaption></figure>';
  function pair([id,title]){
    const views=rows.map(group=>group.find(v=>v.name===id));
    const [a,b]=views;
    assert.equal(a.fov,62);
    assert.deepEqual([a.pose.yaw,a.pose.pitch,a.fov,a.water],[b.pose.yaw,b.pose.pitch,b.fov,b.water]);
    assert(a.pose.position.every((u,i)=>Math.abs(u-b.pose.position[i])<1e-6));
    assert(b.support.supportId);
    const [x,,z]=a.pose.position;
    const virtual=z>70||x>405&&x<423&&z===49;
    return '<h3>'+title+'　<small>XZ ('+x+', '+z+') m</small></h3><section class="pair">'+sets.map((d,i)=>{
      const c=views[i].count;
      return fig('../'+d+'/'+id+'.jpg',(i?'R5 本次重建':virtual?'PR #25 虛擬機位，當時無支撐面':'PR #25 基準')+'　·　'+c.depthVisible+' 人　／　'+c.atLeast16px+' 人達 16 像素');
    }).join('')+'</section>';
  }
  const plates=[
    ['18','從圖 17 的作業岸沿主路東行，觀察木柵、屋頂小門、柳樹與最後一批搬運者。穿過朱柱牌樓，回看河岸，再從石旁轉入綠頂園門。',
      '原畫的人群與船數經過壓縮。小門分工與貨物種類是詮釋。保留牌樓原向與回程道路。',[0,1,2,3],
      [['gateway','沿主路穿越牌樓'],['seam','從工作水岸望向園林'],['wicket','直柵、小門與交談者'],['port','篷船與接岸人群'],['reverse','回望圖 17'],['garden','繞石進入花木之間']]],
    ['19','沿西岸走，透過紅欄找母幼大小對比、白鹿、低頭吃草的鹿與枝間飛鳥。雙亭有獨立的堤道，可從亭下回望。原有池中亭仍由主路進入。',
      '鹿種與親緣未定。欄內不開放，雙亭末端有欄，須原路折返。',[4,5,6],
      [['stags','花木下的鹿群'],['deer','西岸觀鹿'],['fawn','從欄角看幼鹿'],['twins','並列的青頂雙亭'],['dam','堤上看柱列'],['shore','岸角看雙亭側影'],['pool','原有池中亭步道'],['return','回看西岸']]],
    ['20','沿池後石岸走向門樓，從屏門中望見臺基、柱列與兩層屋簷。穿過前院，左轉走入柱廊，再回頭穿過東廊到高臺院。',
      '採用池後側向腹地。保留室外觀賞距離，殿內與樓上不開放。人物身分與院落用途未定。',[7,8,9],
      [['court','重簷樓殿與前階'],['entry','園門與緩坡'],['lane','沿池後通道看門樓'],['lintel','穿門望向前院'],['gallery','西廊簷下'],['screen','殿前轉看側廊'],['passage','經東廊到第二院'],['panorama','隔池望長廊']]],
    ['21','從雙亭外岸和池中亭看水上樓閣、菱紋石臺與高桅篷船。走到東岸近看既有宮殿，再沿池後走到石階和岸上傘下人群。',
      '池面與長臺縮短，高桅船和小艇為靜態配景，不開放水階或登船。儀式與船中人物關係待考。',[10,11,12],
      [['ship','帆桅、篷船與臨水樓閣'],['pier','岸邊看水階'],['colonnade','沿廊看重複柱列'],['island','池中亭看對岸'],['turn','水閣石臺正面'],['terrace','隔池看高低兩岸'],['wide','全景與屋頂層次'],['palace','東岸主殿與側殿'],['gate','南側門樓近景']]],
    ['22','抬頭看高臺上層欄杆和側翼，再回主路經 Q05。終點亭內向前看門樓、石峰、松樹與花枝，回身則可隔池看長廊與屋頂。',
      '高臺內部及終點欄外石階屬景觀。沒有重製題跋、印記或設定宮苑名稱。沿原路回走即可繼續探索。',[13,14,15,16],
      [['tier','高臺與下層側翼'],['pines','石峰、花枝及臺頂'],['summit','終點亭內遠望'],['end','盡頭欄邊的層次'],['vista','觀景臺回看宮苑'],['lookback','回望主路']]],
  ];
  let html=original.replace('18–22 保留原有圖文。','18–22 比對 PR #25 與 R5。每組皆取第 6 秒，相同位置與朝向。')
    .replace('<main>','<main><details><summary>R5　／　園林與宮苑步行圖</summary>'+fig('garden.svg','點圖放大　·　兩條新支路與既有觀景臺')+'</details>');
  for(const [id,added,simplified,cuts,views] of plates){
    const begin=html.indexOf('<article id="t'+id+'"'),head=html.indexOf('</header>',begin)+9,end=html.indexOf('</article>',head);
    assert(begin>0&&end>head&&head>begin);
    const crop=c=>fig('../garden-crops/'+c+'.jpg','圖 '+id+' 局部　·　'+crops[c].slice(1,3).join(', '));
    const body='<section class="pair more">'+crop(cuts[0])+
      '<div class="changes"><h3>對照與走法</h3><p>'+added+'</p><h3>簡化與待考</h3><p>'+simplified+'</p>'+
      '<a href="../artwork/tiles/'+id+'.jpg">原圖段</a>　·　<a href="garden.svg">R5 配置圖</a></div></section>'+
      '<p class="note">眼高 1.66 m　／　步行視角 62°　／　Review 水面 B　／　含遠景及局部遮蔽。後一數字只計至少覆蓋 16 像素的人物。</p>'+
      pair(views[0])+'<details><summary>展開其餘 '+(views.length-1)+' 組步行對照與原畫局部</summary>'+
      views.slice(1).map(pair).join('')+'<section class="extra">'+cuts.slice(1).map(crop).join('')+'</section></details>';
    html=html.slice(0,head)+body+'<details><summary>保留原始盤點與舊版基準</summary>'+html.slice(head,end)+'</details>'+html.slice(end);
  }
  const unchanged=s=>s.slice(s.indexOf('<article id="t01"'),s.indexOf('<article id="t18"'));
  assert.equal(unchanged(original),unchanged(html));
  await writeFile(dir+'/index.html',html);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R5]');
  assert.deepEqual(await p.locator('article:visible').evaluateAll(nodes=>nodes.map(n=>n.id)),['t17','t18','t19','t20','t21','t22']);
  for(const [id] of plates){
    await p.selectOption('select','t'+id);
    await p.screenshot({path:base+'/atlas-'+id+'.png'});
  }
  console.log('22 plates, unchanged 01–17, decoded',html.match(/<img /g).length,'images');
}
