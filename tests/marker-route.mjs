import { markerAnchors } from '../src/education/markers.js';
import { roadNodes, routes } from '../src/world/roads.js';

function descentAt(z) {
  const points = routes.descent.points;
  const index = points.findIndex((point) => point[1] <= z);
  const [ax, az] = points[index - 1];
  const [bx, bz] = points[index];
  return [ax + (bx - ax) * (z - az) / (bz - az), z];
}

const [q1, q2, q3, q4, q5] = markerAnchors.map(({ x, z }) => [x, z]);
const clearingTurn = [q4[0], roadNodes.rightCross1[1]];
const branchEntry = routes.right.points.slice(1, routes.right.points.indexOf(roadNodes.rightCross1) + 1);

export const markerWalkRoutes = [
  { id: 'Q01', points: [...routes.descent.points.filter(([, z]) => z > q1[1]), q1] },
  { id: 'Q02', points: [q1, ...routes.descent.points.filter(([, z]) => z < q1[1] && z > q2[1]), descentAt(q2[1]), q2] },
  { id: 'Q03', points: [q2, descentAt(q2[1]), ...routes.descent.points.filter(([, z]) => z < q2[1])] },
  { id: 'Q04', points: [q3, ...branchEntry, clearingTurn, q4] },
  { id: 'Q05', points: [q4, clearingTurn, roadNodes.rightCross1, roadNodes.rightCross2, q5] },
];
