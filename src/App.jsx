import { useEffect, useRef, useState } from "react";
import styles from "./App.module.css";
import Journey from "./Journey";
import StoaFrame from "./map/StoaFrame";

// ── Data — fill these in ──────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

const SKILLS = [
  { label: "Kubernetes / OpenShift", highlight: true },
  { label: "Python", highlight: true },
  { label: "Docker", highlight: true },
  { label: "CI/CD", highlight: true },
  { label: "Helmfile", highlight: true },
  { label: "FastAPI", highlight: false },
  { label: "FastMCP", highlight: false },
  { label: "IBM Cloud / ROKS", highlight: false },
  { label: "Redis", highlight: false },
  { label: "PostgreSQL", highlight: false },
  { label: "Linux", highlight: false },
  { label: "Polars", highlight: false },
  { label: "Alembic", highlight: false },
  { label: "Typer", highlight: false },
  { label: "Claude API", highlight: false },
  { label: "whisper.cpp", highlight: false },
];

// ── Sub-components ────────────────────────────────────────────────────────────

// The section under the middle of the screen, for the nav.
function useCurrentSection() {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          setCurrent((was) =>
            e.isIntersecting
              ? e.target.dataset.nav
              : was === e.target.dataset.nav
                ? null
                : was,
          );
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-nav]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return current;
}

function Nav() {
  const current = useCurrentSection();
  const [open, setOpen] = useState(false); // phones only
  const nav = useRef();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key ? e.key === "Escape" : !nav.current.contains(e.target))
        setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <nav ref={nav} className={styles.nav}>
      <a href="#top" className={styles.navLogo}>
        Noah Dimitriadis
      </a>
      <button
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <div
        id="nav-links"
        className={styles.navLinks}
        data-open={open ? "" : undefined}
        onClick={(e) => e.target.closest("a") && setOpen(false)}
      >
        {NAV_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            aria-current={current === l.href ? "true" : undefined}
          >
            {l.label}
          </a>
        ))}
        <a href="/resume.pdf" download className={styles.menuOnly}>
          Résumé ↓
        </a>
      </div>
      <a href="/resume.pdf" download className={styles.navCta}>
        Résumé ↓
      </a>
    </nav>
  );
}

// Set like the quote widget: a framed museum label beside a framed portrait.
function Hero() {
  return (
    <section className={styles.hero} id="top">
      <div className={styles.label} data-solid>
        <StoaFrame unit={1.6} />
        <div className={styles.labelText}>
          <h1>Noah Dimitriadis</h1>
          <p className={styles.trade}>
            Software engineer &amp; infrastructure enthusiast
          </p>
          <hr />
          <p>
            I build things that run in production. Currently working on
            Kubernetes/OpenShift infra and internal AI tooling at IBM. Outside
            of work I run a home server, build a fantasy-football analytics
            platform, and I'm building a Claude-powered pipeline that turns
            lecture recordings into study notes.
          </p>
          <p className={styles.source}>
            CS @ Brock University · IBM co-op · Sharon, ON
          </p>
          <div className={styles.heroActions}>
            <a href="#projects" className={styles.btnPrimary}>
              View projects
            </a>
            <a href="#contact" className={styles.btnGhost}>
              Get in touch
            </a>
          </div>
        </div>
      </div>

      <div className={styles.portrait} data-solid>
        <img
          className={styles.picture}
          src="/headshot.jpeg"
          width="580"
          height="776"
          alt="Noah Dimitriadis"
        />
        <StoaFrame unit={1.6} open />
      </div>
    </section>
  );
}

// Cut into a temple frieze along the foot of the intro.
function Skills() {
  const row = (main) =>
    SKILLS.filter((s) => s.highlight === main).map((s) => (
      <li key={s.label}>{s.label}</li>
    ));
  return (
    <section className={styles.frieze} id="skills" data-solid>
      <h2>Skills &amp; Tools</h2>
      <ul className={styles.skillsMain}>{row(true)}</ul>
      <ul className={styles.skillsRest}>{row(false)}</ul>
    </section>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Journey>
          <Hero />
          <Skills />
        </Journey>
      </main>
    </>
  );
}
