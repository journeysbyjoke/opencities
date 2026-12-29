// Parc de la Vallesa in Calpe: the picnic area with its barbecues, the stone wall beside it, and the playground, a maze of robinia posts around five round clearings.
//   node --experimental-strip-types site/scripts/art/calpe-vallesa.mjs OUT.glb
//   npm run landmark -- places/es/calpe OUT.glb --building w94441364 --name "Parc de la Vallesa" ... (the whole command is in places/es/calpe/LESSONS.md)
// The outline and the barbecue spot are OpenStreetMap's. The white barbecues, the tables on steel tubes and the bare earth follow the photos on calpe.es. The town hall names the rest: a wooden maze on five clearings with a tower and a slide, barbecues, rustic furniture and a clay path.
// How many posts and tables there are, and where each stands inside the park, is an estimate.
import { readFileSync } from "node:fs";
import { grounds } from "./wasatch-grounds.mjs";
import { inside, rect, roll, smooth } from "./temple-kit.mjs";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where to save it: node --experimental-strip-types site/scripts/art/calpe-vallesa.mjs OUT.glb");
const { PI, cos, sin, hypot } = Math, TAU = 2 * PI;
export const AT = [38.6607, 0.0672];
const CENTER = [38.641, 0.058], KX = 111320 * cos((CENTER[0] * PI) / 180);
const ll = (lat, lon) => [(lon - AT[1]) * KX, (lat - AT[0]) * 111320];
const PARK = [[38.6611075, 0.0683835], [38.6611071, 0.0685546], [38.6604285, 0.0687048], [38.6596912, 0.0689301], [38.6596075, 0.0688657], [38.6596912, 0.0684366], [38.6607552, 0.0683936], [38.6608222, 0.068222], [38.660839, 0.0679538], [38.660837, 0.0676225], [38.6606929, 0.0673737], [38.6596919, 0.0664871], [38.6595324, 0.0667774], [38.6594083, 0.0666746], [38.6594029, 0.0663511], [38.6598977, 0.066198], [38.6607179, 0.0663645], [38.6611781, 0.0664648], [38.6611322, 0.0670525], [38.6614338, 0.0679216], [38.6614422, 0.0683722]].map((p) => ll(...p));
const k = grounds("es/calpe", AT);

// The trees that the map already has, so nothing stands in a trunk.
const bin = readFileSync(new URL("../../../places/es/calpe/trees.bin", import.meta.url)), spots = new Int16Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)), trees = [];
const [EX, NY] = k.center;
for (let i = 0; i + 2 < spots.length; i += 3) { const p = [spots[i] / 2 - EX, spots[i + 1] / 2 - NY]; if (hypot(...p) < 200) trees.push(p); }
const free = (x, y, r) => trees.every((t) => hypot(t[0] - x, t[1] - y) > r) && inside([x, y], PARK);
if (process.env.PLAN) { for (let y = 85; y > -165; y -= 5) console.log(String(y).padStart(5), Array.from({ length: 52 }, (_, i) => { const x = -100 + i * 5; return trees.some((t) => hypot(t[0] - x, t[1] - y) < 2.5) ? "T" : inside([x, y], PARK) ? "." : " "; }).join("")); process.exit(); }

const CLAY = "dull #c2a27a", SAND = "dull #d8c6a0", WOOD = ["paint #a5835c", "paint #97764f", "paint #b08f68"], PLANK = "paint #8f6a45", STEEL = "metal #b9bec2", STONE = ["stone #c9bda6", "stone #bdb099", "stone #d3c9b5"], DARK = "dull #3b3632";
// The park has bare earth under its pines, not a lawn.
k.area("dull #b39a78", PARK, 0.03, { cell: 5 });
const wood = (n) => WOOD[Math.floor(roll(n) * WOOD.length)];

// ---- The clay path: from the avenue, between the playground and the picnic area, and around the north side. ----
const PATH = smooth([[-72, 1], [-50, 9], [-22, 11], [4, 26], [34, 34], [66, 42], [92, 44], [108, 30], [113, 2], [118, -40], [126, -84], [133, -108]], 3), SPUR = smooth([[-86, -88], [-74, -62], [-75, -34], [-68, -8], [-50, 9]], 3);
const inPark = (p) => inside(p, PARK);

