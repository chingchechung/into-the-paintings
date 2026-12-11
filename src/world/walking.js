import { PLAYER } from '../player-config.js';

export function walkingSpeed(accelerated = false) {
  return PLAYER.walkSpeed * (accelerated ? PLAYER.sprintMultiplier : 1);
}

export function walkingDelta(yaw, forward, right, seconds, accelerated = false) {
  const norm = Math.max(1, Math.hypot(forward, right));
  const distance = walkingSpeed(accelerated) * Math.min(PLAYER.maxDelta, Math.max(0, seconds)) / norm;
  const sine = Math.sin(yaw);
  const cosine = Math.cos(yaw);
  return [(right * cosine - forward * sine) * distance, (-right * sine - forward * cosine) * distance];
}

function prepareObstacle(footprint) {
  if ('radius' in footprint) return footprint;
  return {
    ...footprint,
    sine: Math.sin(footprint.yaw),
    cosine: Math.cos(footprint.yaw),
    outerRadius: Math.hypot(footprint.halfWidth, footprint.halfDepth),
  };
}

function intersects(x, z, obstacle) {
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  const range = (obstacle.radius ?? obstacle.outerRadius) + PLAYER.radius;
  if (Math.abs(dx) >= range || Math.abs(dz) >= range) return false;
  if ('radius' in obstacle) return dx * dx + dz * dz < range * range;
  const localX = dx * obstacle.cosine - dz * obstacle.sine;
  const localZ = dx * obstacle.sine + dz * obstacle.cosine;
  const nearestX = Math.max(0, Math.abs(localX) - obstacle.halfWidth);
  const nearestZ = Math.max(0, Math.abs(localZ) - obstacle.halfDepth);
  return nearestX ** 2 + nearestZ ** 2 < PLAYER.radius ** 2;
}

export function createWalkingSurface(groundY, bounds, footprints) {
  const obstacles = footprints.map(prepareObstacle);
  const minX = bounds.minX + PLAYER.radius;
  const maxX = bounds.maxX - PLAYER.radius;
  const minZ = bounds.minZ + PLAYER.radius;
  const maxZ = bounds.maxZ - PLAYER.radius;

  function canStand(x, z) {
    return x >= minX && x <= maxX && z >= minZ && z <= maxZ
      && !obstacles.some((obstacle) => intersects(x, z, obstacle));
  }

  function canStep(fromX, fromZ, toX, toZ) {
    const horizontal = Math.hypot(toX - fromX, toZ - fromZ);
    return canStand(toX, toZ)
      && Math.abs(groundY(toX, toZ) - groundY(fromX, fromZ)) <= horizontal * PLAYER.maxGrade + 1e-7;
  }

  function move(x, z, dx, dz) {
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / PLAYER.maxStep));
    const stepX = dx / count;
    const stepZ = dz / count;
    for (let i = 0; i < count; i += 1) {
      const nextX = Math.min(maxX, Math.max(minX, x + stepX));
      const nextZ = Math.min(maxZ, Math.max(minZ, z + stepZ));
      if (canStep(x, z, nextX, nextZ)) {
        x = nextX;
        z = nextZ;
      } else {
        // Let the unobstructed component carry the player along a wall or slope.
        if (nextX !== x && canStep(x, z, nextX, z)) x = nextX;
        if (nextZ !== z && canStep(x, z, x, nextZ)) z = nextZ;
      }
    }
    return [x, groundY(x, z) + PLAYER.eyeHeight, z];
  }

  return { canStand, move };
}
