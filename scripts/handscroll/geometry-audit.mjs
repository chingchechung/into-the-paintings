// Node-only geometry audit. Run once per extracted site in a fresh process.
// Read PNG headers for material validation. No browser, texture decoding or GPU.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {Scene,PerspectiveCamera,Frustum,Matrix4,Box3,Vector3,Vector4} from 'three';
import {marketViews} from '../../tests/market-probes.mjs';
import {cityViews} from '../../tests/city-probes.mjs';
import {waterfrontViews} from '../../tests/waterfront-probes.mjs';
import {gardenViews} from '../../tests/garden-probes.mjs';

const root=pathToFileURL(resolve(process.argv[2])+ '/');
const open=name=>import(new URL('src/worlds/qingming-riverside/'+name+'.js',root));
const localFetch=globalThis.fetch;
let reads=0,bytes=0;
globalThis.self=globalThis;
globalThis.fetch=async input=>{
  const url=new URL(input.url??input);
  if(url.protocol==='blob:')return localFetch(input);
  assert.ok(url.href.startsWith(root.href));
  const file=await readFile(url);
  reads++;bytes+=file.length;
  return new Response(file);
};
globalThis.createImageBitmap=async blob=>{
  const data=new DataView(await blob.arrayBuffer());
  assert.equal(data.getUint32(0),0x89504e47);
  return {width:data.getUint32(16),height:data.getUint32(20),close(){}};
};

const {groundY,createRiversideLandscape}=await open('landscape-prototype');
const {deckHeight,createRainbowBridge}=await open('bridge-prototype');
const {regionalTracks,poolBounds,riverReach,routePoints,createHandscrollWalkingSurface}=await open('handscroll-layout');
const {createHandscrollTerrain,coreHalfWidth}=await open('handscroll-terrain');
const {cameraCandidates}=await open('visual-prototype');
const scene=new Scene();
const landscape=createRiversideLandscape(scene,{width:coreHalfWidth*2});
const architecture=(await open('architecture-prototype')).createRiversideArchitecture();
const bridge=createRainbowBridge(architecture.createMarketStalls);
const river=(await open('river-prototype')).createRiverPrototype({reach:riverReach,pool:poolBounds});
const population=(await open('population-prototype')).createPopulationPrototype({deckHeight,groundY,regionalTracks});
const west=(await open('handscroll-west')).createWestReach({groundY});
const city=(await open('handscroll-city')).createCityReach({groundY});
const east=(await open('handscroll-east')).createEastReach({groundY});
const reaches=[west,city,east],terrain=createHandscrollTerrain(),cell=terrain.cells.find(c=>c.id==='land-4');
for(const shop of architecture.shopsBySite)cell.group.add(shop.proxy);
const market=(await open('market-scene')).createMarketScene({cell,library:west.library,boats:river.boats,bridge,architecture,firstId:96});
const {updateCavalry}=(await open('city-scenes')).createCityScenes(city,west.library,232);
const waterfront=(await open('waterfront-scene')).createWaterfront(east,west.library,378);
const garden=(await open('garden-scene')).createGarden(east,west.library,492);
const rainbow=[landscape.group,architecture.group,bridge.group];
const cells=(await open('handscroll-cells')).createHandscrollCells([...terrain.cells,...reaches.flatMap(r=>r.cells)],rainbow);
// Match the two C2 backdrop roofs. They do not belong to the mirror layer.
const backdrop=(await open('greybox-parts')).createProxyBatch();
backdrop.building(16,1.2,-54,8.2,4.1,5.8,{yaw:-.09,wall:0xb5ae8e});
backdrop.building(28,1.2,-57,7.1,3.6,5.4,{yaw:.17,wall:0xbdb497});
for(const [x,z,h] of [[8,-55,7.4],[20,-57,8.5],[24,-54,6.8],[34,-56,7.9]])backdrop.tree(x,1.2,z,h,0x798c69);
landscape.group.add(backdrop.finish('Review composition roofs and willow silhouettes'));
scene.add(...rainbow,river.group,population.group,cells.group);
for(const root of [...landscape.reflectionObjects,architecture.group,bridge.group]){
  root.traverse(m=>{if(m.isMesh)m.layers.enable(2);});
}
const surface=createHandscrollWalkingSurface({bridge,landscape,architecture,reaches});
const stops=[],lifecycle={onStop:fn=>stops.push(fn)};
const hero=(await open('bridge-asset')).createBridgeAsset(bridge,{lifecycle,initialMode:'auto'});
const landmarks=(await open('landmark-assets')).createLandmarkAssets({lifecycle,cells,
  proxies:Object.assign({},...reaches.map(r=>r.proxies))});