// ---- The playground. ----
const AGORAS = [[-60, -46, 4.4], [-46, -34, 4.2], [-61, -27, 4.6], [-45, -16, 4.4], [-61, -8, 4.2]], LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 2]];
const FLOOR = smooth([[-69, -54], [-52, -54], [-39, -41], [-37, -22], [-38, -8], [-53, -1], [-69, -2], [-71, -26]], 2, true);
// The path from the south ends at the sand and goes on behind it.
for (const line of [PATH, SPUR.filter((p) => !inside(p, FLOOR) && p[1] < -30), SPUR.filter((p) => !inside(p, FLOOR) && p[1] > -30)]) k.walk(line.filter(inPark), 2.4, { m: CLAY, h: 0.07, every: 0 });
k.area(SAND, FLOOR, 0.05, { cell: 2.5 });
k.curb([...FLOOR, FLOOR[0]], { m: PLANK, h: 0.16, thick: 0.16 });
// Upright posts, higher and lower, as a maze has them. None stands in a clearing, in a passage between two or on another post.
const gapTo = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t); };
const posts = [], post = (x, y, base) => {
  if (posts.some((q) => hypot(q[0] - x, q[1] - y) < 0.27) || AGORAS.some((a) => hypot(a[0] - x, a[1] - y) < a[2] - 0.05) || LINKS.some(([a, b]) => gapTo([x, y], AGORAS[a], AGORAS[b]) < 0.8)) return;
  const n = posts.length, r = 0.085 + 0.035 * roll(n + 3), h = base * (0.75 + 0.5 * roll(n * 1.7));
  posts.push([x, y]); k.post(wood(n), x, y, [[r, -0.3], [r, h - 0.03], [r * 0.7, h]], 7);
};
for (const [x, y, r] of AGORAS) for (let i = 0, n = Math.round((TAU * r) / 0.34); i < n; i++) post(x + r * cos((i / n) * TAU), y + r * sin((i / n) * TAU), 1.25);
for (const [a, b] of LINKS) { const [A, B] = [AGORAS[a], AGORAS[b]], L = hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; for (const s of [-0.9, 0.9]) for (let t = A[2]; t < L - B[2]; t += 0.34) post(A[0] + d[0] * t - d[1] * s, A[1] + d[1] * t + d[0] * s, 1.5); }

