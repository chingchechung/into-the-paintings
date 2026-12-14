// For one *additional* frame, observe Three's actual draw counters before and
// after each direct submission. Both sites keep procedural meshes as direct
// cell children. The production builder marks its material buckets as owned
// or borrowed, with an optional instanced stile mesh in the same group.
export async function auditFrame() {
  const {Scene,REVISION}=await import(new URL('vendor/three/three.module.js',location.href).href);
  if (REVISION!=='187') throw Error('Unexpected Three.js build');
  const proto=Scene.prototype;
  const before=proto.onBeforeRender,after=proto.onAfterRender;
  const original=['onBeforeRender','onAfterRender'].map(k=>Object.getOwnPropertyDescriptor(proto,k));
  const counts=()=>({total:[0,0],cell:[0,0],ordinary:[0,0],instanced:[0,0]});
  const record={main:counts(),reflection:counts()};
  let restore;
  try {
    return await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('No submitted frame for the draw audit')),5000);
      proto.onBeforeRender=function(renderer,...args) {
        before.call(this,renderer,...args);
        if (!this.getObjectByName('Handscroll landscape cells')) return;
        const pass=renderer.getRenderTarget()?record.reflection:record.main;
        const counters=renderer.info.render;
        const submit=renderer.renderBufferDirect;
        restore=()=>{renderer.renderBufferDirect=submit;};
        renderer.renderBufferDirect=function(...a) {
          const draws=counters.calls,triangles=counters.triangles;
          const result=submit.apply(this,a);
          const object=a[4];
          const add=pair=>{pair[0]+=counters.calls-draws;pair[1]+=counters.triangles-triangles;};
          add(pass.total);
          if (object.parent?.parent?.name==='Handscroll landscape cells') add(pass.cell);
          const member=object.isInstancedMesh && object.parent?.children.some(m=>Object.hasOwn(m.userData,'owned'));
          if (member || Object.hasOwn(object.userData,'owned')) add(pass.ordinary);
          if (member) add(pass.instanced);
          return result;
        };
      };
      proto.onAfterRender=function(renderer,...args) {
        after.call(this,renderer,...args);
        if (!restore) return;
        restore();
        restore=null;
        if (!renderer.getRenderTarget()) {
          clearTimeout(timeout);
          resolve(record);
        }
      };
    });
  } finally {
    restore?.();
    ['onBeforeRender','onAfterRender'].forEach((k,i)=>{
      if (original[i]) Object.defineProperty(proto,k,original[i]);
      else delete proto[k];
    });
  }
}
