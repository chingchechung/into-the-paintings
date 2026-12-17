import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Box3, BoxGeometry, Group, Mesh, MeshLambertMaterial, PerspectiveCamera, Vector3,
} from 'three';
import {createWaterReceivers,createRiverPrototype} from '../src/worlds/qingming-riverside/river-prototype.js';
import {createHandscrollCells} from '../src/worlds/qingming-riverside/handscroll-cells.js';
import {poolBounds,riverReach,regionalTracks} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createPopulationPrototype} from '../src/worlds/qingming-riverside/population-prototype.js';
import {createRainbowBridge,deckHeight} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import {createRiversideArchitecture} from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {groundY} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import {createBuildingAssets} from '../src/worlds/qingming-riverside/modular-building-assets.js';
import {assemble} from '../src/worlds/qingming-riverside/modular-building-batches.js';

test('both water rectangles keep extreme perturbed rays, including screen borders and grazing views',()=>{
  const receivers=createWaterReceivers(riverReach,poolBounds);
  let count=0;
  for(const [x,h,z] of [[-22.6,2.86,23.4],[0,6,0],[362,2.86,15.6],[465,3,67],[401,3,62]]){
    for(const [fov,aspect] of [[44,.75],[50,16/9],[62,2.4]]){
      const cam=new PerspectiveCamera(fov,aspect,.08,180);
      cam.position.set(x,-h,z);
      cam.up.set(0,-1,0);
      const height=Math.min(640,Math.round(640/aspect));
      for(const body of [{...riverReach,minZ:-riverReach.halfWidth,maxZ:riverReach.halfWidth},poolBounds]){
        for(const u of [0,.5,1])for(const v of [0,.5,1]){
          const p=new Vector3(body.minX+(body.maxX-body.minX)*u,0,body.minZ+(body.maxZ-body.minZ)*v);
          cam.lookAt(p);
          cam.rotateY((u-.5)*.6);
          cam.updateMatrixWorld();
          receivers.update(cam,640,height);
          const sample=p.clone().project(cam);
          for(const dx of [-1,1])for(const dy of [-1,1]){
            const ray=sample.clone();
            ray.x+=dx*2*(.0028+1/640);
            ray.y+=dy*2*(.0033+1/height);
            ray.unproject(cam).sub(cam.position);
            for(const t of [1,1.5,4]){
              const obj=cam.position.clone().addScaledVector(ray,t);
              assert.ok(receivers.accepts(new Box3(obj,obj)));
              count++;
            }
          }
        }
      }
    }
  }
  assert.equal(count,3240);
  const eye=new PerspectiveCamera(50,16/9,.08,180);
  eye.position.set(410,-3,80);
  eye.lookAt(410,0,50);
  eye.updateMatrixWorld();
  receivers.update(eye,640,360);
  const inland=new Box3(new Vector3(411,1,72),new Vector3(414,4,73));
  assert.equal(receivers.accepts(inland),false);
  eye.position.y=0;
  receivers.update(eye,640,360);
  assert.ok(receivers.accepts(inland));
});

test('static masks are pass-local, preserve hidden meshes, and unwind after a failed draw or detach',()=>{
  const root=new Group(),cam=new PerspectiveCamera(55,1,.08,180);
  const add=(z,fixed=true)=>{
    const mesh=new Mesh(new BoxGeometry(1,1,1));
    mesh.position.z=z;
    mesh.userData.worldBatch=fixed;
    root.add(mesh);
    return mesh;
  };
  const here=add(-5),there=add(5),dynamic=add(8,false),hidden=add(-7);
  hidden.visible=false;
  const cells=createHandscrollCells([{id:'a',centerX:0,group:root}],[]);
  cells.update(0);
  const extra=new Mesh(new BoxGeometry());
  extra.position.z=4;
  extra.userData.worldBatch=true;
  const detach=cells.attach('a',extra);
  cam.updateMatrixWorld();
  assert.throws(()=>cells.render({render(){
    assert.deepEqual([here,there,dynamic,hidden,extra].map(m=>m.visible),[true,false,true,false,false]);
    throw Error('interrupted');
  }},cells.group,cam),/interrupted/);
  assert.deepEqual([here,there,dynamic,hidden,extra].map(m=>m.visible),[true,true,true,false,true]);
  cam.layers.set(2);
  cam.rotation.y=Math.PI;
  cam.updateMatrixWorld();
  cells.render({render(){
    assert.equal(here.visible,false);
    assert.equal(there.visible,true);
  }},cells.group,cam);
  detach();
  cells.render({render(){assert.equal(extra.visible,true);}},cells.group,cam,{accepts:()=>false});
  assert.equal(there.visible,true);
  assert.equal(hidden.visible,false);
});

