// The Baños de la Reina in Calpe, Roman tanks for live fish cut into the rock of the shore. Drawn in code and put on the map.
// Sizes come from Ricardo Olcina Doménech's survey of the site from 2011 (https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Spain-Portugal/AlicanteFishTanks-Domenech2011.pdf): one long and two short walls 0.5 to 0.7 m thick, openings of about 0.7 m, channels about 1.5 m wide, a rock face 4 to 5 m high on the north side, and 7 to 12 m of rock toward the sea.
// Where the pool lies comes from OpenStreetMap, way 449240339. The town's page counts six pools and four channels (https://calpe.es/en/discover-calpe/banos-de-la-reina-archaelogical-site).
// The rock's own bumps, its colors and the bends of the channels are estimated.
// Run with: node site/scripts/art/calpe-banos.mjs. Run it again after the map's ground changes.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";
import { inside, middle, project } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { putPits } from "./calpe-kit.mjs";
import { along, glb, mix, shape } from "./tools.mjs";

const { PI, cos, sin, abs, max, min, floor, hypot } = Math, folder = new URL("../../../places/es/calpe/", import.meta.url).pathname, read = (f) => JSON.parse(readFileSync(folder + f, "utf8"));
const AT = [38.6409, 0.061], KY = 111320, KX = KY * cos((AT[0] * PI) / 180), { to } = project(read("place.json").center), hills = read("scene.json").hills, up = groundFrom(hills);
/** Meters east and north of AT, to a spot on the map. */
const spot = ([x, y]) => [AT[0] + y / KY, AT[1] + x / KX], ground = (x, y) => { const [lat, lon] = spot([x, y]); return up(to({ lat, lon })); };
const step = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Even bumps that are the same on every run, from -1 to 1. */
const spike = (i, j) => { const n = sin(i * 127.1 + j * 311.7) * 43758.5453; return (n - floor(n)) * 2 - 1; };
const bumps = (x, y) => { const i = floor(x), j = floor(y), u = step(0, 1, x - i), v = step(0, 1, y - j); return mix(mix(spike(i, j), spike(i + 1, j), u), mix(spike(i, j + 1), spike(i + 1, j + 1), u), v); };
const rough = (x, y) => 0.2 * bumps(x / 0.55 + 3, y / 0.55) + 0.55 * bumps(x / 4.1, y / 4.1) + 0.3 * bumps(x / 1.7 + 9, y / 1.7) + 0.15 * bumps(x / 0.7, y / 0.7 + 5);

// The pool, from west to east and from south to north, with its walls and the 0.8 m ledge along the sea side.
const W = -4.4, E = 14.5, S = -1.65, N = 7.6, LEDGE = -0.85, SEA = 0.22;
const WEST = [0.4, 1], EAST = [7.5, 8.1], ROW = [3.05, 3.65];
/** Channels as pieces with straight sides: a fork that lets the sea into the two southern tanks, and two with a bend on the east side. */
const CHANNELS = [
  [[6.5, -13], [8, -13], [8, -5.6], [6.5, -5.6]], [[6.5, -5.61], [8, -5.61], [5.6, S], [4.1, S]], [[6.5, -5.61], [8, -5.61], [10.9, S], [9.4, S]],
  [[E, 0.2], [17.6, 0.2], [17.6, 1.7], [E, 1.7]], [[16.1, -13], [17.6, -13], [17.6, 0.21], [16.1, 0.21]],
  [[E, 4.6], [21.4, 4.6], [21.4, 6.1], [E, 6.1]], [[19.9, -13], [21.4, -13], [21.4, 4.61], [19.9, 4.61]],
];
const POOL = [[W, S], [E, S], [E, N], [W, N]], CUTS = [POOL, ...CHANNELS];
/** Where the rock ends, before the sea has eaten into its edge. */
const RIM = [[-15, -4], [-11, -8.5], [-4, -10.5], [4, -11.8], [13, -11.2], [20, -9.5], [26, -8], [31, -5.5], [33, 1], [31, 8], [24, 13.5], [14, 15], [2, 16], [-7, 15.5], [-13, 13], [-17, 7], [-17, 1]];
const toRim = (x, y) => { let near = Infinity; RIM.forEach(([ax, ay], i) => { const [bx, by] = RIM[(i + 1) % RIM.length], ex = bx - ax, ey = by - ay, t = min(1, max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))); near = min(near, hypot(x - ax - t * ex, y - ay - t * ey)); }); return inside([x, y], RIM) ? near : -near; };

