// Source and candidate share all camera coordinates. The two new grounds
// have no walkable support on the source build. Those frames are marked.
export const cityViews=[
  ['C2'],
  ['field',67,-53.6,70,-73,0.035],
  ['ranks',61.6,-57.3,61.5,-66,-0.04],
  ['turn',70,-62,60,-64,-0.035],
  ['gate',99.8,-24,111,-24,0.245],
  ['inside',121,-24,111,-24,0.26],
  ['shops',148,-24,170,-28,-0.025],
  ['entry',233,-43.1,233,-52,0.14],
  ['court',244,-55.7,244,-66,0.1],
  ['hall',244,-63.3,245,-76,0.176],
  ['gallery',231.9,-60,231.9,-75,0.035],
  ['approach',48,-24,67,-29,0.01],
  ['path',65,-31,67,-49,0.02],
  ['platform',73.65,-70.35,70,-75,0.2],
  ['side',68.3,-64,60,-64,-0.07],
  ['horse',74,-59,80,-65,-0.025],
  ['wall',83.5,-42,109,-25,0.065],
  ['crossing',87,-24,104,-25,0.06],
  ['reverse',218,-24,193,-26,0.01],
  ['inn',162,-24,166,-30,0.062],
  ['cart',179,-24,186,-28,-0.058],
  ['dome',193,-39.2,193,-46,0.246],
  ['lane',224,-40,194,-43,0.04],
  ['fore',233,-55,244,-59,0.035],
  ['pond',237,-69,237,-75,-0.11],
  ['garden',254,-71,243,-73,0.038],
  ['exit',258,-24,290,-24,0.02],
  ['far',14,-23.9,8,-21.5,-0.09],
  ['up',0,12,0,-7,0.12],
  ['raft',-109.02,13.45,-102,9.3,-0.185],
  ['farm',-168,30.2,-168,43,0.032],
  ['domewide',190.11,-26.22,193,-45.4,0.146],
  ['chair',79.23,-24.43,85,-28,0.04],
  ['tower',91.1,-24,111,-24,0.303],
  ['meal',208.36,-24.29,213,-28.4,-0.046],
];
const walk=(name,x,end,seconds,shift=false)=>[name,x,-24,end,-24,0,seconds,shift];
export const cavalryView=['cavalry',71.5,-66.5,80,-66.5,-.035];
export const citySamples=[...cityViews.slice(0,11),...cityViews.slice(27,30),cavalryView,
  walk('enter',85,123,10),walk('return',126,88,10),
  walk('street',119,235,30.5),walk('fast',119,235,20.4,true),
  walk('through',32,294,69),
  ['long',-164,24,-52,24,0,134,false],['sprint',-164,24,-52,24,0,89,true]];

export async function probeCity({name,seconds,waterfront,garden}){
  const api=window.__skyReview,full=['sprint','long'].includes(name);
  const path=garden?[[487,24],[365,24],[487,24],[365,24]]:waterfront?[[320,-24],[320,24],[369,24],[320,24],[320,-24],[271,-24],
    [320,-24],[320,24],[369,24],[320,24],[320,-24]]:[[-52,24],[-46,22.5],[-34,22.5],[-27,24],[0,24],[0,-24],[320,-24]];
  const start=performance.now(),visited=[],regions=[],supports=[];
  let id;
  function follow(now){
    const s=api.state(),[x,,z]=s.pose.position;
    if(regions.at(-1)!==s.handscroll.region)regions.push(s.handscroll.region);
    if(supports.at(-1)!==s.support.supportId)supports.push(s.support.supportId);
    if(full||((garden||waterfront)&&seconds)){
      if(path.length>1&&Math.hypot(x-path[0][0],z-path[0][1])<.36)visited.push(path.shift());
      api.orient(Math.atan2(x-path[0][0],z-path[0][1]),-.035);
    }else if(name==='turn')api.orient((now-start)*Math.PI/720,-.04+.13*Math.sin((now-start)/480));
    id=requestAnimationFrame(follow);
  }
  if(seconds||name==='turn')id=requestAnimationFrame(follow);
  window.frameTimes=[];
  try{
    const b=await api.measure(seconds?seconds*1000:name==='turn'?5760:name==='cavalry'?20000:3500);
    const arr=window.frameTimes.sort((a,b)=>a-b);
    Object.assign(b.timing,{visited,regions,supports,frameCPU:{samples:arr.length,
      p50Ms:arr[Math.floor(arr.length*.5)],p95Ms:arr[Math.floor(arr.length*.95)]}});
    return b;
  }finally{cancelAnimationFrame(id);}
}
