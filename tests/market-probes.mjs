// Equal eye-level poses across controls and both market trials.
export const marketViews=[
  ['C2'],
  ['near',-16,23,-10,26,-0.08],
  ['far',14,-23.9,8,-21.5,-0.09],
  ['foot',0,23,0,0,0.13],
  ['crown',0,0,0,-18,-0.21],
  ['up',0,12,0,-7,0.12],
  ['down',0,-9,0,-25,-0.18],
  ['water',-12,14.42,-1,1,0.01],
  ['turn',0,1,0,-22,-0.09],
  ['arrive',-44,22.5,-17,24,0],
  ['back',0,-15,0,4,0.17],
  ['home',0,0,0,20,-0.22],
  ['counter',-0.06,5,-3,6,-0.23],
  ['close',-12,22.3,-12,26,-0.11],
  ['eating',-24.7,24,-24,29,-0.11],
  ['pier',17.4,15.6,17,10,-0.09],
  ['east',23.4,-24,22,-19,-0.06],
  ['leave',36,-24,60,-24,0],
  ['bank',-15,-15.94,-19,-10,-0.065],
  ['silk',8.5,23.6,10,27,-0.09],
  ['opposite',0,-24,0,-10,0.12],
  ['boats',-22,15,16,0,0.02],
  ['bend',32,-24,40,-21,0],
  ['rural',-168,30.2,-168,43,0.032],
  ['raft',-109.02,13.45,-102,9.3,-0.185],
  ['garden',386,24,399,24,0],
];
export const marketSamples=[...marketViews.slice(0,9),
  ['normal',-66,24,-30,24,0],['shift',-164,24,-75,24,0]];

// Serialize this function into the page. Only steer while the real W key
// is held. The walking solver and input loop own all translation and height.
export async function probeMarket(name){
  const api=window.__skyReview,shift=name==='shift',walk=shift||name==='normal';
  const points=[[-52,24],[-46,22.5],[-34,22.5],[-27,24],[0,24],[0,-24],[90,-24]];
  const visited=[];
  let frame;
  const start=performance.now();
  function steer(now){
    if(walk){
      const [x,,z]=api.state().pose.position;
      if(points.length>1&&Math.hypot(x-points[0][0],z-points[0][1])<.31)visited.push(points.shift());
      api.orient(Math.atan2(x-points[0][0],z-points[0][1]),-.038);
    }else api.orient((now-start)*Math.PI/720,-.085+.13*Math.sin((now-start)/480));
    frame=requestAnimationFrame(steer);
  }
  if(walk||name==='turn')frame=requestAnimationFrame(steer);
  window.frameTimes=[];
  try{
    const result=await api.measure(walk?(shift?48200:46200):name==='turn'?5760:3500);
    const times=window.frameTimes.sort((a,b)=>a-b);
    result.timing.frameCPU={samples:times.length,p50Ms:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)]};
    result.timing.visited=visited;
    return result;
  }finally{cancelAnimationFrame(frame);}
}
