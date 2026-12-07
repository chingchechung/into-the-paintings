import { BackSide, MeshBasicNodeMaterial } from 'three/webgpu';
import { atan, asin, dFdx, dFdy, Fn, If, max, positionLocal, smoothstep, texture, uniform, vec2, vec3 } from 'three/tsl';
import { motionAnchors } from './panorama.js';

export function makeNodeHybrid(panorama) {
  const time = uniform(0);
  const artStudy = uniform(0);
  const dir = positionLocal.normalize();
  const windHeight = dir.x.mul(2.8).sub(0.16).sin().mul(0.13).add(0.07);
  const band = smoothstep(0.025, 0.11, dir.y.sub(windHeight).abs()).oneMinus();
  const eddyDistance = dir.sub(vec3(...motionAnchors.eddy)).length();
  const eddy = smoothstep(0.032, 0.11, eddyDistance).mul(smoothstep(0.12, 0.23, eddyDistance).oneMinus());
  const mask = max(band, eddy.mul(0.68)).mul(smoothstep(0.57, 0.89, dir.z.negate()))
    .mul(smoothstep(0.09, 0.16, dir.sub(vec3(...motionAnchors.moon)).length()))
    .mul(smoothstep(0.052, 0.117, dir.sub(vec3(...motionAnchors.venus)).length()));
  const phase = dir.x.mul(18).add(dir.y.mul(23));
  const drift = phase.sub(time.mul(0.137)).sin().sub(phase.sin()).mul(mask);
  const tangent = vec3(dir.z.negate().add(0.00001), 0, dir.x).normalize();
  const warped = dir.add(tangent.mul(0.004).add(vec3(0, 0.002, 0)).mul(drift)).normalize();
  const uv = vec2(atan(warped.x, warped.z.negate()).div(2 * Math.PI).add(0.5),
    asin(warped.y.clamp(-1, 1)).div(Math.PI).add(0.5));
  const dx = dFdx(uv);
  const dy = dFdy(uv);

  const material = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false, toneMapped: false, fog: false });
  material.name = 'Hybrid sky · TSL';
  material.colorNode = Fn(() => {
    const paint = texture(panorama, uv)
      .grad(vec2(dx.x.sub(dx.x.round()), dx.y), vec2(dy.x.sub(dy.x.round()), dy.y))
      .rgb.mul(drift.mul(0.026).add(1)).toVar();
    If(artStudy.greaterThan(.5), () => {
      const gold = smoothstep(.035, .23, paint.r.sub(paint.b));
      const moon = smoothstep(.056, .110, dir.sub(vec3(...motionAnchors.moon)).length()).oneMinus();
      const venusDistance = dir.sub(vec3(...motionAnchors.venus)).length();
      const halo = smoothstep(.016, .037, venusDistance).mul(smoothstep(.055, .103, venusDistance).oneMinus());
      const farSky = max(smoothstep(.23, .82, dir.z), smoothstep(.60, .95, dir.y));
      const stroke = smoothstep(.08, .35, paint.b);
      const glaze = moon.mul(gold.mul(.14).sub(gold.oneMinus().mul(.032))).sub(halo.mul(.065))
        .add(farSky.mul(stroke.mul(.073).sub(.020))).add(1);
      paint.mulAssign(glaze);
    });
    return paint;
  })();
  return { material, setTime: (seconds) => { time.value = seconds; }, setArt: (value) => { artStudy.value = value; } };
}
