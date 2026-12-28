import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DataTexture,
  ExtrudeGeometry,
  Float32BufferAttribute,
  MathUtils,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  Shape,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PROJECTS } from "../projects";
import {
  coast,
  fieldTexture,
  LAND_TOP,
  LANDMARKS,
  LANDS,
  STEPS,
} from "./geography";
import { C } from "./palette";
import { buildMilestone, buildPiece } from "./pieces";
import { cloudMaterial, mapMaterial } from "./shaders";
import { buildBoat, buildClouds, buildCompass, buildTerrain } from "./terrain";

// ── Isometric view ───────────────────────────────────────────────────────────
const AZIMUTH = Math.PI / 4;
const PITCH = MathUtils.degToRad(35.264);
const SIN = Math.sin(PITCH);
const RIGHT = [Math.cos(AZIMUTH), -Math.sin(AZIMUTH)];
const TOWARD = [Math.sin(AZIMUTH), Math.cos(AZIMUTH)]; // ground direction facing the camera
const across = ([x, z]) => x * RIGHT[0] + z * RIGHT[1];
const down = ([x, z]) => x * TOWARD[0] + z * TOWARD[1];
const extent = (places) => {
  const xs = places.map((p) => across(p.at));
  const ys = places.map((p) => down(p.at));
  const [l, r, t, b] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: (b - t) * SIN };
};
const SITES = Object.entries(LANDMARKS).map(([id, l]) => ({ id, ...l }));
const PLACES = [...PROJECTS, ...SITES];
// The map opens on the projects; dragging reaches the rest of the world.
const WORLD = extent(PLACES);
const HOME = extent(PROJECTS);

// ── Materials ────────────────────────────────────────────────────────────────
const ramp = new DataTexture(new Uint8Array([120, 195, 255]), 3, 1, RedFormat);
ramp.minFilter = ramp.magFilter = NearestFilter;
ramp.needsUpdate = true;
const toon = (color) => new MeshToonMaterial({ color, gradientMap: ramp });
const paintMat = new MeshToonMaterial({
  vertexColors: true,
  gradientMap: ramp,
});
const inkMat = new MeshBasicMaterial({ color: C.ink, side: BackSide });
const strokeMat = new MeshBasicMaterial({ color: C.ink, side: 2 });
const cloudInkMat = new MeshBasicMaterial({ color: C.cloudInk, side: 2 });
const cloudMat = cloudMaterial();
const chartMat = new MeshBasicMaterial({
  vertexColors: true,
  side: 2,
  transparent: true,
  opacity: 0.7,
});
const birdMat = new MeshBasicMaterial({ color: C.snow, side: 2 });
const riverMat = toon(C.shallow);
const roadMat = toon(C.road);
const laneMat = toon(C.beach);
const time = { value: 20 };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const noRaycast = () => null;

// ── Ground, sea and scenery ──────────────────────────────────────────────────
function landGeometry() {
  const shapes = LANDS.map((pts) => {
    const s = new Shape();
    pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    s.closePath();
    return s;
  });
  return new ExtrudeGeometry(shapes, {
    depth: LAND_TOP,
    bevelEnabled: false,
  }).rotateX(-Math.PI / 2);
}

function Trees({ body, ink, matrices }) {
  const place = (mesh) => {
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  };
  if (!matrices.length) return null;
  return (
    <>
      <instancedMesh
        ref={place}
        args={[body, paintMat, matrices.length]}
        castShadow
        frustumCulled={false}
        raycast={noRaycast}
      />
      <instancedMesh
        ref={place}
        args={[ink, inkMat, matrices.length]}
        frustumCulled={false}
        raycast={noRaycast}
      />
    </>
  );
}

