import { BoxGeometry, Color, Path, Shape } from "three";
import { GREEK } from "./greek";
import { C } from "./palette";
import {
  arcade,
  assemble,
  ball,
  band,
  box,
  column,
  drum,
  facets,
  gable,
  halfRing,
  lathe,
  paint,
  plain,
  range,
  ring,
  slab,
} from "./parts";

const TAU = Math.PI * 2;

// Every building stands on a thick turned base, like a piece on a war table, so
// it can hang over a coast and still look solid. PLAZA is the height of its top.
const PLAZA = 0.23;
const plaza = (r) => [
  drum(r * 1.01, r * 1.05, 0.06, C.stone, 0, 0, 0, 48),
  drum(r * 0.97, r * 0.97, 0.09, C.marbleDim, 0, 0.06, 0, 48),
  drum(r * 1.01, r * 1.01, 0.06, C.stone, 0, 0.15, 0, 48),
  plain(drum(r * 0.94, r * 0.94, 0.02, C.marbleDim, 0, 0.21, 0, 48)),
];

const steps = (w, d, n, h, y) =>
  range(n).map((i) =>
    box(
      w - i * 0.09,
      h,
      d - i * 0.09,
      i % 2 ? C.marble : C.marbleDim,
      0,
      y + i * h,
      0,
    ),
  );

const peristyle = (w, d, front, side, h, r, y) => [
  range(front).map((i) => {
    const x = -w / 2 + (w * i) / (front - 1);
    return [
      column(h, r, C.marble, x, y, d / 2),
      column(h, r, C.marble, x, y, -d / 2),
    ];
  }),
  range(side - 2).map((i) => {
    const z = -d / 2 + (d * (i + 1)) / (side - 1);
    return [
      column(h, r, C.marble, -w / 2, y, z),
      column(h, r, C.marble, w / 2, y, z),
    ];
  }),
];

const wheel = (r, x, y, z) => [
  ring(r, r * 0.13, C.bronze, x, y, z),
  ring(r * 0.45, r * 0.09, C.bronze, x, y, z),
  range(4).map((i) =>
    box(r * 0.13, r * 2.8, r * 0.13, C.bronze, 0, -r * 1.4)
      .rotateZ((i * Math.PI) / 4)
      .translate(x, y, z),
  ),
  ball(r * 0.22, C.bronze, x, y, z),
];

const roof = (w, d, h, y) => [
  box(w, 0.05, d, C.marble, 0, y),
  box(w * 0.96, 0.05, d * 0.97, C.marbleDim, 0, y + 0.05),
  box(w * 1.03, 0.025, d * 1.02, C.marble, 0, y + 0.1),
  gable(w * 1.06, h, d * 0.99, C.pompeii, 0, y + 0.125),
  gable(w * 0.88, h * 0.8, d * 1.01, C.marble, 0, y + 0.135),
  // tile ribs down both slopes
  range(9).map((i) =>
    gable(
      w * 1.075,
      h * 1.03,
      0.014,
      "#8c3b2e",
      0,
      y + 0.125,
      d * (-0.44 + i * 0.11),
    ),
  ),
];

// Goose Nest Deploy: the capital, with a ship's wheel (Helm) on the front.
function capital() {
  const y = PLAZA + 0.2;
  return [
    plaza(1.18),
    steps(1.36, 1.72, 4, 0.05, PLAZA),
    box(0.7, 0.56, 1.05, C.stone, 0, y),
    box(0.2, 0.4, 0.02, C.dark, 0, y, 0.53),
    peristyle(0.98, 1.36, 8, 11, 0.58, 0.034, y),
    roof(1.12, 1.5, 0.3, y + 0.58),
    wheel(0.19, 0, y + 1.0, 0.86),
    // corner braziers
    [-1, 1].map((s) => [
      drum(0.05, 0.035, 0.13, C.bronze, s * 0.72, PLAZA, 0.62, 8),
      ball(0.045, C.glow, s * 0.72, PLAZA + 0.16, 0.62, [1, 1.4, 1], 8),
    ]),
  ];
}

const pawn = (x, z, color) =>
  lathe(
    [
      [0, 0],
      [0.05, 0],
      [0.05, 0.02],
      [0.022, 0.05],
      [0.018, 0.1],
      [0.034, 0.115],
      [0.03, 0.15],
      [0, 0.17],
    ],
    color,
    x,
    PLAZA,
    z,
    10,
  );
const king = (y) => [
  lathe(
    [
      [0, 0],
      [0.18, 0],
      [0.18, 0.05],
      [0.15, 0.07],
      [0.15, 0.1],
      [0.085, 0.16],
      [0.055, 0.42],
      [0.11, 0.45],
      [0.11, 0.475],
      [0.065, 0.5],
      [0.12, 0.68],
      [0.09, 0.7],
      [0, 0.73],
    ],
    C.marble,
    0,
    y,
  ),
  box(0.03, 0.13, 0.03, C.bronze, 0, y + 0.715),
  box(0.095, 0.03, 0.03, C.bronze, 0, y + 0.765),
];

