import { bridgeDimensions, deckHeight } from './bridge-prototype.js';
import { groundY, walkBounds } from './landscape-prototype.js';
import { createLayeredWalkingSurface } from './walking-surfaces.js';

export function createRiversideWalkingSurface({ bridge, landscape, architecture }) {
  const { halfLength: landing, rampInner, halfWidth, waterHalfWidth: shore } = bridgeDimensions;
  const { minX: west, maxX: east, maxZ: limit } = walkBounds;
  const supports = [];
  const transitions = [];

  function section(id, minX, maxX, minZ, maxZ, heightAt) {
    supports.push({ id, minX, maxX, minZ, maxZ, heightAt });
  }

  function seam(from, to, at, min, max) {
    transitions.push({ from, to, axis: 'z', at, min, max });
  }

  section('near-bank', west, east, landing, limit, groundY);
  section('near-west-quay', west, -halfWidth, shore, landing, groundY);
  section('near-east-quay', halfWidth, east, shore, landing, groundY);
  section('near-approach', -halfWidth, halfWidth, rampInner, landing, deckHeightAt);
  section('bridge-deck', -halfWidth, halfWidth, -rampInner, rampInner, deckHeightAt);
  section('far-approach', -halfWidth, halfWidth, -landing, -rampInner, deckHeightAt);
  section('far-west-quay', west, -halfWidth, -landing, -shore, groundY);
  section('far-east-quay', halfWidth, east, -landing, -shore, groundY);
  section('far-bank', west, east, -limit, -landing, groundY);

  seam('near-bank', 'near-approach', landing, -halfWidth, halfWidth);
  seam('near-approach', 'bridge-deck', rampInner, -halfWidth, halfWidth);
  seam('bridge-deck', 'far-approach', -rampInner, -halfWidth, halfWidth);
  seam('far-approach', 'far-bank', -landing, -halfWidth, halfWidth);
  seam('near-bank', 'near-west-quay', landing, west, -halfWidth);
  seam('near-bank', 'near-east-quay', landing, halfWidth, east);
  seam('far-bank', 'far-west-quay', -landing, west, -halfWidth);
  seam('far-bank', 'far-east-quay', -landing, halfWidth, east);

  for (const { bankId, ...dock } of architecture.dockSupports) {
    supports.push(dock);
    const dockShore = bankId.startsWith('near-') ? shore : -shore;
    seam(bankId, dock.id, dockShore, dock.minX, dock.maxX);
  }

  return createLayeredWalkingSurface({
    supports,
    transitions,
    obstacles: [...landscape.footprints, ...architecture.footprints, ...bridge.footprints],
  });
}

function deckHeightAt(_x, z) {
  return deckHeight(z);
}
