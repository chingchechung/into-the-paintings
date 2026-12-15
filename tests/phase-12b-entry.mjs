import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { ordinaryEntryFiles, awaitOrdinaryEntry } from './landmark-paths.mjs';
import { serveSite } from '../scripts/serve.mjs';

const [root,output] = process.argv.slice(2);
assert(root && output);
await mkdir(output,{recursive:true});
const site=await serveSite({root,port:0,mount:'/',quiet:true});
const city=['gate-lod2.glb','north-lod2.glb','rainbow-bridge.glb','wall-lod2.glb',
  ...ordinaryEntryFiles(root).filter(p=>p.endsWith('.glb')).map(p=>p.split('/').at(-1))].sort();
try {
  for(const channel of ['chrome','msedge']){
    const browser=await chromium.launch({channel});
    const report={version:browser.version(),errors:[],entries:[]};
    try {
      for(const query of ['','?painting=qingming-riverside','?painting=qingming-riverside&review=1']){
        const page=await browser.newPage({viewport:{width:1920,height:1080}});
        const paths=[];
        page.on('request',r=>{if(r.url().startsWith('http')) paths.push(new URL(r.url()).pathname);});
        page.on('pageerror',e=>report.errors.push(e.message));
        page.on('console',e=>{if(e.type()==='error') report.errors.push(e.text());});
        page.on('response',r=>{if(!r.ok() && r.status()!==304) report.errors.push(r.status());});
        const settle=async()=>{
          await page.locator('#stage[data-ready="true"]').waitFor();
          if(!query) await page.waitForFunction(()=>performance.getEntriesByType('resource')
            .some(r=>r.name.endsWith('/assets/models/church.glb')));
          else await page.locator('#stage[data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
          if(query)await awaitOrdinaryEntry(page,root);
          await page.waitForLoadState('networkidle');
        };
        await page.goto(site.url+query);
        await settle();
        const files=()=>paths.filter(p=>p.endsWith('.glb')).map(p=>p.split('/').at(-1)).sort();
        const entry={query,initial:paths.slice(),files:files()};
        report.entries.push(entry);
        if(!query){
          assert(paths.includes('/assets/models/church.glb'));
          assert(paths.every(p=>!p.includes('qingming') && !p.includes('gallery')));
        } else {
          assert.deepEqual(files(),city);
          assert(paths.every(p=>!p.includes('starry-night') && !p.includes('gallery') && !p.startsWith('/assets/sky/')));
        }
        if(!query.includes('review')){
          assert.equal(await page.locator('#qingming-landmark').count(),0);
          assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
        }
        if(query==='?painting=qingming-riverside'){
          for(let i=0;i<3;i++) await page.locator('#restore').click();
          await page.waitForTimeout(600);
          assert.deepEqual(files(),city);
          await page.reload();
          await settle();
          assert.deepEqual(files(),city.concat(city).sort());
        }
        if(query.includes('review')){
          await page.locator('#settings > summary').click();
          await page.locator('#qingming-landmark').selectOption('gate');
          await page.getByRole('button',{name:'Inspect landmark'}).click();
          entry.modes=[];
          for(const mode of ['proxy','lod0','lod1','lod2','auto']){
            await page.locator('#qingming-landmark-lod').selectOption(mode);
            await page.waitForFunction(mode=>{
              const {placements:{gate:g},pending}=window.__skyReview.state().landmarks;
              return !pending && g.mode===mode && g.activeLod===(mode==='proxy'?null:mode==='auto'?0:Number(mode.at(-1)));
            },mode);
            await page.waitForFunction(mode=>{
              const expected=mode==='proxy'?'proxy · proxy':'ready · LOD'+(mode==='auto'?'0':mode.at(-1));
              return document.querySelector('#qingming-landmark-lod + output').textContent===expected+' · 6 textures · 0 pending';
            },mode);
            entry.modes.push([mode,await page.locator('#qingming-landmark-lod + output').textContent()]);
          }
        }
        entry.paths=paths;
        await page.close();
      }
      assert.deepEqual(report.errors,[]);
      await writeFile(join(output,channel+'-entry.json'),JSON.stringify(report,null,2)+'\n');
      console.log(channel,'root entry, reload and review controls passed');
    } finally { await browser.close(); }
  }
} finally { await new Promise(done=>site.server.close(done)); }
