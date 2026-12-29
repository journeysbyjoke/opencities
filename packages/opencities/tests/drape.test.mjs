import assert from "node:assert/strict";
import { test } from "node:test";
import { drape } from "../src/engine/explore/drape.ts";

const ring = [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 30 }, { x: 0, y: 30 }], two = [[0, 1, 2], [0, 2, 3]];
const size = (c, [i, j, k]) => ((c[j].x - c[i].x) * (c[k].y - c[i].y) - (c[k].x - c[i].x) * (c[j].y - c[i].y)) / 2;

test("a square on a hill follows the ground, keeps its area and has no gaps", () => {
  // A ridge across the square, as sharp as the ground's own flat triangles make it.
  const up = (x) => 5 - Math.abs(x - 17) * 0.2, { corners, triangles } = drape(ring, two, up);
  assert(Math.abs(triangles.reduce((sum, t) => sum + size(corners, t), 0) - 1200) < 1e-6);
  assert(triangles.every((t) => size(corners, t) > 0), "every piece still faces up");
  for (const t of triangles) { const [x, y] = ["x", "y"].map((k) => t.reduce((s, i) => s + corners[i][k] / 3, 0)), lies = t.reduce((s, i) => s + up(corners[i].x) / 3, 0); assert(up(x, y) - lies < 0.1, "the ground hardly rises above it"); }
  // Every edge inside the square belongs to two pieces.
  const edges = new Map(); for (const [a, b, c] of triangles) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; edges.set(k, (edges.get(k) ?? 0) + 1); }
  for (const [k, n] of edges) { const [p, q] = k.split(",").map((i) => corners[i]), rim = (p.x === q.x && (p.x === 0 || p.x === 40)) || (p.y === q.y && (p.y === 0 || p.y === 30)); assert.equal(n, rim ? 1 : 2); }
  assert(triangles.length < 9000);
});
test("a level square stays as it was", () => assert.deepEqual(drape(ring, two, () => 3), { corners: ring, triangles: two }));
