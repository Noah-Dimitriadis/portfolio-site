// Lightning over the intro. Now and then a far-off bolt, and one wherever the
// visitor clicks the open sky.
import { useEffect, useRef, useState } from "react";
import styles from "./Journey.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// A jagged, tapering bolt from above the screen down to (x, y), with one fork.
function bolt(x, y) {
  const strip = (points, width) => {
    const n = points.length - 1;
    const edge = (s) =>
      points.map(([px, py], i) => [px + s * width * (1 - i / n), py]);
    return `M${[...edge(-1), ...edge(1).reverse()].map((p) => p.map(Math.round)).join("L")}Z`;
  };
  const walk = (x0, y0, x1, y1, n, wild) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const kick = i && i < n ? (i % 2 ? 1 : -1) * (0.4 + Math.random()) : 0;
      return [x0 + (x1 - x0) * t + kick * wild, y0 + (y1 - y0) * t];
    });
  const trunk = walk(x + (Math.random() - 0.5) * 180, -20, x, y, 7, 24);
  const [fx, fy] = trunk[3];
  const side = Math.random() < 0.5 ? -1 : 1;
  const fork = walk(fx, fy, fx + side * 90, fy + (y - fy) * 0.55, 4, 12);
  return strip(fork, 4) + strip(trunk, 8);
}

export default function Thunder({ sky, view }) {
  const [bolts, setBolts] = useState([]);
  const last = useRef(0);

  useEffect(() => {
    if (calm()) return;
    const el = sky.current;
    let timer;
    const strike = (x, y) => {
      const now = performance.now();
      if (now - last.current < 500) return; // never strobes
      last.current = now;
      setBolts((b) => [...b.slice(-2), { id: now, d: bolt(x, y) }]);
      view.current.flash?.(x, y - scrollY);
    };
    const click = (e) => {
      if (e.target.closest("a, button, [data-solid]")) return;
      const r = el.getBoundingClientRect();
      strike(e.clientX - r.left, e.clientY - r.top);
    };
    const roam = (wait) => {
      timer = setTimeout(() => {
        // out at the edges, clear of the writing
        const w = el.offsetWidth;
        const x = (Math.random() < 0.5 ? 0.06 : 0.94) * w;
        if (!document.hidden && scrollY < 80 && w > 860)
          strike(x, 200 + Math.random() * 180);
        roam(9000 + Math.random() * 9000);
      }, wait);
    };
    el.addEventListener("click", click);
    roam(2600);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("click", click);
    };
  }, [sky, view]);

  return (
    <svg className={styles.thunder} aria-hidden="true">
      {bolts.map((b) => (
        <path
          key={b.id}
          d={b.d}
          onAnimationEnd={() =>
            setBolts((all) => all.filter((o) => o.id !== b.id))
          }
        />
      ))}
    </svg>
  );
}
