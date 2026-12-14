// Verify offline review with file:// links, including every linked JPEG.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1440,height:920}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(!r.url().startsWith('file:')) errors.push('Non-local resource');});
try{
  await page.goto(pathToFileURL('docs/evidence/phase-12c2/refinement/index.html').href);
  const total=await page.evaluate(async()=>{
    const all=Object.values(frames).flatMap(Object.values).flat();
    for (const [file] of all){
      const img=new Image();
      img.src=file;
      await img.decode();
      if(!img.naturalWidth) throw Error('No pixels '+file);
    }
    return all.length;
  });
  for(const field of ['route','sample']){
    const options=await page.locator('#'+field+' option').allTextContents();
    assert.equal(options.length,7);
    for(const label of options) {
      await page.selectOption('#'+field,{label});
      await page.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())));
    }
  }
  await page.selectOption('#route','street-east');
  await page.selectOption('#candidate','seam');
  await page.locator('#step').press('End');
  assert.match(await page.locator('main b').last().innerText(),/LOD2/);
  await page.click('#play');
  await page.waitForFunction(()=>document.getElementById('step').value!=='7');
  await page.click('#play');
  assert.deepEqual(errors,[]);
  console.log('Offline comparison viewer passed',total,'walking frames and 7 representative triples');
} finally {await browser.close();}