function Land() {
  const land = useMemo(landGeometry, []);
  const terrain = useMemo(buildTerrain, []);
  const [sea, ground] = useMemo(() => {
    const shared = {
      ramp,
      field: fieldTexture(),
      time,
      view: { right: RIGHT, toward: TOWARD, sin: SIN },
    };
    return [
      mapMaterial("sea", shared),
      [mapMaterial("ground", shared), toon(C.cliff)],
    ];
  }, []);
  const [paving, lanes] = useMemo(
    () => [
      mergeGeometries(
        STEPS.filter((s) => s.land).map((s) =>
          new BoxGeometry(0.09, 0.014, 0.075)
            .rotateY(s.angle)
            .translate(s.x, LAND_TOP + 0.009, s.z),
        ),
      ),
      mergeGeometries(
        STEPS.filter((s) => !s.land).map((s) =>
          new CylinderGeometry(0.026, 0.026, 0.02, 10).translate(
            s.x,
            0.015,
            s.z,
          ),
        ),
      ),
    ],
    [],
  );
  const { mountains, villages } = terrain;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={sea} receiveShadow>
        <planeGeometry args={[80, 80]} />
      </mesh>
      <mesh geometry={land} material={ground} castShadow receiveShadow />
      <mesh geometry={terrain.banks} material={strokeMat} />
      <mesh geometry={terrain.rivers} material={riverMat} receiveShadow />
      <mesh geometry={paving} material={roadMat} receiveShadow />
      <mesh geometry={lanes} material={laneMat} />
      <mesh
        geometry={mountains.body}
        material={paintMat}
        castShadow
        receiveShadow
      />
      <mesh geometry={mountains.strokes} material={strokeMat} />
      <mesh geometry={mountains.ink} material={inkMat} />
      <mesh
        geometry={villages.body}
        material={paintMat}
        castShadow
        receiveShadow
      />
      <mesh geometry={villages.ink} material={inkMat} />
      {terrain.trees.map((t) => (
        <Trees key={t.kind} {...t} />
      ))}
    </group>
  );
}

// Small traffic: [centre x, centre z, radius x, radius z, speed]
const BOATS = [
  [-9, 3.35, 1.1, 0.12, 0.1],
  [-1.5, 1.7, 0.45, 0.4, -0.12],
  [8.3, 2.7, 0.25, 0.5, 0.12],
  [11.2, -4.75, 0.5, 0.2, 0.1],
  [2.6, 4.9, 0.5, 0.2, 0.13],
  [-10.6, -5.6, 1.2, 0.6, -0.08],
  [-14.6, 2.6, 0.7, 1.6, 0.07],
];
function Boats() {
  const refs = useRef([]);
  const geo = useMemo(buildBoat, []);
  useFrame(() => {
    BOATS.forEach(([x, z, rx, rz, v], i) => {
      const a = time.value * v + i * 2;
      const b = refs.current[i];
      b.position.set(
        x + Math.cos(a) * rx,
        0.012 * Math.sin(time.value * 1.6 + i),
        z + Math.sin(a) * rz,
      );
      b.rotation.y = -Math.atan2(Math.cos(a) * rz * v, -Math.sin(a) * rx * v);
      b.rotation.z = 0.07 * Math.sin(time.value * 1.3 + i);
    });
  });
  return BOATS.map((_, i) => (
    <group key={i} ref={(el) => (refs.current[i] = el)}>
      <mesh geometry={geo.body} material={paintMat} />
      <mesh geometry={geo.ink} material={inkMat} />
    </group>
  ));
}

// ── Clouds: banks that hug the edge of the screen and part when you zoom ─────
const jitter = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Positions are in half-heights: x spans ±aspect, y spans ±1. `out` is the way
// a cloud moves when the ring parts.
function cloudBank(aspect) {
  const list = [];
  const add = (x, y, scale, z, out) => {
    const i = list.length;
    const flip = jitter(i, 3) < 0.5 ? -1 : 1;
    list.push({
      x,
      y,
      scale,
      z,
      out,
      flip,
      shape: Math.floor(jitter(i, 7) * 4),
    });
  };

  // Smaller on phones, where a full-size cloud would cover a project.
  const fit = Math.min(1, 0.35 + aspect * 0.4);
  const gap = 0.33 * fit;
  const size = (i) => (0.15 + 0.1 * jitter(i, 2)) * fit;
  const inset = (i) => (0.02 + 0.09 * jitter(i, 1)) * fit;

  const nx = Math.round((2 * aspect) / gap);
  for (let i = 0; i <= nx; i++)
    for (const side of [1, -1]) {
      const k = i * 2 + (side > 0 ? 0 : 1);
      const x = -aspect + (i / nx) * 2 * aspect;
      add(x, side * (1 - inset(k)), size(k), jitter(k, 4) * 2.5, [
        0,
        side * 0.2,
      ]);
    }

  const wide = aspect > 1.1;
  const step = wide ? 0.2 : gap;
  const ny = Math.round(2 / step);
  for (let i = 0; i <= ny; i++)
    for (const side of [1, -1]) {
      const k = 100 + i * 2 + (side > 0 ? 0 : 1);
      const y = 1 - i * (2 / ny) + 0.05 * (jitter(k, 5) - 0.5);
      if (!wide) {
        add(side * (aspect + 0.03 - inset(k)), y, size(k), jitter(k, 4) * 2.5, [
          side * 0.34,
          0,
        ]);
        continue;
      }
      // Two deep at the sides: a solid wall, then a looser row in front of it.
      add(
        side * (aspect + 0.05),
        y,
        0.27 + 0.07 * jitter(k, 2),
        -0.8 + jitter(k, 4) * 0.6,
        [side * 0.34, 0],
      );
      add(
        side * (aspect - 0.05 - 0.1 * jitter(k, 1)),
        y - 0.1,
        0.16 + 0.07 * jitter(k, 6),
        0.4 + jitter(k, 4) * 2,
        [side * 0.42, 0],
      );
    }
  return list;
}

