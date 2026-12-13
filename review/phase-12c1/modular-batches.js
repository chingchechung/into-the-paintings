import { Color, Group, InstancedMesh, Matrix4, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function detail(previous, distance) {
  if (distance <= 18 || (previous === 0 && distance <= 22)) return 0;
  if (distance <= 36 || (previous === 1 && distance <= 42)) return 1;
  if (distance <= 56 || (previous !== null && distance <= 62)) return 2;
  return null; // use the accepted silhouette in the distance
}

export function bytesOf(g) {
  return [g.index,...Object.values(g.attributes)].reduce((n,a)=>n+(a?.array.byteLength ?? 0),0);
}

// Preserve the world builder's original sphere for conservative culling even
// after temporarily filtering out some rows. Never edit the collision arrays.
export function proxyFilter(group, specs) {
  const batches = [], counts = new Map(specs.map(s=>[s.id,0]));
  group.traverse(mesh=>{
    const rows = mesh.userData.owners;
    if (!rows?.some(id=>counts.has(id))) return;
    for (const id of rows) if (counts.has(id)) counts.set(id,counts.get(id)+1);
    batches.push({mesh, rows, matrix:mesh.instanceMatrix.array.slice(), color:mesh.instanceColor.array.slice()});
  });
  if ([...counts.values()].includes(0)) throw new Error('Unregistered proxy in '+group.name);
  return {counts, mask(ids) {
    for (const {mesh, rows, matrix, color} of batches) {
      let n = 0;
      for (let i=0; i<rows.length; i++) if (!ids.has(rows[i])) {
        mesh.instanceMatrix.array.set(matrix.subarray(16*i,16*i+16),16*n);
        mesh.instanceColor.array.set(color.subarray(3*i,3*i+3),3*n++);
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
  }};
}

function stockTint(seed) {
  const t = (seed % 257)/256;
  return new Color(.82+.18*t,.87+.11*t,.91+.05*t);
}

function bake({geometry, matrix, tint}) {
  const g = geometry.clone().applyMatrix4(matrix);
  if (tint) {
    const c = g.attributes.color;
    for (let i=0; i<c.count; i++) c.setXYZ(i,c.getX(i)*tint.r,c.getY(i)*tint.g,c.getZ(i)*tint.b);
  }
  return g;
}

// A buckets by placement and role. B separates the shared member and
// cell-merges the rest. C bakes all transforms and tints into role meshes.
export function assemble(active, strategy, stock) {
  const buckets = new Map(), group = new Group();
  for (const {spec, scene} of active) {
    const basis = new Matrix4().makeRotationY(spec.yaw).setPosition(...spec.pivot);
    scene.updateMatrixWorld(true);
    scene.traverse(node=>{
      if (!node.isMesh) return;
      const member = node.userData.component === 'screen-stile';
      const {material} = node;
      const instance = member && strategy === 'instanced';
      const key = [strategy === 'individual' ? spec.id : '',material.uuid,instance].join('/');
      if (!buckets.has(key)) buckets.set(key,{material,instance,parts:[]});
      buckets.get(key).parts.push({id:spec.id, matrix:basis.clone().multiply(node.matrixWorld),
        geometry:member ? stock : node.geometry, tint:member ? stockTint(spec.seed) : null});
    });
  }
  for (const {material,instance,parts} of buckets.values()) {
    let mesh;
    if (instance) {
      mesh = new InstancedMesh(stock,material,parts.length);
      parts.forEach(({matrix,tint},i)=>{
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,tint);
      });
      mesh.computeBoundingSphere();
    } else {
      const baked = parts.map(bake);
      const geometry = baked.length === 1 ? baked[0] : mergeGeometries(baked);
      if (!geometry) throw new Error('Incompatible vertex streams');
      geometry.computeBoundingSphere();
      mesh = new Mesh(geometry,material);
    }
    mesh.userData.members = parts.map(p=>p.id);
    group.add(mesh);
  }
  return group;
}

export function releaseBatches(group) {
  for (const mesh of group.children) {
    if (mesh.isInstancedMesh) mesh.dispose(); // geometry still belongs to the cache
    else mesh.geometry.dispose();
  }
}

export function describe(group, inspect=false) {
  const matrix = new Matrix4(), color = new Color();
  const geometries = new Set(), materials = new Set(), members = [];
  let instances = 0, triangles = 0, instanceBytes = 0;
  for (const mesh of group.children) {
    geometries.add(mesh.geometry);
    materials.add(mesh.material);
    triangles += mesh.geometry.index.count/3*(mesh.isInstancedMesh ? mesh.count : 1);
    if (!mesh.isInstancedMesh) continue;
    instances += mesh.count;
    instanceBytes += mesh.instanceMatrix.array.byteLength + mesh.instanceColor.array.byteLength;
    if (inspect) mesh.userData.members.forEach((id,i)=>{
      mesh.getMatrixAt(i,matrix);
      mesh.getColorAt(i,color);
      members.push({id,matrix:matrix.toArray(),color:color.toArray()});
    });
  }
  return {batches:group.children.length, triangles, instances, instanceBytes, members,
    geometries:geometries.size, materials:materials.size,
    bakedBytes:[...geometries].reduce((n,g)=>n+bytesOf(g),0),
    reflective:group.children.length>0 && group.children.every(m=>m.layers.isEnabled(2))};
}
