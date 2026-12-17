// Screen coordinates run left to right. Travel from the rural opening to
// the palace runs in the other direction. Never reverse pixels inside a tile.
import {primaryRoads, regions, regionAt, routePoints, routeStation} from './handscroll-layout.js';

const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a, b, amount) => a + (b-a)*amount;
const smooth = t => clamp(t)**2 * (3-2*clamp(t));
export const painting = {width:65581, height:2036, leftTrim:743, rightTrim:1380};
export function artworkX(tile, fraction) {
  if (!Number.isInteger(tile) || tile<1 || tile>22 || !(fraction>=0 && fraction<=1)) throw RangeError('Invalid scroll position');
  const px = tile===22 ? 3024*fraction-painting.leftTrim : 2281+(21-tile+fraction)*3080;
  return clamp(px/painting.width);
}
const labels = ['鄉野風光','河岸聚落','虹橋市集','城門與商業街','松竹軒與大木橋','金明池與皇家園林'];
const starts = [1,5,8,10,15,18,23];
export const sections = regions.map(({id,minX,maxX}, i) => ({
  id, name:labels[i], minX, maxX, tiles:[starts[i],starts[i+1]-1],
  range:[artworkX(starts[i+1]-1,0),artworkX(starts[i],1)],
  stations:[primaryRoads[i].points[0],primaryRoads[i].points.at(-1)].map(([x,z])=>routeStation(x,z)),
}));

// Actual road lengths include the two bends and both 48 m crossings.
// Fade the Z contribution on the two banks instead of snapping between
// nearest segments on opposite sides of the water or in the courtyards.
const path = routePoints.map(([x,z])=>({x,z,s:routeStation(x,z)}));
// End the correction at the first bend, including the kink before Rainbow Bridge.
const crossings = path.slice(1).flatMap((b,i) => {
  const a = path[i];
  if (b.x !== a.x) return [];
  const radius = Math.min(32, a.x-path[i-1].x, path[i+2].x-b.x);
  return [{a,b,radius}];
});
export function overviewStation(x,z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) throw RangeError('Invalid world position');
  if (x<=path[0].x) return 0;
  const i = path.findIndex(p=>p.x>=x);
  if (i<0) return path.at(-1).s;
  const a=path[i-1], b=path[i];
  let s=mix(a.s,b.s,(x-a.x)/(b.x-a.x));
  for (const {a:start,b:end,radius} of crossings) {
    const dx=x-start.x;
    if (Math.abs(dx)>=radius) continue;
    const across=clamp((z-start.z)/(end.z-start.z));
    s+=(end.s-start.s)*(across-Number(dx>0))*smooth(1-Math.abs(dx)/radius);
  }
  return s;
}

