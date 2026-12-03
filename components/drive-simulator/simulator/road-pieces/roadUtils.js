// Shared helpers for connecting road segments edge-to-edge.

export const ROAD_WIDTH = 14;
export const HALF_ROAD = ROAD_WIDTH / 2;

/** Junction edge point: center = [x, z], dir = 'n'|'s'|'e'|'w' */
export function junctionEdge(center, dir, half = HALF_ROAD) {
  const [x, z] = center;
  switch (dir) {
    case "n":
      return [x, z + half];
    case "s":
      return [x, z - half];
    case "e":
      return [x + half, z];
    case "w":
      return [x - half, z];
    default:
      return [x, z];
  }
}

/** RoadArm props from edge `from` [x,z] to edge `to` [x,z] */
export function armBetween(from, to, width = ROAD_WIDTH) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  if (length < 0.5) return null;
  return {
    position: [from[0], 0, from[1]],
    rotationY: Math.atan2(dx, dz),
    length,
    width,
  };
}

/** Point on arc in XZ (angle 0 = +X, CCW from above) */
export function arcPoint(center, radius, angle) {
  return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)];
}