/** How high the rock is: a low shelf toward the sea, and a face 4 m high behind the pool that joins the ground of the shore. */
function rock(x, y) {
  const n = rough(x, y), d = toRim(x, y) + 1.1 * bumps(x / 2.3 + 40, y / 2.3), land = ground(x, y), foot = along([[-17, 9.5], [-8, 8.8], [-5.5, 7.4], [W, 6.3], [E, 6.3], [15.2, 3], [19, 2.4], [24, 1.6], [33, 0.6]], x);
  const shelf = x < W - 1.6 ? 0.62 + 0.22 * n : 0.85 + 0.4 * n, high = along([[-17, 1.3], [-9, 2], [-5, 3.4], [2, 4.2], [15, 4.1], [22, 3.4], [33, 2.6]], x) + 0.35 * n + 0.06 * (y - N);
  const h = max(mix(shelf, high, step(-0.8, 1, y - foot + 0.5 * bumps(x / 1.9, 70))), land > 0.45 ? land + 0.12 : 0);
  return mix(land - 0.5, h, step(-0.2, land > 0.6 ? 2.6 : 1.3, d));
}

// Rock colors: pale dry stone on top, brown where the sea wets it, and a dark edge with seaweed at the water.
const RAMP = ["5a563e", "675f45", "746749", "81704f", "8f7d5b", "9c8a67", "a89674", "b3a27f", "bead8b"].map((c) => `cliff #${c}`), WEED = RAMP[0], WET = RAMP[2], DRY = RAMP[5], DEEP = "cliff #4a4234";
const s = shape(), put = ([x, y, h]) => [x, h - SEA_FOOT, -y], SEA_FOOT = Math.round(10 * up(to({ lat: AT[0], lon: AT[1] }))) / 10;
const tone = (h, x, y) => RAMP[floor(min(8.9, max(0, along([[0.2, 0], [0.45, 2], [0.7, 4.6], [1.1, 7], [4, 7.8]], h) + 1.5 * bumps(x / 2.7 + 20, y / 2.7) + 0.9 * bumps(x / 0.8, y / 0.8 + 60))))];
const tri = (m, a, b, c) => { const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (abs(turn) > 1e-6) s.tri(m, ...(turn > 0 ? [a, b, c] : [a, c, b]).map(put)); };

/** The parts of a flat piece on one side of a line: the left side with `k` 1, the right side with -1. */
const clip = (ring, a, b, k) => ring.flatMap((p, i) => {
  const q = ring[(i + 1) % ring.length], off = (r) => k * ((b[0] - a[0]) * (r[1] - a[1]) - (b[1] - a[1]) * (r[0] - a[0])), u = off(p), v = off(q), cross = p.map((c, j) => c + ((q[j] - c) * u) / (u - v));
  return u >= 0 ? (v < 0 ? [p, cross] : [p]) : v > 0 ? [cross] : [];
});
/** What is left of a piece outside a cut whose corners run counterclockwise. */
const without = (ring, cut) => { const out = []; let rest = ring; cut.forEach((a, i) => { const b = cut[(i + 1) % cut.length]; if (rest.length > 2) { out.push(clip(rest, a, b, -1)); rest = clip(rest, a, b, 1); } }); return out.filter((r) => r.length > 2); };

const G = 0.5, corner = new Map(), high = (i, j) => { const k = i * 1000 + j; if (!corner.has(k)) corner.set(k, rock(i * G, j * G)); return corner.get(k); };
/** The drawn height of the rock, which is flat between the corners of its grid. */
const top = (x, y) => { const i = floor(x / G), j = floor(y / G), u = x / G - i, v = y / G - j; return u + v < 1 ? high(i, j) + u * (high(i + 1, j) - high(i, j)) + v * (high(i, j + 1) - high(i, j)) : high(i + 1, j + 1) + (1 - u) * (high(i, j + 1) - high(i + 1, j + 1)) + (1 - v) * (high(i + 1, j) - high(i + 1, j + 1)); };
for (let i = -40; i < 70; i++) for (let j = -30; j < 36; j++) {
  const at = (a, b) => [(i + a) * G, (j + b) * G, high(i + a, j + b)];
  for (const t of [[at(0, 0), at(1, 0), at(0, 1)], [at(1, 0), at(1, 1), at(0, 1)]]) {
    if (t.every(([x, y, h]) => h < ground(x, y) - 0.1)) continue;
    let left = [t];
    for (const cut of CUTS) left = left.flatMap((r) => without(r, cut));
    const [x, y] = [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3), m = tone((t[0][2] + t[1][2] + t[2][2]) / 3, x, y);
    for (const r of left) for (let k = 1; k + 1 < r.length; k++) tri(m, r[0], r[k], r[k + 1]);
  }
}

