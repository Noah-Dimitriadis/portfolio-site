// Sea and ground are toon materials with their base colour replaced in GLSL,
// so they stay sharp at any zoom and still take shadows.
import {
  Color,
  MeshToonMaterial,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { FIELD } from "./geography";
import { C } from "./palette";

const COMMON = /* glsl */ `
varying vec2 vXZ;
uniform float uTime;
uniform sampler2D uField;
uniform vec2 uRight, uToward;
uniform float uSin;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 1.7) * 0.12; }
float edge(float at, float v) { float w = fwidth(v) + 1e-5; return smoothstep(at - w, at + w, v); }
float coastAt(vec2 p) { return texture2D(uField, (p - ${FIELD.min.toFixed(1)}) / ${FIELD.size.toFixed(1)}).r; }
// Ground position as it appears on screen, so drawn marks stand upright.
vec2 onScreen(vec2 p) { return vec2(dot(p, uRight), -dot(p, uToward) * uSin); }
// Little pen-drawn humps scattered on a staggered grid.
float marks(vec2 q, vec2 cell, float amount, float height, float t, bool dune) {
  float row = floor(q.y / cell.y);
  q.x += mod(row, 2.0) * cell.x * 0.5;
  vec2 id = vec2(floor(q.x / cell.x), row);
  float h = hash(id + 3.1);
  vec2 f = vec2(fract(q.x / cell.x) - 0.5, fract(q.y / cell.y) - 0.5) * cell;
  f += (vec2(hash(id + 9.7), hash(id + 5.3)) - 0.5) * cell * vec2(0.3, 0.4);
  float life = t < 0.0 ? 1.0 : 0.5 + 0.5 * sin(t * 0.9 + h * 40.0);
  float w = cell.x * 0.26;
  float hump = dune ? cos((f.x / w) * 1.5708) : 0.5 - abs(sin((f.x / w) * 3.14159));
  hump *= height * mix(0.5, 1.0, life);
  float pen = 0.014 * (1.0 - smoothstep(w * 0.5, w, abs(f.x)) * 0.7);
  float line = 1.0 - smoothstep(pen, pen + fwidth(q.y) * 1.2, abs(f.y - hump) * 0.8);
  return line * step(abs(f.x), w) * step(h, amount) * smoothstep(0.1, 0.45, life);
}
`;

const SEA = /* glsl */ `
float d = -coastAt(vXZ);
float n = fbm(vXZ * 0.55 + vec2(uTime * 0.03, -uTime * 0.02));
float depth = d + (n - 0.5) * 0.7;
vec3 sea = mix(uShallow, uMid, edge(0.22, depth));
sea = mix(sea, uDeep, edge(0.95, depth));
// slow swell: broad pale streaks sliding through open water
float swell = fbm(onScreen(vXZ) * vec2(0.5, 2.6) + vec2(uTime * 0.07, uTime * 0.05));
sea = mix(sea, uMid, edge(0.62, swell) * edge(0.95, depth) * 0.55);
// surf lines rolling in to the shore
float phase = d * 3.4 + uTime * 0.32 + noise(vXZ * 1.4) * 0.55;
float gap = abs(fract(phase) - 0.5);
float surf = 1.0 - smoothstep(0.035, 0.035 + fwidth(phase) * 1.3, gap);
surf *= smoothstep(1.15, 0.15, d) * smoothstep(0.3, 0.48, noise(vXZ * 2.6 + floor(phase) * 5.0));
sea = mix(sea, uFoam, surf * 0.75);
sea = mix(sea, uFoam, 1.0 - edge(0.055 + 0.035 * sin(uTime * 1.1 + noise(vXZ * 1.8) * 9.0), d));
// drawn wavelets
vec2 q = onScreen(vXZ) + vec2(uTime * 0.05, 0.0);
sea = mix(sea, uFoam, marks(q, vec2(0.95, 0.42), 0.42, 0.06, uTime, false) * smoothstep(0.55, 0.8, d) * 0.7);
diffuseColor.rgb = sea;
`;

const GROUND = /* glsl */ `
float d = coastAt(vXZ);
float big = fbm(vXZ * 0.42);
float small = fbm(vXZ * 1.5 + 11.0);
float lat = vXZ.y + (big - 0.5) * 5.0;
float patchy = edge(0.52, small);
vec3 meadow = mix(uMeadow, uMeadowDark, patchy);
vec3 scrub = mix(uScrub, uScrubDark, patchy);
vec3 sand = mix(uSand, uSandDark, edge(0.55, fbm(onScreen(vXZ) * vec2(0.7, 2.4))));
vec3 col = mix(meadow, scrub, edge(-3.6, lat));
col = mix(col, sand, edge(2.9, lat));
col = mix(col, uBeach, 1.0 - edge(0.1 + small * 0.09, d));
// pen marks: grass tufts in the north, dunes in the south
vec2 q = onScreen(vXZ);
float desert = step(2.9, lat);
float pen = mix(marks(q, vec2(0.6, 0.34), 0.2, 0.045, -1.0, false) * 0.45, marks(q * 0.7, vec2(0.9, 0.36), 0.42, 0.09, -1.0, true) * 0.5, desert);
col = mix(col, uInk, pen * step(0.25, d) * 0.75);
col = mix(uInk, col, edge(0.022, d));
diffuseColor.rgb = col;
`;

export function mapMaterial(kind, { ramp, field, time, view }) {
  const mat = new MeshToonMaterial({ gradientMap: ramp });
  const names =
    kind === "sea"
      ? ["Deep", "Mid", "Shallow", "Foam"]
      : [
          "Meadow",
          "MeadowDark",
          "Scrub",
          "ScrubDark",
          "Sand",
          "SandDark",
          "Beach",
          "Ink",
        ];
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.uniforms.uField = { value: field };
    s.uniforms.uRight = { value: new Vector2(...view.right) };
    s.uniforms.uToward = { value: new Vector2(...view.toward) };
    s.uniforms.uSin = { value: view.sin };
    for (const n of names)
      s.uniforms[`u${n}`] = {
        value: new Color(C[n[0].toLowerCase() + n.slice(1)]),
      };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vXZ;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvXZ = (modelMatrix * vec4(position, 1.0)).xz;",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${COMMON}\n${names.map((n) => `uniform vec3 u${n};`).join("\n")}`,
      )
      .replace("#include <map_fragment>", kind === "sea" ? SEA : GROUND);
  };
  mat.customProgramCacheKey = () => kind;
  return mat;
}

