import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import rows from '../docs/research/qingming-riverside/phase-12c4a-coverage.json' with {type:'json'};

const dir='.review-output/phase-12c4a/gallery';
for(const channel of ['chrome','msedge']){
  const b=await chromium.launch({channel,args:['--disable-gpu']});
  const errors=[];
  try{
    const p=await b.newPage({viewport:{width:1440,height:960}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
    await p.goto(pathToFileURL(dir+'/index.html').href);
    assert.equal(await p.locator('article').count(),22);
    assert.equal(await p.locator('tbody tr').count(),192);
    assert(await p.evaluate(()=>Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)));
    assert.equal(await p.locator('td.MISSING').count(),67);
    await p.click('#layout summary');
    assert(await p.locator('#layout img').isVisible());
    await p.click('#layout summary');
    for(const id of ['R1','R2a','R2b','R3','R4','R5']){
      await p.locator('[data-region="'+id+'"]').click();
      assert.deepEqual(await p.locator('article:visible').evaluateAll(nodes=>nodes.map(n=>Number(n.id.slice(1)))),
        rows.filter(r=>r.regions.includes(id)).map(r=>r.tile));
    }
    await p.selectOption('select','t09');
    assert.equal(await p.locator('article:visible').count(),22);
    assert((await p.locator('#t09').boundingBox()).y<150);
    await p.screenshot({path:dir+'/sample-'+channel+'.jpg',quality:92});
    const zoom=p.locator('#t09 .focus');
    const before=await zoom.evaluate(e=>e.style.backgroundPosition);
    await zoom.hover({position:{x:30,y:40}});
    assert.notEqual(await zoom.evaluate(e=>e.style.backgroundPosition),before);
    await p.click('#t09 summary');
    assert(await p.locator('#t09 table').isVisible());
    console.log(channel,b.version(),'22 tile pairs, 192 assessments, 6 filters, jump, zoom, map, details',errors);
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
}
