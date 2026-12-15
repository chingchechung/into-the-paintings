// Aggregate windows, not individual frames, so fast runs do not get more weight.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='.review-output/phase-12c4a/';
const avg=(items,fn,places=2)=>(items.reduce((n,item)=>n+fn(item),0)/items.length).toFixed(places);
const rows={startup:[],stationary:[],walking:[]};
const row=(group,...values)=>rows[group].push('| '+values.join(' | ')+' |');
function timing(list){
  assert(list.length>=2 && list.every(r=>r.gpuSamples!==0 && r.gpuMedianMs!=null && r.gpuP95Ms!=null));
  const pair=fn=>[50,95].map(q=>avg(list,r=>fn(r,q))).join(' / ');
  return [avg(list,r=>r.taskMs),pair((r,q)=>r.timing.cpuSubmit['p'+q+'Ms']),
    pair((r,q)=>q===50?r.gpuMedianMs:r.gpuP95Ms),
    pair((r,q)=>r.timing.submittedIntervals['p'+q+'Ms']),
    avg(list,r=>r.drawCallMedian,0),avg(list,r=>r.triangleMedian,0)];
}
for(const [channel,browser] of [['chrome','Chrome'],['msedge','Edge']]){
  const get=(dir,name)=>readFile(root+dir+'-'+channel+'/'+name+'.json','utf8').then(JSON.parse);
  const {cold,warm}=await get('timing','samples');
  const {hashes,movement}=await get('parity','results');
  assert.equal(warm.length,16);
  assert.equal(cold.length,8);
  assert.equal(movement.length,8);
  const exact=Object.values(hashes).filter(pair=>pair.previous===pair.current).length;
  console.log(browser,'exact pairs',exact,'stationary intervals',warm.reduce((n,s)=>n+s.samples,0),
    'GPU samples',warm.reduce((n,s)=>n+s.gpuSamples,0),'walk intervals',movement.reduce((n,s)=>n+s.samples,0));
  for(const local of [false,true]){
    for(const visible of [true,false]){
      const kind=local?'photo':'diagram',flag=visible?'on':'off';
      const c=cold.filter(s=>s.local===local && s.off!==visible);
      assert.equal(c.length,2);
      row('startup',browser,kind,flag,avg(c,s=>s.firstAt,1),avg(c,s=>s.readyAt,1),
        avg(c,s=>s.transfer,0),avg(c,s=>s.body,0),avg(c,s=>s.heap.usedSize/1048576,1));
      for(const quality of ['review','low']){
        const list=warm.filter(s=>s.local===local && s.visible===visible && s.quality===quality);
        row('stationary',browser,kind,quality,flag,...timing(list),avg(list,s=>s.heap.usedSize/1048576,1));
        if(!local){
          const moving=movement.filter(s=>s.quality===quality && s.show===visible);
          row('walking',browser,quality,flag,...timing(moving),avg(moving,s=>s.layoutMs+s.styleMs,3));
        }
      }
    }
  }
}
await writeFile(root+'measurement-tables.md',Object.values(rows).map(t=>t.join('\n')).join('\n\n')+'\n');
