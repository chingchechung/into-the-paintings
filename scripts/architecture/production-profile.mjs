import { writeFile } from 'node:fs/promises';
import { stations } from './landmark-profile.mjs';
import { landmarks } from '../../src/worlds/qingming-riverside/landmark-registry.js';

export const specs = Object.fromEntries(landmarks.map(({id,assetId,pivot,yaw,size}) =>
  [id,[assetId,pivot,yaw,size]]));
if (import.meta.main) await writeFile(process.argv[2], JSON.stringify({stations,specs},null,2)+'\n');
