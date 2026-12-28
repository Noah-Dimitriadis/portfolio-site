// Everything on the ground that isn't a project: ranges, forests, rivers, villages.
import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PROJECTS } from "../projects";
import { coast, curveOf, LAND_TOP, LANDMARKS, STEPS } from "./geography";
import { C } from "./palette";
import { assemble, ball, box, drum, gable, hull, range } from "./parts";

// Seeded, so the map is the same on every visit.
let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const between = (a, b) => a + (b - a) * rnd();

const RIVERS = [
  {
    w: 0.17,
    pts: [
      [9.1, 4.2],
      [9.2, 5.6],
      [9.7, 7],
      [9.1, 9],
      [9.9, 11.5],
      [9.4, 15],
      [10, 20],
    ],
  }, // Nile
  {
    w: 0.13,
    pts: [
      [9.6, -4.4],
      [8, -5.1],
      [6.4, -5.5],
      [4.6, -6.3],
      [2.4, -7.2],
      [-0.4, -7.5],
      [-2.4, -7.6],
    ],
  }, // Danube
  {
    w: 0.09,
    pts: [
      [-4.8, -2.4],
      [-4.7, -3.7],
      [-4.9, -5],
      [-4.2, -6.2],
    ],
  }, // Rhone
  {
    w: 0.09,
    pts: [
      [1.4, -3.4],
      [0.2, -4.4],
      [-1.2, -4.8],
      [-2.6, -4.7],
    ],
  }, // Po
  {
    w: 0.09,
    pts: [
      [-6, -1.0],
      [-7.2, -1.6],
      [-8.6, -2.7],
      [-10, -3],
    ],
  }, // Ebro
  {
    w: 0.11,
    pts: [
      [-6.5, -9.5],
      [-5, -9],
      [-3.6, -8.4],
      [-3, -7],
    ],
  }, // Rhine
  {
    w: 0.11,
    pts: [
      [15.2, -6.8],
      [14.5, -9],
      [13.4, -10.9],
      [13, -13.6],
    ],
  }, // Dnieper
];
const riverPoints = RIVERS.flatMap(({ pts }) =>
  curveOf(pts)
    .getSpacedPoints(40)
    .map((p) => [p.x, p.z]),
);

const near = (list, x, z, r) =>
  list.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < r * r);
const [quayX, quayZ] = LANDMARKS.harbour.at;
const sites = [
  ...PROJECTS.map((p) => p.at),
  ...Object.values(LANDMARKS).flatMap((l) => (l.stone ? [l.at, l.stone] : [])),
  // the quay is long, so keep its whole length clear
  ...[-1.9, -1.1, -0.3, 0.5, 1.3, 2].map((dx) => [quayX + dx, quayZ - 0.6]),
];
const roads = STEPS.map((s) => [s.x, s.z]);
const open = (x, z, r) =>
  coast(x, z) > r + 0.08 &&
  !near(sites, x, z, 1.05 + r) &&
  !near(roads, x, z, 0.13 + r) &&
  !near(riverPoints, x, z, 0.1 + r);

