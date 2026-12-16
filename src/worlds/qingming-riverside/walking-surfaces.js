import { PLAYER } from '../../player-config.js';

// The cylinder extends above the eye and includes clearance for a walking head.
export const walkingBodyHeight = 1.80;
const seamTolerance = .0001;
const epsilon = 1e-7;
const collisionCellSize = 8;
const cell = (value) => Math.floor(value / collisionCellSize);
const { radius, maxGrade, maxStep, eyeHeight } = PLAYER;

function contains(patch, x, z) {
  return x >= patch.minX && x <= patch.maxX && z >= patch.minZ && z <= patch.maxZ;
}

function prepareObstacle(obstacle) {
  const { radius: circleRadius, x, z, yaw = 0, halfWidth, halfDepth } = obstacle;
  if (!Number.isFinite(x) || !Number.isFinite(z)
    || (circleRadius === undefined
      ? !Number.isFinite(halfWidth) || halfWidth <= 0 || !Number.isFinite(halfDepth) || halfDepth <= 0 || !Number.isFinite(yaw)
      : !Number.isFinite(circleRadius) || circleRadius <= 0)) {
    throw new TypeError('A walking obstacle requires a finite circle or oriented rectangle.');
  }
  const sine = Math.sin(yaw);
  const cosine = Math.cos(yaw);
  const range = (circleRadius ?? Math.hypot(halfWidth, halfDepth)) + radius;
  return { ...obstacle, sine, cosine, range };
}

function hitsObstacle(x, z, footY, obstacle) {
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  if (Math.abs(dx) >= obstacle.range || Math.abs(dz) >= obstacle.range) return false;
  if (obstacle.radius !== undefined) {
    if (dx * dx + dz * dz >= obstacle.range * obstacle.range) return false;
  } else {
    const localX = dx * obstacle.cosine - dz * obstacle.sine;
    const localZ = dx * obstacle.sine + dz * obstacle.cosine;
    const nearestX = Math.max(0, Math.abs(localX) - obstacle.halfWidth);
    const nearestZ = Math.max(0, Math.abs(localZ) - obstacle.halfDepth);
    if (nearestX * nearestX + nearestZ * nearestZ >= radius * radius) return false;
  }
  // A moving group can refine its fixed swept bound without rebuilding the grid.
  if (obstacle.overlapsPlayer && !obstacle.overlapsPlayer(x, z, radius)) return false;
  const bottom = typeof obstacle.minY === 'function' ? obstacle.minY(x, z) : obstacle.minY ?? -Infinity;
  const top = typeof obstacle.maxY === 'function' ? obstacle.maxY(x, z) : obstacle.maxY ?? Infinity;
  return footY + walkingBodyHeight > bottom + epsilon && footY < top - epsilon;
}

function obstacleGrid(obstacles) {
  const columns = new Map();
  for (const obstacle of obstacles) {
    for (let x = cell(obstacle.x - obstacle.range); x <= cell(obstacle.x + obstacle.range); x += 1) {
      let rows = columns.get(x);
      if (!rows) columns.set(x, rows = new Map());
      for (let z = cell(obstacle.z - obstacle.range); z <= cell(obstacle.z + obstacle.range); z += 1) {
        let bucket = rows.get(z);
        if (!bucket) rows.set(z, bucket = []);
        bucket.push(obstacle);
      }
    }
  }
  return columns;
}

function obstruction(grid, x, z, y) {
  const candidates = grid.get(cell(x))?.get(cell(z));
  if (!candidates) return null;
  for (const obstacle of candidates) {
    if (hitsObstacle(x, z, y, obstacle)) return obstacle.id ?? 'obstacle';
  }
  return null;
}

function nearbyObstacle(patch, obstacle) {
  return obstacle.x + obstacle.range > patch.minX && obstacle.x - obstacle.range < patch.maxX
    && obstacle.z + obstacle.range > patch.minZ && obstacle.z - obstacle.range < patch.maxZ;
}

function portalFits(portal, across) {
  return across >= portal.min + radius - epsilon && across <= portal.max - radius + epsilon;
}

function seamContinuous(patch, portal, across) {
  const x = portal.axis === 'x' ? portal.at : across;
  const z = portal.axis === 'z' ? portal.at : across;
  const difference = portal.target.heightAt(x, z) - patch.heightAt(x, z);
  return Math.abs(difference) <= seamTolerance;
}

function coveredEdge(patch, edge, x, z) {
  for (const portal of patch.edges[edge]) {
    const across = portal.axis === 'x' ? z : x;
    if (portalFits(portal, across) && seamContinuous(patch, portal, across)) return true;
  }
  return false;
}

function standBlock(patch, x, z, y) {
  if (!Number.isFinite(y)) return 'invalid-height';
  if ((x - patch.minX < radius - epsilon && !coveredEdge(patch, 'minX', x, z))
    || (patch.maxX - x < radius - epsilon && !coveredEdge(patch, 'maxX', x, z))
    || (z - patch.minZ < radius - epsilon && !coveredEdge(patch, 'minZ', x, z))
    || (patch.maxZ - z < radius - epsilon && !coveredEdge(patch, 'maxZ', x, z))) return 'edge-clearance';
  return obstruction(patch.obstacles, x, z, y);
}