// Chess: a temple with a board for a roof, a king on it and pawns at the door.
function chess() {
  const n = 8;
  const cell = 0.128;
  const y = PLAZA + 0.15;
  const top = y + 0.52;
  return [
    plaza(0.92),
    steps(1.16, 1.16, 3, 0.05, PLAZA),
    box(0.62, 0.5, 0.62, C.stone, 0, y),
    box(0.2, 0.36, 0.02, C.dark, 0, y, 0.32),
    peristyle(0.88, 0.88, 7, 7, 0.52, 0.034, y),
    box(1.02, 0.05, 1.02, C.marble, 0, top),
    box(0.98, 0.05, 0.98, C.marbleDim, 0, top + 0.05),
    box(1.12, 0.04, 1.12, C.marble, 0, top + 0.1),
    range(n * n).map((i) => {
      const cx = i % n;
      const cz = Math.floor(i / n);
      return box(
        cell,
        0.03,
        cell,
        (cx + cz) % 2 ? C.pompeii : C.marble,
        (cx - 3.5) * cell,
        top + 0.14,
        (cz - 3.5) * cell,
      );
    }),
    king(top + 0.17),
    [-0.45, -0.15, 0.15, 0.45].map((x) => pawn(x, 0.71, C.pompeii)),
  ];
}

// Fantasy football: an arena around a gridiron, two bays for each of the 12 teams.
function arena() {
  const bays = 24;
  const wide = (r) => 2 * r * Math.tan(Math.PI / bays);
  const round = (fn) =>
    range(bays).map((i) =>
      [fn(i)].flat().map((g) => g.rotateY((i / bays) * TAU)),
    );
  const tier = (r, h, y) =>
    round(() => [
      plain(
        arcade(
          wide(r) + 0.004,
          h,
          0.07,
          [[0, wide(r) * 0.56, h * 0.78]],
          C.marble,
          0,
          y,
          r,
        ),
      ),
      box(wide(r) * 0.8, h * 0.9, 0.02, C.dark, 0, y, r - 0.06),
    ]);
  const cornice = (r, y, color, h = 0.03) =>
    band(r - 0.055, r + 0.055, h, color, y, bays);
  const y = PLAZA;
  const post = (z) => [
    box(0.016, 0.1, 0.016, C.bronze, 0, y + 0.05, z),
    box(0.14, 0.016, 0.016, C.bronze, 0, y + 0.14, z),
    [-0.065, 0.065].map((x) =>
      box(0.016, 0.14, 0.016, C.bronze, x, y + 0.15, z),
    ),
  ];
  return [
    plaza(1.08),
    tier(0.86, 0.24, y),
    cornice(0.86, y + 0.24, C.pompeii),
    tier(0.85, 0.22, y + 0.27),
    cornice(0.85, y + 0.49, C.pompeii),
    tier(0.84, 0.19, y + 0.52),
    cornice(0.84, y + 0.71, C.marble, 0.04),
    // seating
    range(4).map((k) =>
      band(
        0.69 - k * 0.07,
        0.77 - k * 0.07,
        0.4 - k * 0.1,
        k % 2 ? C.marble : C.marbleDim,
        y,
        bays,
      ),
    ),
    box(0.46, 0.04, 0.8, C.grass, 0, y),
    range(9).map((i) => box(0.46, 0.043, 0.01, C.marble, 0, y, (i - 4) * 0.08)),
    post(0.38),
    post(-0.38),
  ];
}

// IBM GitOps: a war galley, eight oars a side for the eight Helm charts.
function galley() {
  // Hull, rail and deck are cut to the same plan and rise together at the ends.
  const cut = (length, h, beam, y, color, taper = 0) => {
    const g = new BoxGeometry(2, h, beam, 32, 3, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = p.getX(i);
      const low = (0.5 - p.getY(i) / h) * taper;
      p.setXYZ(
        i,
        t * length * (1 - low * 0.06),
        p.getY(i) + h / 2 + y + 0.2 * Math.abs(t * length) ** 4,
        p.getZ(i) * Math.max(0.06, 1 - Math.abs(t) ** 3.2) * (1 - low * 0.45),
      );
    }
    g.computeVertexNormals();
    return paint(g, color);
  };
  const mast = 0.95;
  const sail = new BoxGeometry(0.03, 0.56, 0.84, 1, 8, 7);
  const s = sail.attributes.position;
  for (let i = 0; i < s.count; i++)
    s.setX(
      i,
      s.getX(i) +
        0.13 *
          Math.cos((s.getY(i) / 0.56) * Math.PI) *
          Math.cos((s.getZ(i) / 0.84) * Math.PI),
    );
  sail.computeVertexNormals();
  // Red stripes painted straight onto the billowing cloth.
  const cloth = paint(sail.translate(0.07, 0.64, 0), C.marble);
  const red = new Color(C.pompeii);
  const { position: cp, color: cc } = cloth.attributes;
  for (let i = 0; i < cp.count; i += 3) {
    const mid = (cp.getZ(i) + cp.getZ(i + 1) + cp.getZ(i + 2)) / 3;
    if (Math.floor((mid / 0.84 + 0.5) * 7) % 2)
      for (let k = i; k < i + 3; k++) cc.setXYZ(k, red.r, red.g, red.b);
  }
  return [
    cut(1, 0.24, 0.42, 0, "#7d5a3a", 1),
    cut(1.015, 0.05, 0.46, 0.2, C.pompeii),
    cut(0.93, 0.02, 0.35, 0.24, "#b58d5c"),
    range(8).map((i) =>
      [-1, 1].map((side) =>
        box(0.018, 0.018, 0.42, "#d2b481", 0, 0, 0)
          .rotateX(side * 0.38)
          .translate(-0.63 + i * 0.18, 0.13, side * 0.38),
      ),
    ),
    drum(0.016, 0.024, mast, "#6b4a2e", 0.05, 0.2, 0, 8),
    box(0.03, 0.03, 0.92, "#6b4a2e", 0.05, 0.92),
    cloth,
    // ram, stern cabin and wheel
    drum(0.012, 0.055, 0.42, C.bronze, 0, 0, 0, 8)
      .rotateZ(-Math.PI / 2)
      .translate(0.84, 0.2, 0),
    box(0.26, 0.16, 0.24, C.marbleDim, -0.7, 0.26),
    gable(0.24, 0.09, 0.3, C.pompeii, 0, 0, 0)
      .rotateY(Math.PI / 2)
      .translate(-0.7, 0.42, 0),
    wheel(0.075, -0.47, 0.37, 0),
    ball(0.05, C.bronze, -1.0, 0.47, 0),
  ];
}