// The intro sits above a full deck of cloud, which opens from the middle as you
// scroll down through it.
function cloudDeck(aspect) {
  const rows = 11;
  const cols = Math.max(3, Math.round(aspect * 4.6));
  return Array.from({ length: rows * cols }, (_, i) => {
    const row = Math.floor(i / cols);
    const x =
      aspect *
        (((i % cols) + 0.5 + (row % 2 ? 0.25 : -0.25)) * (2 / cols) - 1) +
      0.12 * (jitter(i, 11) - 0.5);
    const y = 1.08 - row * 0.212 + 0.06 * (jitter(i, 12) - 0.5);
    const angle = Math.atan2(y, x / aspect);
    return {
      x,
      y,
      // lower rows overlap the ones behind
      z: 2.7 + row * 0.17,
      scale: 0.34 + 0.1 * jitter(i, 13),
      flip: jitter(i, 14) < 0.5 ? -1 : 1,
      shape: Math.floor(jitter(i, 15) * 4),
      away: [Math.cos(angle) * aspect, Math.sin(angle)],
      late: Math.min(1, Math.hypot(x / aspect, y)),
    };
  });
}

function Cloud({ shape, ...props }) {
  return (
    <group {...props}>
      <mesh geometry={shape.body} material={cloudMat} raycast={noRaycast} />
      <mesh geometry={shape.rim} material={cloudInkMat} raycast={noRaycast} />
      <mesh
        geometry={shape.strokes}
        material={cloudInkMat}
        raycast={noRaycast}
      />
    </group>
  );
}

const NAV = 62; // px, as in App.module.css

// Drawn in a layer of its own, two units tall whatever the map's zoom.
function Clouds({ frame }) {
  const group = useRef();
  const deckGroup = useRef();
  const shapes = useMemo(buildClouds, []);
  const { size, camera } = useThree();
  const aspect = size.width / size.height;
  useLayoutEffect(() => {
    camera.zoom = size.height / 2;
    camera.updateProjectionMatrix();
  }, [camera, size.height]);
  const bank = useMemo(() => cloudBank(aspect), [aspect]);
  const deck = useMemo(() => cloudDeck(aspect), [aspect]);

  useFrame(({ gl }, dt) => {
    const { open, cover } = frame.current;
    const { mood, screen, flash, sun } = cloudMat.uniforms;
    mood.value = MathUtils.smoothstep(cover, 0, 1);
    gl.getDrawingBufferSize(screen.value);
    flash.value.z *= Math.exp(-4 * Math.min(dt, 0.05));
    // behind the portrait: beside the label, or above it on phones
    if (aspect > 1.1) sun.value.set(0.77, 0.64);
    else sun.value.set(0.5, 0.78);
    const g = group.current;
    const t = time.value;
    // On phones, ring the part you can see: under the nav, above the toolbar.
    const px = 2 / size.height;
    const top = aspect > 1.1 ? 1 : 1 - NAV * px;
    const foot =
      aspect > 1.1 ? -1 : -1 + Math.max(0, size.height - innerHeight) * px;
    const middle = (top + foot) / 2;
    const reach = (top - foot) / 2;
    bank.forEach((c, i) => {
      g.children[i].position.set(
        c.x + c.out[0] * open + 0.05 * Math.sin(t * 0.13 + i * 1.7),
        middle +
          c.y * reach +
          c.out[1] * open +
          0.014 * Math.sin(t * 0.4 + i * 2.3),
        c.z,
      );
    });

    const d = deckGroup.current;
    d.visible = cover > 0.001;
    if (!d.visible) return;
    deck.forEach((c, i) => {
      // the middle goes first; each cloud swells as you fall past it
      const k = MathUtils.smoothstep((1 - cover) * 1.4 - 0.4 * c.late, 0, 1);
      const s = c.scale * (1 + 0.7 * k);
      const o = d.children[i];
      o.position.set(
        c.x + c.away[0] * 2.4 * k * k + 0.03 * Math.sin(t * 0.17 + i * 1.3),
        c.y + c.away[1] * 2.4 * k * k + 0.012 * Math.sin(t * 0.4 + i * 2.1),
        c.z,
      );
      o.scale.set(s * c.flip, s, s * 0.45);
    });
  });
  return (
    <group ref={group}>
      {bank.map((c, i) => (
        <Cloud
          key={i}
          shape={shapes[c.shape]}
          scale={[c.scale * c.flip, c.scale, c.scale]}
        />
      ))}
      <group ref={deckGroup}>
        {deck.map((c, i) => (
          <Cloud key={i} shape={shapes[c.shape]} />
        ))}
      </group>
    </group>
  );
}