test('immutable source views keep local indices and survive reassembly and batch disposal',()=>{
  const material=new MeshLambertMaterial();
  const active=[0,3].map(x=>({spec:{id:String(x)},parts:[{g:new BoxGeometry().translate(x,0,0),material}]}));
  for(const {parts:[{g}]} of active)g.computeBoundingSphere();
  const copy=assemble(active,'auto');
  const shared=assemble(active,'auto',true);
  const merged=shared.group.children[0].geometry;
  assert.ok(shared.sharedVertexBytes>0);
  for(const {parts:[{g}]} of active){
    assert.equal(g.attributes.position.array.buffer,merged.attributes.position.array.buffer);
    assert.notEqual(g.index.array.buffer,merged.index.array.buffer);
  }
  shared.dispose();
  const split=assemble(active,'individual');
  assert.equal(split.batches,2);
  const again=assemble(active,'auto',true);
  const a=copy.group.children[0].geometry,b=again.group.children[0].geometry;
  assert.deepEqual(a.index.array,b.index.array);
  for(const k of Object.keys(a.attributes))assert.deepEqual(a.attributes[k].array,b.attributes[k].array);
  for(const batch of [copy,split,again])batch.dispose();
});

test('settled LOD0 sleeps only after success and wakes on strategy and policy changes',async()=>{
  const group=new Group(),proxy=new Mesh(new BoxGeometry());
  proxy.userData.owner='fixture';
  group.add(proxy);
  const reach={cells:[{id:'a',centerX:0,group}]};
  const cells=createHandscrollCells(reach.cells,[]);
  let close,releases=0;
  const manager=createBuildingAssets({cells,reaches:[reach],lifecycle:{onStop:fn=>{close=fn;}},
    catalog:[{id:'fixture',pivot:[0,0,0],yaw:0,seed:1,cell:'a'}],
    resources:()=>({state:()=>({}),close(){},async load(){
      const mat=new MeshLambertMaterial();
      mat.map=mat.normalMap=mat.roughnessMap={uuid:'test'};
      return {scene:new Mesh(new BoxGeometry(),mat),release(){releases++;}};
    }})});
  const p=new Vector3();
  const tick=()=>{cells.update(p.x,p.z);manager.update(p);};
  tick();await Promise.resolve();tick();tick();
  assert.equal(manager.state().ready,1);
  for(let i=0;i<500;i++){p.x=i;tick();}
  assert.equal(manager.state().rebuilds.count,1);
  assert.equal(manager.state().inCells,0);
  manager.setStrategy('individual');tick();
  assert.equal(manager.state().rebuilds.count,2);
  manager.setPolicy('auto');manager.setMode('fixture','proxy');tick();
  assert.equal(manager.state().activeCount,0);
  manager.setPolicy('lod0');tick();
  assert.equal(manager.state().ready,1);
  close();
  assert.equal(releases,1);
  assert.equal(proxy.visible,true);
  assert.equal(manager.state().cache.sourceBytes,0);
});

test('active instance ranges cover the full compacted roster, including after a turn and an empty view',()=>{
  const actors=createPopulationPrototype({deckHeight,groundY,regionalTracks});
  actors.setDensity('medium');
  const camera=new PerspectiveCamera(50,16/9,.08,180);
  camera.position.set(-22.6,3,23.4);
  camera.lookAt(0,2,1);
  const buffers=actors.group.children[0].children;
  actors.update(6,camera);
  const colors=buffers.map(m=>m.instanceColor.version);
  actors.update(6.00001,camera);
  assert.deepEqual(buffers.map(m=>m.instanceColor.version),colors);
  for(const x of [1000,71,320,-22.6]){
    camera.position.x=x;
    camera.rotation.y+=1.5;
    actors.update(8,camera);
    for(const m of buffers)if(m.count){
      assert.deepEqual(m.instanceMatrix.updateRanges,[{start:0,count:16*m.count}]);
      m.instanceMatrix.clearUpdateRanges();
    }
    if(x===1000)assert.ok(buffers.every(m=>m.count===0));
  }
});

test('a frozen clock leaves cloth and boat poses alone, then resumes at the exact new time',()=>{
  const architecture=createRiversideArchitecture(),bridge=createRainbowBridge(architecture.createMarketStalls);
  const river=createRiverPrototype();
  function update(time){
    architecture.update(time);bridge.update(time);river.update(time);
    const versions=[];
    for(const {group} of [architecture,bridge])group.traverse(m=>{
      if(m.isMesh)versions.push(m.geometry.attributes.position.version);
    });
    return versions;
  }
  const first=update(6),boats=river.state().boats;
  assert.deepEqual(update(6),first);
  assert.equal(river.state().boats,boats);
  assert.notDeepEqual(update(7),first);
  assert.notDeepEqual(river.state().boats,boats);
  river.dispose();
});