// Homelab: a lighthouse with server racks in its base and a goose on top.
function lighthouse() {
  const y = PLAZA;
  const g = y + 1.62;
  const rack = (rot) =>
    range(4).map((r) => [
      box(0.34, 0.05, 0.02, C.dark, 0, y + 0.16 + r * 0.085, 0.31).rotateY(rot),
      range(3).map((k) =>
        box(
          0.018,
          0.018,
          0.02,
          k === r % 3 ? C.glow : "#7fb069",
          0.05 + k * 0.04,
          y + 0.176 + r * 0.085,
          0.317,
        ).rotateY(rot),
      ),
    ]);
  return [
    plaza(0.66),
    box(0.8, 0.08, 0.8, C.marbleDim, 0, y),
    box(0.6, 0.5, 0.6, C.marble, 0, y + 0.08),
    rack(0),
    rack(Math.PI / 2),
    box(0.68, 0.05, 0.68, C.marbleDim, 0, y + 0.58),
    drum(0.2, 0.25, 0.46, C.marble, 0, y + 0.63, 0, 8),
    drum(0.255, 0.255, 0.04, C.pompeii, 0, y + 1.09, 0, 8),
    range(6).map((i) => {
      const a = (i / 6) * TAU;
      return drum(
        0.018,
        0.018,
        0.2,
        C.marble,
        Math.cos(a) * 0.16,
        y + 1.13,
        Math.sin(a) * 0.16,
        6,
      );
    }),
    ball(0.085, C.glow, 0, y + 1.22, 0, [1, 1.25, 1]),
    drum(0.21, 0.21, 0.03, C.marble, 0, y + 1.33),
    drum(0.08, 0.21, 0.12, C.pompeii, 0, y + 1.36),
    // goose, looking out to sea
    ball(0.15, C.marble, 0, g, 0, [1.35, 0.85, 0.85]),
    drum(0.0, 0.07, 0.15, C.marbleDim, 0, 0, 0, 7)
      .rotateZ(1.2)
      .translate(-0.16, g + 0.02, 0),
    drum(0.032, 0.05, 0.24, C.dark, 0.14, g + 0.05, 0, 10),
    ball(0.058, C.dark, 0.16, g + 0.31, 0),
    drum(0.006, 0.032, 0.1, "#d98032", 0, 0, 0, 7)
      .rotateZ(-Math.PI / 2)
      .translate(0.2, g + 0.3, 0),
    ball(0.035, C.marble, 0.15, g + 0.285, 0.035),
  ];
}

// Polished obsidian: a six-sided point. Each face is as bright as it is square to
// the viewer, stepping from near black to glare.
const GLARE = ["#17121f", "#2a2139", "#443566", "#6f5ba3", "#ece3ff"];
const crystal = (r, h, x, y, z, lean = 0) => {
  const at = (i, k, level) => {
    const a = (i / 6) * TAU + 0.35;
    return [Math.cos(a) * r * k, level, Math.sin(a) * r * k];
  };
  const mid = h * 0.62;
  const tri = [];
  const hue = [];
  range(6).forEach((i) => {
    const [a, b] = [at(i, 0.72, 0), at(i + 1, 0.72, 0)];
    const [c, d] = [at(i, 1, mid), at(i + 1, 1, mid)];
    const turn = ((i + 0.5) / 6) * TAU + 0.35;
    // the light sits a little left of the camera
    const lit = (Math.cos(turn - GLINT) + 1) / 2;
    const step = Math.min(3, Math.floor(lit * 4));
    tri.push(a, c, b, b, c, d, c, [0, h, 0], d);
    // the lower half of each face splits into a bright and a dim triangle
    hue.push(GLARE[step], GLARE[Math.max(0, step - 1)], GLARE[step + 1]);
  });
  return facets(tri, hue).rotateZ(lean).translate(x, y, z);
};
const GLINT = Math.PI / 4 + 0.5;

