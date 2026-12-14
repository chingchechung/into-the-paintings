import { BufferAttribute, BufferGeometry, Color, DoubleSide, Matrix4, MeshLambertMaterial } from 'three';
import { buildings } from './modular-building-registry.js';
import { library } from './modular-building-far-index.js';
import { read } from './modular-building-resources.js';

// One opaque, untextured draw per compatible cell. The neutral albedo field
// of the source tile averages about .93 sRGB. Restore its linear multiplier.
export function decodeFar(bytes) {
  const view = new DataView(bytes);
  const material = new MeshLambertMaterial({vertexColors:true,side:DoubleSide,color:new Color(.85,.85,.85)});
  const color = new Color(), entries = new Map();
  let at = 0, sourceBytes = 0;
  function dispose() {
    for (const {source} of entries.values()) source.parts[0].g.dispose();
    entries.clear();
    material.dispose();
  }
  try {
    for (const {id,source,vertices,indices} of library.entries) {
      const spec = buildings.find(p=>p.id===id);
      if (!spec || entries.has(id) || source!==spec.files[2].sha256) throw Error('Far model identity');
      const positions = new BufferAttribute(new Float32Array(3*vertices),3);
      const normals = new BufferAttribute(new Int8Array(3*vertices),3,true);
      const colors = new BufferAttribute(new Uint8Array(3*vertices),3,true);
      for (let v=0;v<vertices;v++,at+=12) {
        positions.setXYZ(v,view.getInt16(at,true)/3000,view.getInt16(at+2,true)/3000,view.getInt16(at+4,true)/3000);
        normals.setXYZ(v,view.getInt8(at+6)/127,view.getInt8(at+7)/127,view.getInt8(at+8)/127);
        color.setRGB(view.getUint8(at+9)/255,view.getUint8(at+10)/255,view.getUint8(at+11)/255).convertSRGBToLinear();
        colors.setXYZ(v,color.r,color.g,color.b);
      }
      const faces = new Uint16Array(indices);
      for (let i=0;i<indices;i++,at+=2) faces[i] = view.getUint16(at,true);
      const g = new BufferGeometry();
      g.setIndex(new BufferAttribute(faces,1));
      g.setAttribute('position',positions);
      g.setAttribute('normal',normals);
      g.setAttribute('color',colors);
      g.applyMatrix4(new Matrix4().makeRotationY(spec.yaw).setPosition(...spec.pivot));
      g.computeBoundingSphere();
      sourceBytes += vertices*18+faces.byteLength;
      entries.set(id,{id:id+'-lod3',lod:3,status:'ready',source:{spec,parts:[{g,material}]}});
    }
    if (at!==bytes.byteLength) throw Error('Far model size');
    return {entries,sourceBytes,dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}

export async function loadFar(signal) {
  const bytes = await read(library,signal,new URL('../../../',import.meta.url));
  signal.throwIfAborted();
  return decodeFar(bytes);
}
