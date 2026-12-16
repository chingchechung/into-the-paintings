// Local research only. Preserve earlier editions and the private originals.
import {dirname,resolve,sep} from 'node:path';
import {constants,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base='.review-output/phase-12c4f',old='.review-output/phase-12c4e',dir=base+'/atlas-r4';
const crops=[[15,58,762,1130,425],[15,638,1106,1118,622],[15,2220,972,858,789],[15,0,1360,595,516],[15,602,295,967,409],[16,1066,937,955,508],[16,1897,864,820,638],[16,1244,393,1250,567],[16,0,1428,632,608],[17,0,879,830,661],[17,1295,929,1022,523],[17,2152,806,922,519],[17,1198,1430,831,409],[17,921,477,1132,545]];
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
  const p=await browser.newPage({viewport:{width:3100,height:2050}});
  if(process.argv.includes('--sources')){
    await mkdir(base+'/sources');
    for(const [i,[tile,x,y,width,height]] of crops.entries()){
      await p.goto(pathToFileURL('research-data/qingming-riverside/npm-original/img3_'+tile+'.jpg').href);
      assert.deepEqual(await p.locator('img').evaluate(el=>[el.width,el.height]),[3080,2036]);
      await p.screenshot({path:base+'/sources/'+i+'.jpg',quality:96,clip:{x,y,width,height}});
    }
  }else await gallery(p);
}finally{await browser.close();}