// obsidian-notes: a round oracle temple around a shard of obsidian.
function oracle() {
  const y = PLAZA + 0.12;
  const h = 0.52;
  return [
    plaza(0.74),
    range(3).map((i) =>
      drum(
        0.64 - i * 0.05,
        0.64 - i * 0.05,
        0.04,
        i % 2 ? C.marble : C.marbleDim,
        0,
        PLAZA + i * 0.04,
        0,
        32,
      ),
    ),
    drum(0.26, 0.26, h, C.stone, 0, y, 0, 24),
    range(12).map((i) => {
      const a = ((i + 0.5) / 12) * TAU;
      return column(
        h,
        0.032,
        C.marble,
        Math.cos(a) * 0.45,
        y,
        Math.sin(a) * 0.45,
      );
    }),
    drum(0.52, 0.52, 0.06, C.marble, 0, y + h, 0, 32),
    drum(0.55, 0.55, 0.025, C.marbleDim, 0, y + h + 0.06, 0, 32),
    drum(0.17, 0.54, 0.2, C.pompeii, 0, y + h + 0.085, 0, 32),
    drum(0.18, 0.18, 0.04, C.bronze, 0, y + h + 0.285, 0, 20),
    crystal(0.14, 0.66, 0, y + h + 0.29, 0),
    crystal(0.08, 0.36, 0.14, y + h + 0.28, 0.06, -0.3),
    crystal(0.07, 0.29, -0.12, y + h + 0.28, 0.09, 0.35),
  ];
}

// Lecture notes: a small theatre with an open scroll on stage.
function odeon() {
  const y = PLAZA;
  const rows = 6;
  return [
    plaza(1),
    range(rows).map((i) =>
      halfRing(
        0.3 + i * 0.085,
        0.3 + (i + 1) * 0.085,
        0.07 + i * 0.075,
        i % 2 ? C.marble : C.marbleDim,
        y,
      ),
    ),
    halfRing(0.81, 0.87, 0.62, C.stone, y),
    halfRing(0.79, 0.89, 0.04, C.pompeii, y + 0.62),
    range(9).map((i) => {
      const a = ((i + 1) / 10) * Math.PI;
      return column(
        0.2,
        0.022,
        C.marble,
        Math.cos(a) * 0.72,
        y + 0.43,
        -Math.sin(a) * 0.72,
      );
    }),
    // stage and scroll
    box(1.2, 0.1, 0.36, C.marbleDim, 0, y, 0.3),
    box(1.24, 0.02, 0.4, C.marble, 0, y + 0.1, 0.3),
    box(0.44, 0.36, 0.02, "#f0dfb4", 0, y + 0.18, 0.3),
    [0.15, 0.53].map((h) => [
      drum(0.035, 0.035, 0.5, "#e2cb95", 0, -0.25, 0, 12)
        .rotateZ(Math.PI / 2)
        .translate(0, y + h, 0.3),
      [-1, 1].map((s) => ball(0.035, C.bronze, s * 0.27, y + h, 0.3)),
    ]),
    range(5).map((i) =>
      box(
        i === 4 ? 0.18 : 0.32,
        0.014,
        0.01,
        C.ink,
        i === 4 ? -0.07 : 0,
        y + 0.45 - i * 0.055,
        0.314,
      ),
    ),
  ];
}

// Quote widget: a stoa with the framed quote set up in front.
function stoa() {
  const y = PLAZA + 0.08;
  return [
    plaza(0.92),
    box(1.4, 0.04, 0.74, C.marbleDim, 0, PLAZA, -0.12),
    box(1.32, 0.04, 0.66, C.marble, 0, PLAZA + 0.04, -0.12),
    box(1.2, 0.48, 0.05, C.stone, 0, y, -0.38),
    range(9).map((i) =>
      column(0.48, 0.03, C.marble, -0.58 + i * 0.145, y, 0.12),
    ),
    range(3).map((i) => [
      column(0.48, 0.03, C.marble, -0.58, y, -0.24 + i * 0.12),
      column(0.48, 0.03, C.marble, 0.58, y, -0.24 + i * 0.12),
    ]),
    box(1.32, 0.07, 0.64, C.marble, 0, y + 0.48, -0.12),
    gable(0.7, 0.2, 1.38, C.pompeii)
      .rotateY(Math.PI / 2)
      .translate(0, y + 0.55, -0.12),
    range(9).map((i) =>
      gable(0.715, 0.207, 0.014, "#8c3b2e")
        .rotateY(Math.PI / 2)
        .translate(-0.6 + i * 0.15, y + 0.55, -0.12),
    ),
    // the widget itself
    box(0.56, 0.05, 0.12, C.marbleDim, 0, PLAZA, 0.5),
    box(0.54, 0.3, 0.04, C.bronze, 0, PLAZA + 0.05, 0.5),
    box(0.47, 0.23, 0.045, C.ink, 0, PLAZA + 0.085, 0.5),
    [
      [0.36, 0.24],
      [0.3, 0.2],
      [0.18, 0.13],
    ].map(([w, h], i) =>
      box(
        w,
        0.018,
        0.05,
        i === 2 ? C.bronze : C.marble,
        (w - 0.36) / 2,
        PLAZA + h,
        0.5,
      ),
    ),
  ];
}

