import { FogExp2, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { addLandscape, landscapeColliders } from './world/landscape.js';
import { addNightLights } from './world/lighting.js';
import { addRidges } from './world/ridges.js';
import { addRoads } from './world/roads.js';
import { addTerrain, bounds, groundY } from './world/terrain.js';
import { addVillage, buildingColliders } from './world/village.js';
import { createWalkingSurface } from './world/walking.js';
import { createGroundMaterials } from './world/ground-materials.js';

export const walkingSurface = createWalkingSurface(groundY, bounds, [...buildingColliders, ...landscapeColliders]);

export function createWorld(group) {
  group.fog = new FogExp2(0x3a4d76, 0.0033);
  addNightLights(group);

  // The valley floor ties the concealed sides of the playable mesh to the horizon.
  const valley = new Mesh(new PlaneGeometry(1450, 1450), new MeshBasicMaterial({ color: 0x354460 }));
  valley.name = 'Distant valley floor';
  valley.rotation.x = -Math.PI / 2;
  valley.position.y = -12;
  group.add(valley);

  const terrain = addTerrain(group);
  const roads = addRoads(group, groundY);
  const { hideProxy, materials } = addVillage(group, groundY);
  group.hideBuildingProxy = hideProxy;
  group.buildingMaterials = materials;
  group.landscape = addLandscape(group);
  const ridges = addRidges(group);
  group.groundMaterials = createGroundMaterials({ terrain, roads, ridges });
  return group;
}
