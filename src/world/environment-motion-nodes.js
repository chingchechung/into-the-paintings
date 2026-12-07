import { MeshLambertNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu';
import {
  attribute, cameraPosition, cos, dot, Fn, If, mix, modelWorldMatrix, positionLocal,
  referenceAttribute, renderGroup, sin, smoothstep, uniform, vec2, vec3, vec4,
} from 'three/tsl';
import { wind } from './environment-motion.js';

export function createNodeWind() {
  const clock = uniform(0).setGroup(renderGroup);
  const lowQuality = uniform(0).setGroup(renderGroup);
  const weight = attribute('environmentWind', 'vec3');
  const origin = referenceAttribute('windOrigin', 'vec2');
  const displacement = Fn((builder) => {
    const position = positionLocal.toVar();
    const amplitude = mix(weight.x, weight.y, lowQuality);
    If(clock.notEqual(0).and(amplitude.greaterThan(0)), () => {
      const anchor = builder.object.isInstancedMesh ? vec4(origin.x, 0, origin.y, 1) : vec4(0, 0, 0, 1);
      const world = modelWorldMatrix.mul(anchor).xz;
      const gap = cameraPosition.xz.sub(world);
      const distance2 = dot(gap, gap);
      const reach2 = weight.z.mul(weight.z);
      If(distance2.lessThan(reach2), () => {
        const fade = smoothstep(reach2.mul(wind.fadeStart ** 2), reach2, distance2).oneMinus();
        const phase = dot(world, vec2(wind.phaseX, wind.phaseZ));
        const secondary = phase.mul(wind.gustPhase);
        const wave = sin(phase.add(clock.mul(wind.rhythm))).sub(sin(phase)).mul(wind.rhythmWeight)
          .add(cos(secondary.add(clock.mul(wind.gust))).sub(cos(secondary)).mul(wind.gustWeight));
        // NodeMaterial applies instance transforms before positionNode.
        position.addAssign(vec3(wind.directionX, 0, wind.directionZ).mul(wave).mul(fade).mul(amplitude));
      });
    });
    return position;
  })();

  return {
    clock, lowQuality,
    material(source) {
      const animated = source.isMeshStandardMaterial ? new MeshStandardNodeMaterial() : new MeshLambertNodeMaterial();
      // Reuse the corresponding core copy routine to retain the hero's maps and material values.
      source.constructor.prototype.copy.call(animated, source);
      animated.positionNode = displacement;
      return animated;
    },
  };
}
