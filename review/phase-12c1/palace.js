// This module is installed only in the isolated profiling copy.
// None of the diagnostic substitutions are material or detail proposals.
import { AdditiveBlending, Color, Mesh, MeshBasicMaterial, NearestFilter, Scene, ShaderMaterial, WebGLRenderTarget } from 'three';

const placements = ['palace', 'wing', 'south'];
const mapSlots = ['map','normalMap','roughnessMap','metalnessMap'];

// Retain the same vertices and bounds. The central lattice is the set of slender,
// axis-aligned strips immediately in front of each pair of screen panels.
function omitScreenBars(geometry) {
  const {index,attributes:{position:p}} = geometry;
  const keep=[];
  for (let i=0;i<index.count;i+=3) {
    const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)];
    if (!tri.every(j => Math.abs(p.getZ(j))>=3.6599 && Math.abs(p.getZ(j))<=3.7401 &&
      p.getY(j)>1.84 && p.getY(j)<3.72)) keep.push(...tri);
  }
  const copy=geometry.clone();
  copy.setIndex(keep);
  return copy;
}

export function install(scene,camera,renderer,models) {
  const resets=[];
  const controls={
    timing:'both',
    clear() {
      while(resets.length) resets.pop()();
      controls.timing='both';
    },
    level(mode) {
      controls.clear();
      for (const id of placements) models.setMode(id, mode);
    },
    apply(test) {
      const selected=active();
      if(test==='main'||test==='reflection') controls.timing=test;
      if(test==='half') {
        renderer.setPixelRatio(.5);
        resets.push(()=>renderer.setPixelRatio(1));
      }
      for(const {mesh,id,role} of selected) {
        const {material,geometry,renderOrder}=mesh;
        resets.push(()=>{
          if(mesh.geometry!==geometry) mesh.geometry.dispose();
          if(mesh.material!==material && !Array.isArray(mesh.material)) mesh.material.dispose();
          Object.assign(mesh,{material,geometry,renderOrder,visible:true});
        });
        if(test==='no-'+id || test==='no-'+role || test==='hide-family') mesh.visible=false;
        if(test==='lattice' && id==='palace' && role==='colored_timber') mesh.geometry=omitScreenBars(geometry);
        if(test==='roof-first') mesh.renderOrder=role==='roof_tile'?-2:(role==='warm_wall'?-1:0);
        if(test==='roof-only' && role==='roof_tile') mesh.renderOrder=-2;
        if(test==='wall-only' && role==='warm_wall') mesh.renderOrder=-1;
        if(test==='unlit') mesh.material=new MeshBasicMaterial({vertexColors:true,side:material.side});
        if(['nearest','no-normal','no-maps','base-only'].includes(test)) {
          const m=mesh.material=material.clone();
          for(const slot of mapSlots) {
            if(!m[slot]) continue;
            if(test==='nearest') {
              const t=m[slot]=m[slot].clone();
              t.magFilter=NearestFilter;
              t.minFilter=NearestFilter;
              t.needsUpdate=true;
              resets.push(()=>t.dispose());
            } else if(test==='no-maps' || (test==='no-normal' && slot==='normalMap') ||
                (test==='base-only' && slot!=='map')) m[slot]=null;
          }
        }
        if(test==='split') {
          const g=mesh.geometry=geometry.clone();
          g.clearGroups();
          const triangles=g.index.count/3;
          for(let i=0;i<4;i++){
            const from=Math.floor(i*triangles/4),to=Math.floor((i+1)*triangles/4);
            g.addGroup(3*from,3*(to-from),0);
          }
          mesh.material=[material];
        }
      }
    },
    inspect() {
      const draws=[];
      const objects=active();
      for(const {mesh,id,role} of objects) {
        const previous=mesh.onBeforeRender;
        mesh.onBeforeRender=function(r,s,c,g,m,group) {
          draws.push({id,role,pass:c===camera?'main':'reflection',triangles:(group?.count??g.index.count)/3});
          previous.apply(this,arguments);
        };
        resets.push(()=>mesh.onBeforeRender=previous);
      }
      return draws;
    },
    coverage() {
      // Project this family alone through the real camera, single-sampled.
      // Ignore depth and accumulate one byte per covered front-facing sample.
      const width=1920,height=1080;
      const target=new WebGLRenderTarget(width,height,{depthBuffer:false});
      const previous=renderer.getRenderTarget(),clear=renderer.getClearAlpha();
      const mask=new ShaderMaterial({
        vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:'void main(){gl_FragColor=vec4(1.0/255.0,0.,0.,1.);}',
        transparent:true,blending:AdditiveBlending,depthWrite:false,depthTest:false,
      });
      const layer=new Scene(), images={};
      const clearColour=new Color();
      const oldColor=renderer.getClearColor(clearColour);
      try {
        renderer.setRenderTarget(target);
        renderer.setClearColor(0,0);
        for(const {mesh,id,role} of active()) {
          const m=new Mesh(mesh.geometry,mask);
          m.matrixAutoUpdate=false;
          m.matrix.copy(mesh.matrixWorld);
          m.userData={id,role};
          layer.add(m);
        }
        const bytes=new Uint8Array(width*height*4);
        for(const key of ['all',...placements,'roof_tile','colored_timber','warm_wall','corbel_trim','stone_podium']) {
          for(const m of layer.children) m.visible=[m.userData.id,m.userData.role,'all'].includes(key);
          renderer.clear();
          renderer.render(layer,camera);
          renderer.readRenderTargetPixels(target,0,0,width,height,bytes);
          let sum=0,covered=0,maximum=0;
          for(let i=0;i<bytes.length;i+=4) {
            sum+=bytes[i];
            if(bytes[i]) covered++;
            maximum=Math.max(maximum,bytes[i]);
          }
          images[key]={covered,sum,maximum,share:covered/(width*height),meanLayers:sum/covered};
        }
      } finally {
        renderer.setRenderTarget(previous);
        renderer.setClearColor(oldColor,clear);
        target.dispose();
        mask.dispose();
      }
      return images;
    },
    programs:()=>renderer.info.programs.length,
  };
  function active() {
    const objects=[];
    scene.traverseVisible(mesh=>{
      const id=mesh.parent?.userData?.variantId;
      if(mesh.isMesh && placements.includes(id)) objects.push({mesh,id,role:mesh.material.name});
    });
    if(objects.length!==15) throw new Error('Expected the full 15 palace batches, found '+objects.length);
    return objects;
  }
  return controls;
}

// Track first-use CPU call duration without forcing synchronization or awaiting driver work.
export function watchCompilation(gl) {
  const data=window.__compilation=[];
  for(const name of ['compileShader','linkProgram']) {
    const submit=gl[name].bind(gl);
    gl[name]=(...args)=>{
      const atMs=performance.now();
      const result=submit(...args);
      data.push({name,atMs,cpuMs:performance.now()-atMs});
      return result;
    };
  }
}
