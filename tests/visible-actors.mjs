// Observe the real submitted frame, then use an independent untimed ID pass.
// In batched mode every actor contributes one coat and one head in roster order.
export async function inspect(){
  const T=await import(new URL('vendor/three/three.module.js',location.href).href);
  const proto=T.Scene.prototype,old=Object.getOwnPropertyDescriptor(proto,'onBeforeRender');
  const before=proto.onBeforeRender;
  let captured;
  try{
    captured=await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('No main population submission')),5000);
      proto.onBeforeRender=function(renderer,scene,camera,...rest){
        before.call(this,renderer,scene,camera,...rest);
        const group=this.getObjectByName('Instanced costume and load parts');
        if(renderer.getRenderTarget()||!group)return;
        clearTimeout(timeout);
        const orig=renderer.renderBufferDirect;
        const draws={calls:0,triangles:0};
        renderer.renderBufferDirect=function(...args){
          const c=renderer.info.render,calls=c.calls,triangles=c.triangles;
          const result=orig.apply(this,args);
          if(args[4].parent===group){draws.calls+=c.calls-calls;draws.triangles+=c.triangles-triangles;}
          return result;
        };
        resolve({renderer,camera,scene:this,group,draws,orig});
      };
    });
  }finally{
    if(old)Object.defineProperty(proto,'onBeforeRender',old);
    else delete proto.onBeforeRender;
  }
  const {renderer,camera,scene,group,draws,orig}=captured;
  renderer.renderBufferDirect=orig;
  const meshes=[],materials=new Set(),textures=new Set(),geometries=new Set();
  scene.traverse(m=>{
    if(!m.isMesh)return;
    meshes.push(m);
    geometries.add(m.geometry);
    for(const mat of [m.material].flat()){
      materials.add(mat);
      for(const slot of Object.values(mat))if(slot?.isTexture)textures.add(slot);
    }
  });
  const instances=meshes.filter(m=>m.isInstancedMesh);
  const resources={geometries:geometries.size,materials:materials.size,textures:textures.size,
    instancedMeshes:instances.length,instances:instances.reduce((n,m)=>n+m.count,0)};
  const roster=window.__skyReview.state().population;
  const admitted=roster.visibleCount+roster.visibleRegional;
  const size=renderer.getDrawingBufferSize(new T.Vector2());
  const target=new T.WebGLRenderTarget(size.x,size.y);
  const background=scene.background,cache=[];
  const ids=new T.MeshBasicMaterial({toneMapped:false,fog:false});
  const occluder=new T.MeshBasicMaterial({color:0,toneMapped:false,fog:false,side:T.DoubleSide});
  const baked=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false});
  const savedColors=[];
  let matched=0;
  const rural=[];
  try{
    scene.background=new T.Color(0);
    scene.traverse(m=>{
      if(!m.isMesh)return;
      cache.push([m,m.material,m.instanceColor]);
      if(m.parent===group&&/ · (head|coat)$/.test(m.name)){
        if(m.count!==admitted)throw Error('Slot mismatch');
        matched++;
        m.instanceColor=m.instanceColor.clone();
        for(let i=0;i<m.count;i++)m.instanceColor.setXYZ(i,(i+1)/255,1,0);
        m.instanceColor.needsUpdate=true;
        m.material=ids;
      }else if(m.userData.marketSpans||m.userData.citySpans||m.userData.waterfrontSpans||m.userData.gardenSpans){
        // One solid mesh can contain many independent people. Mark their
        // original vertex spans in the untimed pass. R+B carry a 16-bit ID.
        const geo=m.geometry;
        savedColors.push([geo,geo.attributes.color]);
        const colors=new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3),3);
        for(const {row,first,end} of m.userData.marketSpans??m.userData.citySpans??m.userData.waterfrontSpans??m.userData.gardenSpans){
          rural[row.id]=row;
          const id=admitted+row.id+1;
          for(let index=first;index<end;index++)colors.setXYZ(index,(id&255)/255,1,(id>>8)/255);
        }
        geo.setAttribute('color',colors);
        m.material=baked;
      }else if(m.userData.ruralActors||m.userData.riverActors||m.userData.marketActors||m.userData.cityActors){
        m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*m.count),3);
        (m.userData.ruralActors??m.userData.riverActors??m.userData.marketActors??m.userData.cityActors).forEach((row,i)=>{
          rural[row.id]=row;
          const id=admitted+row.id+1;
          m.instanceColor.setXYZ(i,(id&255)/255,1,(id>>8)/255);
        });
        m.material=ids;
      }else m.material=occluder;
    });
    if(matched!==2)throw Error('Missing head or coat buckets');
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    const pixels=new Uint8Array(size.x*size.y*4);
    renderer.readRenderTargetPixels(target,0,0,size.x,size.y,pixels);
    const coverage=Array(admitted+rural.length).fill(0);
    for(let i=0;i<pixels.length;i+=4){
      const id=pixels[i]+256*pixels[i+2];
      if(pixels[i+1]===255&&id>0&&id<=coverage.length)coverage[id-1]++;
    }
    const groups={};
    for(let i=0;i<coverage.length;i++){
      const who=rural[i-admitted];
      for(const key of who?[who.kind,who.role,who.region??'R1']:['dynamic']){
        const n=groups[key]??={visible:0,atLeast16px:0};
        if(coverage[i])n.visible++;
        if(coverage[i]>=16)n.atLeast16px++;
      }
    }
    return {resources,groups,admitted,core:roster.visibleCount,regional:roster.visibleRegional,draws,
      depthVisible:coverage.filter(n=>n>0).length,atLeast16px:coverage.filter(n=>n>=16).length,
      width:size.x,height:size.y,coverage};
  }finally{
    renderer.setRenderTarget(null);
    scene.background=background;
    for(const [m,material,c] of cache){m.material=material;if(m.isInstancedMesh)m.instanceColor=c;}
    for(const [geo,color] of savedColors)geo.setAttribute('color',color);
    target.dispose();ids.dispose();baked.dispose();occluder.dispose();
  }
}
