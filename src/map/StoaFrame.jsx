// The quote widget's frame, drawn at whatever size its box is. `open` leaves the
// middle clear, to sit over a picture.
// Geometry ported from quote-widget/stoa-frame/greek-key-path.js.
import { useLayoutEffect, useMemo, useRef, useState } from "react";

const R0 = 16.5;
const BAND = 9;
const KEY_OUT = 2.2;
const KEY_BASE = 7.6;
const UNIT = 8;
const ROSETTE = 7;
const KEY = [
  [0, 7.6],
  [0, 2.2],
  [6, 2.2],
  [6, 6.2],
  [2.4, 6.2],
  [2.4, 3.9],
  [4.3, 3.9],
];

function keyPath(W, H) {
  const start = W / 2 - ROSETTE;
  const rm = R0 - (KEY_OUT + KEY_BASE) / 2;
  const top = start - R0;
  const side = H - 2 * R0;
  const corner = (rm * Math.PI) / 2;
  const total = 2 * top + side + 2 * corner;

  const track = (s, v) => {
    if (s <= top) return [start - s, v];
    s -= top;
    const r = R0 - v;
    if (s <= corner)
      return [R0 - r * Math.sin(s / rm), R0 - r * Math.cos(s / rm)];
    s -= corner;
    if (s <= side) return [v, R0 + s];
    s -= side;
    if (s <= corner)
      return [R0 - r * Math.cos(s / rm), H - R0 + r * Math.sin(s / rm)];
    return [R0 + s - corner, H - v];
  };
  const pt = (s, v) =>
    track(s, v)
      .map((n) => n.toFixed(2))
      .join(" ");

  const n = Math.round(total / UNIT);
  const len = total / n;
  let d = "";
  for (let i = 0; i < n; i++) {
    d += `M${pt(i * len, KEY[0][1])}`;
    for (let j = 1; j < KEY.length; j++) {
      const [u0, v0] = KEY[j - 1];
      const [u1, v1] = KEY[j];
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        d += `L${pt(i * len + ((u0 + (u1 - u0) * t) * len) / UNIT, v0 + (v1 - v0) * t)}`;
      }
    }
  }
  d += `M${pt(0, KEY_BASE)}`;
  for (let s = 1; s < total; s++) d += `L${pt(s, KEY_BASE)}`;
  return `${d}L${pt(total, KEY_BASE)}`;
}

export default function StoaFrame({ unit = 1.5, open = false }) {
  const ref = useRef();
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current.parentElement;
    const measure = () =>
      setBox([el.offsetWidth / unit, el.offsetHeight / unit]);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [unit]);

  const [W, H] = box ?? [0, 0];
  const d = useMemo(() => (W > 40 && H > 40 ? keyPath(W, H) : ""), [W, H]);
  const mirror = `translate(${W},0) scale(-1,1)`;
  const line = { fill: "none", stroke: "#B8955A" };

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {W > 40 && H > 40 && (
        <>
          <rect
            x={BAND / 2}
            y={BAND / 2}
            width={W - BAND}
            height={H - BAND}
            rx={R0 - BAND / 2}
            fill="none"
            stroke="#362D20"
            strokeWidth={BAND}
          />
          <rect
            x={BAND}
            y={BAND}
            width={W - 18}
            height={H - 18}
            rx={R0 - BAND + 0.5}
            fill={open ? "none" : "#1B1814"}
            stroke="#B8955A"
            strokeWidth="0.8"
          />
          <rect
            x="1.2"
            y="1.2"
            width={W - 2.4}
            height={H - 2.4}
            rx={R0 - 1.5}
            {...line}
          />
          <path d={d} {...line} strokeWidth="0.7" strokeLinejoin="round" />
          <path
            d={d}
            {...line}
            strokeWidth="0.7"
            strokeLinejoin="round"
            transform={mirror}
          />
          {[BAND, H - BAND].map((y) => (
            <g key={y}>
              <circle
                cx={W / 2}
                cy={y}
                r="7"
                fill="#1B1814"
                stroke="#B8955A"
                strokeWidth="0.8"
              />
              <circle
                cx={W / 2}
                cy={y}
                r="4.3"
                {...line}
                strokeWidth="0.8"
                strokeDasharray="1.2 1.1"
              />
              <circle cx={W / 2} cy={y} r="1.6" fill="#B8955A" />
            </g>
          ))}
          {[
            undefined,
            mirror,
            `translate(0,${H}) scale(1,-1)`,
            `translate(${W},${H}) scale(-1,-1)`,
          ].map((t, i) => (
            <g key={i} transform={t}>
              <path
                d="M13 33V17A4 4 0 0 1 17 13H33"
                {...line}
                strokeWidth="0.5"
              />
              <circle cx="13" cy="34.6" r="0.8" fill="#B8955A" />
              <circle cx="34.6" cy="13" r="0.8" fill="#B8955A" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
