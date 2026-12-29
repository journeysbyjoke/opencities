// "Cosmos 62", the steel sculpture on the roundabout where the N-332 meets Calpe: two horns and a curl, cut and bent from sheet iron.
//   node --no-warnings --experimental-strip-types site/scripts/art/calpe-cosmos.mjs
// Run it again after `npm run new` or a change of the ground.
// The outline follows the town hall's own photo at https://noticias.calp.es/en/node/19762, and that page says it was painted matt black. OpenStreetMap has its spot and its height of 5 m.
// The official aerial photo (PNOA, Instituto Geográfico Nacional, CC BY 4.0, scne.es) shows the pale slab under it, and its shadow says which way it faces now. The town hall's photo is from before the restoration, and the hills behind it suggest that the sculpture faced another way then. How deep each curl goes is an estimate.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { cross, glb, plus, shape, sub, unit } from "./tools.mjs";

const folder = new URL("../../../places/es/calpe", import.meta.url).pathname, AT = [38.654167, 0.037492], { PI, cos, sin } = Math;
const IRON = "paint #232324", SLAB = "concrete #d5cdbd", FACING = (278 * PI) / 180, FOOT = 0.12, SIZE = 5 / 635, s = shape(), soft = [];
/** A spot in the photo, in its points, and how far it stands out toward the camera, in meters. */
const spot = ([x, y, out]) => { const a = (x - 610) * SIZE, right = FACING + PI / 2, e = a * sin(right) - out * sin(FACING), n = a * cos(right) - out * cos(FACING); return [e, FOOT + (697 - y) * SIZE, -n]; };
/** A smooth line through points. */
const smooth = (list, parts) => list.slice(1).flatMap((b, i) => { const [p, a, q] = [list[i - 1] ?? list[i], list[i], list[i + 2] ?? b]; return Array.from({ length: parts }, (_, k) => { const t = k / parts; return a.map((v, j) => 0.5 * (2 * v + (b[j] - p[j]) * t + (2 * p[j] - 5 * v + 4 * b[j] - q[j]) * t * t + (3 * v - p[j] - 3 * b[j] + q[j]) * t ** 3)); }); }).concat([list.at(-1)]);
/** A bent sheet between two edges, 4 cm thick. Each line is [x, y, out] of one edge and then of the other. */
function sheet(lines, parts = 8) {
  const A = smooth(lines.map((l) => l.slice(0, 3)), parts).map(spot), B = smooth(lines.map((l) => l.slice(3)), parts).map(spot), n = A.length;
  let last = [0, 1, 0];
  const N = A.map((a, i) => { const go = sub(plus(A[Math.min(n - 1, i + 1)], B[Math.min(n - 1, i + 1)]), plus(A[Math.max(0, i - 1)], B[Math.max(0, i - 1)])), side = sub(B[i], a); if (Math.hypot(...side) > 0.01) last = unit(cross(go, side)); return last; });
  const at = (P, i, k) => plus(P[i], N[i], k * 0.02);
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1;
    // Each face with the way it looks at its four corners, so the light runs smoothly over the bends.
    const face = (corners, looks) => { s.quad(IRON, ...corners); for (const k of [0, 1, 2, 0, 2, 3]) soft.push(...looks[k]); }, back = (v) => v.map((q) => -q), out = (P, Q, k) => unit(sub(P[k], Q[k])), [Ai, Aj, Bi, Bj] = Math.hypot(...sub(A[i], B[i])) > 0.01 && Math.hypot(...sub(A[j], B[j])) > 0.01 ? [out(A, B, i), out(A, B, j), out(B, A, i), out(B, A, j)] : [N[i], N[j], N[i], N[j]];
    face([at(A, i, 1), at(A, j, 1), at(B, j, 1), at(B, i, 1)], [N[i], N[j], N[j], N[i]]); face([at(B, i, -1), at(B, j, -1), at(A, j, -1), at(A, i, -1)], [N[i], N[j], N[j], N[i]].map(back));
    face([at(A, i, -1), at(A, j, -1), at(A, j, 1), at(A, i, 1)], [Ai, Aj, Aj, Ai]); face([at(B, i, 1), at(B, j, 1), at(B, j, -1), at(B, i, -1)], [Bi, Bj, Bj, Bi]);
  }
}
// The tall horn, from its tip down to the foot.
sheet([[797, 60, 0, 797, 61, 0], [735, 85, 0.05, 742, 93, -0.05], [660, 118, 0.1, 680, 130, -0.1], [600, 160, 0.12, 625, 170, -0.12], [550, 210, 0.15, 575, 220, -0.15], [510, 265, 0.18, 535, 275, -0.18], [483, 320, 0.2, 505, 330, -0.2], [470, 380, 0.24, 482, 385, -0.24], [467, 440, 0.27, 474, 430, -0.26], [470, 500, 0.28, 481, 500, -0.2], [480, 545, 0.25, 508, 542, -0.1], [505, 610, 0.2, 578, 605, 0.08], [540, 660, 0.15, 646, 615, 0], [585, 697, 0.1, 640, 660, 0], [600, 697, 0.05, 615, 693, 0]]);
// The short one beside it.
sheet([[578, 606, 0.08, 645, 612, 0], [545, 575, 0.1, 614, 563, -0.1], [524, 530, 0.12, 565, 540, -0.15], [517, 480, 0.16, 531, 510, -0.2], [525, 445, 0.2, 541, 478, -0.2], [555, 414, 0.2, 562, 448, -0.15], [595, 405, 0.14, 595, 430, -0.1], [624, 422, 0, 624, 427, 0]]);
// The curl, which goes around behind them and comes back to the ground.
sheet([[646, 610, 0, 615, 693, 0], [650, 578, -0.3, 628, 695, -0.25], [636, 562, -0.6, 642, 690, -0.5], [662, 562, -0.9, 664, 668, -0.8], [695, 578, -1.05, 692, 641, -0.95], [722, 603, -1, 724, 628, -0.75], [752, 628, -0.8, 737, 652, -0.5], [765, 657, -0.6, 737, 678, -0.35], [752, 692, -0.5, 735, 696, -0.3]]);
s.box(SLAB, 0, 0, 3.3, 3.3, -0.6, FOOT);

const dir = mkdtempSync(join(tmpdir(), "calpe-cosmos-")), file = join(dir, "cosmos.glb");
try {
  writeFileSync(file, glb({ sets: s.sets, normals: new Map([[IRON, soft]]) }));
  await addLandmark(folder, file, { id: "cosmos-62", building: "n14019874096", name: "Cosmos 62", by: "journeysbyjoke", at: AT, credit: "OpenStreetMap contributors", license: "ODbL-1.0", source: "https://www.openstreetmap.org/copyright", notes: "Drawn in code by site/scripts/art/calpe-cosmos.mjs. The outline follows the town hall's photo at https://noticias.calp.es/en/node/19762, and the height of 5 m is from OpenStreetMap. The way it faces is read from its shadow in Spain's official aerial photo (PNOA, CC BY 4.0, scne.es). How deep its curls go is an estimate." }, console.log);
} finally { rmSync(dir, { recursive: true }); }