// ── Mountains: faceted peaks with inked gullies, like a drawn map ────────────
const RANGES = [
  {
    pts: [
      [17.3, -5.6],
      [18.4, -7.2],
      [19.4, -9.2],
    ],
    n: 22,
    s: 0.95,
    spread: 0.6,
  }, // Caucasus
  {
    pts: [
      [-4, -4.9],
      [-2.6, -5.7],
      [-0.6, -6.2],
      [1.6, -6],
    ],
    n: 30,
    s: 1.05,
    spread: 0.55,
  }, // Alps
  {
    pts: [
      [-9.7, -3.6],
      [-8, -3.1],
      [-6.4, -2],
    ],
    n: 14,
    s: 0.62,
    spread: 0.3,
  }, // Pyrenees
  {
    pts: [
      [-0.6, -3.1],
      [1.4, -0.2],
      [2.2, 0.8],
      [3.3, 1.2],
    ],
    n: 14,
    s: 0.36,
    spread: 0.3,
  }, // Apennines
  {
    pts: [
      [2.8, -4.4],
      [4, -2.6],
      [5.4, -1],
      [6, 0.3],
    ],
    n: 20,
    s: 0.6,
    spread: 0.4,
  }, // Dinarics
  {
    pts: [
      [3.6, -8],
      [6, -8.4],
      [8.2, -7.4],
      [8.4, -6],
      [6.6, -4.4],
      [8, -3.4],
    ],
    n: 34,
    s: 0.85,
    spread: 0.4,
  }, // Carpathians
  {
    pts: [
      [-12, -2.2],
      [-10.8, -1.6],
    ],
    n: 6,
    s: 0.5,
    spread: 0.3,
  },
  {
    pts: [
      [-11.6, 1.8],
      [-9.2, 1.4],
    ],
    n: 8,
    s: 0.48,
    spread: 0.25,
  }, // Baetics
  {
    pts: [
      [-11.4, 5.6],
      [-8, 5.3],
      [-4.6, 4.8],
    ],
    n: 26,
    s: 0.85,
    spread: 0.4,
    warm: true,
  }, // Atlas
  {
    pts: [
      [-12, 7.4],
      [-8, 6.9],
      [-5, 6.6],
    ],
    n: 18,
    s: 0.65,
    spread: 0.4,
    warm: true,
  },
  {
    pts: [
      [9.8, 0.9],
      [11.8, 0.9],
      [14, 0],
      [16, -0.6],
    ],
    n: 18,
    s: 0.62,
    spread: 0.35,
    warm: true,
  }, // Taurus
  {
    pts: [
      [12, -2.4],
      [14.6, -2.3],
      [17, -3],
    ],
    n: 14,
    s: 0.62,
    spread: 0.3,
  }, // Pontic
  {
    pts: [
      [12.3, 2.2],
      [12.2, 4.4],
    ],
    n: 8,
    s: 0.5,
    spread: 0.25,
    warm: true,
  }, // Lebanon
  {
    pts: [
      [-4, -9.8],
      [-0.6, -9.6],
      [2, -10.4],
    ],
    n: 16,
    s: 0.55,
    spread: 0.6,
  },
  {
    pts: [
      [1, -14],
      [5, -13],
      [9, -14.5],
    ],
    n: 20,
    s: 1,
    spread: 0.8,
  },
  {
    pts: [
      [-3.4, 9],
      [0, 9.6],
      [3, 8.6],
    ],
    n: 18,
    s: 0.85,
    spread: 0.6,
    warm: true,
  }, // Ahaggar
  {
    pts: [
      [-1, 14],
      [5, 13],
    ],
    n: 14,
    s: 0.9,
    spread: 0.7,
    warm: true,
  },
];

function mountain(x, z, s, warm) {
  const sides = 13;
  const rings = 6;
  const height = s * between(0.8, 1.15);
  const R = s * 0.52;
  const lean = [between(-0.1, 0.1) * s, between(-0.1, 0.1) * s];
  const ridge = range(sides).map((i) =>
    i % 2 ? between(0.72, 0.86) : between(1, 1.16),
  );
  const turn = rnd() * 6;
  const pt = (k, i) => {
    const t = k / rings;
    const j = i % sides;
    const r = R * (1 - t) ** 1.12 * (1 + (ridge[j] - 1) * (1 - t * 0.35));
    const a = turn + ((j + 0.35 * Math.sin(k * 2.1 + j)) / sides) * Math.PI * 2;
    return [
      x + Math.cos(a) * r + lean[0] * t,
      LAND_TOP + height * t - 0.01,
      z + Math.sin(a) * r + lean[1] * t,
    ];
  };
  const pos = [];
  const col = [];
  const tint = (hex) => new Color(hex).toArray();
  const [light, dark] = warm
    ? [C.rockWarm, C.rockWarmDark]
    : [C.rock, C.rockDark];
  const foot = z > 3.4 ? C.sandDark : z < -4.5 ? C.meadowDark : C.scrubDark;
  const snowAt = warm ? (s > 0.8 ? 0.82 : 2) : s > 0.45 ? 0.6 : 2;
  const tri = (a, b, c, hex) => {
    pos.push(...a, ...b, ...c);
    const t = tint(hex);
    col.push(...t, ...t, ...t);
  };
  for (let k = 0; k < rings; k++)
    for (let i = 0; i < sides; i++) {
      const t = (k + 0.5) / rings + (i % 2 ? -0.09 : 0.06);
      const hex = t > snowAt ? C.snow : k === 0 ? foot : i % 2 ? dark : light;
      const [a, b, c, d] = [
        pt(k, i),
        pt(k, i + 1),
        pt(k + 1, i),
        pt(k + 1, i + 1),
      ];
      tri(a, c, b, hex);
      if (k < rings - 1) tri(b, c, d, hex);
    }
  const make = (p, c) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
    g.computeVertexNormals();
    g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3));
    return g;
  };
  const body = make(pos, col);

  // Tapered pen strokes running down the gullies.
  const sp = [];
  for (let i = 1; i < sides; i += 2) {
    const from = rings - 1 - Math.floor(rnd() * 2);
    const to = 1 + Math.floor(rnd() * 2);
    for (let k = from; k > to; k--) {
      const w = (n) =>
        0.011 *
        (0.4 + s) *
        Math.sin((Math.PI * (from - n + 0.35)) / (from - to + 0.6));
      const at = (n, side) => {
        const p = pt(n, i);
        const a = Math.atan2(p[2] - z, p[0] - x);
        const out = 0.008;
        return [
          p[0] + Math.cos(a) * out - Math.sin(a) * w(n) * side,
          p[1] + 0.008,
          p[2] + Math.sin(a) * out + Math.cos(a) * w(n) * side,
        ];
      };
      const [a, b, c, d] = [at(k, 1), at(k, -1), at(k - 1, 1), at(k - 1, -1)];
      sp.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  }
  const strokes = make(
    sp,
    range(sp.length / 3).flatMap(() => tint(C.ink)),
  );
  return { body, strokes, ink: hull(body, 0.009 + s * 0.006) };
}