/** A steel tube along a line of spots [x, y, height over the ground], open at both ends. */
function tube(line, r, m = STEEL) {
  const pts = line.map(([x, y, h]) => k.on(x, y, h)), n = 14, ringAt = (i, q) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), d = [0, 1, 2].map((j) => (b[j] - a[j]) / l), s = hypot(d[0], d[1]), u = [-d[1] / s, d[0] / s, 0], v = [-d[0] * d[2] / s, -d[1] * d[2] / s, s]; return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU; return [0, 1, 2].map((c) => pts[i][c] + q * (u[c] * cos(t) + v[c] * sin(t))); }); };
  const rings = pts.map((_, i) => ringAt(i, r)), dark = pts.map((_, i) => ringAt(i, r - 0.03));
  for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n; k.quad(m, rings[i][j], rings[i][e], rings[i + 1][e], rings[i + 1][j]); k.quad(DARK, dark[i][e], dark[i][j], dark[i + 1][j], dark[i + 1][e]); }
  for (const i of [0, pts.length - 1]) for (let j = 0; j < n; j++) { const e = (j + 1) % n, q = [rings[i][j], rings[i][e], dark[i][e], dark[i][j]]; k.quad(m, ...(i ? q : q.reverse())); }
}
// The tower, 5 m high, with a steel slide of 3 m, and tubes to crawl through.
const [TX, TY] = [-45, -16];
for (const [x, y] of rect(TX, TY, 2, 2, 20)) k.post(PLANK, x, y, [[0.11, -0.3], [0.11, 4.1]], 8);
for (const h of [1.55, 2.9]) k.slab(PLANK, TX, TY, 2.1, 2.1, h, h + 0.1, 20);
{ const g = k.ground(TX, TY); k.skin(PLANK, [[rect(TX, TY, 2.7, 2.7, 20), g + 4], [rect(TX, TY, 0.1, 0.1, 20), g + 5]]); }
{ const c = rect(TX, TY, 2, 2, 20); for (const h of [2.3, 3.6]) for (let i = 0; i < 4; i++) k.bar(PLANK, k.on(...c[i], h), k.on(...c[(i + 1) % 4], h), 0.07); for (let i = 0; i < 7; i++) { const a = c[2], b = c[3], z = 0.25 * (i + 1); k.bar(STEEL, k.on(...a, z), k.on(...b, z), 0.04); } }
tube([[-44, -17.1, 1.95], [-43.8, -17.7, 1.75], [-43.4, -18.9, 1.05], [-43.1, -19.8, 0.55], [-43, -20.4, 0.45]], 0.38);
tube([[-63.4, -28.2, 0.42], [-61.6, -28.7, 0.42], [-59.4, -28.6, 0.42]], 0.4);
tube([[-61.8, -47.2, 0.42], [-60, -47.9, 0.42], [-58.2, -47.4, 0.42]], 0.4);
tube([[-62.8, -6.8, 0.42], [-60.8, -6.2, 0.42], [-59, -6.9, 0.42]], 0.4);
// Steel bars to climb and hang on.
for (const [x, y] of [[-46, -34]]) { for (const s of [-1.6, 0, 1.6]) for (const t of [-0.8, 0.8]) k.bar(STEEL, k.on(x + s, y + t, -0.2), k.on(x + s, y + t, 2.1), 0.07); for (const t of [-0.8, 0.8]) k.bar(STEEL, k.on(x - 1.6, y + t, 2.1), k.on(x + 1.6, y + t, 2.1), 0.07); for (let s = -1.6; s < 1.61; s += 0.4) k.bar(STEEL, k.on(x + s, y - 0.8, 2.1), k.on(x + s, y + 0.8, 2.1), 0.045); }
for (const [x, y, t] of [[-66, -16, 80], [-52, -51, 0], [-39.5, -28, 95], [-55, -3.5, 170]]) k.bench(x, y, t, { wood: PLANK });
// Aromatic plants around the edge.
k.spots([...FLOOR, FLOOR[0]], 1.9).forEach(([x, y], i) => { const c = [-54, -28], l = hypot(x - c[0], y - c[1]), p = [x + ((x - c[0]) / l) * 0.9, y + ((y - c[1]) / l) * 0.9]; if (i % 9 && inPark(p)) k.shrub(...p, 0.42, 0.55 + 0.2 * roll(i), { m: i % 3 ? "paint #6f7f5c" : "paint #8a7fa3" }); });

// ---- The low wall of loose stones between the playground and the barbecues. ----
k.spots(smooth([[-76, 6], [-52, 14], [-26, 16.5], [-14, 19]], 2), 0.55).forEach(([x, y, turn], i) => { if (!free(x, y, 0.6) || (i > 22 && i < 26)) return; for (const [z, w] of [[0, 0.62], [0.27, 0.52], [0.52, 0.42]]) k.slab(STONE[Math.floor(roll(i * 3 + z) * 3)], x + 0.1 * (roll(i + z) - 0.5), y, 0.53, w, z - (z ? 0 : 0.25), z + 0.26, turn + 8 * (roll(i * 5 + z) - 0.5)); });

