// Temporary world-owned practice sites. Only the question IDs come from the course.
const sites = [
  ['Q01', -19.4, 18.5, 'near-west-quay'],
  ['Q02', 0, 17, 'near-approach'],
  ['Q03', 0, 0, 'bridge-deck'],
  ['Q04', 0, -24, 'far-bank'],
  ['Q05', 0, -29, 'far-bank'],
];

export function createQingmingMarkerOptions(walkingSurface, locations = sites) {
  const markerAnchors = locations.map(([id, x, z, supportId]) => {
    const y = walkingSurface.sampleHeight(supportId, x, z);
    if (!Number.isFinite(y) || !walkingSurface.canStand(x, z, supportId)) {
      throw new RangeError(`Qingming marker ${id} needs a clear position on ${supportId}.`);
    }
    return Object.freeze({ id, x, y, z, supportId });
  });
  return {
    markerAnchors: Object.freeze(markerAnchors),
    canReachMarker: (position, anchor) => walkingSurface.reaches(position.x, position.z, anchor),
  };
}
