import { Group } from 'three';

export function createHandscrollCells(cells, rainbow) {
  const group = new Group();
  group.name = 'Handscroll landscape cells';
  const entries = cells.map(({ id, centerX, halfSpan = 40, group: contents }) => {
    group.add(contents);
    const meshes = [];
    contents.traverse((object) => { if (object.isMesh) meshes.push(object); });
    return { id, centerX, halfSpan, contents, meshes, reflective: false, bank: 0, hasBank: meshes.some(mesh => mesh.userData.bankSide) };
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
    });
    return () => {
      entry.contents.remove(model);
      entry.meshes = entry.meshes.filter(mesh => !added.has(mesh));
    };
  }
  return { group, update, state, attach };
}