const buildings=(await open('modular-building-assets')).createBuildingAssets({lifecycle,cells,
  reaches:[...reaches,terrain],catalog:(await open('architecture-catalog')).structures});
population.setCompositionRefinement(true);
population.setDensity('medium');
river.setMode('b');
for(const obj of [landscape,bridge,terrain,river])obj.setStyle('l2');
architecture.setStyle('L2');
const camera=new PerspectiveCamera(50,16/9,.08,180);
const views=[['C2'],...marketViews.filter(([id])=>['near','far','crown'].includes(id)),
  ...cityViews.filter(([id])=>['gate','shops'].includes(id)),
  ...waterfrontViews.filter(([id])=>['crest','landing'].includes(id)),
  ...gardenViews.filter(([id])=>['riders','wide','panorama','shore','colonnade','deer'].includes(id))];

function pose([id,x,z,tx,tz,pitch]){
  const c2=cameraCandidates['c2-refined'];
  if(id==='C2'){
    camera.position.fromArray(c2.position);
    camera.rotation.set(c2.pitch,c2.yaw,0,'YXZ');
  }else{
    const y=surface.place(x,z);
    assert.notEqual(y,null,id);
    camera.position.set(x,y+1.66,z);
    camera.rotation.set(pitch,Math.atan2(x-tx,z-tz),0,'YXZ');
  }
  camera.fov=id==='C2'?50:62;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
async function settle(){
  const p=camera.position;
  for(let i=0;i<5000;i++){
    cells.update(p.x,p.z);
    buildings.update(p);landmarks.update(p);
    if(bridge.group.visible)hero.update(p);
    const state=buildings.state();
    if(state.errors.length)throw Error(JSON.stringify(state.errors[0]));
    if(landmarks.state().pending===0&&state.settled&&hero.state().status!=='loading'){
      assert.equal(state.ready,56);
      assert.equal(hero.state().status,'ready',JSON.stringify(hero.state()));
      for(const item of Object.values(landmarks.state().placements))assert.notEqual(item.status,'fallback',JSON.stringify(item));
      return;
    }
    await new Promise(done=>setTimeout(done,1));
  }
  throw Error('Unsettled local assets');
}
function animate(time,quality){
  population.update(time,camera,quality);
  west.rural.update(time,camera.position.x);west.riverside.update(time);
  market.update(time);updateCavalry(time,camera.position);
  waterfront.update(time);garden.update(time);river.update(time);
  if(bridge.group.visible){architecture.update(time);bridge.update(time);}
}
function inventory(){
  const geometries=new Set(),materials=new Set(),textures=new Set(),data=new Set();
  let instances=0,instancedMeshes=0;
  scene.traverse(m=>{
    if(!m.isMesh)return;
    geometries.add(m.geometry);
    for(const mat of [m.material].flat()){
      materials.add(mat);
      for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);
    }
    if(m.isInstancedMesh){
      instancedMeshes++;instances+=m.count;
      data.add(m.instanceMatrix.array.buffer);
      if(m.instanceColor)data.add(m.instanceColor.array.buffer);
    }
  });
  for(const g of geometries)for(const a of [g.index,...Object.values(g.attributes)])if(a)data.add(a.array.buffer);
  const cache=buildings.state().cache;
  return {geometries:geometries.size,materials:materials.size,textures:textures.size,instancedMeshes,instances,
    bufferBytes:[...data].reduce((n,a)=>n+a.byteLength,0),reads,bytes,
    ordinary:{source:cache.sourceBytes,merged:cache.mergedBytes,shared:cache.sharedVertexBytes??0,
      maps:cache.uniqueTextures,leases:cache.refs}};
}
const frustum=new Frustum(),projection=new Matrix4(),box=new Box3();
const proof={clip:0,water:0};
const rigid=new Set();
function remember(){
  scene.updateMatrixWorld();
  rigid.clear();
  cells.group.traverseVisible(m=>{if(m.userData.worldBatch)rigid.add(m);});
}

