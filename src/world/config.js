// One unit is one metre. +X is right, +Y is up and the painting faces -Z.
export const HILLSIDE_START = Object.freeze({ x: 0, z: 82, yaw: -0.012 });
export const VILLAGE_ENTRY = Object.freeze({ x: 0, z: -18 });
export const PAINTING_CAMERA = Object.freeze({ pitch: 0.18, fov: 49.5 });
export const WALKING_CAMERA = Object.freeze({ fov: 62, transitionSeconds: 1.5 });

export const PLAYER = Object.freeze({
  eyeHeight: 1.66,
  walkSpeed: 3.8,
  sprintMultiplier: 1.5,
  radius: 0.32,
  maxGrade: 0.42,
  maxStep: 0.10,
  maxDelta: 0.10,
});
