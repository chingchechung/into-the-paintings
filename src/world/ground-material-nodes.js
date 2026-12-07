import { DoubleSide, MeshBasicNodeMaterial, MeshLambertNodeMaterial } from 'three/webgpu';
import { attribute, cameraPosition, distance, float, materialColor, max, mix, positionLocal, sin, smoothstep, texture, vec2, vec3, vec4 } from 'three/tsl';

export function nodeSurfaces(textures, bounds, images) {
  const { minX, minZ, width, depth } = bounds;
  const position = positionLocal;
  const xz = position.xz;
  const zone = texture(textures.cover, xz.sub(vec2(minX, minZ)).div(vec2(width, depth)));
  const grain = texture(textures.detail, xz.div(images.detail.repeat));
  const vegetation = zone.a.sub(.5019608).mul(2.007874).clamp(0, 1);
  const nearWeight = smoothstep(22, 112, distance(cameraPosition, position)).oneMinus();
  const gain = float(.87).add(grain.r.mul(.31)).add(vegetation.mul(grain.g).mul(.20)).add(grain.b.mul(.11));
  const blades = vec3(.067, .062, .019).mul(vegetation).mul(nearWeight).mul(max(0, grain.g.sub(.39)));
  const base = zone.rgb.mul(mix(1, gain, nearWeight)).add(blades);
  const ground = new MeshLambertNodeMaterial();
  ground.name = 'Ground materials · ground (TSL)';
  ground.colorNode = vec4(base, 1);

  const streetDepth = attribute('groundEdge', 'float');
  const earth = texture(textures.earth, xz.div(images.earth.repeat)).rgb;
  const paving = texture(textures.paving, xz.div(images.paving.repeat)).rgb;
  const inVillage = smoothstep(-42, -19, position.z).oneMinus();
  const atOutskirts = smoothstep(-112, -97, position.z).oneMinus();
  const jointEdge = smoothstep(.37, 1.04, streetDepth);
  const pavingWeight = inVillage.mul(atOutskirts.mul(.41).oneMinus()).mul(jointEdge.mul(.48).add(.52));
  const edge = grain.r.mul(.46).sub(grain.b.mul(.20)).add(.76);
  const wear = smoothstep(0, edge, streetDepth);
  const road = new MeshLambertNodeMaterial();
  road.name = 'Ground materials · road (TSL)';
  road.colorNode = vec4(mix(base, mix(earth, paving, pavingWeight), wear), 1);

  const rock = texture(textures.detail, vec2(position.x.add(position.z.mul(.37)), position.y.mul(1.3)).div(22)).b;
  const fold = sin(position.x.mul(.022).add(position.z.mul(.013))).mul(.66);
  const stratum = sin(position.y.mul(.51).add(fold));
  const ridgeTone = float(.965).add(stratum.mul(.026)).add(rock.mul(.060));
  const ridge = new MeshBasicNodeMaterial({ vertexColors: true, fog: false, side: DoubleSide });
  ridge.name = 'Ground materials · ridge (TSL)';
  ridge.colorNode = vec4(vec3(ridgeTone).mul(materialColor.rgb), 1);
  return { ground, road, ridge };
}
