import { writeFile } from 'node:fs/promises';
import { timberHeight, timberBridge, flatBank } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { cityGate } from '../../src/worlds/qingming-riverside/handscroll-city.js';

const { landing, rampInner } = timberBridge;
export const stations = [-landing, -rampInner, rampInner, landing].map(z => [z, timberHeight(z)-flatBank]);
export const specs = {
  timber: ['large-wooden-bridge',[timberBridge.x,flatBank,0],0,[9,5.4,42]],
  gate: ['city-gate-and-tower',[cityGate.x,cityGate.floorY,cityGate.z],Math.PI/2,[14.5,16.8,13.1]],
  wall: ['city-wall-modules',[111,1.2,-14.875],0,[7.2,8.22,3.75]],
  gateway: ['garden-ceremonial-gateway',[386,1.2,24],Math.PI/2,[14,6.72,4]],
  island: ['garden-pavilions',[439,1.2,47.1],0,[6.84,4.22,6.05]],
  outlook: ['garden-pavilions',[480,2.8,24.7],0,[11.24,7.1,9.25]],
  palace: ['palace-buildings',[476,1.2,49],0,[18.3,8.9,11.32]],
  songzhu: ['songzhu-hall-candidate',[288,1.2,-37],0,[15,6.474,9.94]],
};
if (import.meta.main) await writeFile(process.argv[2], JSON.stringify({ stations, specs }, null, 2)+'\n');
