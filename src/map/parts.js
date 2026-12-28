// Low-poly building kit. A piece is a list of coloured primitives merged into
// one mesh, plus an inverted-hull copy that draws its ink outline.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const range = (n) => Array.from({ length: n }, (_, i) => i);

export const paint = (geo, color) => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const c = new Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
  g.setAttribute("color", new BufferAttribute(arr, 3));
  g.deleteAttribute("uv");
  return g;
};
const faceted = (geo) => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

// All helpers take y as the bottom of the part.
export const box = (w, h, d, color, x = 0, y = 0, z = 0) =>
  paint(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), color);

export const drum = (
  rTop,
  rBottom,
  h,
  color,
  x = 0,
  y = 0,
  z = 0,
  sides = 16,
) => {
  const g = new CylinderGeometry(rTop, rBottom, h, sides).translate(
    x,
    y + h / 2,
    z,
  );
  return paint(sides < 9 ? faceted(g) : g, color);
};

export const ball = (
  r,
  color,
  x = 0,
  y = 0,
  z = 0,
  squash = [1, 1, 1],
  detail = 14,
) =>
  paint(
    new SphereGeometry(r, detail, Math.ceil(detail * 0.7))
      .scale(...squash)
      .translate(x, y, z),
    color,
  );

export const ring = (r, tube, color, x = 0, y = 0, z = 0) =>
  paint(new TorusGeometry(r, tube, 6, 24).translate(x, y, z), color);

export const lathe = (profile, color, x = 0, y = 0, z = 0, sides = 20) =>
  paint(
    new LatheGeometry(
      profile.map(([a, b]) => new Vector2(a, b)),
      sides,
    ).translate(x, y, z),
    color,
  );

// A closed ring with flat sides, facing out at r and in at inner. The first side
// is square to +z.
export const band = (inner, r, h, color, y, sides) => {
  const k = 1 / Math.cos(Math.PI / sides); // corners lie further out than sides
  const profile = [
    [inner, 0],
    [r, 0],
    [r, h],
    [inner, h],
    [inner, 0],
  ].map(([a, b]) => new Vector2(a * k, b));
  const g = new LatheGeometry(profile, sides, Math.PI / sides);
  return paint(faceted(g).translate(0, y, 0), color);
};

// Left without an outline: for parts too fine for one, or whose neighbours' would
// show through.
export const plain = (part) => {
  part.userData.plain = true;
  return part;
};

// Flat triangles given as corner points, with one colour each.
export const facets = (corners, colors) => {
  const g = new BufferGeometry();
  g.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(corners.flat()), 3),
  );
  g.computeVertexNormals();
  const c = new Float32Array(corners.length * 3);
  corners.forEach((_, k) =>
    new Color(colors[Math.floor(k / 3)]).toArray(c, k * 3),
  );
  g.setAttribute("color", new BufferAttribute(c, 3));
  return g;
};

export const slab = (shape, depth, color, x, y, z, curveSegments = 6) =>
  paint(
    new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments,
    }).translate(x, y, z - depth / 2),
    color,
  );

export const gable = (w, h, d, color, x = 0, y = 0, z = 0) => {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  return slab(s, d, color, x, y, z);
};

// A wall with round-headed openings: [centre, width, height] each.
export const arcade = (w, h, d, openings, color, x = 0, y = 0, z = 0) => {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  for (const [c, ow, oh] of openings) {
    s.lineTo(c - ow / 2, 0);
    s.lineTo(c - ow / 2, oh - ow / 2);
    s.absarc(c, oh - ow / 2, ow / 2, Math.PI, 0, true);
    s.lineTo(c + ow / 2, 0);
  }
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  return slab(s, d, color, x, y, z);
};

// Flat half ring, open towards +z.
export const halfRing = (inner, outerR, h, color, y = 0) => {
  const s = new Shape();
  s.absarc(0, 0, outerR, 0, Math.PI, false);
  s.absarc(0, 0, inner, Math.PI, 0, true);
  s.closePath();
  return paint(
    new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 18 })
      .rotateX(-Math.PI / 2)
      .translate(0, y, 0),
    color,
  );
};

export const column = (h, r, color, x, y, z) => [
  box(r * 2.6, r * 0.6, r * 2.6, color, x, y, z),
  drum(r * 0.82, r, h - r * 1.3, color, x, y + r * 0.6, z, 9),
  box(r * 2.7, r * 0.7, r * 2.7, color, x, y + h - r * 0.7, z),
];

export function hull(part, width) {
  const g = part.clone();
  g.deleteAttribute("normal");
  g.deleteAttribute("color");
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  const p = m.attributes.position;
  const n = m.attributes.normal;
  for (let i = 0; i < p.count; i++)
    p.setXYZ(
      i,
      p.getX(i) + n.getX(i) * width,
      p.getY(i) + n.getY(i) * width,
      p.getZ(i) + n.getZ(i) * width,
    );
  return m;
}

export function assemble(parts, outline = 0.011) {
  const flat = parts.flat(Infinity);
  return {
    body: mergeGeometries(flat),
    ink: mergeGeometries(
      flat.filter((p) => !p.userData.plain).map((p) => hull(p, outline)),
    ),
  };
}