// Independent check on each suppressed mesh. Whole-box homogeneous clip
// rejection, or a common separating edge per water body for ALL corners
// and all four extremes of the inverse UV offset, including a full texel.
function verify(cam){
  for(const m of rigid){
    if(m.visible||!m.layers.test(cam.layers))continue;
    box.setFromObject(m);
    const corners=Array.from({length:8},(_,i)=>new Vector3(
      (i&1?box.min:box.max).x,(i&2?box.min:box.max).y,(i&4?box.min:box.max).z));
    const clip=corners.map(v=>new Vector4(v.x,v.y,v.z,1).applyMatrix4(projection));
    if(['x','y','z'].some(k=>[-1,1].some(s=>clip.every(v=>s*v[k]>v.w)))){
      proof.clip++;
      continue;
    }
    assert.notEqual(cam,camera,m.name);
    const eye=cam.position,e=cam.projectionMatrix.elements;
    const height=Math.min(640,Math.max(1,Math.round(640/camera.aspect)));
    const rays=[];
    for(const v of corners)for(const sx of [-1,1])for(const sy of [-1,1]){
      const p=v.clone().applyMatrix4(cam.matrixWorldInverse);
      p.x-=p.z*sx*2*(.0028+1/640)/e[0];
      p.y-=p.z*sy*2*(.0033+1/height)/e[5];
      rays.push(p.applyMatrix4(cam.matrixWorld).sub(eye));
    }
    for(const body of [{...riverReach,minZ:-riverReach.halfWidth,maxZ:riverReach.halfWidth},poolBounds]){
      assert.ok(['x','z'].some(k=>['min','max'].some(side=>{
        const edge=body[side+k.toUpperCase()];
        return rays.every(r=>(side==='min'?-1:1)*(-eye.y*r[k]-(edge-eye[k])*r.y)>0);
      })),m.name);
    }
    proof.water++;
  }
}
function inspect(cam){
  scene.updateMatrixWorld();
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  verify(cam);
  const result={meshes:0,triangles:0,boxRejects:0,boxTriangles:0};
  scene.traverseVisible(m=>{
    if(!m.isMesh||!m.layers.test(cam.layers)||!m.material.visible||m.count===0||
       (m.frustumCulled&&!frustum.intersectsObject(m)))return;
    const g=m.geometry;
    const triangles=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3*(m.count??1);
    result.meshes++;result.triangles+=triangles;
    if(!m.isInstancedMesh&&m.frustumCulled){
      if(!g.boundingBox)g.computeBoundingBox();
      box.copy(g.boundingBox).applyMatrix4(m.matrixWorld).expandByScalar(.05);
      if(!frustum.intersectsBox(box)){result.boxRejects++;result.boxTriangles+=triangles;}
    }
  });
  return result;
}
const renderer={shadowMap:{},autoClear:true,getRenderTarget(){},getActiveCubeFace(){},getActiveMipmapLevel(){},
  getClearAlpha(){},getClearColor(){},setClearColor(){},setRenderTarget(){},
  getContext:()=>({FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>1}),
  render(scene,cam){this.result=inspect(cam);}};
const rows=[];
// Hash the complete vertex/index payload once per geometry. Compare active
// transforms and tints after each pass to catch a lost slot or leaked mask.
const digests=new WeakMap();
function fingerprint(){
  const entries=[];
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;
    if(!digests.has(g)){
      const hash=createHash('sha256');
      for(const a of [g.index,...Object.values(g.attributes)])if(a)hash.update(a.array);
      digests.set(g,hash.digest('hex'));
    }
    const hash=createHash('sha256').update(digests.get(g))
      .update(JSON.stringify([m.name,m.visible,m.layers.mask,m.matrixWorld.elements,m.material.color]));
    for(const a of [m.instanceMatrix,m.instanceColor])if(a)hash.update(a.array.subarray(0,m.count*a.itemSize));
    entries.push(hash.digest('hex'));
  });
  return createHash('sha256').update(entries.sort().join('')).digest('hex');
}

// Estimate dirty attribute demand after the initial upload. Count the
// requested ranges, not driver traffic. Compare the same frames in each site.
function populationWork(){
  let colors=0,matrices=0;
  const hash=createHash('sha256');
  const buckets=population.group.children[0].children;
  for(const view of views){
    pose(view);
    for(let frame=0;frame<120;frame++){
      const versions=buckets.map(m=>[m.instanceMatrix.version,m.instanceColor.version]);
      if(frame>=60)camera.rotation.y+=.11;
      population.update(6+frame/60,camera);
      buckets.forEach((m,i)=>{
        for(const [j,attr] of [m.instanceMatrix,m.instanceColor].entries()){
          hash.update(attr.array.subarray(0,m.count*attr.itemSize));
          if(attr.version===versions[i][j])continue;
          const size=attr.updateRanges.length?
            attr.updateRanges.reduce((n,r)=>n+r.count,0)*attr.array.BYTES_PER_ELEMENT:attr.array.byteLength;
          if(j)colors+=size;
          else matrices+=size;
          attr.clearUpdateRanges();
        }
      });
    }
  }
  return {frames:views.length*120,colors,matrices,hash:hash.digest('hex')};
}