// The portfolio site: a triumphal arch with a shell prompt for an inscription.
function arch() {
  const y = PLAZA;
  const f = 0.235;
  return [
    plaza(0.82),
    box(1.26, 0.06, 0.7, C.marbleDim, 0, y),
    arcade(
      1.1,
      0.72,
      0.42,
      [
        [-0.37, 0.18, 0.4],
        [0, 0.3, 0.58],
        [0.37, 0.18, 0.4],
      ],
      C.marble,
      0,
      y + 0.06,
    ),
    [-0.5, -0.235, 0.235, 0.5].map((x) => [
      column(0.64, 0.03, C.marbleDim, x, y + 0.06, f + 0.02),
      box(0.09, 0.08, 0.09, C.marble, x, y + 0.695, f + 0.02),
    ]),
    box(1.22, 0.05, 0.66, C.marbleDim, 0, y + 0.77),
    box(1.08, 0.27, 0.42, C.marble, 0, y + 0.82),
    box(0.66, 0.19, 0.02, C.dark, 0, y + 0.86, 0.215),
    // >_
    [1, -1].map((s) =>
      box(0.09, 0.022, 0.02, C.glow)
        .rotateZ(s * -0.6)
        .translate(-0.18, y + 0.955 + s * 0.022, 0.232),
    ),
    box(0.1, 0.022, 0.02, C.glow, -0.05, y + 0.895, 0.232),
    box(1.18, 0.05, 0.5, C.pompeii, 0, y + 1.09),
    // bronze laurel ring on the attic
    ring(0.12, 0.022, C.bronze, 0, y + 1.29, 0),
    box(0.2, 0.03, 0.12, C.bronze, 0, y + 1.14),
  ];
}

// Chapter-house letters: a colour on a gold border on a dark edge, as if stitched
// on in layers. `plain` skips the usual outline, which is too coarse for them.
function letters(em, fill, border) {
  const gap = 0.16;
  const total = GREEK.reduce((w, [n]) => w + n + gap, -gap);
  let left = -total / 2;
  return GREEK.flatMap(([width, ...layers]) => {
    const x = left;
    left += width + gap;
    const trace = (path, pts) => {
      pts.forEach(([a, b], i) =>
        path[i ? "lineTo" : "moveTo"]((a + x) * em, b * em),
      );
      path.closePath();
      return path;
    };
    return layers.map(([outline, ...holes], i) => {
      const shape = trace(new Shape(), outline);
      shape.holes = holes.map((h) => trace(new Path(), h));
      const color = [C.ink, border, fill][i];
      return plain(slab(shape, 0.012, color, 0, 0, i * 0.012));
    });
  });
}

// IBM: a guildhall lettered like a fraternity house, with a beacon tower per
// cluster.
function guild() {
  const y = PLAZA + 0.15;
  const tower = (x, z, h) => [
    box(0.32, h, 0.32, C.marble, x, y, z),
    box(0.38, 0.05, 0.38, C.marbleDim, x, y + h, z),
    [-1, 1].map((a) =>
      [-1, 1].map((b) =>
        box(
          0.05,
          0.14,
          0.05,
          C.marble,
          x + a * 0.12,
          y + h + 0.05,
          z + b * 0.12,
        ),
      ),
    ),
    ball(0.065, C.glow, x, y + h + 0.13, z, [1, 1.3, 1], 10),
    drum(0, 0.28, 0.2, C.pompeii, 0, 0, 0, 4)
      .rotateY(Math.PI / 4)
      .translate(x, y + h + 0.19, z),
  ];
  const banner = (x, z, top) => [
    box(0.26, 0.025, 0.03, C.bronze, x, top, z),
    range(8).map((i) =>
      box(0.21, 0.03, 0.012, C.banner, x, top - 0.05 - i * 0.048, z),
    ),
  ];
  const bays = [-0.42, -0.14, 0.14, 0.42].map((c) => [c, 0.18, 0.36]);
  return [
    plaza(1.22),
    steps(1.86, 1.36, 3, 0.05, PLAZA),
    arcade(1.16, 0.5, 0.06, bays, C.marble, 0, y, 0.42),
    box(1.12, 0.48, 0.02, C.dark, 0, y, 0.34),
    box(1.5, 0.5, 0.74, C.stone, 0, y, -0.08),
    box(1.62, 0.05, 1.06, C.marbleDim, 0, y + 0.5, -0.02),
    box(1.2, 0.26, 0.6, C.marble, 0, y + 0.55, -0.08),
    range(6).map((i) =>
      box(0.09, 0.13, 0.02, C.dark, -0.45 + i * 0.18, y + 0.61, 0.215),
    ),
    gable(0.76, 0.26, 1.3, C.pompeii)
      .rotateY(Math.PI / 2)
      .translate(0, y + 0.81, -0.08),
    range(8).map((i) =>
      gable(0.775, 0.267, 0.014, "#8c3b2e")
        .rotateY(Math.PI / 2)
        .translate(-0.56 + i * 0.16, y + 0.81, -0.08),
    ),
    // the sign over the door
    box(1.14, 0.66, 0.05, C.marble, 0, y + 0.56, 0.44),
    box(1.2, 0.03, 0.08, C.bronze, 0, y + 1.22, 0.46),
    letters(0.52, "#23508f", "#e0b45c").map((g) =>
      g.translate(-0.04, y + 0.755, 0.475),
    ),
    tower(-0.76, 0.36, 0.98),
    tower(0.76, 0.36, 0.98),
    tower(0, -0.52, 1.3),
    banner(-0.76, 0.535, y + 0.86),
    banner(0.76, 0.535, y + 0.86),
  ];
}

