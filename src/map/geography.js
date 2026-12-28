// A loose remix of the Mediterranean. North is -z, one unit is roughly 1.5 degrees.
// The mainland runs far past anything the camera can see, so the map has no edge.
import {
  CatmullRomCurve3,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  RedFormat,
  Vector3,
} from "three";
import { PROJECTS } from "../projects";

export const LAND_TOP = 0.2;
const FAR = 40;

const COASTS = [
  // Europe, Asia and Africa in one line, starting at Gibraltar and going round the sea
  [
    [-12, 2.6],
    [-10.6, 2.9],
    [-9.2, 2.5],
    [-8, 1.6],
    [-7.7, 0.5],
    [-7, -0.4],
    [-6, -1.2],
    [-5.7, -2],
    [-4.9, -2.7],
    [-3.8, -2.5],
    [-2.9, -2.6],
    [-2.1, -3.3],
    [-1.4, -2.8],
    [-1.3, -1.8],
    [-0.9, -0.8],
    [-0.1, 0.3],
    [0.9, 1.2],
    [1.7, 2.1],
    [1.9, 2.8],
    [2.6, 2.7],
    [2.6, 1.9],
    [3, 1.5],
    [4, 1.8],
    [4.1, 1.1],
    [3, 0.3],
    [2.4, -0.6],
    [1.9, -1.6],
    [1.4, -2.6],
    [1.1, -3.5],
    [1.8, -3.9],
    [2.6, -3.5],
    [3.3, -2.4],
    [4.3, -1.2],
    [5, -0.3],
    [5.1, 0.8],
    [5.5, 1.6],
    [5.3, 2.2],
    [5.9, 2.9],
    [6.3, 2.4],
    [6.8, 2.9],
    [7.3, 2.2],
    [7.5, 1.2],
    [7.1, 0.2],
    [7.3, -0.6],
    [7.8, -0.4],
    [8.2, -0.9],
    [9, -1.2],
    [9.2, -1.9],
    // Black Sea
    [9, -2.9],
    [9.4, -4],
    [9.8, -5.2],
    [10.6, -6.6],
    [12, -7.4],
    [13, -6.7],
    [14, -7.6],
    [16, -7],
    [17.6, -5.6],
    [17.4, -4.4],
    [15.8, -3.8],
    [14, -3.2],
    [12.2, -3.6],
    [11, -3.3],
    // Anatolia, the Levant, North Africa
    [10.1, -2.7],
    [9.8, -1.7],
    [9.1, -0.6],
    [9, 0.4],
    [9.4, 1.3],
    [10.1, 1.7],
    [11, 1.6],
    [11.6, 1.9],
    [11.5, 3],
    [11.3, 4.2],
    [10.6, 4.7],
    [9.6, 4.6],
    [8.6, 4.4],
    [7.4, 4.8],
    [6, 4.7],
    [4.9, 4.7],
    [3.9, 5],
    [3.2, 5.6],
    [1.6, 5.7],
    [0.2, 5.2],
    [-0.6, 4.4],
    [-0.6, 3.5],
    [-1.4, 3],
    [-3, 3.2],
    [-5, 3.5],
    [-7, 3.9],
    [-9.2, 4.2],
    [-10.8, 3.8],
    [-12, 3.9],
    // Atlantic Africa, round the outside, back down Atlantic Europe
    [-13.2, 5],
    [-14.4, 7.4],
    [-16, 10],
    [-16.6, 14],
    [-17, FAR],
    [FAR, FAR],
    [FAR, -FAR],
    [-2, -FAR],
    [-2.4, -16],
    [-3.8, -13],
    [-5.4, -11],
    [-6.4, -9.2],
    [-8, -8],
    [-9.8, -7.2],
    [-9.4, -6.4],
    [-8.3, -5.9],
    [-8.2, -4.7],
    [-9.2, -4.2],
    [-11, -4],
    [-12.6, -3.4],
    [-12.9, -1],
    [-12.7, 1.2],
  ],
  // Sicily
  [
    [0.2, 3.5],
    [1.2, 3.2],
    [2.3, 3.3],
    [2.3, 4],
    [1.9, 4.8],
    [0.9, 4.7],
    [0.1, 4.2],
  ],
  // Sardinia
  [
    [-4.5, -0.3],
    [-3.4, -0.7],
    [-2.5, -0.2],
    [-2.4, 0.8],
    [-2.7, 1.7],
    [-3.8, 1.8],
    [-4.6, 1.2],
  ],
  // Corsica
  [
    [-3.3, -1.7],
    [-2.7, -1.9],
    [-2.4, -1.4],
    [-2.8, -1],
    [-3.3, -1.1],
  ],
  // Lighthouse isle
  [
    [3.4, 3.1],
    [4.3, 2.6],
    [5.1, 3],
    [5.3, 3.7],
    [4.8, 4.2],
    [3.8, 4.2],
    [3.3, 3.7],
  ],
  // Crete
  [
    [6.4, 3.8],
    [7.4, 3.5],
    [8.6, 3.5],
    [8.7, 3.8],
    [7.5, 4.1],
    [6.5, 4.1],
  ],
  // Cyprus
  [
    [9.6, 2.9],
    [10.3, 2.5],
    [11, 2.4],
    [10.6, 3],
    [10.2, 3.3],
    [9.7, 3.3],
  ],
  // Balearics
  [
    [-7.2, 0.9],
    [-6.7, 0.6],
    [-6.3, 0.8],
    [-6.6, 1.2],
    [-7, 1.2],
  ],
  // Aegean islets
  [
    [7.95, 0.5],
    [8.45, 0.3],
    [8.65, 0.8],
    [8.15, 1.05],
  ],
  [
    [8, 1.75],
    [8.5, 1.6],
    [8.7, 2.1],
    [8.2, 2.3],
  ],
  // Britain
  [
    [-12.4, -8.4],
    [-10, -8.6],
    [-8.6, -9],
    [-8.2, -10.4],
    [-9.2, -11.8],
    [-9.4, -13.6],
    [-10.8, -13.4],
    [-10.6, -11.4],
    [-11.8, -10],
  ],
];