function buildMountains() {
  const peaks = [];
  for (const { pts, n, s, spread, warm } of RANGES) {
    const curve = curveOf(pts);
    for (let i = 0; i < n; i++) {
      const p = curve.getPointAt((i + rnd() * 0.8) / n);
      const x = p.x + between(-spread, spread);
      const z = p.z + between(-spread, spread);
      // Taller along the spine, foothills to the sides.
      const off = Math.hypot(x - p.x, z - p.z) / (spread * 1.4);
      const size = s * between(0.8, 1.15) * (1 - off * 0.55);
      if (!open(x, z, size * 0.42) || near(peaks, x, z, size * 0.36)) continue;
      peaks.push([x, z, size, warm]);
    }
  }
  const made = peaks.map((p) => mountain(...p));
  return {
    peaks,
    body: mergeGeometries(made.map((m) => m.body)),
    strokes: mergeGeometries(made.map((m) => m.strokes)),
    ink: mergeGeometries(made.map((m) => m.ink)),
  };
}

// ── Trees ────────────────────────────────────────────────────────────────────
const TREE_SHAPES = {
  pine: () => [
    drum(0.012, 0.015, 0.05, C.trunk, 0, 0, 0, 5),
    drum(0.02, 0.085, 0.13, C.pine, 0, 0.04, 0, 7),
    drum(0, 0.062, 0.13, C.pine, 0, 0.13, 0, 7),
  ],
  oak: () => [
    drum(0.012, 0.016, 0.07, C.trunk, 0, 0, 0, 5),
    ball(0.075, C.oak, 0, 0.12, 0, [1, 0.85, 1], 8),
    ball(0.05, C.oak, 0.05, 0.1, 0.03, [1, 0.9, 1], 7),
  ],
  olive: () => [
    drum(0.01, 0.014, 0.05, C.trunk, 0, 0, 0, 5),
    ball(0.055, C.olive, 0, 0.085, 0, [1.1, 0.75, 1.1], 8),
  ],
  cypress: () => [
    drum(0.01, 0.01, 0.03, C.trunk, 0, 0, 0, 5),
    ball(0.042, C.cypress, 0, 0.14, 0, [1, 3, 1], 8),
  ],
  palm: () => [
    drum(0.009, 0.014, 0.17, C.trunk, 0, 0, 0, 5),
    range(6).map((i) =>
      box(0.1, 0.01, 0.028, C.oak, 0.05, 0, 0)
        .rotateZ(-0.45)
        .rotateY((i / 6) * Math.PI * 2)
        .translate(0, 0.175, 0),
    ),
  ],
};
// Smooth noise deciding where woods grow.
const grove = (x, z) =>
  Math.sin(x * 1.1 + Math.sin(z * 0.9) * 1.6) +
  Math.sin(z * 1.3 - Math.sin(x * 0.7) * 1.8) +
  0.5 * Math.sin(x * 2.9 + z * 2.3);