async function gallery(p){
  const sets=['matched24','after','detail24','detail4'];
  const reports=await Promise.all(sets.map(async d=>JSON.parse(await readFile(base+'/'+d+'/report.json','utf8'))));
  const rows=reports.map(r=>r.runs.filter(v=>v.quality==='review'));
  for(const report of reports)assert.deepEqual(report.viewport,reports[0].viewport);
  const original=await readFile(old+'/gallery/index.html','utf8');
  await mkdir(dir);
  const refs=new Set(Array.from(original.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1]));
  for(const file of refs){
    if(file.startsWith('#')||file.endsWith('.md'))continue;
    const src=resolve(old,'gallery',file),dest=resolve(dir,file);
    assert(src.startsWith(resolve(old)+sep)&&dest.startsWith(resolve(base)+sep));
    if(file.startsWith('../artwork/')||process.argv.includes('--reuse')&&file.startsWith('../')){
      assert((await readFile(src)).equals(await readFile(dest)));
    }else{
      await mkdir(dirname(dest),{recursive:true});
      await copyFile(src,dest,constants.COPYFILE_EXCL);
    }
  }
  await copyFile('docs/research/qingming-riverside/phase-12c4f-waterfront.svg',dir+'/waterfront.svg');
  const fig=(f,title)=>'<figure><a href="'+f+'" target="_blank" rel="noopener"><img src="'+f+'" alt="'+title+'"></a><figcaption>'+title+'</figcaption></figure>';
  function pair([id,title]){
    const start=rows[0].some(v=>v.name===id)?0:2;
    const views=rows.slice(start,start+2).map(group=>group.find(v=>v.name===id));
    const [a,b]=views;
    assert.equal(a.fov,62);
    assert.deepEqual([a.pose,a.fov,a.water],[b.pose,b.fov,b.water]);
    const [x,,z]=a.pose.position;
    return '<h3>'+title+'　<small>XZ ('+x+', '+z+') m</small></h3><section class="pair">'+sets.slice(start,start+2).map((d,i)=>{
      const c=views[i].count;
      return fig('../'+d+'/'+id+'.jpg',(i?'R4 本次重建':'PR #24 基準')+'　·　'+c.depthVisible+' 人　／　'+c.atLeast16px+' 人達 16 像素');
    }).join('')+'</section>';
  }
  const plates=[
    ['15','圖中長橋的車擔與行人沿橋側分布。從圖 14 的街道向前，經過駱駝與長廳，先看五幅掛畫及圓櫺下的器物桌，再轉往岸邊看吊網，回到橋頭上橋。',
      '松竹軒為既有候選名稱。圍觀者身分、桌上器物與掛畫內容為詮釋。保留橋向、欄杆與中央通道，沒有逐人重現。',[0,1,2,3,4],
      [['approach','上橋前看兩側挑擔者'],['fromcity','從圖 14 走來'],['hall','長廳與馱隊'],['camels','沿街跟看駱駝'],['scrolls','山牆掛畫與圓櫺器物桌'],['courtyard','樹下半圈看客'],['net','岸邊吊網'],['span','橋面回望'],['dock','從木棧臺看橋基與兩岸']]],
    ['16','畫面中段的白牆圓洞、交叉欄杆、水階和篷船是一組相連的景物。站在橋頂向左看，沿引道下橋，在挑擔者旁向水面回看，再轉向街上的車和棚架。',
      '人坐在開口內側，建築用途待考。水階是岸外配景，不能下水或登船。保留對岸房屋、原道路和矮橋。',[6,5,7,8],
      [['moon','臨水圓窗、石階與客船'],['crest','橋頂望向對岸'],['reverse','反向橋頭'],['steps','下坡回望水階一側'],['treads','從岸緣俯看石階與水桶'],['opening','隔水正看圓窗、客船及木橋'],['inside','從對岸廊簷下斜看圓窗內側，避開船篷'],['house','街側窗櫺與挑擔者'],['boat','水階旁看客船'],['shutters','店前遮棚、買客與手推車'],['arch','通往矮橋的道路']]],
    ['17','循矮橋到搭棚飲食處，從桌旁向石岸走，對照畫面下緣的船篷、容器與盤繩。隔水長廊呼應岸上橫向線條。轉身看作業院落，再沿路往圖 18。',
      '棚下飲食、碼頭貨類與船員分工是視覺詮釋。停船不航行，未擴大水道或延伸圖 18 庭園。',[9,10,11,12,13],
      [['landing','裝卸點回望飲食棚與木橋'],['meal','撐棚下兩桌食客'],['hold','船頭貨物與盤繩'],['gallery','對岸長廊正面'],['piles','沿橋望向柱廊'],['yard','院前工作臺與捆束物'],['exit','離開水岸往圖 18']]],
  ];
  let html=original.replace('15–22 保留原有圖文。','15–17 比對 PR #24 與 R4，18–22 保留原有圖文。')
    .replace('<main>','<main><details><summary>R4　／　大木橋與兩岸</summary>'+fig('waterfront.svg','點圖放大　·　水岸配置及觀察位置')+'</details>');
  for(const [id,added,simplified,cuts,views] of plates){
    const begin=html.indexOf('<article id="t'+id+'"'),head=html.indexOf('</header>',begin)+9,end=html.indexOf('</article>',head);
    assert(begin>0&&end>head&&head>begin);
    const crop=c=>fig('../sources/'+c+'.jpg','圖 '+id+' 局部　·　'+crops[c].slice(1,3).join(', '));
    const body='<section class="pair more">'+crop(cuts[0])+
      '<div class="changes"><h3>對照與走法</h3><p>'+added+'</p><h3>簡化與待考</h3><p>'+simplified+'</p>'+
      '<a href="../artwork/tiles/'+id+'.jpg">原圖段</a>　·　<a href="waterfront.svg">R4 配置圖</a></div></section>'+
      '<p class="note">眼高 1.66 m　／　步行視角 62°　／　Review 水面 B　／　含遠景及局部遮蔽。後一數字只計至少覆蓋 16 像素的人物。</p>'+
      pair(views[0])+'<details><summary>展開其餘 '+(views.length-1)+' 組步行對照與原畫局部</summary>'+
      views.slice(1).map(pair).join('')+'<section class="extra">'+cuts.slice(1).map(crop).join('')+'</section></details>';
    html=html.slice(0,head)+body+'<details><summary>保留原始盤點與舊版基準</summary>'+html.slice(head,end)+'</details>'+html.slice(end);
  }
  const unchanged=s=>s.slice(s.indexOf('<article id="t01"'),s.indexOf('<article id="t15"'))+s.slice(s.indexOf('<article id="t18"'));
  assert.equal(unchanged(original),unchanged(html));
  await writeFile(dir+'/index.html',html);
  await p.setViewportSize({width:1440,height:960});
  await p.goto(pathToFileURL(dir+'/index.html').href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await p.locator('article').count(),22);
  await p.click('[data-region=R4]');
  assert.deepEqual(await p.locator('article:visible').evaluateAll(nodes=>nodes.map(n=>n.id)),['t14','t15','t16','t17','t18']);
  for(const [id] of plates){
    await p.selectOption('select','t'+id);
    await p.screenshot({path:base+'/atlas-'+id+'.png'});
  }
  console.log('22 plates, unchanged 01–14 and 18–22, decoded',html.match(/<img /g).length,'images');
}