const outer = ([x, z]) => Math.abs(x) >= FAR || Math.abs(z) >= FAR;

// Corner cutting turns the hand-placed points into a coastline.
function smooth(points, rounds = 3) {
  let pts = points;
  for (let r = 0; r < rounds; r++) {
    const next = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const mix = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      next.push(outer(p) ? p : mix(0.25));
      if (!outer(q)) next.push(mix(0.75));
    });
    pts = next;
  }
  return pts;
}
// Small wobble so long stretches don't look ruled.
const wobble = (pts) =>
  pts.map((p) =>
    outer(p)
      ? p
      : [
          p[0] +
            0.07 * Math.sin(p[1] * 5.1 + p[0] * 2.3) +
            0.03 * Math.sin(p[1] * 13),
          p[1] +
            0.07 * Math.sin(p[0] * 4.7 - p[1] * 1.9) +
            0.03 * Math.sin(p[0] * 12),
        ],
  );
export const LANDS = COASTS.map((c) => wobble(smooth(c)));

// ── Signed distance to the coast: positive on land, negative at sea ──────────
export const FIELD = { min: -20, size: 40, n: 1024 };

function squaredDistance(on, n) {
  const INF = 1e9;
  const g = new Float64Array(n * n).map((_, i) => (on(i) ? 0 : INF));
  const f = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const pass = (start, step) => {
    for (let q = 0; q < n; q++) f[q] = g[start + q * step];
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
      } while (s <= z[k] && k-- > 0);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      g[start + q * step] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < n; x++) pass(x, n);
  for (let y = 0; y < n; y++) pass(y * n, 1);
  return g;
}

