import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createWestReach } from '../../src/worlds/qingming-riverside/handscroll-west.js';
import { createCityReach } from '../../src/worlds/qingming-riverside/handscroll-city.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { primaryRoads } from '../../src/worlds/qingming-riverside/handscroll-layout.js';

const inventory = JSON.parse(await readFile(new URL('../../docs/asset-specifications/qingming-riverside/asset-inventory.json',import.meta.url)));
export const records = inventory.assetClasses.flatMap(h=>h.currentWorldPlacement.map(r=>({...r,category:h.id})));
export const reaches = [createWestReach({groundY}),createCityReach({groundY})];
export const roads = [...primaryRoads,...reaches.flatMap(r=>r.roads)];
const [farm,quay,lane,market] = ['Village and theater','Timber landing','Fenced river','city-market'].map(key=>
  reaches.flatMap(r=>r.cells).find(c=>c.id.includes(key)).id);
const samples = [
  ['stage-village-farmhouse',farm,'farmhouse',3],
  ['west-storage-wing',quay,'outbuilding',2],
  ['west-quay-store',quay,'quay',5,'short'],
  ['quay-side-workshop',quay,'workshop',3,'bare'],
  ['west-river-dwelling',lane,'compact',3],
  ['city-shop-153',market,'narrow',3,'bare'],
  ['city-shop-155',market,'wide',4,'short'],
  ['city-shop-174',market,'wide',4,'bare'],
  ['city-shop-182',market,'narrow',3,'short'],
  ['city-shop-189',market,'wide',4,'posted'],
];
const round = v=>Math.round(v*1e6)/1e6;
export const profile = samples.map(([id,cell,variant,bays,awning])=>{
  const entry=records.find(r=>r.proxyId===id);
  const reach=reaches.find(r=>r.cells.some(c=>c.id===cell));
  const body=reach.landmarks.find(r=>r.id===id);
  assert.deepEqual(body.position,entry.worldOriginM);
  assert.deepEqual(body.size.map(round),entry.localDimensionsM.map(round));
  const [x,y,z]=body.position;
  const solid=reach.footprints.find(p=>p.x===x && p.z===z && (p.id===id || p.id==='city-shop'));
  assert.equal(solid.minY,y);
  assert.equal(groundY(x,z),y);
  const width=round(solid.halfWidth*2-.25),depth=round(solid.halfDepth*2-.25);
  const [w,height,d]=body.size.map(round);
  assert.equal(round(w-width),1);
  assert.equal(round(d-depth),1.14);
  const streetZ=body.region==='R3'?-24:body.region==='R1'?34:24;
  const yaw=z>streetZ?Math.PI:0;
  const posts=reach.footprints.filter(p=>p.id==='city-awning-post' && Math.abs(p.x-x)<width/2 && Math.abs(p.z-z)<depth/2+1.2);
  assert.equal(posts.length,awning==='posted'?2:0);
  const family=awning?'riverside-shop-modules':'rural-houses';
  const seed=[...id].reduce((h,ch)=>(Math.imul(h,31)+ch.charCodeAt(0))>>>0,17);
  return {id,family,variant,bays,awning:awning??null,seed,cell,width,height,depth,envelope:[w,height,d],
    pivot:body.position,yaw,streetZ,region:body.region,category:entry.category,proxyYaw:body.yaw,
    roads:entry.adjacentRoads,solid,posts};
});
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  await writeFile(process.argv[2],JSON.stringify(profile,null,2)+'\n');