function fixedUpdates(){
  const times=[],p=new Vector3();
  for(let round=0;round<11;round++){
    const start=performance.now();
    for(let i=0;i<2000;i++)buildings.update(p.set(-257+744*i/2000,2.86,i<680?24:-24));
    if(round)times.push((performance.now()-start)*1000/2000);
  }
  return times;
}
let initial;
for(const view of views){
  pose(view);await settle();
  for(const quality of ['review','low']){
    animate(6,quality);
    remember();
    renderer.result=null;
    river.renderReflection({renderer,scene,camera,quality,render:cells.render});
    assert.equal(river.state().reflectionPasses,quality==='review'?1:0);
    const mirror=renderer.result;
    if(cells.render)cells.render(renderer,scene,camera);
    else renderer.render(scene,camera);
    rows.push({view:view[0],quality,main:renderer.result,mirror,hash:fingerprint()});
    assert.ok([...rigid].every(m=>m.visible));
    initial??=inventory();
  }
  if(cells.render)for(let i=0;i<12;i++){
    camera.rotation.y+=Math.PI/6;
    camera.rotation.x=Math.sin(i*1.3)*.85;
    camera.updateMatrixWorld();
    remember();
    river.renderReflection({renderer,scene,camera,quality:'review',render:cells.render});
    assert.equal(river.state().reflectionPasses,1);
    cells.render(renderer,scene,camera);
    assert.ok([...rigid].every(m=>m.visible));
  }
}
// Simulated time. Exercise actual supports and updates every step. Sample
// visibility on a regular subset instead of pretending to render live frames.
async function walk(quality,speed){
  const points=speed===3.8?routePoints:routePoints.toReversed();
  let [x,z]=points[0],distance=0,steps=0,samples=0;
  const trail=createHash('sha256');
  assert.notEqual(surface.place(x,z),null);
  for(const [tx,tz] of points.slice(1)){
    const length=Math.hypot(tx-x,tz-z);
    if(length<1e-8)continue;
    const n=Math.ceil(length/(speed*.1)),dx=(tx-x)/n,dz=(tz-z)/n;
    for(let i=0;i<n;i++){
      const [nx,y,nz]=surface.move(x,z,dx,dz);
      distance+=Math.hypot(nx-x,nz-z);x=nx;z=nz;
      camera.position.set(x,y,z);
      camera.rotation.set(-.07,Math.atan2(-dx,-dz)+Math.sin(steps*.13)*.55,0,'YXZ');
      camera.updateMatrixWorld();
      cells.update(x,z);buildings.update(camera.position);
      animate(6+distance/speed,quality);
      trail.update(JSON.stringify([x,y,z,surface.state(x,z).supportId]));
      if(++steps%60===0){
        await settle();
        remember();
        river.renderReflection({renderer,scene,camera,quality,render:cells.render});
        assert.equal(river.state().reflectionPasses,quality==='review'?1:0);
        if(cells.render)cells.render(renderer,scene,camera);
        else renderer.render(scene,camera);
        assert.ok([...rigid].every(m=>m.visible));
        samples++;
      }
    }
    assert.ok(Math.hypot(tx-x,tz-z)<.001);
  }
  return {quality,speed,distance,steps,samples,hash:trail.digest('hex')};
}
const final=inventory(),work=populationWork(),updateUs=fixedUpdates(),walks=[];
for(const quality of ['review','low'])for(const speed of [3.8,5.7])walks.push(await walk(quality,speed));
const afterWalk=inventory();
const rebuilds=buildings.state().rebuilds.count,cellCount=cells.state().totalCells;
assert.equal(cellCount,20);assert.equal(rebuilds,9);
for(const fn of stops.reverse())fn();
assert.equal(buildings.state().cache.refs,0);
assert.equal(landmarks.state().cache.uniqueTextures,0);
west.rural.dispose();river.dispose();
console.log(JSON.stringify({initial,final,cellCount,rebuilds,proof,work,updateUs,walks,afterWalk,rows},null,2));