const field = (() => {
  const { min, size, n } = FIELD;
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const k = n / size;
  ctx.beginPath();
  for (const land of LANDS) {
    land.forEach(([x, z], i) =>
      ctx[i ? "lineTo" : "moveTo"]((x - min) * k, (z - min) * k),
    );
    ctx.closePath();
  }
  ctx.fill();
  const px = ctx.getImageData(0, 0, n, n).data;
  const land = (i) => px[i * 4 + 3] > 127;
  const toSea = squaredDistance((i) => !land(i), n);
  const toLand = squaredDistance(land, n);
  const raw = new Float32Array(n * n);
  for (let i = 0; i < raw.length; i++)
    raw[i] = (Math.sqrt(toSea[i]) - Math.sqrt(toLand[i])) / k;
  // Blur away the pixel steps.
  const out = raw.slice();
  for (let y = 2; y < n - 2; y++)
    for (let x = 2; x < n - 2; x++) {
      let sum = 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) sum += raw[(y + dy) * n + x + dx];
      out[y * n + x] = sum / 25;
    }
  return out;
})();

export function coast(x, z) {
  const { min, size, n } = FIELD;
  const at = (v) =>
    Math.min(n - 1, Math.max(0, Math.round(((v - min) / size) * n)));
  return field[at(z) * n + at(x)];
}

export function fieldTexture() {
  const t = new DataTexture(
    Uint16Array.from(field, DataUtils.toHalfFloat),
    FIELD.n,
    FIELD.n,
    RedFormat,
    HalfFloatType,
  );
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

// ── Roads and sea lanes: every route ends at the capital ─────────────────────
// Stops beyond the projects: the experience section and the harbour.
const shoreline = (x, from, to) => {
  let z = from;
  while (z < to && coast(x, z) > 0) z += 0.02;
  return z;
};
export const LANDMARKS = {
  ibm: { piece: "guild", at: [3.5, -10.5], stone: [4.85, -9.35], numeral: 1 },
  brock: {
    piece: "academy",
    at: [8.2, -12.1],
    stone: [9.5, -11.05],
    numeral: 2,
  },
  harbour: { piece: "harbour", at: [11.5, shoreline(11.5, -9, -5)] },
};

const at = Object.fromEntries(PROJECTS.map((p) => [p.id, p.at]));
const hub = at["goose-nest"];
const ROUTES = [
  [
    at.portfolio,
    [-8.2, -2.1],
    [-5.6, -3.7],
    [-2.6, -4.2],
    [-0.5, -3.6],
    [0.2, -2.2],
    hub,
  ],
  [
    at["quote-widget"],
    [6.2, -0.4],
    [5.2, -2.3],
    [3.6, -4.3],
    [1.4, -4.7],
    [0.1, -3.8],
    [0.5, -2.2],
    hub,
  ],
  [
    at["notes-pipeline"],
    [10.7, -2.1],
    [9.4, -2.3],
    [7.8, -2.1],
    [6.4, -2.6],
    [4.75, -3],
  ],
  [at.workshopffl, [-1.5, 2.9], [-0.9, 1.2], hub],
  [at["obsidian-mcp"], [2.2, 2.5], [1.6, 0.8], hub],
  [at.homelab, [3.5, 1.7], [2.5, 0.5], hub],
  [at.chess, [-2, 0.3], [-0.6, -0.4], hub],
  [at["gitops-platform"], [-5, 1.9], at.chess],
  // north, past the experience stops, to the harbour
  [
    [1.4, -4.7],
    [2.3, -6.2],
    [2.9, -8],
    [4.6, -9.6],
    [7, -10.5],
    [9.2, -10.7],
    [10.7, -9.6],
    [11.3, -8.1],
  ],
];
export const curveOf = (pts) =>
  new CatmullRomCurve3(pts.map(([x, z]) => new Vector3(x, 0, z)));

export const STEPS = ROUTES.flatMap((r) => {
  const curve = curveOf(r);
  const n = Math.round(curve.getLength() / 0.115);
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = curve.getPointAt(i / n);
    const t = curve.getTangentAt(i / n);
    const land = coast(p.x, p.z) > 0.03;
    return { x: p.x, z: p.z, angle: Math.atan2(t.x, t.z), land, i };
  }).filter((s) => s.land || s.i % 2 === 0);
});
