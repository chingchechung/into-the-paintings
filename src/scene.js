import { DirectionalLight, FogExp2, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { addLandscape, landscapeColliders } from './world/landscape.js';
import { addRidges } from './world/ridges.js';
import { addRoads } from './world/roads.js';
import { addTerrain, bounds, groundY } from './world/terrain.js';
import { addVillage, buildingColliders } from './world/village.js';
import { createWalkingSurface } from './world/walking.js';

export const walkingSurface = createWalkingSurface(groundY, bounds, [...buildingColliders, ...landscapeColliders]);

export function createWorld(group) {
  group.fog = new FogExp2(0x3a4d76, 0.0033);
  const moonlight = new DirectionalLight(0xc0d2ff, 1.65);
  moonlight.name = 'Cool moonlight';
  moonlight.position.set(38, 46, -25);
  const fill = new DirectionalLight(0xb7c7f5, 0.44);
  fill.position.set(-8, 8, 21);
  group.add(new HemisphereLight(0xa8b9f4, 0x6b5d82, 1.96), moonlight, fill);

  // The valley floor ties the concealed sides of the playable mesh to the horizon.
  const valley = new Mesh(new PlaneGeometry(1450, 1450), new MeshBasicMaterial({ color: 0x354460 }));
  valley.name = 'Distant valley floor';
  valley.rotation.x = -Math.PI / 2;
  valley.position.y = -12;
  group.add(valley);

  addTerrain(group);
  addRoads(group, groundY);
  addVillage(group, groundY);
  addLandscape(group);
  addRidges(group);
  return group;
}
