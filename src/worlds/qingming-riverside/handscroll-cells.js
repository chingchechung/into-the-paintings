import { Frustum, Group, Matrix4 } from 'three';

// Opt in only rigid cell batches. The cargo and skiff roots are outside
// these cells. Animated heads, cavalry, deer and landmark LODs stay untagged.
function register(batch, mesh) {
  if (!mesh.userData.worldBatch) return;
  const shape = mesh.isInstancedMesh ? mesh : mesh.geometry;
  if (!shape.boundingBox) shape.computeBoundingBox();
  mesh.updateWorldMatrix(true, false);
  const box = shape.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(.1);
  batch.push({mesh, box, version: mesh.instanceMatrix?.version});
}

export function createHandscrollCells(cells, rainbow) {
  const group = new Group();
  group.name = 'Handscroll landscape cells';
  const entries = cells.map(({ id, centerX, halfSpan = 40, group: contents }) => {
    group.add(contents);
    const meshes = [], rigid = [];
    contents.traverse(object => {
      if (!object.isMesh) return;
      meshes.push(object);
      register(rigid, object);
    });
    return { id, centerX, halfSpan, contents, meshes, rigid, reflective: false, bank: 0, hasBank: meshes.some(mesh => mesh.userData.bankSide) };
  });
  function update(x, z = 0) {
    const bank = Math.abs(z) > 15 ? Math.sign(z) : 0;
    const coreVisible = Math.abs(x) < 246;
    for (const object of rainbow) object.visible = coreVisible;
    for (const entry of entries) {
      const distance = Math.max(0, Math.abs(x - entry.centerX) - entry.halfSpan);
      entry.contents.visible = distance < 154;
      const reflective = distance < 106;
      const side = reflective && entry.hasBank ? bank : 0;
      if (entry.reflective === reflective && entry.bank === side) continue;
      entry.bank = side;
      entry.reflective = reflective;
      for (const mesh of entry.meshes) {
        if (reflective && (!side || mesh.userData.bankSide !== side)) mesh.layers.enable(2);
        else mesh.layers.disable(2);
      }
    }
  }
  function state() {
    return {
      visibleCells: entries.filter(({ contents }) => contents.visible).map(({ id }) => id),
      reflectiveCells: entries.filter(({ reflective }) => reflective).map(({ id }) => id),
      totalCells: entries.length,
    };
  }
  function attach(id, model) {
    const entry = entries.find(cell => cell.id === id);
    entry.contents.add(model);
    const added = new Set();
    model.traverse(mesh => {
      if (!mesh.isMesh) return;
      mesh.layers[entry.reflective ? 'enable' : 'disable'](2);
      added.add(mesh);
      entry.meshes.push(mesh);
      register(entry.rigid, mesh);
    });
    return () => {
      entry.contents.remove(model);
      entry.meshes = entry.meshes.filter(mesh => !added.has(mesh));
      entry.rigid = entry.rigid.filter(row => !added.has(row.mesh));
    };
  }
  const projection = new Matrix4(), frustum = new Frustum(), hidden = [];
  // Both cameras have their own up-to-date matrices at submission. Never
  // propagate a main-camera decision into the oblique mirror or vice versa.
  function render(renderer, scene, camera, water) {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    try {
      for (const entry of entries) {
        if (!entry.contents.visible) continue;
        for (const {mesh, box, version} of entry.rigid) {
          if (!mesh.visible || !camera.layers.test(mesh.layers) || !mesh.frustumCulled ||
              mesh.children.length || mesh.instanceMatrix?.version !== version) continue;
          if (frustum.intersectsBox(box) && (!water || water.accepts(box))) continue;
          hidden.push(mesh);
          mesh.visible = false;
        }
      }
      renderer.render(scene, camera);
    } finally {
      for (const mesh of hidden) mesh.visible = true;
      hidden.length = 0;
    }
  }
  return { group, update, state, attach, render };
}