// Brock's badger, sitting up on a plinth in a red scarf.
const badger = () => {
  const fur = "#8b8c8c";
  const white = C.snow;
  const y = 0.16;
  return [
    box(0.42, 0.05, 0.38, C.marbleDim),
    box(0.36, 0.11, 0.32, C.marble, 0, 0.05),
    ball(0.17, fur, 0, y + 0.15, -0.03, [1.1, 1.1, 1], 16),
    ball(0.075, C.dark, 0, y + 0.13, 0.105, [0.95, 1.35, 0.6], 12),
    [-1, 1].map((s) => [
      ball(0.05, C.dark, s * 0.1, y + 0.035, 0.13, [0.9, 0.7, 1.5], 9),
      ball(0.042, C.dark, s * 0.15, y + 0.13, 0.09, [0.8, 1.6, 0.9], 9),
      // small ears, white at the tip
      ball(0.026, C.dark, s * 0.092, y + 0.465, -0.03, [1, 1, 0.7], 8),
      ball(0.013, white, s * 0.096, y + 0.485, -0.02, [1, 1, 0.7], 6),
      // the badger's stripes: from beside the nose, through the eye, to the ear
      ball(0.13, C.dark, s * 0.048, y + 0.4, 0.035, [0.21, 0.72, 1.06], 12),
      ball(0.01, white, s * 0.056, y + 0.425, 0.16, [1, 1, 0.6], 6),
    ]),
    drum(0.105, 0.13, 0.05, C.pompeii, 0, y + 0.265, 0, 14),
    box(0.06, 0.13, 0.025, C.pompeii, 0.06, y + 0.155, 0.15),
    ball(0.115, white, 0, y + 0.385, 0, [1.02, 0.86, 1.05], 16),
    // long snout
    ball(0.058, white, 0, y + 0.35, 0.15, [0.8, 0.72, 1.5], 11),
    ball(0.024, C.dark, 0, y + 0.365, 0.235, [1.1, 0.85, 0.8], 8),
  ];
};

// Brock: a domed academy wearing a mortarboard, with an open book and the
// university's badger out front.
function academy() {
  const y = PLAZA + 0.1;
  const top = y + 0.62;
  return [
    plaza(1.22),
    drum(0.72, 0.74, 0.1, C.marbleDim, 0, PLAZA, -0.2, 36),
    drum(0.6, 0.6, 0.62, C.marble, 0, y, -0.2, 32),
    range(12).map((i) =>
      box(0.1, 0.2, 0.02, C.dark, 0, y + 0.3, 0.6)
        .rotateY((i / 12) * TAU + 0.26)
        .translate(0, 0, -0.2),
    ),
    drum(0.65, 0.65, 0.05, C.marbleDim, 0, top, -0.2, 36),
    [0, 1, 2].map((i) =>
      drum(
        0.58 - i * 0.05,
        0.58 - i * 0.05,
        0.035,
        i % 2 ? C.marble : C.marbleDim,
        0,
        top + 0.05 + i * 0.035,
        -0.2,
        36,
      ),
    ),
    ball(0.46, C.pompeii, 0, top + 0.13, -0.2, [1, 0.78, 1], 28),
    // porch
    box(1.02, 0.1, 0.56, C.marbleDim, 0, PLAZA, 0.5),
    range(6).map((i) =>
      column(0.52, 0.034, C.marble, -0.42 + i * 0.168, y, 0.68),
    ),
    box(0.3, 0.4, 0.02, C.dark, 0, y, 0.4),
    box(1, 0.08, 0.5, C.marble, 0, y + 0.52, 0.5),
    gable(1.06, 0.24, 0.34, C.pompeii, 0, y + 0.6, 0.62),
    gable(0.86, 0.19, 0.355, C.marble, 0, y + 0.61, 0.62),
    // mortarboard
    drum(0.17, 0.19, 0.12, C.dark, 0, top + 0.46, -0.2, 20),
    box(0.6, 0.035, 0.6, C.dark, 0, 0, 0)
      .rotateY(0.5)
      .translate(0, top + 0.58, -0.2),
    ball(0.03, C.bronze, 0, top + 0.63, -0.2, [1, 0.6, 1], 8),
    box(0.3, 0.012, 0.02, C.bronze, 0.15, top + 0.62, -0.2),
    box(0.018, 0.2, 0.018, C.bronze, 0.32, top + 0.43, -0.2),
    drum(0.012, 0.03, 0.08, C.bronze, 0.32, top + 0.37, -0.2, 7),
    badger()
      .flat(Infinity)
      .map((g) =>
        g.scale(1.1, 1.1, 1.1).rotateY(0.62).translate(0.93, PLAZA, -0.08),
      ),
    // book on a stand
    box(0.2, 0.16, 0.12, C.stone, 0.78, PLAZA, 0.52),
    [-1, 1].map((s) => [
      box(0.2, 0.025, 0.26, C.banner, s * 0.1, 0, 0)
        .rotateZ(s * 0.18)
        .rotateX(0.45)
        .translate(0.78, PLAZA + 0.2, 0.52),
      box(0.18, 0.03, 0.23, C.snow, s * 0.095, 0.012, 0)
        .rotateZ(s * 0.18)
        .rotateX(0.45)
        .translate(0.78, PLAZA + 0.21, 0.52),
    ]),
  ];
}

