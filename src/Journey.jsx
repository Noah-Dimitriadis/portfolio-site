// One live map sits behind the whole page. Scrolling moves its camera down
// through the clouds to the projects, up the road past each job, to the harbour.
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { EXPERIENCE } from "./experience";
import { PROJECTS } from "./projects";
import StoaFrame from "./map/StoaFrame";
import Thunder from "./Thunder";
import usePageTravel from "./usePageTravel";
import styles from "./Journey.module.css";

// Landmarks on the map that lead to a section of the page.
const PLACES = {
  ibm: { label: "Experience", section: "experience" },
  brock: { label: "Education", section: "education" },
  harbour: { label: "Contact", section: "contact" },
};

const World = lazy(() => import("./map/World"));
const CloudLayer = lazy(() =>
  import("./map/World").then((m) => ({ default: m.CloudLayer })),
);

const hasWebGL = (() => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
})();

class MapBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// ── Projects ──────────────────────────────────────────────────────────────────

function Links({ project }) {
  return (
    <div className={styles.links}>
      {project.url && (
        <a
          className={styles.primary}
          href={project.url}
          target="_blank"
          rel="noreferrer"
        >
          {project.url.replace(/^https?:\/\//, "")} ↗
        </a>
      )}
      {project.github && (
        <a
          className={styles.quiet}
          href={project.github}
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
      )}
      {project.access && (
        <span className={styles.access}>{project.access}</span>
      )}
    </div>
  );
}

function ProjectWindow({ project, onClose }) {
  const close = useRef();
  useEffect(() => {
    close.current.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project.id, onClose]);

  return (
    <div
      className={styles.window}
      role="dialog"
      aria-labelledby="project-title"
    >
      <StoaFrame />
      <div className={styles.windowBody}>
        <button
          ref={close}
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h3 id="project-title">{project.title}</h3>
        <p className={styles.year}>{project.year}</p>
        <p>{project.desc}</p>
        <hr />
        <p className={styles.stack}>{project.tags.join(" · ")}</p>
        <Links project={project} />
      </div>
    </div>
  );
}

function ProjectList() {
  return (
    <ul className={styles.list}>
      {PROJECTS.map((p) => (
        <li key={p.id}>
          <h3>{p.title}</h3>
          <p>{p.desc}</p>
          <p className={styles.stack}>{p.tags.join(" · ")}</p>
          <Links project={p} />
        </li>
      ))}
    </ul>
  );
}

function ListDialog({ dialog }) {
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="All projects"
      onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
    >
      <div className={styles.dialogBody}>
        <button
          className={styles.close}
          onClick={() => dialog.current.close()}
          aria-label="Close"
        >
          ×
        </button>
        <h2>Projects</h2>
        <ProjectList />
      </div>
    </dialog>
  );
}

// ── Experience and contact ────────────────────────────────────────────────────

// Fades a plaque in the first time it's scrolled to.
function useReveal() {
  const ref = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ref.current.dataset.shown = "";
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return ref;
}

// A link, so usePageTravel flies it like any other jump.
const BackToMap = () => (
  <a
    href="#projects"
    className={`${styles.close} ${styles.back}`}
    aria-label="Back to the map"
  >
    ×
  </a>
);

function Job({ job, sectionRef }) {
  const plaque = useReveal();
  return (
    <section
      ref={sectionRef}
      className={styles.stop}
      id={PLACES[job.id].section}
      data-nav={`#${PLACES[job.id].section}`}
    >
      <div ref={plaque} className={styles.plaque}>
        <BackToMap />
        <p className={styles.kicker}>{job.kind}</p>
        <h2>{job.title}</h2>
        <p className={styles.org}>
          {job.org} <span>{job.date}</span>
        </p>
        {job.stats && (
          <dl className={styles.stats}>
            {job.stats.map(([n, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        )}
        {job.work?.map((w, i) => (
          <details key={w.name} name={job.id} open={i === 0}>
            <summary>{w.name}</summary>
            <p>{w.text}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Contact({ sectionRef }) {
  const plaque = useReveal();
  return (
    <section
      ref={sectionRef}
      className={`${styles.stop} ${styles.harbour}`}
      id="contact"
      data-nav="#contact"
    >
      <div ref={plaque} className={styles.plaque}>
        <BackToMap />
        <h2 className={styles.contactTitle}>Contact</h2>
        <div className={styles.links}>
          <a
            href="mailto:noahdimitriadis2004@gmail.com"
            className={styles.primary}
          >
            Email me
          </a>
          <a
            href="https://github.com/Noah-Dimitriadis"
            className={styles.quiet}
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
          <a
            href="https://www.linkedin.com/in/noah-dimitriadis-a953a526b/"
            className={styles.quiet}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn ↗
          </a>
        </div>
      </div>
      <footer className={styles.footer}>
        <span>portfolio.noahdimitriadis.com</span>
        <span>built with ♥</span>
      </footer>
    </section>
  );
}

// ── The journey ───────────────────────────────────────────────────────────────

// Drag to pan, pinch or ⌘/ctrl + scroll to zoom. Plain wheel scrolling is left
// alone. On touch screens every drag belongs to the map while it fills the screen.
function useMapGestures(world, view, enabled) {
  useEffect(() => {
    const el = world.current;
    if (!el || !enabled) return;
    const points = new Map();
    const spread = () => {
      const [a, b] = [...points.values()];
      return {
        d: Math.hypot(a.x - b.x, a.y - b.y),
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
      };
    };
    const touch = matchMedia("(pointer: coarse)").matches;
    let moved = 0; // how far this drag has gone, so it isn't taken for a click
    let speed = { x: 0, y: 0, t: 0 };
    const down = (e) => {
      if (!points.size) moved = 0;
      speed = { x: 0, y: 0, t: e.timeStamp };
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      view.current.held = true;
    };
    const move = (e) => {
      const p = points.get(e.pointerId);
      if (!p) return;
      const before = points.size === 2 && spread();
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
      moved += Math.hypot(dx, dy);
      if (points.size === 1) {
        view.current.pan?.(dx, dy);
        const ms = Math.max(1, e.timeStamp - speed.t);
        speed = {
          x: 0.6 * speed.x + (0.4 * dx) / ms,
          y: 0.6 * speed.y + (0.4 * dy) / ms,
          t: e.timeStamp,
        };
      }
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (before) {
        const after = spread();
        view.current.pan?.(after.x - before.x, after.y - before.y);
        view.current.zoom?.(after.d / before.d, after.x, after.y);
      }
    };
    const up = (e) => {
      if (!points.delete(e.pointerId) || points.size) return;
      view.current.held = false;
      // a flick glides on a little
      if (touch && e.timeStamp - speed.t < 60)
        view.current.pan?.(speed.x * 160, speed.y * 160);
    };
    const click = (e) => {
      if (moved > 8 && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    const wheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const px = e.deltaMode ? e.deltaY * 16 : e.deltaY;
      // trackpad pinches arrive as small ctrl + wheel steps
      const rate = Math.abs(px) < 40 ? 0.012 : 0.003;
      view.current.zoom?.(Math.exp(-px * rate), e.clientX, e.clientY);
    };
    const touchmove = (e) =>
      (touch || e.touches.length > 1) && e.cancelable && e.preventDefault();
    const stop = { passive: false };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, stop);
    el.addEventListener("touchmove", touchmove, stop);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel, stop);
      el.removeEventListener("touchmove", touchmove, stop);
      el.removeEventListener("click", click, true);
    };
  }, [world, view, enabled]);
}

export default function Journey({ children }) {
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [live, setLive] = useState(null); // null until the map has drawn
  const [zoom, setZoom] = useState(1);
  const [running, setRunning] = useState(true);
  const [flat, setFlat] = useState(!hasWebGL);
  const track = useRef();
  const world = useRef();
  const dialog = useRef();
  const labels = useRef({});
  const view = useRef({});
  // how far the clouds have parted, and how much they cover: World to CloudLayer
  const frame = useRef({ open: 0, cover: 1 });
  const sections = useRef([]);
  const project = PROJECTS.find((p) => p.id === selected);

  const sky = useRef();

  const go = usePageTravel(sections, view, !flat);
  useMapGestures(world, view, live && !selected);

  // Only draw while some of the map is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), {
      rootMargin: "50%",
    });
    io.observe(track.current);
    return () => io.disconnect();
  }, []);

  const onLive = useCallback((on) => {
    setLive(on);
    if (on) return;
    setSelected(null);
    setHovered(null);
  }, []);

  const close = useCallback(() => {
    setSelected((id) => {
      labels.current[id]?.focus({ preventScroll: true });
      return null;
    });
  }, []);

  // Projects open in place; landmarks take you to their section. Once there,
  // clicking anywhere off its card goes back to the whole map.
  const select = (id) => {
    const holds = (el, y) => {
      const { top, bottom } = el.getBoundingClientRect();
      return top <= y && bottom > y;
    };
    const stop = sections.current
      .slice(2)
      .find((el) => holds(el, innerHeight / 2));
    const place = PLACES[id]?.section;
    if (place && place !== stop?.id) go(`#${place}`);
    else if (stop) go("#projects");
    else setSelected(live ? id : null);
  };

  const at = (i) => (el) => (sections.current[i] = el);

  return (
    <div ref={track} className={styles.track} data-flat={flat ? "" : undefined}>
      {!flat && (
        <div
          ref={world}
          className={styles.world}
          data-live={live ? "" : undefined}
          data-zoomed={zoom > 1 ? "" : undefined}
          data-hover={hovered ? "" : undefined}
        >
          <MapBoundary onFail={() => setFlat(true)}>
            <Suspense fallback={null}>
              <World
                hovered={hovered}
                selected={selected}
                running={running}
                onHover={(id) => setHovered(live || PLACES[id] ? id : null)}
                onSelect={select}
                onLive={onLive}
                onZoom={setZoom}
                view={view}
                labels={labels}
                sections={sections}
                frame={frame}
              />
              {PROJECTS.map((p) => (
                <button
                  key={p.id}
                  ref={(el) => (labels.current[p.id] = el)}
                  className={styles.label}
                  data-active={
                    hovered === p.id || selected === p.id ? "" : undefined
                  }
                  data-hidden={
                    !live || (selected && selected !== p.id) ? "" : undefined
                  }
                  onPointerEnter={() => setHovered(p.id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(p.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setSelected(p.id)}
                >
                  {p.title}
                </button>
              ))}
              {Object.entries(PLACES).map(([id, p]) => (
                <a
                  key={id}
                  href={`#${p.section}`}
                  ref={(el) => (labels.current[id] = el)}
                  className={`${styles.label} ${styles.signpost}`}
                  data-active={hovered === id ? "" : undefined}
                  data-hidden={!live || selected ? "" : undefined}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(id)}
                  onBlur={() => setHovered(null)}
                >
                  {p.label}
                </a>
              ))}
              <CloudLayer frame={frame} running={running} />
            </Suspense>
          </MapBoundary>
        </div>
      )}

      <div
        ref={(el) => (sky.current = sections.current[0] = el)}
        className={styles.intro}
      >
        <Thunder sky={sky} view={view} />
        {children}
      </div>

      <section
        ref={at(1)}
        className={styles.stage}
        id="projects"
        data-nav="#projects"
      >
        <h2 className={styles.stageTitle}>Projects</h2>
        {flat ? (
          <ProjectList />
        ) : (
          <>
            {live === null && <p className={styles.loading}>Loading map…</p>}
            {project && <ProjectWindow project={project} onClose={close} />}
            <div
              className={styles.controls}
              data-away={project || !live ? "" : undefined}
            >
              <button onClick={() => dialog.current.showModal()}>
                <span className={styles.roomy}>View as a list</span>
                <span className={styles.tight}>List</span>
              </button>
              <div className={styles.zoom} role="group" aria-label="Map zoom">
                <button
                  onClick={() => view.current.zoom?.(1 / 1.5)}
                  disabled={zoom <= 1}
                  aria-label="Zoom out"
                >
                  −
                </button>
                <button
                  onClick={() => view.current.reset?.()}
                  disabled={zoom <= 1}
                  aria-label="Reset zoom"
                >
                  {zoom.toFixed(1)}×
                </button>
                <button
                  onClick={() => view.current.zoom?.(1.5)}
                  disabled={zoom >= 3.2}
                  aria-label="Zoom in"
                  title="Or pinch, or ⌘/Ctrl + scroll"
                >
                  +
                </button>
              </div>
              <a
                href="#experience"
                className={styles.onward}
                aria-label="Continue to Experience"
              >
                Next ↓
              </a>
            </div>
            <ListDialog dialog={dialog} />
          </>
        )}
      </section>

      {EXPERIENCE.map((job, i) => (
        <Job key={job.id} job={job} sectionRef={at(i + 2)} />
      ))}
      <Contact sectionRef={at(EXPERIENCE.length + 2)} />
    </div>
  );
}
