// The stretch of cloud between the intro and the map isn't somewhere to stop, so
// once a wheel or key scroll is well into it, carry on to whichever side it was
// heading for. Touch screens get CSS scroll snapping instead (Journey.module.css).
import { useEffect } from "react";

const TRAVEL_MS = 850;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export default function useSnapToMap(sections) {
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let raf = 0; // set while gliding, and until the wheel's momentum runs out
    let landed = 0;
    let lastWheel = 0;
    let lastDelta = 0;

    // Browsers ignore preventDefault once a wheel scroll is under way, so user
    // scrolling is switched off outright for the length of the glide.
    const release = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      root.style.overflow = "";
    };

    const range = () => {
      const [intro, map] = sections.current.map((el) =>
        el.getBoundingClientRect(),
      );
      return {
        from: Math.max(0, scrollY + intro.bottom - innerHeight),
        to: Math.round(scrollY + map.top),
      };
    };
    const travel = (to) => {
      const start = scrollY;
      const t0 = performance.now();
      root.style.overflow = "hidden";
      landed = 0;
      const step = (now) => {
        const t = calm ? 1 : Math.min(1, (now - t0) / TRAVEL_MS);
        scrollTo({ top: start + (to - start) * ease(t), behavior: "instant" });
        if (t === 1) landed ||= now;
        const spent = landed && (now - lastWheel > 120 || now - landed > 1500);
        if (spent) release();
        else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const settle = (down, y = scrollY) => {
      const { from, to } = range();
      if (y <= from || y >= to) return false;
      const p = (y - from) / (to - from);
      if (down ? p < 0.4 : p > 0.85) return false;
      travel(down ? to : from);
      return true;
    };

    const wheel = (e) => {
      if (e.ctrlKey || e.metaKey || document.querySelector("dialog[open]"))
        return;
      const now = performance.now();
      const size = Math.abs(e.deltaY);
      // momentum only ever fades, so a stronger push is a new gesture
      const fresh = size > lastDelta * 1.6 + 8;
      lastWheel = now;
      lastDelta = size;
      if (raf && !(landed && fresh)) return;
      if (raf) release();
      const px = e.deltaMode ? e.deltaY * 16 : e.deltaY;
      if (px) settle(px > 0, scrollY + px);
    };
    let key = 0;
    const keydown = (e) => {
      const dir = {
        ArrowDown: 1,
        PageDown: 1,
        " ": e.shiftKey ? -1 : 1,
        ArrowUp: -1,
        PageUp: -1,
      }[e.key];
      if (!dir || e.target.closest("a, button, summary, dialog")) return;
      clearTimeout(key);
      key = setTimeout(() => !raf && settle(dir > 0), 260);
    };
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", keydown);
    return () => {
      release();
      clearTimeout(key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keydown);
    };
  }, [sections]);
}
