import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';

const paths = new Set(landmarks.flatMap(spec => spec.files));
export function isLandmarkFile(path) {
  const start = path.lastIndexOf('/assets/');
  return paths.has(start === -1 ? path : path.slice(start + 1));
}