function gradeAllows(y1, y2, horizontalDistance) {
  return Math.abs(y2 - y1) <= maxGrade * horizontalDistance + epsilon;
}

export function createLayeredWalkingSurface({ supports, transitions, obstacles = [] }) {
  const globalObstacles = obstacles.map(prepareObstacle);
  const patches = new Map();
  for (const support of supports) {
    const { id, minX, maxX, minZ, maxZ, heightAt } = support;
    if (typeof id !== 'string' || !id || patches.has(id) || typeof heightAt !== 'function'
      || ![minX, maxX, minZ, maxZ].every(Number.isFinite)
      || maxX - minX < 2 * radius || maxZ - minZ < 2 * radius) {
      throw new TypeError('A walking support requires a unique ID, a height function and room for the player radius.');
    }
    const localObstacles = (support.obstacles ?? []).map(prepareObstacle);
    const edges = { minX: [], maxX: [], minZ: [], maxZ: [] };
    patches.set(id, { ...support, edges, connections: [], localObstacles });
  }

  function connect(source, target, sourceEdge, portal) {
    const connection = { ...portal, target, outward: sourceEdge.startsWith('min') ? -1 : 1 };
    source.edges[sourceEdge].push(connection);
    source.connections.push(connection);
  }
  for (const portal of transitions) {
    const { from, to, axis, at, min, max } = portal;
    const a = patches.get(from);
    const b = patches.get(to);
    if (!a || !b || a === b || (axis !== 'x' && axis !== 'z') || ![at, min, max].every(Number.isFinite)) {
      throw new TypeError('A walking transition requires two distinct supports and a finite seam.');
    }
    const axisName = axis.toUpperCase();
    const orthogonal = axis === 'x' ? 'Z' : 'X';
    const low = 'min' + axisName;
    const high = 'max' + axisName;
    if (min < Math.max(a['min' + orthogonal], b['min' + orthogonal])
      || max > Math.min(a['max' + orthogonal], b['max' + orthogonal]) || max - min < 2 * radius) {
      throw new RangeError('A walking transition aperture must fit both support edges and the player radius.');
    }
    if (a[high] === at && b[low] === at) {
      connect(a, b, high, portal);
      connect(b, a, low, portal);
    } else if (a[low] === at && b[high] === at) {
      connect(a, b, low, portal);
      connect(b, a, high, portal);
    } else {
      throw new RangeError('A walking transition must lie on an exact shared edge.');
    }
  }
  for (const patch of patches.values()) {
    const compatibleObstacles = new Set([...globalObstacles, ...patch.localObstacles]);
    for (const { target } of patch.connections) {
      for (const obstacle of target.localObstacles) compatibleObstacles.add(obstacle);
    }
    patch.obstacles = obstacleGrid([...compatibleObstacles].filter((obstacle) => nearbyObstacle(patch, obstacle)));
  }

  let active = null;
  let lastRejection = null;
  let rejectedSteps = 0;
  let transitionCount = 0;
  let testedTarget = null;
  let testedRejection = null;

  function sampleHeight(id, x, z) {
    const patch = patches.get(id);
    if (!patch || !contains(patch, x, z)) return null;
    const y = patch.heightAt(x, z);
    return Number.isFinite(y) ? y : null;
  }

  function standable(patch, x, z) {
    return patch && contains(patch, x, z) && !standBlock(patch, x, z, patch.heightAt(x, z));
  }

  function unambiguousSupport(x, z) {
    let match = null;
    for (const patch of patches.values()) {
      if (!standable(patch, x, z)) continue;
      if (match) return null;
      match = patch;
    }
    return match;
  }

  function setActive(patch) {
    active = patch;
    lastRejection = null;
    rejectedSteps = transitionCount = 0;
  }

  function place(x, z, supportId) {
    const patch = supportId === undefined ? unambiguousSupport(x, z) : patches.get(supportId);
    if (!standable(patch, x, z)) return null;
    setActive(patch);
    return patch.heightAt(x, z);
  }

  function canStand(x, z, supportId) {
    const patch = supportId === undefined ? active ?? unambiguousSupport(x, z) : patches.get(supportId);
    return Boolean(standable(patch, x, z));
  }

  function checkLocalStep(patch, x, z, nextX, nextZ, startY, endY) {
    const distance = Math.hypot(nextX - x, nextZ - z);
    const middleX = (x + nextX) / 2;
    const middleZ = (z + nextZ) / 2;
    const middleY = patch.heightAt(middleX, middleZ);
    if (!gradeAllows(startY, middleY, distance / 2) || !gradeAllows(middleY, endY, distance / 2)) return 'grade';
    return standBlock(patch, middleX, middleZ, middleY) ?? standBlock(patch, nextX, nextZ, endY);
  }

  function attempt(patch, x, z, nextX, nextZ) {
    const startY = patch.heightAt(x, z);
    testedTarget = patch;
    if (contains(patch, nextX, nextZ)) {
      testedRejection = checkLocalStep(patch, x, z, nextX, nextZ, startY, patch.heightAt(nextX, nextZ));
      return testedRejection === null;
    }

    testedRejection = 'disconnected-edge';
    for (const portal of patch.connections) {
      const fromAxis = portal.axis === 'x' ? x : z;
      const toAxis = portal.axis === 'x' ? nextX : nextZ;
      if ((toAxis - portal.at) * portal.outward <= 0 || !contains(portal.target, nextX, nextZ)) continue;
      const fraction = (portal.at - fromAxis) / (toAxis - fromAxis);
      const seamX = portal.axis === 'x' ? portal.at : x + (nextX - x) * fraction;
      const seamZ = portal.axis === 'z' ? portal.at : z + (nextZ - z) * fraction;
      const across = portal.axis === 'x' ? seamZ : seamX;
      if (!portalFits(portal, across)) {
        testedRejection = 'transition-aperture';
        continue;
      }
      if (!seamContinuous(patch, portal, across)) {
        testedRejection = 'seam-height';
        continue;
      }
      testedRejection = checkLocalStep(patch, x, z, seamX, seamZ, startY, patch.heightAt(seamX, seamZ))
        ?? checkLocalStep(portal.target, seamX, seamZ, nextX, nextZ, portal.target.heightAt(seamX, seamZ),
          portal.target.heightAt(nextX, nextZ));
      if (!testedRejection) {
        testedTarget = portal.target;
        return true;
      }
    }
    return false;
  }

  function acceptTarget() {
    if (testedTarget !== active) transitionCount += 1;
    active = testedTarget;
  }

  function move(x, z, dx, dz) {
    if (!active || !contains(active, x, z) || !Number.isFinite(dx) || !Number.isFinite(dz)) {
      throw new RangeError('Walking requires an initialized support and finite movement.');
    }
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / maxStep));
    const stepX = dx / count;
    const stepZ = dz / count;
    lastRejection = null;
    for (let i = 0; i < count; i += 1) {
      const nextX = x + stepX;
      const nextZ = z + stepZ;
      if (attempt(active, x, z, nextX, nextZ)) {
        x = nextX;
        z = nextZ;
        acceptTarget();
      } else {
        lastRejection = testedRejection;
        rejectedSteps += 1;
        // Preserve the established wall slide without changing support on a failed step.
        if (stepX && attempt(active, x, z, nextX, z)) {
          x = nextX;
          acceptTarget();
        }
        if (stepZ && attempt(active, x, z, x, nextZ)) {
          z = nextZ;
          acceptTarget();
        }
      }
    }
    return [x, active.heightAt(x, z) + eyeHeight, z];
  }

  function reaches(x, z, anchor) {
    if (!active || !contains(active, x, z) || !patches.has(anchor.supportId)
      || !Number.isFinite(anchor.x) || !Number.isFinite(anchor.z)) return false;
    const dx = anchor.x - x;
    const dz = anchor.z - z;
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / maxStep));
    let patch = active;
    const startX = x;
    const startZ = z;
    for (let i = 1; i <= count; i += 1) {
      const at = i / count;
      const nextX = i === count ? anchor.x : startX + at * dx;
      const nextZ = i === count ? anchor.z : startZ + at * dz;
      if (!attempt(patch, x, z, nextX, nextZ)) return false;
      x = nextX;
      z = nextZ;
      patch = testedTarget;
    }
    return patch.id === anchor.supportId;
  }

  function state(x, z) {
    const footY = active ? sampleHeight(active.id, x, z) : null;
    let grade = null;
    const nearby = [];
    if (footY !== null) {
      const left = Math.max(active.minX, x - .01);
      const right = Math.min(active.maxX, x + .01);
      const front = Math.max(active.minZ, z - .01);
      const back = Math.min(active.maxZ, z + .01);
      grade = Math.hypot((active.heightAt(right, z) - active.heightAt(left, z)) / (right - left),
        (active.heightAt(x, back) - active.heightAt(x, front)) / (back - front));
      for (const portal of active.connections) {
        const along = portal.axis === 'x' ? x : z;
        const across = portal.axis === 'x' ? z : x;
        if (Math.abs(along - portal.at) > 2 || !portalFits(portal, across)) continue;
        const seamX = portal.axis === 'x' ? portal.at : across;
        const seamZ = portal.axis === 'z' ? portal.at : across;
        const dx = portal.axis === 'x' ? .04 * portal.outward : 0;
        const dz = portal.axis === 'z' ? .04 * portal.outward : 0;
        if (standable(active, seamX - dx, seamZ - dz)
          && attempt(active, seamX - dx, seamZ - dz, seamX + dx, seamZ + dz)
          && testedTarget === portal.target) nearby.push(portal.target.id);
      }
    }
    return { supportId: active?.id ?? null, footY, eyeY: footY === null ? null : footY + eyeHeight,
      eyeHeight, bodyHeight: walkingBodyHeight, grade, transitions: nearby, lastRejection, rejectedSteps, transitionCount };
  }

  return { supports, transitions, place, clear() { setActive(null); }, canStand, sampleHeight, move, reaches, state };
}