// ---- The picnic area: tables with their benches, and barbecues of masonry. ----
const BROWN = "paint #4a3228", GREEN = "metal #2c3f36", PLASTER = "stone #e9e7e0", SOOT = "dull #2a2726", BASE = "dull #6f8574";
/** Dark planks on a frame of bent steel tubes. */
const table = (x, y, turn) => {
  const a = (turn * PI) / 180, f = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)];
  for (const v of [-0.33, -0.11, 0.11, 0.33]) k.slab(BROWN, ...f(0, v), 1.9, 0.19, 0.72, 0.77, turn);
  for (const s of [-1, 1]) { k.slab(BROWN, ...f(0, s * 0.8), 1.9, 0.26, 0.42, 0.47, turn); for (const u of [-0.62, 0.62]) { const line = [[s * 0.3, 0.72], [s * 0.06, 0.45], [s * 0.1, 0.16], [s * 0.3, 0.06], [s * 0.66, 0.04], [s * 0.8, 0.16], [s * 0.8, 0.42]]; for (let i = 0; i + 1 < line.length; i++) k.bar(GREEN, k.on(...f(u, line[i][0]), line[i][1]), k.on(...f(u, line[i + 1][0]), line[i + 1][1]), 0.05); } }
};
/** A white shelter with a low gable. A sooty hood rises over the fire in its middle, with a counter on each side. */
const grill = (x, y, turn) => {
  const a = (turn * PI) / 180, f = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)], g = k.ground(x, y), q = (u, v, z) => [...f(u, v), g + z];
  const H = 2.25, E = 1.35, X = 2.2, D = 1.1, top = (u) => H - (Math.abs(u) * (H - E)) / X;
  k.slab(BASE, ...f(0, -0.3), 5, 3.2, -0.5, 0.06, turn);
  // The back, the two ends, and the roof, which follows the gable.
  k.slab(PLASTER, ...f(0, D - 0.08), 2 * X, 0.16, -0.4, E, turn); for (const s of [-1, 1]) k.slab(PLASTER, ...f(s * (X - 0.08), 0), 0.16, 2 * D, -0.4, E, turn);
  for (const v of [D, D - 0.16]) { const t = [q(-X, v, E), q(X, v, E), q(0, v, H)]; k.tri(PLASTER, ...(v === D ? [t[1], t[0], t[2]] : t)); }
  for (const s of [-1, 1]) { const r = [q(0, -D, H), q(s * X, -D, E), q(s * X, D, E), q(0, D, H)], low = r.map(([p, o, z]) => [p, o, z - 0.14]); k.quad(PLASTER, ...(s > 0 ? r : [...r].reverse())); k.quad(PLASTER, ...(s > 0 ? [...low].reverse() : low)); const e = [q(0, -D, H - 0.14), q(s * X, -D, E - 0.14), q(s * X, -D, E), q(0, -D, H)]; k.quad(PLASTER, ...(s > 0 ? e : e.reverse())); }
  // The front of the hood, black inside, over the hearth.
  for (const s of [-1, 1]) { const w = [q(s * 0.62, -D + 0.02, 0), q(s * 0.85, -D + 0.02, 0), q(s * 0.85, -D + 0.02, top(0.85) - 0.1), q(s * 0.62, -D + 0.02, top(0.62) - 0.1)]; k.quad(PLASTER, ...(s > 0 ? w : w.reverse())); k.slab(PLASTER, ...f(s * 0.735, 0), 0.23, 2 * D - 0.1, -0.4, 1.5, turn); }
  k.slab(SOOT, ...f(0, 0.55), 1.24, 0.8, 0.06, 1.95, turn); k.slab(PLASTER, ...f(0, -0.45), 1.24, 1.2, 0.5, 0.72, turn); k.slab(SOOT, ...f(0, -0.4), 1.1, 0.9, 0.72, 0.75, turn);
  for (let i = -5; i <= 5; i++) k.bar(STEEL, k.on(...f(i * 0.1, -0.85), 0.9), k.on(...f(i * 0.1, 0.1), 0.9), 0.02);
  for (const s of [-1, 1]) k.slab(PLASTER, ...f(s * 1.45, 0.2), 1.2, 1.6, 0.74, 0.84, turn);
};
const onPath = (x, y) => [...PATH, ...SPUR].some((p) => hypot(p[0] - x, p[1] - y) < 2.6);
let tables = 0; const taken = [];
for (const [x, y, t] of [[1, 9, 0], [22, 24, 20], [46, 30, 10], [72, 52, 190], [-30, 27, 170]]) for (let j = 0; j < 40; j++) { const p = [x + (j % 7) * 0.7, y + Math.floor(j / 7) * 0.7]; if (free(...p, 3) && !onPath(...p)) { grill(...p, t); taken.push(p); break; } }
for (let i = 0; i < 400 && tables < 22; i++) { const x = -62 + 166 * roll(i * 2.3 + 1), y = 18 + 54 * roll(i * 3.1 + 7); if (!free(x, y, 1.5) || onPath(x, y) || taken.some((q) => hypot(q[0] - x, q[1] - y) < 6)) continue; table(x, y, 360 * roll(i)); taken.push([x, y]); tables++; }
// Boulders lie about under the trees.
for (let i = 0; i < 26; i++) { const x = -60 + 165 * roll(i * 5.7 + 2), y = 20 + 52 * roll(i * 4.3 + 9); if (!free(x, y, 1.2) || onPath(x, y) || taken.some((q) => hypot(q[0] - x, q[1] - y) < 3.5)) continue; const r = 0.4 + 0.6 * roll(i); k.post(STONE[i % 3], x, y, [[r, -0.2], [r * 1.05, r * 0.25], [r * 0.7, r * 0.6], [r * 0.2, r * 0.7]], 7); }
console.log(`${posts.length} posts, ${tables} tables`);
k.save(out);
