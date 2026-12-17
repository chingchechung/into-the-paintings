import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, Sphere } from 'three';

export function detail(previous, distance, [near,middle,outer]=[18,34,44]) {
  if (distance <= near || (previous === 0 && distance <= near+4)) return 0;
  if (distance <= middle || (previous === 1 && distance <= middle+4)) return 1;
  if (distance <= outer || (previous !== null && previous!==3 && distance <= outer+4)) return 2;
  return null; // the manager chooses a far silhouette or its fallback
}

export function bytesOf(g) {
  return [g.index,...Object.values(g.attributes)].reduce((n,a)=>n+(a?.array.byteLength ?? 0),0);
}

// Preserve the world builder's original sphere for conservative culling even
// after temporarily filtering out some rows. Never edit the collision arrays.
export function proxyFilter(group, specs) {
  const batches = [], singles = [], counts = new Map(specs.map(s=>[s.id,0]));
  group.traverse(mesh=>{
    if (counts.has(mesh.userData.owner)) {
      singles.push(mesh);
      counts.set(mesh.userData.owner,counts.get(mesh.userData.owner)+1);
    }
    const rows = mesh.userData.owners;
    if (!rows?.some(id=>counts.has(id))) return;
    for (const id of rows) if (counts.has(id)) counts.set(id,counts.get(id)+1);
    batches.push({mesh, rows, matrix:mesh.instanceMatrix.array.slice(), color:mesh.instanceColor.array.slice()});
  });
  if ([...counts.values()].includes(0)) throw new Error('Unregistered proxy in '+group.name);
  return {counts, mask(ids) {
    for (const mesh of singles) mesh.visible = !ids.has(mesh.userData.owner);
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

// Each registered variant has one rigid world transform. Bake it once at
// admission. Keep just one canonical stile for the instanced path.
export function createStock() {
  const materials = new Map(), geometry = new Set();
  let stile, sourceBytes = 0;
  function keep(g) {
    geometry.add(g);
    sourceBytes += bytesOf(g);
    return g;
  }
  function prepare(scene,spec) {
    const parts = [], basis = new Matrix4().makeRotationY(spec.yaw).setPosition(...spec.pivot);
    const tint = stockTint(spec.seed);
    scene.updateMatrixWorld(true);
    scene.traverse(node=>{
      if (!node.isMesh) return;
      const m = node.material;
      const key = JSON.stringify([m.name,m.type,m.vertexColors,m.color,m.roughness,m.metalness,
        m.side,m.normalScale,m.map.uuid,m.normalMap.uuid,m.roughnessMap.uuid,m.metalnessMap?.uuid]);
      if (!materials.has(key)) materials.set(key,m);
      const material = materials.get(key);
      if (material!==m) m.dispose();
      const member = node.userData.component==='screen-stile';
      const matrix = basis.clone().multiply(node.matrixWorld);
      const g = member ? node.geometry.clone() : node.geometry;
      g.applyMatrix4(matrix);
      if (member) {
        stile ??= keep(node.geometry);
        if (node.geometry!==stile) node.geometry.dispose();
        const c = g.attributes.color;
        for (let i=0; i<c.count; i++) c.setXYZ(i,c.getX(i)*tint.r,c.getY(i)*tint.g,c.getZ(i)*tint.b);
      }
      if (!g.boundingSphere) g.computeBoundingSphere();
      parts.push({material,g:keep(g),stock:member ? stile : null,matrix:member ? matrix : null,tint});
    });
    return {spec,parts};
  }
  return {prepare,
    state:()=>({sourceBytes,geometries:geometry.size,materials:materials.size,stockBytes:stile?bytesOf(stile):0}),
    dispose() {
      for (const g of geometry) g.dispose();
      for (const m of materials.values()) m.dispose();
      geometry.clear();
      materials.clear();
      stile = null;
      sourceBytes = 0;
    }};
}

// The exporter and the registry pin a single indexed layout. Copy streams
// directly, including normalized Uint16 color and four-component tangents.
function join(parts,shareVertices) {
  const vertices = parts.reduce((n,p)=>n+p.g.attributes.position.count,0);
  const size = parts.reduce((n,p)=>n+p.g.index.count,0);
  const result = new BufferGeometry();
  const indices = vertices<65535 ? new Uint16Array(size) : new Uint32Array(size);
  result.setIndex(new BufferAttribute(indices,1));
  for (const [name,a] of Object.entries(parts[0].g.attributes)) {
    result.setAttribute(name,new BufferAttribute(new a.array.constructor(vertices*a.itemSize),a.itemSize,a.normalized));
  }
  result.boundingSphere = new Sphere();
  let cursor = 0, offset = 0;
  for (const {g} of parts) {
    result.boundingSphere.union(g.boundingSphere);
    for (const name in result.attributes) {
      const src = g.attributes[name];
      const dst = result.attributes[name].array;
      const start = offset*src.itemSize;
      dst.set(src.array,start);
      // The cache keeps the baked parts for inspection and reassembly.
      // Immutable, non-interleaved streams can point into the joined array.
      // Keep their original Attribute identities and unshifted local indices.
      if (shareVertices && src.array.constructor===dst.constructor && !src.isInterleavedBufferAttribute) {
        src.array = dst.subarray(start,start+src.array.length);
      }
    }
    const src = g.index.array;
    for (let j=0; j<src.length; j++) indices[cursor++] = offset+src[j];
    offset += g.attributes.position.count;
  }
  return result;
}

export function assemble(active,strategy,shareVertices=false) {
  const group = new Group(), buckets = new Map();
  const individual = spec=>strategy==='individual' || (strategy==='auto' && spec.policy==='individual');
  let members = 0;
  for (const {spec,parts} of active) if (!individual(spec)) {
    for (const part of parts) if (part.stock) members++;
  }
  for (const {spec,parts} of active) {
    const own = individual(spec);
    for (const part of parts) {
      const instanced = !own && strategy==='auto' && members>=32 && !!part.stock;
      const key = [own ? spec.id : '',part.material.id,instanced].join('/');
      if (!buckets.has(key)) buckets.set(key,{parts:[],material:part.material,instanced});
      buckets.get(key).parts.push(part);
    }
  }
  let mergedBytes = 0, sharedVertexBytes = 0, instanceBytes = 0, instances = 0, triangles = 0;
  for (const {material,instanced,parts} of buckets.values()) {
    let mesh;
    if (instanced) {
      mesh = new InstancedMesh(parts[0].stock,material,parts.length);
      parts.forEach(({matrix,tint},i)=>{
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,tint);
      });
      mesh.computeBoundingSphere();
      instances += parts.length;
      instanceBytes += mesh.instanceMatrix.array.byteLength+mesh.instanceColor.array.byteLength;
    } else {
      const owned = parts.length>1;
      mesh = new Mesh(owned ? join(parts,shareVertices) : parts[0].g,material);
      mesh.userData.owned = owned;
      mesh.userData.worldBatch = true;
      if (owned && shareVertices) for (const {g} of parts) {
        for (const [key,a] of Object.entries(g.attributes)) {
          if (a.array.buffer===mesh.geometry.attributes[key].array.buffer) sharedVertexBytes+=a.array.byteLength;
        }
      }
      if (owned) mergedBytes += bytesOf(mesh.geometry);
    }
    triangles += mesh.geometry.index.count/3*(instanced ? parts.length : 1);
    group.add(mesh);
  }
  return {group,mergedBytes,sharedVertexBytes,instanceBytes,instances,triangles,batches:group.children.length,
    dispose() {
      for (const mesh of group.children) {
        if (mesh.isInstancedMesh) mesh.dispose();
        else if (mesh.userData.owned) mesh.geometry.dispose();
      }
    }};
}
