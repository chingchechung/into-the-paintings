import { BackSide, ShaderMaterial } from 'three';
import { FRAME, features, skyVertex } from './directions.js';

function glslPoint([x, y]) {
  return `vec2(${x.toFixed(6)}, ${y.toFixed(6)})`;
}

const aspect = FRAME.width / FRAME.height;
const halfHeight = Math.tan(FRAME.fov * Math.PI / 360);
const starSizes = [0.018, 0.008, 0.012, 0.016, 0.020, 0.017, 0.013, 0.019, 0.016, 0.011];
const paintedStars = features.stars.map((point, index) => {
  const gold = 0.72 + 0.25 * Math.sin(index * 2.4 + 1);
  return `stellarPaint(color, frame, ${glslPoint(point)}, ${starSizes[index]}, ${gold.toFixed(4)}, ${index + 1}.0);`;
}).join('\n  ');

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uQuality;
  varying vec3 vSkyDirection;

  const float TAU = 6.28318530718;
  const float ASPECT = ${aspect.toFixed(8)};
  const vec3 FORWARD = vec3(0.0, ${Math.sin(FRAME.pitch).toFixed(9)}, -${Math.cos(FRAME.pitch).toFixed(9)});
  const vec3 UP = vec3(0.0, ${Math.cos(FRAME.pitch).toFixed(9)}, ${Math.sin(FRAME.pitch).toFixed(9)});

  // A repeated cell holds one tapered dab. Its pigment and bristle ridges stay pinned.
  float pigmentHash(vec2 cell) {
    vec2 seed = fract(cell * vec2(0.1511, 0.1277));
    seed += dot(seed, seed.yx + 19.37);
    return fract((seed.x + seed.y) * seed.y);
  }

  vec2 paintMark(vec2 chart, vec2 repeatCell) {
    float row = mod(floor(chart.y), repeatCell.y);
    chart.x += 0.72 * pigmentHash(vec2(row, 41.7));
    vec2 cell = mod(floor(chart), repeatCell);
    vec2 nib = fract(chart) - 0.5;
    float pigment = pigmentHash(cell + 23.51);
    float pressure = pigmentHash(cell + vec2(17.1, 5.8));
    float lengthScale = mix(0.32, 0.49, pigment);
    float widthScale = mix(0.15, 0.38, pressure) * (1.0 - 0.28 * nib.x);
    float center = 0.045 * sin(7.4 * nib.x + 8.0 * pressure) - 0.10 * (pigment - 0.5);
    float shape = abs(nib.y - center) / widthScale + pow(abs(nib.x) / lengthScale, 4.5);
    float body = 1.0 - smoothstep(0.70, 1.06, shape);
    float bristles = 0.5 + 0.5 * sin((nib.y - center) * 33.0 + pigment * 15.0);
    return vec2(body * mix(0.70, 1.0, bristles), pigment);
  }

  vec3 globePaint(vec3 ray) {
    float turn = atan(ray.x, -ray.z) / TAU;
    float latitude = asin(clamp(ray.y, -1.0, 1.0));
    float tide = sin(10.0 * ray.x + 3.0 * ray.y - 6.0 * ray.z);
    float azimuth = turn * 164.0;
    float belt = latitude * 139.0 + 2.7 * sin(TAU * turn * 3.0 - 3.7 * ray.y);
    belt += 2.2 * cos(TAU * turn * 5.0 + 4.1 * ray.y);
    vec2 marks = paintMark(vec2(azimuth, belt), vec2(164.0, 4096.0));
    if (abs(ray.y) > 0.82) {
      vec2 polar = vec2(ray.x + 0.32 * ray.z, ray.z - 0.32 * ray.x);
      polar.x += 0.10 * sin(7.0 * polar.y + 1.8 * ray.y);
      polar.y += 0.21 * sin(5.0 * polar.x + 1.2 * ray.y);
      vec2 capMarks = paintMark(polar * vec2(72.0, 196.0), vec2(4096.0));
      marks = mix(marks, capMarks, smoothstep(0.82, 0.94, abs(ray.y)));
    }

    vec3 depth = mix(vec3(0.050, 0.102, 0.239), vec3(0.116, 0.264, 0.457), 1.0 - smoothstep(-0.10, 0.88, ray.y));
    float clouds = 0.5 + 0.5 * sin(19.0 * ray.y + 2.2 * tide + 3.6 * ray.x - 2.2 * ray.z);
    vec3 pigment = mix(vec3(0.057, 0.153, 0.341), vec3(0.246, 0.436, 0.612), 0.52 * clouds + 0.38 * marks.y);
    return mix(depth, pigment, 0.61 * marks.x);
  }

  vec3 vortexPaint(vec3 base, vec2 point, vec2 center, float extent, float lean, float seed) {
    vec2 offCenter = point - center;
    vec2 island = vec2(0.91 * offCenter.x - lean * offCenter.y, 1.12 * offCenter.y + lean * offCenter.x);
    float radius = length(island);
    if (radius > extent + 0.019) return base;

    float angle = atan(island.y, island.x + 0.000001);
    float turn = angle / TAU;
    float bend = 0.015 * sin(3.0 * angle + radius * 12.0 + seed)
      + 0.011 * sin(5.0 * angle - radius * 23.0);
    float roughRadius = radius + bend * smoothstep(0.018, 0.09, radius);
    float curl = angle - roughRadius * 35.0 + seed + 0.44 * sin(angle * 2.0 + 0.8);
    float ribbon = pow(0.5 + 0.5 * cos(curl), 2.2);
    float paleFringe = pow(0.5 + 0.5 * cos(curl + 0.83), 5.0);
    float eye = smoothstep(0.012, 0.075, radius);
    float amount = 1.0 - smoothstep(extent * 0.55, extent, radius + 0.018 * sin(angle * 2.0 + seed));
    float motion = 0.36 * (sin(uTime * 0.24 + angle * 2.0 + seed) - sin(angle * 2.0 + seed));
    float groove = roughRadius * 171.0 - turn * 18.0 + motion * eye;
    vec2 marks = paintMark(vec2(turn * 37.0 + 0.52 * sin(6.0 * angle + radius * 9.0), groove), vec2(37.0, 18.0));
    float longBrush = pow(0.5 + 0.5 * sin(TAU * groove * 0.5 + 0.8 * sin(angle * 7.0 + seed)), 3.0);
    vec3 underpaint = mix(vec3(0.075, 0.165, 0.368), vec3(0.217, 0.415, 0.620), ribbon * eye);
    underpaint = mix(underpaint, vec3(0.373, 0.534, 0.660), paleFringe * longBrush * eye * 0.46);
    vec3 paint = mix(vec3(0.082, 0.219, 0.529), vec3(0.605, 0.711, 0.747), clamp(0.61 * ribbon + 0.12 * paleFringe + 0.50 * marks.y, 0.0, 1.0));
    vec3 result = mix(underpaint, paint, marks.x * (0.94 * eye));
    return mix(base, result, amount * mix(0.28, 0.96, eye));
  }

  vec3 frontPaint(vec2 frame) {
    float sweep = frame.y - (0.65 + 0.056 * sin(6.8 * frame.x + 0.37)
      - 0.155 * smoothstep(0.69, 1.05, frame.x));
    float windDistance = (sweep - 0.019) * 19.0;
    float fringeDistance = (sweep + 0.053) * 31.0;
    float wind = exp(-windDistance * windDistance);
    float thinWind = exp(-fringeDistance * fringeDistance);
    float ridge = 0.5 + 0.5 * sin(36.0 * sweep + 2.0 * sin(frame.x * 8.0) + 0.9 * sin(frame.x * 19.0));
    vec3 velvet = mix(vec3(0.063, 0.126, 0.298), vec3(0.113, 0.278, 0.486), smoothstep(-0.03, 0.76, frame.y));
    velvet += vec3(0.026, 0.052, 0.071) * ridge;
    velvet = mix(velvet, vec3(0.320, 0.498, 0.556), wind * 0.68 + thinWind * 0.17);
    float drift = 0.34 * sin(0.18 * uTime) * wind;
    float course = sweep * 151.0 + 0.86 * sin(frame.x * 13.0 + frame.y * 7.0);
    vec2 marks = paintMark(vec2(frame.x * 38.0 + drift, course), vec2(4096.0));
    vec3 shade = mix(vec3(0.064, 0.169, 0.396), vec3(0.280, 0.475, 0.680), marks.y);
    vec3 foam = mix(vec3(0.285, 0.481, 0.610), vec3(0.677, 0.753, 0.708), marks.y);
    vec3 color = mix(velvet, mix(shade, foam, wind * 0.89 + thinWind * 0.08), 0.80 * marks.x);
    if (uQuality > 0.6) {
      vec2 glints = paintMark(vec2(frame.x * 82.0 - 1.7, course * 1.67 + 0.23), vec2(4096.0));
      color += vec3(0.038, 0.067, 0.091) * glints.x * (0.38 + 0.62 * glints.y);
    }
    color = vortexPaint(color, frame, ${glslPoint(features.swirl)}, 0.385, -0.47, 0.77);
    return vortexPaint(color, frame, ${glslPoint(features.eddy)}, 0.207, 0.36, 3.18);
  }

  void stellarPaint(inout vec3 color, vec2 frame, vec2 center, float size, float gold, float seed) {
    vec2 point = (frame - center) * vec2(ASPECT, 1.0) / size;
    float radius = length(point);
    if (radius > 2.75) return;

    float angle = atan(point.y, point.x + 0.000001);
    float edge = radius * (1.0 + 0.095 * sin(angle * 3.0 + seed) + 0.035 * sin(angle * 5.0 - 0.92));
    float rim = 1.0 - smoothstep(0.68, 2.62, edge);
    float rings = 0.5 + 0.5 * cos(edge * 18.0 - 0.4 * sin(angle * 2.0 + seed));
    float flicker = (sin(uTime * 0.28 + seed) - sin(seed)) * 0.045;
    vec2 stroke = paintMark(vec2(angle / TAU * 19.0, edge * 13.0), vec2(19.0, 4096.0));
    vec3 radiance = mix(vec3(0.302, 0.430, 0.457), vec3(0.917, 0.817, 0.451), rings * 0.47 + stroke.y * 0.35);
    float haloWeight = rim * (0.29 + 0.27 * rings + (0.43 + flicker) * stroke.x);
    color = mix(color, radiance, haloWeight);
    float disk = 1.0 - smoothstep(0.25, 0.91, edge);
    vec3 core = mix(vec3(0.867, 0.633, 0.184), vec3(1.0, 0.950, 0.617), gold * (0.60 + 0.40 * stroke.x));
    color = mix(color, core, disk);
  }

  void lunarPaint(inout vec3 color, vec2 frame) {
    vec2 point = (frame - ${glslPoint(features.moon)}) * vec2(ASPECT, 1.0) / 0.062;
    float radius = length(point);
    if (radius > 2.72) return;

    float angle = atan(point.y, point.x + 0.000001);
    float edge = radius * (1.0 + 0.058 * sin(angle * 3.0 + 0.7) + 0.028 * sin(angle * 6.0));
    float rings = 0.5 + 0.5 * sin(34.0 * edge + 0.4 * cos(angle * 3.0));
    float swatch = (1.0 - smoothstep(0.64, 2.63, edge)) * (0.27 + 0.25 * rings);
    vec2 mark = paintMark(vec2(angle / TAU * 41.0, edge * 25.0), vec2(41.0, 4096.0));
    vec3 halo = mix(vec3(0.322, 0.514, 0.527), vec3(0.924, 0.794, 0.433), mark.y);
    color = mix(color, halo, swatch * (0.70 + 0.64 * mark.x));
    float outside = 1.0 - smoothstep(0.94, 1.035, edge);
    float cut = length(point - vec2(0.43, -0.21));
    float crescent = outside * smoothstep(0.91, 0.98, cut);
    vec3 gold = mix(vec3(0.813, 0.557, 0.103), vec3(1.0, 0.884, 0.373), 0.42 + 0.52 * mark.x);
    color = mix(color, gold, crescent);
  }

  void quietStars(inout vec3 color, vec3 ray) {
    float match = max(
      max(dot(ray, vec3(0.9170, 0.3690, 0.1500)), dot(ray, vec3(-0.7868, 0.5780, 0.2160))),
      max(dot(ray, vec3(-0.2401, 0.2451, 0.9393)), dot(ray, vec3(0.3108, 0.4752, 0.8233)))
    );
    match = max(match, dot(ray, vec3(0.1199, 0.9018, -0.4152)));
    float scattering = smoothstep(0.9975, 0.99994, match);
    float core = smoothstep(0.99977, 0.99994, match);
    color = mix(color, vec3(0.206, 0.362, 0.491), scattering * 0.53);
    color = mix(color, vec3(0.724, 0.666, 0.429), core * 0.87);
  }

  vec3 toLinear(vec3 pigment) {
    return mix(pigment / 12.92, pow((pigment + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), pigment));
  }

  void main() {
    vec3 ray = normalize(vSkyDirection);
    float facing = dot(ray, FORWARD);
    vec2 frame = vec2(0.0);
    float showPainting = 0.0;

    if (facing > 0.58) {
      frame = vec2(0.5) + vec2(ray.x / ASPECT, -dot(ray, UP)) / (${(2 * halfHeight).toFixed(9)} * facing);
      vec2 edge = max(max(-frame, frame - 1.0), 0.0);
      showPainting = 1.0 - smoothstep(0.02, 0.36, max(edge.x, edge.y));
    }

    vec3 color = vec3(0.0);
    if (showPainting < 1.0) {
      color = globePaint(ray);
      quietStars(color, ray);
    }
    if (showPainting > 0.0) {
      color = mix(color, frontPaint(frame), showPainting);
      ${paintedStars}
      stellarPaint(color, frame, ${glslPoint(features.venus)}, 0.040, 1.0, 12.0);
      lunarPaint(color, frame);
    }

    gl_FragColor = vec4(toLinear(clamp(color, 0.0, 1.0)), 1.0);
    #include <colorspace_fragment>
  }
`;

export function makeProceduralMaterial() {
  return new ShaderMaterial({
    name: 'B · Procedural painterly sky',
    uniforms: { uTime: { value: 0 }, uQuality: { value: 1 } },
    vertexShader: skyVertex,
    fragmentShader,
    side: BackSide,
    depthWrite: false,
    toneMapped: false,
  });
}