// ── Projects ─────────────────────────────────────────────────────────────────
// Four-pointed stars that wink on and off over the obsidian.
const GLINT = new BufferGeometry().setAttribute(
  "position",
  new Float32BufferAttribute(
    [0, 1, 2, 3].flatMap((i) => {
      const at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0];
      const a = (i * Math.PI) / 2;
      const r = i % 2 ? 0.17 : 0.11;
      return [
        ...at(a, r),
        ...at(a + Math.PI / 4, 0.022),
        ...at(a - Math.PI / 4, 0.022),
        ...at(a + Math.PI / 4, 0.022),
        ...at(a - Math.PI / 4, 0.022),
        0,
        0,
        0,
      ];
    }),
    3,
  ),
);
const GLINTS = [
  [0.02, 1.68, 0.12, 1.4],
  [0.2, 1.36, 0.16, 1],
  [-0.08, 1.3, 0.2, 0.9],
];
function Glints() {
  const stars = useRef();
  useFrame(({ camera }) => {
    stars.current.children.forEach((star, i) => {
      star.quaternion.copy(camera.quaternion);
      const wink = Math.max(0, Math.sin(time.value * 1.5 + i * 2.1)) ** 3;
      star.scale.setScalar(GLINTS[i][3] * (still() ? 0.8 : 0.001 + wink));
    });
  });
  return (
    <group ref={stars}>
      {GLINTS.map(([x, y, z], i) => (
        <mesh
          key={i}
          geometry={GLINT}
          material={birdMat}
          position={[x, y, z]}
          raycast={noRaycast}
        />
      ))}
    </group>
  );
}

function Piece({ place, active, onHover, onSelect }) {
  const lift = useRef();
  const gl = useThree((s) => s.gl);
  const geo = useMemo(() => buildPiece(place.piece), [place.piece]);
  const [x, z] = place.at;
  const afloat = place.id !== "harbour" && coast(x, z) < 0;
  // the harbour is too big to jump about
  const spring = place.id === "harbour" ? 0.35 : 1;

  useFrame((_, dt) => {
    const o = lift.current;
    const goal = active ? 1 : 0;
    const was = o.userData.k ?? 0;
    const k =
      Math.abs(goal - was) < 0.002
        ? goal
        : MathUtils.damp(was, goal, 10, Math.min(dt, 0.05));
    o.userData.k = k;
    if (k !== was) gl.shadowMap.needsUpdate = true;
    o.position.y =
      k * 0.14 * spring + (afloat ? 0.02 * Math.sin(time.value * 1.1) : 0);
    o.scale.setScalar(1 + k * 0.06 * spring);
    if (afloat)
      o.rotation.set(
        0.03 * Math.sin(time.value * 0.9),
        0,
        0.025 * Math.sin(time.value * 1.2),
      );
  });

  return (
    <group position={[x, afloat ? -0.03 : LAND_TOP, z]}>
      <group
        ref={lift}
        onPointerOver={(e) => (e.stopPropagation(), onHover(place.id))}
        onPointerOut={() => onHover(null)}
        // e.delta is how far the pointer moved, so a drag doesn't count
        onClick={(e) => (
          e.stopPropagation(),
          e.delta < 6 && onSelect(place.id)
        )}
      >
        <mesh
          geometry={geo.body}
          material={paintMat}
          castShadow
          receiveShadow
        />
        <mesh geometry={geo.ink} material={inkMat} raycast={noRaycast} />
        {place.piece === "oracle" && <Glints />}
        {place.id === "harbour" && (
          // clicks between the ships count too
          <mesh visible={false} position={[0, 0, 0.6]}>
            <boxGeometry args={[4.2, 0.05, 3.8]} />
          </mesh>
        )}
      </group>
    </group>
  );
}

