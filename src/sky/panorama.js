import { BackSide, RepeatWrapping, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { features, frameRay, skyVertex } from './directions.js';

export const panoramaUrl = new URL('../../assets/sky/night-panorama.webp', import.meta.url);

// Radii below are chord lengths on the unit sphere, so the masks have no panorama seam.
export const motionAnchors = {
  moon: frameRay(...features.moon),
  venus: frameRay(...features.venus),
  eddy: frameRay(...features.eddy),
};

export async function loadPanorama() {
  const texture = await new TextureLoader().loadAsync(panoramaUrl.href);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  return texture;
}

export function makePanoramaMaterial(texture, hybrid) {
  return new ShaderMaterial({
    name: hybrid ? 'Hybrid sky' : 'Authored sky',
    side: BackSide,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uPanorama: { value: texture },
      uTime: { value: 0 },
      uMoon: { value: new Vector3(...motionAnchors.moon) },
      uVenus: { value: new Vector3(...motionAnchors.venus) },
      uEddy: { value: new Vector3(...motionAnchors.eddy) },
    },
    defines: hybrid ? { HYBRID: 1 } : {},
    vertexShader: skyVertex,
    fragmentShader: /* glsl */ `
      varying vec3 vSkyDirection;
      uniform sampler2D uPanorama;
      uniform float uTime;
      uniform vec3 uMoon, uVenus, uEddy;

      vec2 samplePosition(vec3 direction) {
        const float pi = 3.141592653589793;
        return vec2(0.5 + atan(direction.x, -direction.z) / (2.0 * pi),
                    0.5 + asin(clamp(direction.y, -1.0, 1.0)) / pi);
      }

      void main() {
        vec3 direction = normalize(vSkyDirection);
        float glaze = 1.0;

        #ifdef HYBRID
          float windHeight = .07 + .13 * sin(2.8 * direction.x - .16);
          float band = 1.0 - smoothstep(.025, .11, abs(direction.y - windHeight));
          float eddyDistance = distance(direction, uEddy);
          float eddy = smoothstep(.032, .11, eddyDistance) * (1.0 - smoothstep(.12, .23, eddyDistance));
          float mask = max(band, .68 * eddy) * smoothstep(.57, .89, -direction.z);
          mask *= smoothstep(.09, .16, distance(direction, uMoon));
          mask *= smoothstep(.052, .117, distance(direction, uVenus));
          float phase = direction.x * 18.0 + direction.y * 23.0;
          float drift = sin(phase - uTime * .137) - sin(phase);
          vec3 tangent = normalize(vec3(-direction.z, 0.0, direction.x) + vec3(.00001, 0., 0.));
          direction = normalize(direction + mask * drift * (.004 * tangent + vec3(0.0, .002, 0.0)));
          glaze += 0.026 * mask * drift;
        #endif

        vec2 uv = samplePosition(direction);
        vec2 dx = dFdx(uv);
        vec2 dy = dFdy(uv);
        // Unwrap only the gradients. Hardware RepeatWrapping filters across longitude.
        dx.x -= round(dx.x);
        dy.x -= round(dy.x);
        gl_FragColor = vec4(textureGrad(uPanorama, uv, dx, dy).rgb * glaze, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}