/** A wall of rock from under the water to `h` at both ends. Its foot is darker, because the sea wets it. */
function face(a, b, ha, hb, low = SEA - 0.3) {
  const q = (p, h) => put([...p, h]), bands = [[low, WEED], [0.36, RAMP[1]], [0.5, WET], [0.7, RAMP[3]], [1, RAMP[4]], [1.5, DRY]];
  bands.forEach(([start, m], i) => {
    const from = max(start, low), to = max(low, bands[i + 1]?.[0] ?? Infinity), lo = [min(ha, from), min(hb, from)], hi = [min(ha, to), min(hb, to)];
    if (hi[0] - lo[0] > 0.005 || hi[1] - lo[1] > 0.005) s.quad(m, q(a, lo[0]), q(b, lo[1]), q(b, hi[1]), q(a, hi[0]));
  });
}
// The cut faces around the pool and along the channels, open where one leads into another. Seen from inside a cut, its edge runs from right to left.
const GALLERY = [12.4, 13.6, 1.75];
CUTS.forEach((cut, n) => cut.forEach((a, i) => {
  const b = cut[(i + 1) % cut.length], long = hypot(b[0] - a[0], b[1] - a[1]), parts = Math.ceil(long / 0.2), out = [(b[1] - a[1]) / long, (a[0] - b[0]) / long];
  for (let k = 0; k < parts; k++) {
    const [p, q] = [k, k + 1].map((t) => [0, 1].map((c) => mix(a[c], b[c], t / parts))), m = [0, 1].map((c) => (p[c] + q[c]) / 2 + 0.03 * out[c]);
    if (CUTS.some((c, o) => o !== n && inside(m, c))) continue;
    const [hp, hq] = [p, q].map((v) => top(...v)), dark = !n && i === 2 && m[0] > GALLERY[0] && m[0] < GALLERY[1];
    if (hp < 0.05 && hq < 0.05) continue;
    face(q, p, hq, hp, dark ? GALLERY[2] - 0.5 * abs(m[0] - (GALLERY[0] + GALLERY[1]) / 2) : undefined);
  }
}));
// The mouth of the vaulted gallery in the corner of the rock face, which once led down to the tanks. Only its first 2.5 m are drawn.
{ const [a, b, h] = GALLERY, y = N + 2.5, q = (x, v, z) => put([x, v, z]); s.quad(DEEP, q(a, N - 0.05, 0.2), q(b, N - 0.05, 0.2), q(b, y, 1), q(a, y, 1)); s.quad(DEEP, q(a, N, 0), q(a, y, 0), q(a, y, h), q(a, N, h)); s.quad(DEEP, q(b, y, 0), q(b, N, 0), q(b, N, h), q(b, y, h)); s.quad(DEEP, q(a, y, 0), q(b, y, 0), q(b, y, h), q(a, y, h)); s.quad(DEEP, q(a, N, h), q(a, y, h), q(b, y, h), q(b, N, h)); }