// Clouds: four flat tones with pen hatching where they turn away from the light.
export const cloudMaterial = () =>
  new ShaderMaterial({
    uniforms: {
      ...Object.fromEntries(
        ["cloudLit", "cloud", "cloudShade", "cloudDeep", "cloudInk"].map(
          (k) => [k, { value: new Color(C[k]) }],
        ),
      ),
      mood: { value: 0 }, // 0 plain daylight, 1 the storm over the intro
      screen: { value: new Vector2(1, 1) },
      sun: { value: new Vector2(0.77, 0.6) },
      flash: { value: new Vector3() }, // x, y, strength
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec2 vP;
      void main() {
        vN = normalize(normalMatrix * normal);
        vP = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 cloudLit, cloud, cloudShade, cloudDeep, cloudInk, flash;
      uniform vec2 screen, sun;
      uniform float mood;
      varying vec3 vN;
      varying vec2 vP;
      float edge(float at, float v) { float w = fwidth(v) + 1e-5; return smoothstep(at - w, at + w, v); }
      void main() {
        // each puff has its own light, pulled darker towards the flat underside
        float l = dot(normalize(vN), normalize(vec3(-0.42, 0.8, 0.42)));
        l += 0.45 * smoothstep(-0.45, 0.35, vP.y) - 0.28;
        l += 0.05 * sin(vP.x * 17.0 + vP.y * 9.0);
        vec3 col = mix(cloudDeep, cloudShade, edge(-0.12, l));
        col = mix(col, cloud, edge(0.16, l));
        col = mix(col, cloudLit, edge(0.52, l));
        float h = abs(fract((vP.x * 0.75 + vP.y) * 17.0) - 0.5);
        float w = 0.1 * smoothstep(0.1, -0.3, l);
        float hatch = 1.0 - smoothstep(w, w + fwidth(vP.y) * 19.0, h);
        col = mix(col, cloudInk, hatch * step(0.004, w) * 0.5);
        // storm rolling in from the top and edges, gold where the sun breaks through
        vec2 uv = gl_FragCoord.xy / screen;
        vec2 ratio = vec2(screen.x / screen.y, 1.0);
        float glow = exp(-5.0 * dot((uv - sun) * ratio, (uv - sun) * ratio));
        float gloom = clamp(0.42 + 0.7 * uv.y + 0.3 * abs(uv.x - 0.5) - 1.05 * glow, 0.0, 1.0);
        vec3 storm = col * mix(vec3(0.98, 0.74, 0.47), vec3(0.13, 0.14, 0.25), gloom);
        storm += col * vec3(0.42, 0.25, 0.06) * glow;
        vec2 f = (uv - flash.xy) * ratio;
        storm += col * vec3(0.6, 0.62, 0.8) * flash.z * exp(-5.0 * dot(f, f));
        col = mix(col, storm, mood);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