// ── The road north: experience stops and the harbour ─────────────────────────
function Model({ geo, ...props }) {
  return (
    <group {...props}>
      <mesh
        geometry={geo.body}
        material={paintMat}
        castShadow
        receiveShadow
        raycast={noRaycast}
      />
      <mesh geometry={geo.ink} material={inkMat} raycast={noRaycast} />
    </group>
  );
}

const QUAY = LANDMARKS.harbour.at;
const GULLS = [
  [0, 0.9, 0.5],
  [2.1, 0.75, 0.42],
  [3.4, 1.15, 0.36],
  [4.6, 0.6, 0.55],
  [5.5, 1.3, 0.3],
];

// Two bent wings, drawn as a flat stroke facing the camera.
const GULL = [1, -1].flatMap((s) => {
  const rib = [
    [0, 0, 0.022],
    [0.07, 0.05, 0.02],
    [0.17, 0.015, 0],
  ];
  return [0, 1].flatMap((i) => {
    const [[ax, ay, aw], [bx, by, bw]] = [rib[i], rib[i + 1]];
    return [
      [ax, ay + aw],
      [ax, ay - aw],
      [bx, by + bw],
      [ax, ay - aw],
      [bx, by - bw],
      [bx, by + bw],
    ].flatMap(([x, y]) => [s * x, y, 0]);
  });
});

function Landmarks({ hovered, onHover, onSelect }) {
  const built = useMemo(
    () => ({
      stones: SITES.map((l) => l.numeral && buildMilestone(l.numeral)),
      merchant: buildPiece("merchant"),
      compass: buildCompass(),
      gull: new BufferGeometry().setAttribute(
        "position",
        new BufferAttribute(new Float32Array(GULL), 3),
      ),
    }),
    [],
  );
  const ships = useRef([]);
  const gulls = useRef([]);
  useFrame(() => {
    const t = time.value;
    ships.current.forEach((o, i) => {
      o.position.y = -0.03 + 0.014 * Math.sin(t * 1.2 + i * 2);
      o.rotation.x = 0.035 * Math.sin(t * 0.9 + i);
    });
    gulls.current.forEach((o, i) => {
      const [phase, r, v] = GULLS[i];
      const a = phase + t * v * 0.55;
      o.position.set(
        QUAY[0] + 0.5 + Math.cos(a) * r * 1.5,
        1.5 + 0.12 * i + 0.1 * Math.sin(t + i),
        QUAY[1] + 0.9 + Math.sin(a) * r,
      );
      o.rotation.y = Math.PI / 4; // wings spread across the screen
      o.scale.set(1, 1.1 + 0.7 * Math.sin(t * 4 + i * 1.3), 1);
    });
  });
  return (
    <>
      {SITES.map((l, i) => (
        <group key={l.id}>
          <Piece
            place={l}
            active={hovered === l.id}
            onHover={onHover}
            onSelect={onSelect}
          />
          {built.stones[i] && (
            <Model
              geo={built.stones[i]}
              position={[l.stone[0], LAND_TOP, l.stone[1]]}
              scale={1.15}
            />
          )}
        </group>
      ))}
      {[
        [-0.12, 1.15, 0],
        [1.02, 1.05, Math.PI],
      ].map(([dx, dz, turn], i) => (
        <group
          key={i}
          position={[QUAY[0] + dx, 0, QUAY[1] + dz]}
          rotation-y={Math.PI / 2 + turn}
        >
          <group ref={(el) => (ships.current[i] = el)}>
            <Model geo={built.merchant} />
          </group>
        </group>
      ))}
      <mesh
        geometry={built.compass}
        material={chartMat}
        position={[15.5, 0.012, -5.6]}
        scale={0.62}
        raycast={noRaycast}
      />
      {GULLS.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => (gulls.current[i] = el)}
          geometry={built.gull}
          material={birdMat}
          raycast={noRaycast}
        />
      ))}
    </>
  );
}

