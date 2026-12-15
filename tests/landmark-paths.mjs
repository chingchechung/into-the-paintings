import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';
import { buildings, directory, maps } from '../src/worlds/qingming-riverside/modular-building-registry.js';

// The two-worker queue may have gaps longer than Playwright's idle threshold.
export async function awaitOrdinaryEntry(page,root) {
  const count=ordinaryEntryFiles(root).length;
  if(count)await page.waitForFunction(n=>performance.getEntriesByType('resource')
    .filter(e=>e.name.includes('/ordinary/')).length>=n,count);
}

const paths = new Set(landmarks.flatMap(spec => spec.files));
export function isLandmarkFile(path) {
  const start = path.lastIndexOf('/assets/');
  return paths.has(start === -1 ? path : path.slice(start + 1));
}

import { structures } from '../src/worlds/qingming-riverside/architecture-catalog.js';

const catalog=root=>existsSync(join(root,'src/worlds/qingming-riverside/architecture-catalog.js'))?structures:buildings;
// Cold Qingming entries use exactly the available LOD0 files and six maps.
// Releases predating ordinary buildings have no such registry.
export function ordinaryEntryFiles(root) {
  if (!existsSync(join(root,'src/worlds/qingming-riverside/modular-building-registry.js'))) return [];
  return [...maps,...catalog(root).map(host=>host.files[0])].map(({file})=>directory+file).sort();
}

// Traversal can enter ordinary-building cells. Keep landmark-only counts and
// the cold-entry allowlist independent of the architecture registry.
export function ordinaryBuildingFiles(root) {
  const files = new Set([...maps, ...catalog(root).flatMap(host => host.files)]
    .map(({ file }) => directory + file).filter(path => existsSync(join(root, path))));
  const far = 'assets/worlds/qingming-riverside/building-far.bin';
  if (existsSync(join(root, far))) files.add(far);
  return path => {
    const start = path.lastIndexOf('/assets/');
    return files.has(start === -1 ? path : path.slice(start + 1));
  };
}
