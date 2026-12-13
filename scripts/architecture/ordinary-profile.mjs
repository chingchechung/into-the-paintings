import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createEastReach } from '../../src/worlds/qingming-riverside/handscroll-east.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { profile as approved, records, reaches as westCity, roads as primary } from './modular-profile.mjs';

export { records };
const east = createEastReach({groundY});
export const reaches = [...westCity,east];
export const roads = [...primary,...east.roads];
const [fields,village,landing,lane,gate,market,cityEast,waterfront] = reaches.flatMap(r=>r.cells.map(c=>c.id));
const H = 'rural-houses', S = 'riverside-shop-modules';
export const kinds = [H,S,'commercial-buildings','inns-and-restaurants','courtyard-buildings'];
const round = v=>Math.round(v*1e6)/1e6;
const mineral = ['lime_wall','roof_tile','stone_threshold','timber_frame'];
export const roles = {H1:mineral,court:mineral,dome:mineral,
  S1:['awning','roof_tile','timber_frame','wall_infill'],
  inn:['awning','roof_tile','stone_threshold','timber_frame','wall_infill']};

function host(r) {
  const {proxyId:id,category,region,worldOriginM:pivot,localDimensionsM:envelope} = r;
  const [x,y,z] = pivot;
  const sample = approved.find(s=>s.id===id);
  const reach = reaches.find(s=>s.landmarks.some(p=>p.id===id));
  const landmark = reach.landmarks.find(p=>p.id===id);
  assert.deepEqual(landmark.position,pivot);
  assert.deepEqual(landmark.size.map(round),envelope.map(round));
  assert.equal(groundY(x,z),y);
  const cell = region==='R1' ? (x<-200 ? fields : village) : region==='R2a' ? (x<-112 ? landing : lane) :
    region==='R3' ? (x<127 ? gate : x<201 ? market : cityEast) : waterfront;
  const court = id==='city-residential-courtyard', dome = id==='city-domed-pavilion';
  const solids = reach.footprints.filter(p=>court ? p.id.startsWith('city-courtyard-') :
    p.x===x && p.z===z && (p.id===id || p.id==='city-shop'));
  assert(solids.length);
  const solid = solids[0];
  const [w,height,d] = envelope;
  const width = round(court ? 13 : dome ? 7.8 : w-1);
  const depth = round(court ? 6.8 : dome ? 5.6 : d-1.14);
  if (!court && !dome) {
    const padding = region==='R4' ? .36 : .25;
    assert.equal(round(solid.halfWidth*2-padding),width);
    assert.equal(round(solid.halfDepth*2-padding),depth);
  }
  const streetZ = court || dome ? -40 : region==='R3' ? -24 : region==='R4' ? (x>320 ? 0 : -24) :
    region==='R1' && z>34 ? 34 : 24;
  const yaw = (solid.yaw ?? 0)+(z>streetZ ? Math.PI : 0);
  const posts = reach.footprints.filter(p=>p.id==='city-awning-post' && Math.abs(p.x-x)<width/2 && Math.abs(p.z-z)<depth/2+1.2);
  assert([0,2].includes(posts.length));
  const seed = [...id].reduce((h,ch)=>(Math.imul(h,31)+ch.charCodeAt(0))>>>0,17);
  const type = court ? 'court' : dome ? 'dome' : category===kinds[3] ? 'inn' :
    category===H || sample?.family===H || id==='working-bank-storehouse' ? 'H1' : 'S1';
  const family = type==='H1' ? H : type==='S1' ? S : category;
  const variant = sample?.variant ?? (type==='H1' ? (id==='far-rural-cottage' ? 'compact' : 'outbuilding') :
    type==='S1' ? width<9.7 ? 'narrow' : width>13 ? 'quay' : 'wide' : type);
  const bays = sample?.bays ?? (type==='H1' ? (width<7 ? 2 : 3) : type==='inn' ? 5 :
    type==='S1' ? width<9.7 ? 3 : width>=12 ? 5 : 4 : 3);
  const awning = posts.length ? 'posted' : sample?.awning ?? (type==='inn' || type==='S1' ?
    (type==='inn' || seed%3===1 ? 'short' : 'bare') : null);
  const sign = ['inn','S1'].includes(type) ? id+'-sign' : null;
  const variantId = [type,variant,bays,width,depth,height,awning??'none',seed].join('-');
  if (sample) for (const [key,value] of Object.entries({cell,width,depth,yaw,awning,seed})) assert.equal(value,sample[key]);
  return {id,variantId,type,family,category,region,cell,variant,seed,bays,awning,sign,
    width,height,depth,pivot,yaw,proxyYaw:landmark.yaw,streetZ,envelope,solid,solids,posts,
    roads:r.adjacentRoads,roles:roles[type],policy:court||dome||type==='inn' ? 'individual' : 'static'};
}
export const profile = records.filter(r=>kinds.includes(r.category)).map(host);
assert.equal(new Set(profile.map(s=>s.id)).size,34);
if (import.meta.main) await writeFile(process.argv[2],JSON.stringify(profile,null,2)+'\n');
