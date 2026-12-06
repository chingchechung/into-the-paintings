export const FRAME = Object.freeze({ width: 1250, height: 1000, fov: 50, pitch: 0.18 });

export const features = {
  moon: [0.91, 0.19],
  venus: [0.35, 0.53],
  swirl: [0.46, 0.33],
  eddy: [0.70, 0.49],
  stars: [
    [0.105, 0.055], [0.235, 0.046], [0.347, 0.055], [0.419, 0.08], [0.61, 0.102],
    [0.71, 0.235], [0.324, 0.327], [0.24, 0.18], [0.133, 0.476], [0.05, 0.454],
  ],
};

// Top-left image coordinates in the canonical 5:4 reference frame, evaluated as world rays.
export function frameRay(u, v) {
  const tangent = Math.tan(FRAME.fov * Math.PI / 360);
  const screenX = (2 * u - 1) * tangent * FRAME.width / FRAME.height;
  const screenY = (1 - 2 * v) * tangent;
  const sine = Math.sin(FRAME.pitch);
  const cosine = Math.cos(FRAME.pitch);
  const direction = [screenX, sine + screenY * cosine, -cosine + screenY * sine];
  const length = Math.hypot(...direction);
  return direction.map((axis) => axis / length);
}

// UV at the texel center in a top-origin file. Shader sampling uses the vertical inverse.
export function panoramaPoint([x, y, z]) {
  return [0.5 + Math.atan2(x, -z) / (2 * Math.PI), 0.5 - Math.asin(y) / Math.PI];
}

export const skyVertex = /* glsl */ `
  varying vec3 vSkyDirection;

  void main() {
    vSkyDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