// ── Camera, clock and labels ─────────────────────────────────────────────────
// How far in front of a piece its label sits: just clear of the plaza.
const LABEL_GAP = {
  capital: 1.12,
  arena: 1.15,
  chess: 1,
  odeon: 1.03,
  stoa: 0.94,
  arch: 0.9,
  oracle: 0.88,
  lighthouse: 0.82,
  galley: 0.95,
  guild: 1.3,
  academy: 1.22,
  harbour: 2.9,
};

const MAX_ZOOM = 3.2;

// Where the camera stands for each stretch of the page after the map. `side` is
// which half of the screen the landmark takes on wide screens.
const STOPS = {
  ibm: { at: LANDMARKS.ibm.at, h: 6.4, side: -1 },
  brock: { at: LANDMARKS.brock.at, h: 5.8, side: 1 },
  harbour: { at: [QUAY[0] + 0.3, QUAY[1] + 0.5], h: 7.4, side: -1 },
};
function stopView({ at, h, side }, aspect) {
  const wide = aspect > 1.1;
  const height = wide ? h : h * 1.25;
  return {
    x: across(at) - (wide ? side * height * aspect * 0.2 : 0),
    y: down(at) + (wide ? -0.5 : (height * 0.2) / SIN),
    h: height,
    open: 0.85,
    cover: 0,
  };
}

const MAP = 1; // index of the map among the page sections

// How far the page has travelled: which stop, and how far on to the next. Each
// section holds the camera while it fills the screen and hands over as it leaves.
function journey(sections, vh) {
  const boxes = sections.map((el) => el?.getBoundingClientRect());
  let i = 0;
  while (i < boxes.length - 1 && boxes[i + 1] && boxes[i + 1].top <= 0) i++;
  const next = boxes[i + 1];
  // phones grow the window as their toolbars tuck away; the map section doesn't
  vh = Math.min(vh, boxes[MAP]?.height ?? vh);
  if (!next || next.top >= vh) return [i, 0];
  return [i, 1 - next.top / vh];
}

