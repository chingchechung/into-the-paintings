import test from 'node:test';
import assert from 'node:assert/strict';
import {anchors, courtyard, sections, painting, artworkX, locate, overviewStation}
  from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import {handscrollSupports, routePoints, regionAt, routeStation}
  from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {structures} from '../src/worlds/qingming-riverside/architecture-catalog.js';
import {landmarks} from '../src/worlds/qingming-riverside/landmark-registry.js';
import {panorama} from '../src/worlds/qingming-riverside/handscroll-image.js';
import inventory from '../docs/research/qingming-riverside/phase-12c4a-tiles.json' with {type:'json'};
import coverage from '../docs/research/qingming-riverside/phase-12c4a-coverage.json' with {type:'json'};

const close = (a,b) => assert(Math.abs(a-b)<1e-8, a+' vs '+b);
test('public diagram, silk trim, unmirrored joins and uneven source intervals',()=>{
  assert.equal(panorama,null);
  assert.equal(painting.width,inventory.width);
  assert.equal(painting.height,inventory.height);
  for(const {id,width,x0,x1,screenX} of inventory.tiles) {
    close(artworkX(id,x0/width),screenX/inventory.width);
    close(artworkX(id,x1/width),(screenX+x1-x0)/inventory.width);
    if(id>1) close(artworkX(id,1),artworkX(id-1,0));
  }
  assert.throws(()=>artworkX(0,.4));
  assert.throws(()=>artworkX(1,1.01));
  assert.deepEqual(sections.map(s=>s.tiles),[[1,4],[5,7],[8,9],[10,14],[15,17],[18,22]]);
  assert.deepEqual(sections.map(s=>s.stations[1].toFixed(3)),['105.000','205.000','357.344','577.344','720.344','840.344']);
  for(const s of sections){
    for (const [x,u] of [[s.minX,s.range[1]],[s.maxX,s.range[0]]]) {
      const {left,right}=locate(x,24);
      assert(left<=u && right>=u);
    }
  }
});

test('every anchor has an actual region, support, readable source and reproducible range',()=>{
  const all=[...anchors,courtyard];
  assert.equal(new Set(all.map(a=>a.id)).size,all.length);
  assert.equal(new Set(all.map(a=>a.tile)).size,22);
  const supports=handscrollSupports();
  const aliases={timber:'large-wooden-bridge',gate:'city-gate',island:'jinming-island-pavilion',
    gateway:'jinming-ceremonial-gate',songzhu:'songzhu-hall-candidate',palace:'garden-palace-central'};
  for(const a of all){
    const [x,z]=a.world, p=locate(x,z), [u,v]=a.source;
    const host=[...structures,...landmarks].find(h=>(aliases[h.id]??h.id)===a.id);
    if(host) assert.deepEqual(a.world,[host.pivot[0],host.pivot[2]]);
    const s=supports.find(t=>t.id===a.support);
    assert(s && x>=s.minX && x<=s.maxX && z>=s.minZ && z<=s.maxZ,a.id);
    assert.equal(p.region,a.region);
    assert(a.note && ['high','medium','low'].includes(a.confidence));
    assert(u>=0 && u<=1 && v>=0 && v<=1);
    close(a.artwork,artworkX(a.tile,u));
    close(p.left,a.range[0]); close(p.right,a.range[1]);
    assert(a.artwork>=p.left && a.artwork<=p.right,a.id);
  }
  for(const [i,b] of anchors.entries()){
    if(!i) continue;
    const a=anchors[i-1];
    assert(a.station<b.station && a.range[0]>=b.range[0] && a.range[1]>=b.range[1],b.id);
  }
});

test('both directions follow every main-road interval at walking and Shift increments',()=>{
  for(const direction of [1,-1]){
    const points=direction===1?routePoints:routePoints.toReversed();
    let prev;
    for(const [i,[x,z]] of points.entries()){
      if(!i) continue;
      const [a,b]=points[i-1], steps=Math.ceil(Math.hypot(a-x,b-z)/((direction===1?3.8:5.7)/60));
      for(let j=0;j<=steps;j++){
        const wx=a+(x-a)*j/steps,wz=b+(z-b)*j/steps,p=locate(wx,wz);
        close(p.station,routeStation(wx,wz));
        assert.equal(p.region,regionAt(wx).id);
        if(prev){
          assert((prev.left-p.left)*direction>=-1e-9 && Math.abs(prev.left-p.left)<.001);
          assert((prev.right-p.right)*direction>=-1e-9 && Math.abs(prev.right-p.right)<.001);
        }
        const aIndex=anchors.findLastIndex(h=>h.station<=p.station+1e-9);
        const lo=anchors[aIndex],hi=anchors[aIndex+1];
        if(hi) {
          const t=(p.station-lo.station)/(hi.station-lo.station);
          close(p.left,lo.range[0]*(1-t)+hi.range[0]*t);
          close(p.right,lo.range[1]*(1-t)+hi.range[1]*t);
        }
        prev=p;
      }
    }
  }
});

test('crossings, opposite banks and inset estate remain continuous across projection boundaries',()=>{
  for(const [x,tile,u] of [[0,8,.37],[320,15,.20]]) {
    for(let z=-24;z<=24;z+=.25){
      const p=locate(x,z);
      assert(p.left<=artworkX(tile,u) && p.right>=artworkX(tile,u));
    }
  }
  for(let x=-261;x<=490;x+=.5) for(let z=-51;z<=70;z+=.5){
    const p=locate(x,z);
    assert(p.left>=0 && p.right<=1 && p.right>p.left);
    for(const q of [locate(x+.1,z),locate(x,z+.1)]){
      assert(Math.abs(p.left-q.left)<.002 && Math.abs(p.right-q.right)<.002);
    }
  }
  assert(locate(243,-24).right<locate(243,-46).left);
  assert.throws(()=>overviewStation(0,NaN));
});

test('each tile has separated evidence, scene scope, qualitative counts and proposed work',()=>{
  assert.deepEqual(coverage.map(t=>t.tile),Array.from({length:22},(_,i)=>i+1));
  for(const t of coverage){
    const s=sections.find(s=>t.tile>=s.tiles[0] && t.tile<=s.tiles[1]);
    assert(t.regions.includes(s.id),t.title);
    assert(t.crowd && t.visible && t.world && t.gaps && t.next);
    assert(t.focus.length===2 && t.focus.every(u=>u>=0 && u<=1));
    assert(new Set(t.items.map(i=>i.category)).size>=8);
    assert(t.items.every(i=>i.label && i.note &&
      ['COMPLETE','PARTIAL','PROXY','MISSING','UNCERTAIN','OUT OF SCOPE'].includes(i.status)));
  }
});