function buildTrees(peaks) {
  const spots = { pine: [], oak: [], olive: [], cypress: [], palm: [] };
  const put = (kind, x, z) => {
    if (
      !open(x, z, 0.06) ||
      peaks.some(([a, b, s]) => (a - x) ** 2 + (b - z) ** 2 < (s * 0.5) ** 2)
    )
      return;
    spots[kind].push([x, z, between(0.8, 1.25)]);
  };
  for (let i = 0; i < 9000; i++) {
    const x = between(-15, 18);
    const z = between(-16, 3.2);
    const g = grove(x, z);
    if (z < -4.8 ? g > 0.5 : g > 1.35) {
      if (z < -7 + rnd() * 3) put("pine", x, z);
      else if (z < -2.5 + rnd()) put("oak", x, z);
      else put(rnd() < 0.3 ? "cypress" : "olive", x, z);
    } else if (rnd() < 0.05) put(z < -5 ? "oak" : "olive", x, z);
  }
  // Palms along the Nile and at a few oases
  for (const [x, z] of riverPoints.filter((p) => p[1] > 4))
    range(4).forEach(() =>
      put("palm", x + between(-0.4, 0.4), z + between(-0.2, 0.2)),
    );
  for (const [x, z] of [
    [3.6, 6.6],
    [-3.4, 6.9],
    [5.8, 6.1],
    [0.6, 7.4],
  ])
    range(9).forEach(() =>
      put("palm", x + between(-0.35, 0.35), z + between(-0.3, 0.3)),
    );

  const up = new Vector3(0, 1, 0);
  return Object.entries(spots).map(([kind, list]) => ({
    kind,
    ...assemble(TREE_SHAPES[kind](), 0.008),
    matrices: list.map(([x, z, s]) =>
      new Matrix4().compose(
        new Vector3(x, LAND_TOP, z),
        new Quaternion().setFromAxisAngle(up, rnd() * 6),
        new Vector3(s, s, s),
      ),
    ),
  }));
}

// ── Villages, fields and ruins ───────────────────────────────────────────────
const VILLAGES = [
  [16.6, -8.3],
  [15.6, -9.6],
  [9.9, -8.6],
  [13, -8.7],
  [12.2, -10],
  [6, -11.9],
  [1.3, -9.4],
  [-10.9, 0.3],
  [-8.3, 0.1],
  [-6.7, -3.4],
  [-3.6, -3.4],
  [-6.6, -6.3],
  [-1.2, -8.3],
  [3.2, -5.4],
  [5.7, -3.3],
  [7.9, -1.4],
  [6.3, -6.8],
  [11.8, -1.2],
  [13.4, -1.3],
  [-7.2, 4.6],
  [-0.2, 6.2],
  [6.6, 5.3],
  [10.6, 5.5],
  [7.4, 3.8],
  [-3.2, -1.4],
  [8.3, 6],
  [12.8, 1.7],
];
function buildVillages() {
  const parts = [];
  for (const [vx, vz] of VILLAGES) {
    const dry = vz > 3.4;
    range(7).forEach(() => {
      const x = vx + between(-0.32, 0.32);
      const z = vz + between(-0.26, 0.26);
      if (!open(x, z, 0.02) || rnd() < 0.1) return;
      const w = between(0.075, 0.11);
      const h = between(0.06, 0.1);
      const turn = rnd() < 0.5 ? 0 : Math.PI / 2;
      const house = [box(w, h, w * 1.35, dry ? C.beach : C.marble)];
      if (dry) house.push(box(w * 0.5, 0.03, w * 0.5, C.beach, 0, h));
      else house.push(gable(w * 1.2, w * 0.5, w * 1.5, C.pompeii, 0, h));
      parts.push(house.map((g) => g.rotateY(turn).translate(x, LAND_TOP, z)));
    });
    // striped plots beside the houses
    range(2).forEach((k) => {
      const x = vx + (k ? 0.62 : -0.6);
      const z = vz + between(-0.3, 0.3);
      if (!open(x, z, 0.2)) return;
      const tones = dry
        ? [C.oak, C.scrub]
        : k
          ? ["#c9a84f", "#b39143"]
          : [C.grass, C.oak];
      parts.push(
        range(6).map((i) =>
          box(0.36, 0.012, 0.045, tones[i % 2], 0, 0, (i - 2.5) * 0.05)
            .rotateY(0.3 * k)
            .translate(x, LAND_TOP, z),
        ),
      );
    });
  }
  // Pyramids by the Nile
  for (const [x, z, s] of [
    [8.2, 5.4, 0.62],
    [7.7, 5.9, 0.46],
    [8.5, 6.1, 0.34],
  ])
    parts.push(
      drum(0, 0.7 * s, 0.62 * s, C.beach, 0, 0, 0, 4)
        .rotateY(Math.PI / 4)
        .translate(x, LAND_TOP, z),
    );
  return assemble(parts, 0.007);
}

