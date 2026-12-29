/** A corner on the map: east and north, in meters. */
export type Corner = { x: number; y: number };

/** Cuts the triangles of a paved square into small ones where it lies on a slope, so the ground between its corners doesn't show through. `up` is the ground's height at a corner.
 * Whether an edge is cut depends on its length alone, so the triangles on its two sides always meet. A level square stays as it is, and a large one gets larger pieces. */
export function drape(ring: Corner[], triangles: number[][], up: (x: number, y: number) => number, finest = 1.2, most = 3000) {
  const heights = ring.map((p) => up(p.x, p.y));
  if (Math.max(...heights) - Math.min(...heights) < 0.05) return { corners: ring, triangles };
  const area = triangles.reduce((sum, [a, b, c]) => sum + Math.abs((ring[b].x - ring[a].x) * (ring[c].y - ring[a].y) - (ring[c].x - ring[a].x) * (ring[b].y - ring[a].y)) / 2, 0);
  const corners = [...ring], longest = Math.max(finest, Math.sqrt((4 * area) / most)), middles = new Map<string, number>(), done: number[][] = [], left = [...triangles];
  /** The corner in the middle of an edge, or -1 where the edge is short enough. */
  const middle = (a: number, b: number) => {
    const p = corners[a], q = corners[b];
    if (Math.hypot(q.x - p.x, q.y - p.y) <= longest) return -1;
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    let made = middles.get(key);
    if (made === undefined) middles.set(key, (made = corners.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }) - 1));
    return made;
  };
  while (left.length) {
    const [a, b, c] = left.pop()!, ab = middle(a, b), bc = middle(b, c), ca = middle(c, a), cut = [ab, bc, ca].filter((m) => m >= 0).length;
    if (!cut) done.push([a, b, c]);
    else if (cut === 3) left.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
    else if (cut === 1) left.push(...(ab >= 0 ? [[a, ab, c], [ab, b, c]] : bc >= 0 ? [[b, bc, a], [bc, c, a]] : [[c, ca, b], [ca, a, b]]));
    else left.push(...(ab < 0 ? [[c, ca, bc], [ca, a, bc], [a, b, bc]] : bc < 0 ? [[a, ab, ca], [ab, b, ca], [b, c, ca]] : [[b, bc, ab], [bc, c, ab], [c, a, ab]]));
  }
  return { corners, triangles: done };
}
