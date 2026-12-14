// Exercise the local comparison page and the five actual instructor links.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(pathToFileURL('docs/evidence/phase-12c2/fixed-lod-study/index.html').href);
  const frames=await page.evaluate(async()=>{
    let count=0;
    for(const key of Object.keys(positions)){
      for(let i=0;i<positions[key].length;i++) {
        const img=new Image();
        img.src='pictures-headed/'+key+'-'+i+'.jpg';
        await img.decode();
        // The 1920 x 1080 viewport reserves a pixel outside the WebGL canvas.
        if(img.naturalWidth!==1920 || img.naturalHeight!==1079) throw Error('Unexpected capture size');
        count++;
      }
    }
    return count;
  });
  assert.equal(frames,50);
  await page.click('#zoom');
  assert.equal(await page.locator('#zoom').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('strong').first().innerText(),/LOD1/);
  await page.locator('#step').press('ArrowRight');
  assert.match(await page.locator('strong').first().innerText(),/LOD0/);
  await page.click('#play');
  await page.waitForFunction(()=>document.getElementById('step').value!=='1');
  await page.click('#play');
  for(const mode of ['auto','lod0','lod1','lod2','lod3']){
    const url='http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod='+mode;
    assert((await page.goto(url)).ok());
    await page.click('#settings > summary');
    await page.waitForFunction(mode=>{
      const b=window.__skyReview.state().buildings;
      return b.selected===mode && b.settled && !b.errors.length &&
        document.getElementById('qingming-building-progress').textContent.endsWith(
          mode==='auto'?'34/34 settled':'34/34 ready');
    },mode);
    assert.equal(await page.locator('#qingming-building-policy').inputValue(),mode);
    console.log(await page.locator('#qingming-building-progress').textContent());
  }
  assert.deepEqual(errors,[]);
  console.log('Verified offline viewer, 50 captures and all five live links.');
} finally {await browser.close();}