// ── Rivers: flat ribbons, with a wider ink ribbon underneath for the banks ───
function ribbon(pts, width, y) {
  const curve = curveOf(pts);
  const n = 90;
  const pos = [];
  const mid = (i) => {
    const p = curve.getPointAt(i / n);
    return [p.x, p.z];
  };
  const side = (i, s) => {
    const t = i / n;
    const p = curve.getPointAt(t);
    const d = curve.getTangentAt(t);
    const w = width * (1 - t * 0.6) * s;
    return [p.x - d.z * w, y, p.z + d.x * w];
  };
  for (let i = 0; i < n; i++) {
    if (coast(...mid(i)) < 0.05 || coast(...mid(i + 1)) < 0.05) continue; // stop at the cliff
    const [a, b, c, d] = [
      side(i, 0.5),
      side(i, -0.5),
      side(i + 1, 0.5),
      side(i + 1, -0.5),
    ];
    pos.push(...a, ...c, ...b, ...b, ...c, ...d);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

export function buildTerrain() {
  seed = 7;
  const mountains = buildMountains();
  return {
    mountains,
    trees: buildTrees(mountains.peaks),
    villages: buildVillages(),
    rivers: mergeGeometries(
      RIVERS.map((r) => ribbon(r.pts, r.w, LAND_TOP + 0.008)),
    ),
    banks: mergeGeometries(
      RIVERS.map((r) => ribbon(r.pts, r.w + 0.045, LAND_TOP + 0.004)),
    ),
  };
}

export const buildBoat = () =>
  assemble(
    [
      drum(0.07, 0.04, 0.05, "#7d5a3a", 0, 0, 0, 8).scale(1.9, 1, 1),
      drum(0.006, 0.008, 0.24, "#6b4a2e", 0, 0.04, 0, 5),
      box(0.012, 0.14, 0.15, C.marble, 0.015, 0.11),
    ],
    0.007,
  );

// ── Clouds: heaped, ink-lined puffs with pen curls, like an engraved sky ──────
// Only ever seen from the front, so each puff is half a ball with a disc behind
// it for the outline. [x, y, radius, depth]
const HEAPS = [
  [
    [0, 0.06, 0.46, 0],
    [0.5, -0.04, 0.36, 0.2],
    [-0.52, -0.02, 0.38, 0.15],
    [0.95, -0.2, 0.24, 0.35],
    [-0.98, -0.2, 0.25, 0.4],
    [0.24, 0.32, 0.3, -0.2],
    [-0.24, 0.26, 0.29, -0.15],
    [0.08, -0.2, 0.3, 0.5],
  ],
  [
    [0.42, 0.12, 0.45, 0],
    [-0.08, 0.02, 0.38, 0.2],
    [-0.52, -0.1, 0.33, 0.1],
    [0.94, -0.08, 0.32, 0.25],
    [-0.95, -0.24, 0.21, 0.35],
    [1.34, -0.24, 0.2, 0.4],
    [0.3, -0.2, 0.28, 0.5],
  ],
  [
    [-0.1, 0.1, 0.42, 0],
    [0.42, 0, 0.34, 0.15],
    [-0.58, 0.02, 0.36, 0.1],
    [-1, -0.18, 0.25, 0.3],
    [0.86, -0.2, 0.23, 0.35],
    [-0.32, 0.36, 0.26, -0.2],
    [-0.26, -0.2, 0.28, 0.5],
  ],
  [
    [0, 0, 0.36, 0],
    [0.42, -0.08, 0.29, 0.2],
    [-0.42, -0.06, 0.31, 0.15],
    [0.76, -0.2, 0.19, 0.3],
    [-0.78, -0.2, 0.2, 0.35],
    [0.12, 0.24, 0.25, -0.2],
    [-0.06, -0.18, 0.24, 0.45],
  ],
];

function cloud(heap) {
  const bodies = [];
  const rims = [];
  const pen = [];
  const puff = (x, y, r, z, detail) => {
    bodies.push(
      new SphereGeometry(r, detail, detail, 0, Math.PI)
        .scale(1, 0.92, 0.5)
        .translate(x, y, z),
    );
    rims.push(
      new CircleGeometry(r + 0.022, detail * 2)
        .scale(1, 0.92, 1)
        .translate(x, y, z - 0.002),
    );
  };
  // A tapered pen stroke lying on the front of one puff.
  const stroke = (cx, cy, r, z, path, width) => {
    const n = path.length - 1;
    const pts = path.map(([a, k]) => {
      const x = Math.cos(a) * k;
      const y = Math.sin(a) * k;
      return [
        cx + x * r,
        cy + y * r * 0.92,
        z + 0.5 * r * Math.sqrt(1 - k * k) + 0.012,
      ];
    });
    const edge = (i, s) => {
      const p = pts[i];
      const q = pts[Math.min(n, i + 1)];
      const o = pts[Math.max(0, i - 1)];
      const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
      const w = width * Math.sin((Math.PI * (i + 0.15)) / (n + 0.3)) * s;
      return [
        p[0] - ((q[1] - o[1]) / d) * w,
        p[1] + ((q[0] - o[0]) / d) * w,
        p[2],
      ];
    };
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [
        edge(i, 1),
        edge(i, -1),
        edge(i + 1, 1),
        edge(i + 1, -1),
      ];
      pen.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  };
  for (const [x, y, r, z] of heap) {
    puff(x, y, r, z, 18);
    // small lumps around the crown
    const lumps = r > 0.27 ? 5 : 3;
    range(lumps).forEach((i) => {
      const a = Math.PI * (0.06 + (0.88 * (i + between(0.2, 0.8))) / lumps);
      const lr = r * between(0.3, 0.46);
      puff(
        x + Math.cos(a) * r * 0.8,
        y + Math.sin(a) * r * 0.74,
        lr,
        z - 0.03,
        10,
      );
    });
    // a curl winding into the puff, then a couple of short echo lines
    const side = x < 0 ? -1 : 1;
    const turn = (a) => (side > 0 ? a : Math.PI - a);
    if (r > 0.22)
      stroke(
        x,
        y,
        r,
        z,
        range(23).map((i) => [
          turn(2.5 - (i / 22) * 5.4),
          0.74 - 0.5 * (i / 22),
        ]),
        0.014,
      );
    stroke(
      x,
      y,
      r,
      z,
      range(9).map((i) => [turn(0.1 + (i / 8) * 1.1), 0.88]),
      0.011,
    );
    stroke(
      x,
      y,
      r,
      z,
      range(7).map((i) => [turn(1.75 + (i / 6) * 0.6), 0.87]),
      0.01,
    );
  }
  const strokes = new BufferGeometry();
  strokes.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(pen), 3),
  );
  return { body: mergeGeometries(bodies), rim: mergeGeometries(rims), strokes };
}