/** A wall left standing between two tanks, worn by the sea. `from` and `to` are its two corners. */
function wall([x0, y0], [x1, y1], h, wear = 0.07) {
  const lies = x1 - x0 > y1 - y0, long = lies ? x1 - x0 : y1 - y0, n = max(1, Math.round(long / 0.45));
  const cut = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * long, x = lies ? x0 + t : (x0 + x1) / 2, y = lies ? (y0 + y1) / 2 : y0 + t, hh = h + wear * 2 * bumps(x * 1.3 + 3, y * 1.3 + 8), l = 0.05 * bumps(x * 2, y * 2 + 31), r = 0.05 * bumps(x * 2 + 17, y * 2);
    const side = (v, z) => (lies ? [x, v, z] : [v, y, z]), a = (lies ? y0 : x0) + l, b = (lies ? y1 : x1) + r;
    return [side(a, SEA - 0.3), side(a, hh - 0.05), side(a + 0.06, hh), side(b - 0.06, hh + 0.02), side(b, hh - 0.04), side(b, SEA - 0.3)];
  });
  const quad = (m, a, b, c, d) => (lies ? s.quad(m, ...[a, b, c, d].map(put)) : s.quad(m, ...[d, c, b, a].map(put)));
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) quad(k === 0 || k === 4 ? WEED : h < 0.4 ? WEED : tone(h + 0.12, cut[i][k][0], cut[i][k][1]), cut[i][k], cut[i + 1][k], cut[i + 1][k + 1], cut[i][k + 1]);
  for (const [e, turn] of [[cut[0], true], [cut[n], false]]) for (let k = 1; k < 5; k++) { const t = [e[0], e[k], e[k + 1]]; s.tri(WET, ...(turn === lies ? t : t.reverse()).map(put)); }
}
const TOP = 0.62, GAP = 0.7;
/** One wall with openings of 0.7 m, given by their middles. */
const pierced = (a, b, h, gaps) => { const k = b[0] - a[0] > b[1] - a[1] ? 0 : 1; let from = a[k]; for (const g of [...gaps, Infinity]) { const end = min(b[k], g - GAP / 2), p = [...a], q = [...b]; p[k] = from; q[k] = end; if (end - from > 0.1) wall(p, q, h); from = g + GAP / 2; } };
pierced([W, ROW[0]], [E, ROW[1]], TOP, [-2, 2.6, 5.8, 9.7, 12.9]);
pierced([EAST[0], LEDGE], [EAST[1], ROW[0]], TOP, [1.2]); pierced([EAST[0], ROW[1]], [EAST[1], N], TOP, [5.7]);
// The western wall that the old plan shows is gone today. Its foot still reaches the surface.
pierced([WEST[0], LEDGE], [WEST[1], ROW[0]], SEA + 0.05, [1.2]); pierced([WEST[0], ROW[1]], [WEST[1], N], SEA + 0.05, [5.7]);
for (const [a, b] of [[W, 4.1], [5.6, 9.4], [10.9, E]]) wall([a, S], [b, LEDGE], 0.5, 0.04);

const dir = mkdtempSync(join(tmpdir(), "banos-")), file = join(dir, "banos.glb");
try {
  // The ground is cut open a little wider than the rock's faces, so they hide its edge. The map paints water on the floor.
  const pit = (name, ring) => ({ name, edge: ring.map((p) => spot(p).map((v) => +v.toFixed(7))), floor: [ring.map((p) => [...spot(p).map((v) => +v.toFixed(7)), +((hills.low ?? 0) + SEA).toFixed(2)])] });
  putPits((n) => n.startsWith("Baños de la Reina"), [pit("Baños de la Reina", [[W - 0.4, S - 0.4], [15.6, S - 0.4], [15.6, -3], [22, -3], [22, 6.6], [E + 0.4, 6.6], [E + 0.4, N + 2.6], [12, N + 2.6], [12, N + 0.4], [W - 0.4, N + 0.4]])]);
  writeFileSync(file, glb(s));
  await addLandmark(folder, file, {
    id: "banos-de-la-reina", name: "Baños de la Reina", building: "w43076294", at: AT, by: "journeysbyjoke", source: "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/calpe-banos.mjs", license: "ODbL-1.0", credit: "OpenCities, from OpenStreetMap contributors and Ricardo Olcina Doménech's survey",
    notes: "Drawn in code by site/scripts/art/calpe-banos.mjs. The tanks, walls, openings and channels follow the sizes in Ricardo Olcina Doménech's survey from 2011, https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Spain-Portugal/AlicanteFishTanks-Domenech2011.pdf, and the pool lies where OpenStreetMap has it. The western dividing wall is gone today, so only its foot is drawn. The shape of the rock, its colors, the bends of the channels and how worn the walls are, are estimated.",
  }, console.log);
  // The pool and the channels beside it are one piece of water, in the map's own steps of half a meter.
  const scene = read("scene.json"), pairs = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]), steps = (p) => { const [lat, lon] = spot(p); return to({ lat, lon }).map(Math.round); }, here = steps([5, 3]);
  const water = [[W - 1, S - 1], [15.1, S - 1], [15.1, -4], [22.4, -4], [22.4, 7], [E + 1, 7], [E + 1, N + 1], [W - 1, N + 1]].flatMap(steps), own = scene.water.findIndex((r) => { const ring = pairs(r), m = middle(ring); return inside(here, ring) && hypot(m[0] - here[0], m[1] - here[1]) < 40; });
  if (own < 0) scene.water.push(water); else scene.water[own] = water;
  writeFileSync(`${folder}scene.json`, JSON.stringify(scene));
} finally { rmSync(dir, { recursive: true }); }
