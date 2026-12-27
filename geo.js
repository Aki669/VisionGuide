// Distance in metres from a point to the line between a and b.
// Points are { lat, lng }. The map is treated as flat, which is accurate enough inside one city.
export function distanceToSegment(point, a, b) {
  const metresPerLat = 111320;
  const metresPerLng = 111320 * Math.cos((point.lat * Math.PI) / 180);

  // Move everything so that our point is at (0, 0).
  const ax = (a.lng - point.lng) * metresPerLng;
  const ay = (a.lat - point.lat) * metresPerLat;
  const dx = (b.lng - a.lng) * metresPerLng;
  const dy = (b.lat - a.lat) * metresPerLat;

  // t says how far along the line the closest spot is: 0 is a, 1 is b.
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

// Distance in metres from a point to the nearest part of a path.
export function distanceToPath(point, path) {
  let shortest = Infinity;
  for (let i = 0; i < path.length; i++) {
    const next = path[i + 1] ?? path[i];
    shortest = Math.min(shortest, distanceToSegment(point, path[i], next));
  }
  return shortest;
}

// Follows a path back from its end and returns the point that is about this many metres before it.
export function pointBeforeEnd(path, metres) {
  let walked = 0;
  for (let i = path.length - 1; i > 0; i--) {
    walked += distanceToPath(path[i], [path[i - 1]]);
    if (walked >= metres) return path[i - 1];
  }
  return path[0];
}