export const buildClouds = () => {
  seed = 21;
  return HEAPS.map(cloud);
};

// ── Sea charts: a compass rose ───────────────────────────────────────────────
export function buildCompass() {
  const pos = [];
  const col = [];
  const light = new Color(C.foam).toArray();
  const dark = new Color(C.deep).toArray();
  const tri = (a, b, c, t) => {
    for (const [x, z] of [a, b, c]) pos.push(x, 0, z);
    col.push(...t, ...t, ...t);
  };
  const dir = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
  for (const [offset, reach] of [
    [Math.PI / 4, 0.62],
    [0, 1],
  ])
    range(4).forEach((i) => {
      const a = offset + (i * Math.PI) / 2;
      tri([0, 0], dir(a, reach), dir(a - Math.PI / 4, 0.2), light);
      tri([0, 0], dir(a + Math.PI / 4, 0.2), dir(a, reach), dark);
    });
  range(64).forEach((i) => {
    const [a, b] = [i, i + 1].map((k) => (k / 64) * Math.PI * 2);
    for (const [r, w] of [
      [0.74, 0.022],
      [0.82, 0.01],
    ]) {
      tri(dir(a, r), dir(b, r), dir(a, r + w), light);
      tri(dir(b, r), dir(b, r + w), dir(a, r + w), light);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return g;
}
