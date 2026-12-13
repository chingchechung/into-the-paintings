// Asset-local X/Y/Z metres. The exporter and loader use this table for the single placement transform.
const shapes = {
  timber: ['large-wooden-bridge',[320,1.2,0],0,[9,5.4,42]],
  gate: ['city-gate-and-tower',[111,1.2,-24],Math.PI/2,[14.5,16.8,13.1]],
  wall: ['city-wall-modules',[111,1.2,-14.875],0,[7.2,8.22,3.75]],
  north: ['city-wall-modules',[111,1.2,-41.125],0,[7.2,8.22,19.75]],
  gateway: ['garden-ceremonial-gateway',[386,1.2,24],Math.PI/2,[14,6.72,4]],
  island: ['garden-pavilions',[439,1.2,47.1],0,[6.84,4.22,6.05]],
  outlook: ['garden-pavilions',[480,2.8,24.7],0,[11.24,7.1,9.25]],
  palace: ['palace-buildings',[476,1.2,49],0,[18.3,8.9,11.32]],
  wing: ['palace-buildings',[466.8,1.2,59.5],0,[11.3,7.115,8.32]],
  south: ['palace-buildings',[475,1.2,41.1],0,[10.8,5.806,6.22]],
  songzhu: ['songzhu-hall-candidate',[288,1.2,-37],0,[15,6.474,9.94]],
};

// Hysteresis bands in horizontal metres from the pivot. Both approaches fit the timber near band.
const city = 'city-gate-approach', port = 'working-waterfront', pool = 'jinming-gardens';
const policies = {
  timber: [port, 36,44,80,94],
  gate: [city, 32,40,74,86],
  wall: [city, 20,25,47,56],
  north: [city, 27,33,63,75],
  gateway: ['jinming-entrance', 26,32,58,68],
  island: [pool, 17,22,40,48],
  outlook: [pool, 23,29,54,63],
  palace: [pool, 30,37,67,79],
  wing: [pool, 20,26,49,58],
  south: [pool, 20,26,49,58],
  songzhu: [port, 26,33,60,70],
};
const roles = {
  "large-wooden-bridge": [
    "deck_planks",
    "frame_timber",
    "rail_timber",
    "stone_footing"
  ],
  "city-gate-and-tower": [
    "door_timber",
    "painted_fascia",
    "stone_trim",
    "tile_roof",
    "timber_frame",
    "wall_masonry"
  ],
  "city-wall-modules": [
    "stone_coping",
    "stone_footing",
    "wall_masonry"
  ],
  "garden-ceremonial-gateway": [
    "painted_fascia",
    "stone_plinth",
    "tile_roof",
    "vermilion_timber"
  ],
  "garden-pavilions": [
    "painted_timber",
    "roof_tile_gold",
    "roof_tile_green",
    "stone_plinth"
  ],
  "palace-buildings": [
    "colored_timber",
    "corbel_trim",
    "roof_tile",
    "stone_podium",
    "warm_wall"
  ],
  "songzhu-hall-candidate": [
    "stone_plinth",
    "tile_roof",
    "timber_frame",
    "wall_infill"
  ]
};
export const landmarks = Object.entries(shapes).map(([id, [assetId, pivot, yaw, size]]) => {
  const [cell, ...bands] = policies[id];
  const files = [0,1,2].map(level => `assets/worlds/qingming-riverside/landmarks/${id}-lod${level}.glb`);
  return { id, assetId, pivot, yaw, size, cell, bands, files, roles: roles[assetId] };
});