function Rig({ selected, view, labels, frame, sections, onLive, onZoom }) {
  const { camera, size, gl } = useThree();
  const user = useRef({ x: 0, y: 0, zoom: 1 });
  const now = useRef(null);
  const live = useRef(null);
  const base = useRef(1);
  const flight = useRef(null); // a jump under way: where from, and how far along

  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const u = user.current;
    Object.assign(view.current, {
      pan: (dx, dy) => {
        const perPx = base.current / u.zoom / size.height;
        u.x -= dx * perPx;
        u.y -= (dy * perPx) / SIN;
      },
      // Keeps whatever is under (px, py) in place; defaults to the centre.
      zoom: (factor, px = size.width / 2, py = size.height / 2) => {
        const to = MathUtils.clamp(u.zoom * factor, 1, MAX_ZOOM);
        const shift = (base.current / size.height) * (1 / u.zoom - 1 / to);
        u.x += (px - size.width / 2) * shift;
        u.y += ((py - size.height / 2) * shift) / SIN;
        u.zoom = to;
        onZoom(to);
      },
      // lightning in the clouds at a point on the screen
      flash: (px, py) =>
        cloudMat.uniforms.flash.value.set(
          px / size.width,
          1 - py / size.height,
          1.6,
        ),
      // Glide from here to wherever the page is about to be, in one go.
      fly: (ms) => {
        if (now.current)
          flight.current = { from: { ...now.current }, t: 0, ms };
      },
      reset: () => {
        Object.assign(u, { x: 0, y: 0, zoom: 1 });
        onZoom(1);
      },
    });
  }, [gl, view, size.width, size.height, onZoom]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    if (!still()) time.value += step;

    const aspect = size.width / size.height;
    // Narrow screens fill the height and pan sideways instead of shrinking.
    const wide = aspect > 1.1;
    const height = Math.max(HOME.h + 5.4, wide ? (HOME.w + 7) / aspect : 0);
    base.current = height;

    const u = user.current;
    const near = 1 - 1 / u.zoom;
    const spare = Math.max(0, (HOME.w + 4.5 - height * aspect) / 2);
    const [maxX, maxY] = [
      spare + 1.5 + near * height * aspect * 0.42,
      (wide ? 2 : 4.5) + (near * height * 0.42) / SIN,
    ];
    // far enough east to reach the academy and the harbour
    const east = 2 * (WORLD.x - HOME.x);
    u.x = MathUtils.clamp(u.x, -maxX, maxX + east);
    u.y = MathUtils.clamp(u.y, -maxY, maxY);

    let map = {
      x: HOME.x + u.x,
      y: HOME.y + u.y - 0.3,
      h: height / u.zoom,
      // phones keep their thin border of cloud while zooming
      open: wide ? MathUtils.clamp((u.zoom - 1) * 0.9, 0, 1) : 0,
      cover: 0,
    };
    const target = PROJECTS.find((q) => q.id === selected);
    if (target) {
      const h = height * 0.46;
      map = {
        // leave room for the window: on the right, or below on phones
        x: across(target.at) + (wide ? h * aspect * 0.2 : 0),
        y: down(target.at) + (wide ? -0.35 : (h * 0.24) / SIN),
        h,
        open: 1,
        cover: 0,
      };
    }

    const [at, raw] = journey(sections.current, window.innerHeight);
    const isLive =
      !flight.current &&
      (at === MAP ? raw < 0.25 : at === MAP - 1 && raw > 0.8);
    if (isLive !== live.current) onLive((live.current = isLive));
    // Forget where the visitor had wandered to, but not until the map is out of
    // the picture, or the camera would swing back to the middle on its way.
    const gone = at > MAP || (at < MAP && raw === 0);
    if (gone && (u.zoom !== 1 || u.x || u.y)) view.current.reset();

    const views = [
      // high above it all, in the clouds
      { x: HOME.x, y: HOME.y, h: height * 1.3, open: 0, cover: 1 },
      map,
      ...Object.values(STOPS).map((s) => stopView(s, aspect)),
    ];
    const from = views[at];
    const to = views[Math.min(at + 1, views.length - 1)];
    const t = still() ? Math.round(raw) : MathUtils.smootherstep(raw, 0, 1);
    const goal = {
      x: MathUtils.lerp(from.x, to.x, t),
      y: MathUtils.lerp(from.y, to.y, t),
      // rise a little between stops, so the trip reads as a flight
      h:
        from.h *
        (to.h / from.h) ** t *
        (1 + 0.22 * Math.sin(Math.PI * t) * (at > MAP)),
      open: MathUtils.lerp(from.open, to.open, t),
      cover: MathUtils.lerp(from.cover, to.cover, t),
    };

    const c = (now.current ??= { ...goal });
    const pace = view.current.held ? 22 : at === MAP && raw === 0 ? 6 : 9;
    const f = flight.current;
    if (f) {
      f.t = Math.min(1, f.t + (dt * 1000) / f.ms);
      const e = MathUtils.smootherstep(f.t, 0, 1);
      for (const k of Object.keys(goal))
        c[k] = MathUtils.lerp(f.from[k], goal[k], e);
      // climb on the way over, higher for a longer trip
      const far = Math.hypot(goal.x - f.from.x, goal.y - f.from.y);
      const climb = Math.min(0.5, far / 30);
      c.h =
        f.from.h *
        (goal.h / f.from.h) ** e *
        (1 + climb * Math.sin(Math.PI * e));
      if (f.t === 1) flight.current = null;
    }
    for (const k of f ? [] : Object.keys(goal))
      c[k] =
        still() || Math.abs(goal[k] - c[k]) < 0.0005
          ? goal[k]
          : MathUtils.damp(c[k], goal[k], pace, step);

    const x = c.x * RIGHT[0] + c.y * TOWARD[0];
    const z = c.x * RIGHT[1] + c.y * TOWARD[1];
    camera.position.set(
      x + TOWARD[0] * Math.cos(PITCH) * 70,
      SIN * 70,
      z + TOWARD[1] * Math.cos(PITCH) * 70,
    );
    camera.lookAt(x, 0, z);
    camera.zoom = size.height / c.h;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    Object.assign(frame.current, { open: c.open, cover: c.cover });

    const point = new Vector3();
    const signs = [];
    for (const q of PLACES) {
      const el = labels.current[q.id];
      if (!el) continue;
      const gap = LABEL_GAP[q.piece];
      point
        .set(q.at[0] + TOWARD[0] * gap, LAND_TOP, q.at[1] + TOWARD[1] * gap)
        .project(camera);
      const lx = ((point.x + 1) / 2) * size.width;
      const ly = ((1 - point.y) / 2) * size.height;
      if (!LANDMARKS[q.id]) {
        el.style.transform = `translate(${lx}px, ${ly}px) translate(${q.piece === "galley" ? -66 : -50}%, 2px)`;
        continue;
      }
      // Places out of view keep a signpost just inside the clouds, gathered at
      // the top clear of the buildings, and join their building as it nears.
      const bank = wide ? 0.44 - 0.42 * c.open : 0.24;
      const half = (el.offsetWidth || 120) / 2;
      const rim = half + Math.max(14, (bank * size.height) / 2);
      const px = MathUtils.clamp(lx, rim, size.width - rim);
      const away = MathUtils.smoothstep(Math.abs(lx - px), 0, 90);
      signs.push({ el, half, lx, ly, px, away });
    }
    const pile = wide ? 100 : 150;
    signs.forEach((s, i) => {
      // one that's with its building keeps below any piled up over it
      const under = signs.reduce((most, o, j) => {
        const clear = Math.abs(o.px - s.px) - o.half - s.half;
        const near = 1 - MathUtils.smoothstep(clear, 0, 40);
        return Math.max(
          most,
          o === s ? 0 : o.away * near * (pile + 36 * j + 36),
        );
      }, 0);
      const y = MathUtils.lerp(
        MathUtils.clamp(s.ly, Math.max(84, under), size.height - 120),
        pile + 36 * i,
        s.away,
      );
      const off = s.lx - s.px;
      s.el.dataset.edge = off > 40 ? "right" : off < -40 ? "left" : "";
      s.el.style.transform = `translate(${s.px}px, ${y}px) translate(-50%, 2px)`;
    });
  }, -1);
  return null;
}

