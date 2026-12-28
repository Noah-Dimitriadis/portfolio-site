// Scripted scrolling: the glide between the intro and the map, which isn't a
// stretch to stop in, and every jump to a section (nav, signposts, buildings).
import { useCallback, useEffect, useRef } from "react";

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const FADE_MS = 160; // as in Journey.module.css
const FLIGHT_MS = 1150;
const NEAR = 2; // px that still count as being at the map

const placeOf = (hash) => {
  if (hash === "#top") return 0;
  const el = document.getElementById(hash.slice(1));
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return Math.max(0, scrollY + el.getBoundingClientRect().top - margin);
};

export default function usePageTravel(sections, view, enabled) {
  const go = useRef(null);

  useEffect(() => {
    const touch = matchMedia("(pointer: coarse)").matches;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let side = 0; // of the map the last touch began on: -1 above, 1 below
    let raf = 0; // set while gliding, and until the wheel's momentum runs out
    let landed = 0;
    let lastWheel = 0;
    let lastDelta = 0;

    // Touch flicks can't be steered from script, so CSS snapping catches the ones
    // coming down from the intro (Journey.module.css). It is on for nothing else:
    // left on, phones drag you back to the map whenever the page is redrawn.
    const catchFlicks = (on) => root.toggleAttribute("data-catch", on);

    const release = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      root.style.overflow = "";
    };
    const travel = (goal, ms = 850, lock = !touch) => {
      release();
      catchFlicks(false);
      const start = scrollY;
      const t0 = performance.now();
      // Browsers ignore preventDefault once a wheel scroll is under way, so user
      // scrolling is switched off outright for the length of the glide.
      if (lock) root.style.overflow = "hidden";
      landed = 0;
      const step = (now) => {
        const t = calm ? 1 : Math.min(1, Math.max(0, now - t0) / ms);
        const to = goal();
        scrollTo({ top: start + (to - start) * ease(t), behavior: "instant" });
        if (t === 1) landed ||= now;
        const spent = landed && (now - lastWheel > 120 || now - landed > 1500);
        if (spent) release();
        else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    // Jumps that would rush past other sections don't scroll through them. The
    // cards fade, the page moves at once, and the camera flies straight over.
    let hop = [];
    const land = () => {
      hop.forEach(clearTimeout);
      hop = [];
      root.removeAttribute("data-flying");
    };
    const skips = (hash) => {
      const all = sections.current;
      const here = all.findLastIndex(
        (el) => el.getBoundingClientRect().top <= innerHeight / 2,
      );
      const there =
        hash === "#top" ? 0 : all.findIndex((el) => el.id === hash.slice(1));
      return there >= 0 && Math.abs(there - Math.max(0, here)) > 1;
    };
    const fly = (hash) => {
      release();
      catchFlicks(false);
      root.setAttribute("data-flying", "");
      hop = [
        setTimeout(() => {
          view.current.fly(FLIGHT_MS);
          scrollTo({ top: placeOf(hash), behavior: "instant" });
        }, FADE_MS),
        setTimeout(land, FADE_MS + FLIGHT_MS * 0.85),
      ];
    };

    go.current = (hash) => {
      land();
      side = 0; // this is a jump, not a flick to be caught at the map
      if (enabled && !calm && view.current.fly && skips(hash)) return fly(hash);
      const far = Math.abs(placeOf(hash) - scrollY) / innerHeight;
      travel(() => placeOf(hash), Math.min(1500, 750 + 200 * far));
    };
    const click = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey)
        return;
      e.preventDefault();
      const hash = link.getAttribute("href");
      if (location.hash !== hash) history.pushState(null, "", hash);
      go.current(hash);
      // keep keyboard and screen reader users in step, as a plain link would
      const el = document.getElementById(hash.slice(1));
      el?.setAttribute("tabindex", "-1");
      el?.focus({ preventScroll: true });
    };
    document.addEventListener("click", click);

    // ── Intro ⇄ map ──
    const range = () => {
      const [intro, map] = sections.current.map((el) =>
        el.getBoundingClientRect(),
      );
      return {
        from: Math.max(0, scrollY + intro.bottom - innerHeight),
        to: Math.round(scrollY + map.top),
      };
    };
    const settle = (down, y = scrollY) => {
      const { from, to } = range();
      if (y <= from || y >= to) return false;
      const p = (y - from) / (to - from);
      if (down ? p < 0.4 : p > 0.85) return false;
      travel(() => (down ? range().to : range().from));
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

    // On touch screens, wait for the page to come to rest, then finish the job:
    // out of the clouds one way or the other, or square with the map if it's
    // only just off it.
    let fingers = 0;
    let idle = 0;
    let last = scrollY;
    let down = true;
    const rest = () => {
      if (fingers || raf || hop.length) return;
      const { from, to } = range();
      const off = scrollY - to;
      // set while at rest, so it's in place before the next flick begins
      catchFlicks(off < -NEAR);
      if (Math.abs(off) <= NEAR) return;
      if (off > 0 && off < innerHeight * (down ? 0.2 : 0.5))
        travel(() => range().to, 500);
      else if (off < 0 && scrollY > from + NEAR) {
        const p = (scrollY - from) / (to - from);
        const on = down ? p > 0.25 : p > 0.75;
        travel(() => (on ? range().to : range().from), 650);
      }
    };
    const wait = () => {
      clearTimeout(idle);
      idle = setTimeout(rest, 140);
    };
    const touchstart = (e) => {
      fingers = e.touches.length;
      if (raf) release();
      const off = scrollY - range().to;
      side = Math.abs(off) <= NEAR ? 0 : Math.sign(off);
    };
    const touchend = (e) => {
      fingers = e.touches.length;
      wait();
    };
    const scroll = () => {
      if (scrollY !== last) down = scrollY > last;
      last = scrollY;
      // a flick too hard for the snapping still stops at the map, not past it
      if (side && !fingers && !raf && (scrollY - range().to) * side < -NEAR) {
        side = 0;
        travel(() => range().to, 450, true);
      }
      wait();
    };

    if (enabled && touch) wait();

    const passive = { passive: true };
    const on = !enabled
      ? []
      : touch
        ? [
            ["touchstart", touchstart],
            ["touchend", touchend],
            ["touchcancel", touchend],
            ["scroll", scroll],
          ]
        : [
            ["wheel", wheel],
            ["keydown", keydown],
          ];
    on.forEach(([type, fn]) => window.addEventListener(type, fn, passive));
    return () => {
      release();
      land();
      catchFlicks(false);
      clearTimeout(key);
      clearTimeout(idle);
      document.removeEventListener("click", click);
      on.forEach(([type, fn]) => window.removeEventListener(type, fn));
    };
  }, [sections, view, enabled]);

  return useCallback((hash) => go.current?.(hash), []);
}