const amphora = (x, y, z, s = 1) =>
  lathe(
    [
      [0, 0],
      [0.018, 0],
      [0.05, 0.07],
      [0.045, 0.12],
      [0.018, 0.15],
      [0.026, 0.175],
      [0, 0.175],
    ].map(([a, b]) => [a * s, b * s]),
    "#b5673c",
    x,
    y,
    z,
    10,
  );

// Contact: a harbour with a post station, a sealed letter and a long pier.
// The origin sits on the shoreline; +z is out to sea, and the water is 0.2 down.
function harbour() {
  const q = 0.07; // top of the quay
  const sea = -0.24;
  const store = (x, z, w) => [
    box(w, 0.36, 0.5, C.marble, x, q, z),
    arcade(
      w,
      0.36,
      0.03,
      [
        [-w / 4, w * 0.3, 0.26],
        [w / 4, w * 0.3, 0.26],
      ],
      C.marbleDim,
      x,
      q,
      z + 0.27,
    ),
    box(w * 0.9, 0.3, 0.015, C.dark, x, q, z + 0.255),
    gable(0.62, 0.2, w * 1.1, C.pompeii)
      .rotateY(Math.PI / 2)
      .translate(x, q + 0.36, z),
  ];
  const py = 0.5;
  return [
    // quay wall in two courses, with bollards
    box(4.2, 0.27, 1.5, C.stone, 0, sea, -0.55),
    box(4.26, 0.05, 1.56, C.marbleDim, 0, q - 0.05, -0.55),
    range(14).map((i) =>
      box(0.015, 0.2, 0.01, C.ink, -1.95 + i * 0.3, sea + 0.03, 0.203),
    ),
    range(9).map((i) =>
      drum(0.03, 0.035, 0.08, C.dark, -1.9 + i * 0.475, q, 0.14, 8),
    ),
    // pier
    box(0.4, 0.035, 2.1, "#a57f4e", 0.45, -0.05, 1.2),
    box(1.1, 0.035, 0.36, "#a57f4e", 0.45, -0.05, 2.1),
    range(16).map((i) =>
      box(0.41, 0.038, 0.008, C.trunk, 0.45, -0.05, 0.26 + i * 0.125),
    ),
    range(6).map((i) =>
      [-1, 1].map((s) =>
        drum(
          0.028,
          0.028,
          0.32,
          C.trunk,
          0.45 + s * 0.2,
          sea,
          0.35 + i * 0.36,
          7,
        ),
      ),
    ),
    [-0.08, 0.98].map((x) =>
      drum(0.028, 0.028, 0.34, C.trunk, x, sea, 2.24, 7),
    ),
    // beacon at the end of the pier
    drum(0.09, 0.12, 0.34, C.marble, 0.84, -0.015, 2.1, 10),
    drum(0.12, 0.12, 0.03, C.pompeii, 0.84, 0.325, 2.1, 10),
    ball(0.06, C.glow, 0.84, 0.4, 2.1, [1, 1.35, 1], 10),
    // post station
    steps(0.96, 0.84, 2, 0.04, q).map((g) => g.translate(-1.35, 0, -0.72)),
    box(0.62, 0.42, 0.5, C.stone, -1.35, q + 0.08, -0.82),
    range(4).map((i) =>
      column(0.42, 0.028, C.marble, -1.65 + i * 0.2, q + 0.08, -0.42),
    ),
    box(0.76, 0.06, 0.78, C.marble, -1.35, q + 0.5, -0.72),
    gable(0.82, 0.22, 0.8, C.pompeii, -1.35, q + 0.56, -0.72),
    gable(0.66, 0.17, 0.815, C.marble, -1.35, q + 0.57, -0.72),
    store(0.28, -0.86, 0.62),
    store(1.05, -0.86, 0.7),
    // the letter: envelope, flap and wax seal, with a pigeon waiting on top
    box(0.62, 0.14, 0.28, C.marbleDim, -0.5, q, -0.28),
    box(0.54, 0.05, 0.22, C.marble, -0.5, q + 0.14, -0.28),
    box(0.66, 0.44, 0.06, "#f4e7c6", -0.5, q + 0.19, -0.28),
    [-1, 1].map((s) =>
      box(0.38, 0.012, 0.01, C.road, 0, 0, 0)
        .rotateZ(s * 0.62)
        .translate(-0.5 - s * 0.165, q + py - 0.17, -0.247),
    ),
    gable(0.65, 0.26, 0.02, "#e2cb95", 0, 0, 0)
      .rotateZ(Math.PI)
      .translate(-0.5, q + 0.63, -0.24),
    drum(0.065, 0.065, 0.03, C.pompeii, 0, -0.015, 0, 14)
      .rotateX(Math.PI / 2)
      .translate(-0.5, q + 0.38, -0.225),
    ball(0.07, C.rock, -0.42, q + 0.68, -0.28, [1.35, 0.9, 0.85], 12),
    ball(0.036, C.rockDark, -0.33, q + 0.75, -0.28, [1, 1, 1], 10),
    drum(0, 0.012, 0.035, C.bronze, 0, 0, 0, 5)
      .rotateZ(-Math.PI / 2)
      .translate(-0.3, q + 0.75, -0.28),
    // crane lifting a crate
    box(0.18, 0.05, 0.18, C.trunk, 1.55, q, -0.02),
    drum(0.025, 0.03, 0.62, C.trunk, 1.55, q, -0.02, 7),
    box(0.03, 0.03, 0.74, C.trunk, 0, 0, 0)
      .rotateX(-0.35)
      .translate(1.55, q + 0.62, 0.2),
    box(0.008, 0.36, 0.008, C.ink, 1.55, q + 0.37, 0.52),
    box(0.15, 0.13, 0.15, "#a57f4e", 1.55, q + 0.26, 0.52),
    // cargo
    [
      [0.02, -0.12],
      [0.12, -0.06],
      [0.1, -0.18],
      [1.12, -0.2],
      [1.22, -0.14],
    ].map(([x, z]) => amphora(x, q, z)),
    [
      [0.86, -0.08, 0.13],
      [1.0, 0.0, 0.1],
      [0.88, -0.07, 0.09, 0.13],
    ].map(([x, z, w, up = 0]) => box(w, w, w, "#a57f4e", x, q + up, z)),
  ];
}