// `sections` are the page sections the camera follows: intro, map, then one per STOPS.
export default function World({
  hovered,
  selected,
  running,
  onHover,
  onSelect,
  onLive,
  onZoom,
  view,
  labels,
  sections,
  frame,
}) {
  return (
    <Canvas
      orthographic
      shadows
      flat
      frameloop={running ? "always" : "never"}
      dpr={[1, 2]}
      gl={{ alpha: false }}
      camera={{ near: 1, far: 170 }}
      onPointerMissed={() => onSelect(null)}
    >
      <ambientLight intensity={1.25} color="#dfe6ea" />
      <Sun />
      <Rig
        selected={selected}
        view={view}
        labels={labels}
        frame={frame}
        sections={sections}
        onLive={onLive}
        onZoom={onZoom}
      />
      <Land />
      <Boats />
      <Landmarks hovered={hovered} onHover={onHover} onSelect={onSelect} />
      {PROJECTS.map((p) => (
        <Piece
          key={p.id}
          place={p}
          active={hovered === p.id || selected === p.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </Canvas>
  );
}

// The clouds sit above the map's HTML labels, so they need their own canvas.
// A second full-screen layer is costly, so on sharp displays it is drawn a little
// coarser and without antialiasing, which is what keeps scrolling at 60fps.
export function CloudLayer({ frame, running }) {
  return (
    <Canvas
      orthographic
      flat
      frameloop={running ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: window.devicePixelRatio < 2 }}
      camera={{ position: [0, 0, 10], near: 0.1, far: 20 }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Clouds frame={frame} />
    </Canvas>
  );
}

function Sun() {
  const light = useRef();
  useLayoutEffect(() => {
    // centred between the projects and the road north, so both cast shadows
    light.current.target.position.set(3, 0, -3);
    light.current.target.updateMatrixWorld();
  }, []);
  return (
    <directionalLight
      ref={light}
      position={[-11, 24, 6]}
      intensity={2.2}
      color="#ffeccd"
      castShadow
      shadow-mapSize={[4096, 4096]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-left={-19}
      shadow-camera-right={19}
      shadow-camera-top={16}
      shadow-camera-bottom={-16}
      shadow-camera-far={75}
    />
  );
}