// Each source point is measured from the top-left of its *original* JPEG.
// world is the object or a representative point. Station is the viewing
// road correspondence, not necessarily a walkable point inside a building.
function anchor(id,world,support,tile,u,v,confidence,note,width=.068,center=artworkX(tile,u)) {
  const [x,z]=world, left=Math.max(0,Math.min(1-width,center-width/2));
  return {id,region:regionAt(x).id,world,support,tile,source:[u,v],artwork:artworkX(tile,u),
    station:overviewStation(x,z),range:[left,left+width],confidence,note};
}
const arch=artworkX(8,.37);
export const anchors = [
  anchor('rural-opening',[-257,24],'rural-bank',1,.39,.72,'medium','Opening path inside the silk edge'),
  anchor('scholar-crossing',[-215,24.5],'rural-crossing',2,.27,.82,'high','Small timber crossing'),
  anchor('village-lane',[-192,24],'near-bank',3,.44,.76,'medium','Lane only. Procession absent'),
  anchor('rural-theater',[-168,43.6],'near-inland',4,.38,.60,'high','Audience approach to raised stage'),
  anchor('settlement-road',[-152,24],'near-bank',5,1,.60,'low','Opening of the settlement reach'),
  anchor('west-storage-wing',[-137,35.4],'near-inland',5,.77,.89,'low','Settlement begins near the work landing'),
  anchor('west-dock',[-113,10.5],'west-dock',5,.66,.94,'medium','Landing type, approximate placement'),
  anchor('west-river-dwelling',[-86.4,36],'near-inland',6,.44,.37,'medium','Settlement cluster, bank assignment approximate'),
  anchor('bridgeward-shop-row',[-72.5,31.5],'near-bank',7,.46,.53,'low','Shop row above the forked waterway'),
  anchor('towpath',[-52,24],'near-bank',8,1,.51,'medium','River traffic before the market'),
  anchor('rainbow-near-bank',[-22.6,23.4],'near-bank',8,.11,.75,'high','C2 includes both landings',.078,arch+.006),
  anchor('rainbow-near-approach',[0,18],'near-approach',8,.18,.65,'high','Near landing',.078,arch+.003),
  anchor('rainbow-bridge',[0,0],'bridge-deck',8,.37,.35,'high','Arch crown',.078,arch),
  anchor('rainbow-far-approach',[0,-18],'far-approach',8,.56,.40,'high','Far landing',.078,arch-.003),
  anchor('rainbow-far-bank',[14,-24],'far-bank',8,.65,.32,'high','Far market',.078,arch-.006),
  anchor('river-bend',[40,-24],'far-bank',9,.44,.33,'low','Riverbank below the missing parade ground'),
  anchor('market-exit',[52,-24],'far-bank',10,1,.51,'low','Toward the wall'),
  anchor('city-short-crossing',[96,-24.5],'gate-crossing',10,.23,.80,'medium','Gate approach and short bridge'),
  anchor('city-gate',[111,-24],'city-bank',11,.75,.72,'high','Arch in wall below gate tower'),
  anchor('city-inn-proxy',[166,-33.6],'city-bank',12,.76,.61,'low','Commercial frontage, trade unconfirmed'),
  anchor('city-domed-pavilion',[193,-46],'city-inland',13,.32,.10,'medium','Special roof behind the main street'),
  anchor('city-street',[231,-24],'city-bank',14,.66,.70,'medium','Dense commercial road'),
  anchor('city-east-exit',[272,-24],'city-bank',15,1,.66,'medium','Departure from shop rows'),
  anchor('songzhu-hall-candidate',[288,-37],'city-inland',15,.70,.53,'low','Candidate only. Hall identity uncertain'),
  anchor('large-wooden-bridge',[320,0],'timber-deck',15,.20,.46,'high','Timber spans and ramps',.075),
  anchor('bank-bathhouse-candidate',[337,35.3],'near-inland',16,.74,.62,'low','Working waterfront. Use uncertain'),
  anchor('waterfront-low-arch',[346,24.5],'waterfront-crossing',16,.02,.82,'medium','Low bridge continues on 17'),
  anchor('waterfront-yard',[357,36],'waterfront-inland',17,.49,.44,'low','Riverside activity strip'),
  anchor('garden-entry-road',[367,24],'garden-bank',18,1,.51,'low','Garden approach'),
  anchor('jinming-ceremonial-gate',[386,24],'garden-bank',18,.93,.4,'high','Entrance arch and enclosure'),
  anchor('jinming-pool-quay',[415,33.52],'garden-bank',18,.46,.31,'medium','Lake edge and causeway'),
  anchor('jinming-island-pavilion',[439,47.1],'pool-island',19,.56,.23,'medium','Several painted pavilions represented by one'),
  anchor('garden-ramp',[464,24],'garden-ramp',20,.55,.58,'low','Rise toward palace'),
  anchor('garden-palace-central',[476,49],'pool-east',21,.14,.33,'medium','Palace group viewed from terrace'),
  anchor('garden-final-outlook',[481.5,25.5],'garden-terrace',22,.71,.15,'medium','Terminal upper tower'),
  anchor('garden-end',[487,24],'garden-terrace',22,.42,.42,'low','Closing crags and signature'),
];

// The residential group has been placed later than its painted counterpart.
// Approach its earlier gate only when turning into the side lane.
export const courtyard = anchor('city-residential-courtyard',[243,-46],'city-inland',12,.26,.54,
  'medium','Entrance and private garden reference. Estate identity unconfirmed',.088);

export function locate(x,z) {
  const station=overviewStation(x,z);
  let i=1;
  while(i<anchors.length-1 && station>anchors[i].station) i++;
  const a=anchors[i-1], b=anchors[i];
  const t=clamp((station-a.station)/(b.station-a.station));
  const branch=smooth((-z-26)/14)*smooth(1-Math.abs(x-courtyard.world[0])/36);
  // The field belongs to the upper part of 09, above the market. The
  // estate moves through 12 into the pool and corridor on 13–14.
  const field=smooth((-z-34)/21)*smooth((x-52)/4)*smooth((97-x)/8);
  const estate=smooth((-z-46)/11)*smooth(1-Math.max(229-x,x-258,0)/12);
  const garden=mix(artworkX(12,.28),artworkX(13,.14),smooth((-z-57)/16));
  // The lawn and two roofed bays belong to 19. Walk behind the pool
  // through the painted courts without disturbing main-road anchors.
  const lawn=smooth((x-367)/10)*smooth((435-x)/11)*smooth((z-34)/12);
  const palace=smooth((z-55)/17)*smooth((x-397)/12);
  const pond=mix(artworkX(19,.35),artworkX(19,.58),smooth((x-392)/19));
  const inner=mix(artworkX(20,.61),artworkX(21,.22),smooth((x-423)/30));
  const rear=mix(inner,Math.max(.0305,artworkX(22,.69)),smooth((x-439)/17)*smooth((z-78)/16));
  const edge=k=>{
    const main=mix(mix(a.range[k],b.range[k],t),courtyard.range[k],branch);
    const leftBank=mix(mix(main,artworkX(9,.28)+(k-.5)*.058,field),garden+(k-.5)*.066,estate);
    return mix(mix(leftBank,pond+(k-.5)*.066,lawn),rear+(k-.5)*.061,palace);
  };
  const region=regionAt(x).id;
  return {region,name:sections.find(s=>s.id===region).name,station,left:edge(0),right:edge(1)};
}