// Moored beside the pier.
function merchant() {
  const g = new BoxGeometry(1.1, 0.24, 0.42, 18, 3, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i) / 0.55;
    const low = 0.5 - p.getY(i) / 0.24;
    const width = Math.max(0.08, 1 - Math.abs(t) ** 2.6) * (1 - low * 0.4);
    p.setXYZ(
      i,
      p.getX(i) * (1 - low * 0.12),
      p.getY(i) + 0.12 + 0.14 * Math.abs(t) ** 3,
      p.getZ(i) * width,
    );
  }
  g.computeVertexNormals();
  return [
    paint(g, "#8a6240"),
    box(0.86, 0.03, 0.34, "#b58d5c", 0, 0.2),
    drum(0.014, 0.02, 0.86, C.trunk, 0.05, 0.2, 0, 7),
    // furled sail
    box(0.03, 0.03, 0.8, C.trunk, 0.05, 0.9),
    range(5).map((i) =>
      ball(
        0.055,
        i % 2 ? C.pompeii : C.marble,
        0.05,
        0.86,
        -0.3 + i * 0.15,
        [0.8, 0.8, 1.5],
        8,
      ),
    ),
    box(0.2, 0.12, 0.2, C.marbleDim, -0.32, 0.23),
    box(0.24, 0.03, 0.24, C.pompeii, -0.32, 0.35),
    [
      [0.24, 0.06],
      [0.32, -0.04],
      [0.2, -0.06],
    ].map(([x, z]) => amphora(x, 0.22, z, 0.8)),
  ];
}

// A roadside marker with its number in Roman numerals.
const milestone = (n) => [
  box(0.34, 0.05, 0.22, C.stone),
  box(0.26, 0.4, 0.14, C.marble, 0, 0.05),
  drum(0.13, 0.13, 0.12, C.marble, 0, -0.06, 0, 18)
    .rotateX(Math.PI / 2)
    .translate(0, 0.45, 0),
  range(n).map((i) =>
    box(0.026, 0.19, 0.012, C.pompeii, (i - (n - 1) / 2) * 0.075, 0.2, 0.074),
  ),
  [0.17, 0.4].map((y) =>
    box(0.05 + n * 0.055, 0.02, 0.012, C.pompeii, 0, y, 0.074),
  ),
];

const BUILDERS = {
  capital,
  chess,
  arena,
  galley,
  lighthouse,
  oracle,
  odeon,
  stoa,
  arch,
  guild,
  academy,
  harbour,
  merchant,
};
export const buildPiece = (name) => assemble(BUILDERS[name]());
export const buildMilestone = (n) => assemble(milestone(n));
