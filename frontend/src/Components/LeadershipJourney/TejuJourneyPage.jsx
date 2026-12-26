import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowDown } from "react-icons/fi";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getTejuState } from "../../Utility/mediaRegistry";
import "./leadershipJourney.css";

// Lazy-load real-time WebGL components only when explicitly enabled (?render=webgl or user toggle)
const JourneyStage3D = lazy(() => import("./JourneyStage3D"));
const TejuPortrait3D = lazy(() => import("./TejuPortrait3D"));

const PLATE_MAP = [
  { id: 0, src: "/leadership-journey/renders/portrait_stage.webp" },
  { id: 1, src: "/leadership-journey/renders/roots_hero.webp" },
  { id: 2, src: "/leadership-journey/renders/workshop_1987.webp" },
  { id: 3, src: "/leadership-journey/renders/modern_plant.webp" },
  { id: 4, src: "/leadership-journey/renders/vision_2035.webp" },
  { id: 5, src: "/leadership-journey/company/team_hq.webp" },
  { id: 6, src: "/leadership-journey/renders/portrait_stage.webp" },
];

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: "ch-1", num: "01", label: "The Man" },
  { id: "ch-2", num: "02", label: "The Roots" },
  { id: "ch-3", num: "03", label: "1987 Foundation" },
  { id: "ch-4", num: "04", label: "Leadership & Vision" },
  { id: "ch-5", num: "05", label: "Vision 2035" },
  { id: "ch-6", num: "06", label: "People First" },
  { id: "ch-7", num: "07", label: "The Philosophy" },
];

const MANTRA = [
  "THINK BIG.",
  "START SMALL.",
  "WORK HARD.",
  "GROW TOGETHER.",
];

function detectCapabilities() {
  if (typeof window === "undefined") return { ok: false, lowPower: true };
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
    if (!gl) return { ok: false, lowPower: true };
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
    const isSoftware = /swiftshader|llvmpipe|software/i.test(renderer);
    const mobileSmall = window.innerWidth < 768 && (navigator.hardwareConcurrency || 4) <= 4;
    return { ok: true, lowPower: isSoftware || mobileSmall };
  } catch {
    return { ok: false, lowPower: true };
  }
}

export default function TejuJourneyPage() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef(null);
  const tejuState = getTejuState();
  const [render3D, setRender3D] = useState(() => {
    try {
      const mode = new URLSearchParams(window.location.search).get("render");
      if (mode === "webgl") return true;
      if (mode === "cinematic") return false;
    } catch {}
    return tejuState.mode === "webgl";
  });
  const [activeChapter, setActiveChapter] = useState(() => tejuState.activeChapter || 0);
  const [rootsLit, setRootsLit] = useState(0);
  const [visionValue, setVisionValue] = useState(0);
  const [mantraIndex, setMantraIndex] = useState(0);
  const [caps] = useState(() => detectCapabilities());
  const [reducedMotion, setReducedMotion] = useState(false);

  const toggle3DMode = useCallback(() => {
    setRender3D((prev) => {
      const next = !prev;
      tejuState.mode = next ? "webgl" : "cinematic";
      return next;
    });
  }, [tejuState]);

  // SEO & document metadata
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Teju Baghel — Leadership Journey | Jai Hind Group";
    window.scrollTo(0, 0);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onMq);

    return () => {
      document.title = prevTitle;
      mq.removeEventListener?.("change", onMq);
    };
  }, []);

  // Scroll-scrubbed master timeline driving 3D stage, progress bar, numbers & active chapter
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateFromScroll = () => {
      const maxScroll = Math.max(1, el.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      progressRef.current = p;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Active chapter index (persisted across route navigation)
      const ch = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length));
      tejuState.progress = p;
      tejuState.activeChapter = ch;
      setActiveChapter((prev) => (prev === ch ? prev : ch));

      // Chapter 2 node highlighting (Faridabad -> Mathura & Barsana -> Rudrapur)
      const rLocal = (p - 0.12) / 0.16;
      const lit = rLocal < 0.25 ? 0 : rLocal < 0.6 ? 1 : 2;
      setRootsLit((prev) => (prev === lit ? prev : lit));

      // Chapter 5 ₹1,000 CRORE scroll-controlled counter
      const vLocal = Math.max(0, Math.min(1, (p - 0.56) / 0.11));
      const eased = 1 - Math.pow(1 - vLocal, 3);
      const targetNum = Math.round(eased * 1000);
      setVisionValue((prev) => (prev === targetNum ? prev : targetNum));

      // Chapter 7 mantra sequential reveal
      const mLocal = Math.max(0, Math.min(1, (p - 0.84) / 0.14));
      const mCount = Math.min(MANTRA.length, Math.floor(mLocal * (MANTRA.length + 0.45)) + 1);
      setMantraIndex((prev) => (prev === mCount ? prev : mCount));
    };

    // Use GSAP ScrollTrigger for smooth scrubbed chapter text reveals
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.utils.toArray(".tj-reveal").forEach((node) => {
          gsap.fromTo(
            node,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: "power2.out",
              scrollTrigger: {
                trigger: node,
                start: "top 86%",
                end: "top 48%",
                scrub: 0.4,
              },
            }
          );
        });
      }
    }, rootRef);

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);

    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      ctx.revert();
    };
  }, [reducedMotion]);

  // If reduced motion is active, ensure final numbers & mantra are readable immediately
  useEffect(() => {
    if (reducedMotion) {
      setVisionValue(1000);
      setMantraIndex(MANTRA.length);
      setRootsLit(2);
    }
  }, [reducedMotion]);

  const scrollToChapter = useCallback((idx) => {
    const target = document.getElementById(CHAPTERS[idx]?.id);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    }
  }, [reducedMotion]);

  const goBack = useCallback(() => {
    navigate("/about-us/management-and-leadership");
  }, [navigate]);

  // Keyboard navigation between chapters & Escape to return
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        goBack();
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        if (["INPUT", "TEXTAREA", "BUTTON"].includes(document.activeElement?.tagName)) return;
        if (activeChapter < CHAPTERS.length - 1) {
          e.preventDefault();
          scrollToChapter(activeChapter + 1);
        }
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        if (["INPUT", "TEXTAREA", "BUTTON"].includes(document.activeElement?.tagName)) return;
        if (activeChapter > 0) {
          e.preventDefault();
          scrollToChapter(activeChapter - 1);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeChapter, goBack, scrollToChapter]);

  return (
    <div ref={rootRef} className="tj-root">
      {/* Global hairline scroll progress */}
      <div className="tj-progress-bar" aria-hidden="true">
        <div ref={progressBarRef} className="tj-progress-fill" style={{ transform: "scaleX(0)" }} />
      </div>

      {/* Lightweight pre-rendered Blender WebP plates by default (zero WebGL overhead); optional WebGL 3D mode */}
      {render3D && caps.ok && !reducedMotion ? (
        <Suspense fallback={
          <div className="tj-stage-wrap" aria-hidden="true">
            <div className="tj-plate-stack">
              {PLATE_MAP.map((plate) => (
                <img
                  key={plate.id}
                  src={plate.src}
                  alt=""
                  loading={plate.id <= 1 ? "eager" : "lazy"}
                  className={`tj-plate is-fallback ${activeChapter === plate.id ? "is-active" : ""}`}
                />
              ))}
            </div>
            <div className="tj-stage-vignette" />
            <div className="tj-grain" />
          </div>
        }>
          <JourneyStage3D
            activeChapter={activeChapter}
            progressRef={progressRef}
            webglOk={caps.ok}
            reducedMotion={reducedMotion}
            lowPower={caps.lowPower}
          />
        </Suspense>
      ) : (
        <div className="tj-stage-wrap" aria-hidden="true">
          <div className="tj-plate-stack">
            {PLATE_MAP.map((plate) => (
              <img
                key={plate.id}
                src={plate.src}
                alt=""
                decoding="async"
                loading={plate.id <= 1 ? "eager" : "lazy"}
                className={`tj-plate is-fallback ${activeChapter === plate.id ? "is-active" : ""}`}
              />
            ))}
          </div>
          <div className="tj-stage-vignette" />
          <div className="tj-grain" />
        </div>
      )}

      {/* Minimal fixed top bar */}
      <header className="tj-topbar">
        <button type="button" onClick={goBack} className="tj-back" aria-label="Back to About Us">
          <FiArrowLeft size={15} />
          <span>Back to About Us</span>
        </button>

        <div className="tj-brand-mark" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {caps.ok && !reducedMotion && (
            <button
              type="button"
              onClick={toggle3DMode}
              className="tj-back"
              style={{ fontSize: 11, padding: "6px 12px" }}
              title="Switch between pre-rendered cinematic plates and live WebGL 3D"
            >
              {render3D ? "Cinematic Plates" : "Live 3D"}
            </button>
          )}
          <span>Jai Hind Group</span>
          <img
            src="/leadership-journey/company/logo_jh.webp"
            alt="Jai Hind Autotech"
            className="tj-brand-logo"
          />
        </div>
      </header>

      {/* Desktop Chapter Navigation Rail */}
      <nav className="tj-rail" aria-label="Journey chapters">
        {CHAPTERS.map((ch, i) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollToChapter(i)}
            aria-current={activeChapter === i ? "step" : undefined}
            aria-label={`Chapter ${ch.num}: ${ch.label}`}
            className={`tj-rail-btn ${activeChapter === i ? "is-active" : ""}`}
          >
            <span className="tj-rail-label">
              {ch.num} — {ch.label}
            </span>
            <span className="tj-rail-dot" />
          </button>
        ))}
      </nav>

      {/* Mobile Bottom HUD */}
      <div className="tj-mobile-hud" aria-live="polite">
        <b>{CHAPTERS[activeChapter]?.num}</b>
        <span>/ 07</span>
        <span>·</span>
        <span>{CHAPTERS[activeChapter]?.label}</span>
      </div>

      {/* ==================== 7-CHAPTER CONTINUOUS STORY ==================== */}
      <main className="tj-story">
        {/* CHAPTER 1 — THE MAN BEHIND THE VISION */}
        <article id="ch-1" className="tj-chapter tj-chapter--hero" aria-labelledby="ch1-title">
          <div className="tj-sticky">
            <div className="tj-hero-grid">
              <div>
                <motion.span
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.1 }}
                  className="tj-eyebrow"
                >
                  Chapter 01 — The Man Behind The Vision
                </motion.span>

                <motion.h1
                  id="ch1-title"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.2 }}
                  className="tj-title-hero tj-display"
                >
                  TEJU <br />
                  <span className="tj-gold-text">BAGHEL</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.38 }}
                  className="tj-hero-role"
                >
                  Managing Director &nbsp;|&nbsp; Jai Hind Group
                </motion.p>

                <div className="tj-hero-traits">
                  <motion.span
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65, delay: 0.56 }}
                  >
                    An Entrepreneur.
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65, delay: 0.76 }}
                  >
                    A Visionary.
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65, delay: 0.96 }}
                    className="tj-gold-text"
                    style={{ fontWeight: 500 }}
                  >
                    A Self-Made Leader.
                  </motion.span>
                </div>

                <div className="tj-scroll-cue" aria-hidden="true">
                  <span className="tj-scroll-line" />
                  <span>Scroll to begin the journey</span>
                  <FiArrowDown size={13} />
                </div>
              </div>

              {render3D && caps.ok && !reducedMotion ? (
                <Suspense fallback={
                  <div className="tj-portrait-frame">
                    <div className="tj-portrait-halo" aria-hidden="true" />
                    <img
                      src="/leadership-journey/textures/teju_hero_cutout.webp"
                      alt="Teju Baghel, Managing Director of Jai Hind Group"
                      className="tj-portrait-fallback"
                    />
                  </div>
                }>
                  <TejuPortrait3D
                    progressRef={progressRef}
                    webglOk={caps.ok}
                    reducedMotion={reducedMotion}
                    variant="hero"
                  />
                </Suspense>
              ) : (
                <div className="tj-portrait-frame">
                  <div className="tj-portrait-halo" aria-hidden="true" />
                  <img
                    src="/leadership-journey/textures/teju_hero_cutout.webp"
                    alt="Teju Baghel, Managing Director of Jai Hind Group"
                    className="tj-portrait-fallback"
                    decoding="async"
                  />
                </div>
              )}
            </div>
          </div>
        </article>

        {/* CHAPTER 2 — THE ROOTS */}
        <article id="ch-2" className="tj-chapter" aria-labelledby="ch2-title">
          <div className="tj-sticky">
            <div style={{ maxWidth: 680 }}>
              <div className="tj-panel tj-reveal">
                <span className="tj-eyebrow">Chapter 02 — The Roots</span>
                <h2 id="ch2-title" className="tj-title-xl tj-display">
                  Three Regions. <span className="tj-gold-text">One Determination.</span>
                </h2>
                <p className="tj-copy">
                  Teju Baghel is an entrepreneur and manufacturing leader with a strong belief in
                  innovation, continuous learning and business excellence.
                </p>
                <p className="tj-copy" style={{ marginTop: 14 }}>
                  Born in Faridabad, Haryana, with roots in Mathura and Barsana, Uttar Pradesh, his
                  professional journey is based in Rudrapur, Uttarakhand.
                </p>
                <p className="tj-copy" style={{ marginTop: 14 }}>
                  With formal education up to Class 9, he believes that success is not defined by
                  degrees alone, but by practical knowledge, skills, determination and the courage
                  to think differently.
                </p>

                <div className="tj-roots-stops">
                  <div className={`tj-stop-card ${rootsLit >= 0 ? "is-lit" : ""}`}>
                    <small>Birthplace</small>
                    <strong>Faridabad</strong>
                    <span>Haryana</span>
                  </div>
                  <div className={`tj-stop-card ${rootsLit >= 1 ? "is-lit" : ""}`}>
                    <small>Family Roots</small>
                    <strong>Mathura &amp; Barsana</strong>
                    <span>Uttar Pradesh</span>
                  </div>
                  <div className={`tj-stop-card ${rootsLit >= 2 ? "is-lit" : ""}`}>
                    <small>Professional Journey</small>
                    <strong>Rudrapur</strong>
                    <span>Uttarakhand</span>
                  </div>
                </div>

                <span className="tj-note">
                  Symbolic 3D geographical visualization connecting key chapters of his journey
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* CHAPTER 3 — THE FOUNDATION */}
        <article id="ch-3" className="tj-chapter" aria-labelledby="ch3-title">
          <div className="tj-sticky">
            <div style={{ maxWidth: 640, marginLeft: "auto" }}>
              <div className="tj-panel tj-reveal">
                <span className="tj-eyebrow">Chapter 03 — The Foundation</span>
                <p className="tj-monument-year tj-display tj-gold-text" aria-label="Year 1987">
                  1987
                </p>
                <h2 id="ch3-title" className="tj-title-xl tj-display" style={{ marginBottom: 14 }}>
                  Built on Inspiration. Expanded with Vision.
                </h2>
                <p className="tj-copy">
                  His journey began with inspiration from his family&apos;s business foundation,
                  established by his father in 1987. Through dedication and entrepreneurial vision,
                  he has contributed to building and expanding Jai Hind Group across multiple
                  manufacturing locations.
                </p>
                <span className="tj-note">
                  Artistic visualization honoring the 1987 family foundation &amp; evolution into modern manufacturing
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* CHAPTER 4 — LEADERSHIP AND BUSINESS VISION */}
        <article id="ch-4" className="tj-chapter" aria-labelledby="ch4-title">
          <div className="tj-sticky">
            <div style={{ maxWidth: 650 }}>
              <div className="tj-panel tj-reveal">
                <span className="tj-eyebrow">Chapter 04 — Leadership &amp; Business Vision</span>
                <h2 id="ch4-title" className="tj-title-xl tj-display">
                  Engineering Excellence &amp; <span className="tj-gold-text">Electric Mobility</span>
                </h2>
                <p className="tj-copy">
                  As Managing Director of Jai Hind Group, his focus is on automotive manufacturing,
                  engineering excellence, electric mobility and sustainable business growth.
                </p>
                <p className="tj-copy" style={{ marginTop: 14 }}>
                  His vision is to build Jai Hind Group into a professionally managed,
                  technologically advanced and globally competitive Indian enterprise.
                </p>

                <div className="tj-brand-row">
                  <div className="tj-brand-card">
                    <img
                      src="/leadership-journey/company/jaihind_plant.webp"
                      alt="Jai Hind Autotech manufacturing facility"
                      loading="lazy"
                    />
                    <strong>Jai Hind Autotech</strong>
                    <span>Automotive Manufacturing &amp; Precision Engineering</span>
                  </div>
                  <div className="tj-brand-card">
                    <img
                      src="/leadership-journey/company/jhev_building.webp"
                      alt="Jai Hind EV Motors facility facade"
                      loading="lazy"
                    />
                    <strong>Jai Hind EV Motors</strong>
                    <span>Electric Mobility &amp; Sustainable Growth</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* CHAPTER 5 — VISION 2035 */}
        <article id="ch-5" className="tj-chapter" aria-labelledby="ch5-title">
          <div className="tj-sticky">
            <div className="tj-vision-center tj-panel tj-reveal">
              <span className="tj-vision-badge">Future Business Target</span>
              <span className="tj-eyebrow" style={{ marginBottom: 8 }}>
                Chapter 05 — The Horizon Ahead
              </span>
              <h2 id="ch5-title" className="tj-title-xl tj-display" style={{ marginBottom: 4 }}>
                VISION 2035
              </h2>
              <p className="tj-vision-target tj-display tj-gold-text">
                ₹{visionValue.toLocaleString("en-IN")} CRORE
              </p>
              <p className="tj-copy" style={{ textAlign: "center", marginTop: 12 }}>
                Aiming to build a ₹1,000 Crore business by 2035.
              </p>
              <p className="tj-copy" style={{ textAlign: "center", marginTop: 8, color: "rgba(210,214,224,0.84)" }}>
                Through manufacturing expansion, advanced technology, customer trust, innovation
                and new business opportunities.
              </p>
              <span className="tj-note">
                Artistic visualization of a future target — not an already achieved financial milestone
              </span>
            </div>
          </div>
        </article>

        {/* CHAPTER 6 — PEOPLE FIRST */}
        <article id="ch-6" className="tj-chapter" aria-labelledby="ch6-title">
          <div className="tj-sticky">
            <div className="tj-people-grid">
              <div className="tj-panel tj-reveal">
                <span className="tj-eyebrow">Chapter 06 — People First</span>
                <h2 id="ch6-title" className="tj-title-xl tj-display">
                  Built by People, <span className="tj-gold-text">Not Just Machines</span>
                </h2>
                <p className="tj-copy">
                  I strongly believe that an organisation is built by its people, not just by
                  machines and infrastructure.
                </p>
                <p className="tj-copy" style={{ marginTop: 14 }}>
                  Every worker, employee, engineer, manager and team member is an important part of
                  our journey. My commitment is to create opportunities, encourage talent, ensure
                  workplace safety and build a culture where everyone grows together.
                </p>

                <div className="tj-beyond">
                  <h3>Beyond Business</h3>
                  <p className="tj-copy">
                    A sports and fitness enthusiast, family-oriented individual and believer in
                    social responsibility. I value discipline, teamwork, relationships and giving
                    back to society.
                  </p>
                </div>
              </div>

              <div className="tj-photo-stack tj-reveal">
                <figure className="tj-photo-card tj-photo-card--main">
                  <img
                    src="/leadership-journey/company/team_hq.webp"
                    alt="Teju Baghel with the Jai Hind Group team in front of headquarters"
                    loading="lazy"
                  />
                  <figcaption className="tj-photo-caption">
                    Jai Hind Group Team — Headquarters
                  </figcaption>
                </figure>
                <figure className="tj-photo-card tj-photo-card--sub">
                  <img
                    src="/leadership-journey/company/acma_tpm_team.webp"
                    alt="Jai Hind Auto Tech employees at ACMA TPM practices launch"
                    loading="lazy"
                  />
                  <figcaption className="tj-photo-caption">
                    People, Engineers &amp; Leaders — Workplace Culture
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </article>

        {/* CHAPTER 7 — THE PHILOSOPHY */}
        <article id="ch-7" className="tj-chapter tj-chapter--hero" aria-labelledby="ch7-title">
          <div className="tj-sticky">
            <div className="tj-hero-grid">
              <div>
                <span className="tj-eyebrow">Chapter 07 — The Philosophy</span>
                <h2 id="ch7-title" className="sr-only">
                  The Philosophy of Teju Baghel
                </h2>

                <div className="tj-mantra tj-display" aria-label="Core philosophy">
                  {MANTRA.map((line, i) => (
                    <span
                      key={line}
                      className={`tj-mantra-word ${i === MANTRA.length - 1 ? "tj-gold-text" : ""}`}
                      style={{
                        opacity: i < mantraIndex ? 1 : 0.16,
                        transform: i < mantraIndex ? "translateY(0)" : "translateY(14px)",
                      }}
                    >
                      {line}
                    </span>
                  ))}
                </div>

                <blockquote className="tj-quote tj-serif">
                  &ldquo;My identity is not defined by my degree, but by my thinking, actions and
                  achievements.&rdquo;
                </blockquote>

                <div className="tj-signature">
                  <strong>Teju Baghel</strong>
                  <span>Managing Director · Jai Hind Group</span>
                  <small>Jai Hind Autotech &nbsp;|&nbsp; Jai Hind EV Motors</small>
                </div>

                <button type="button" onClick={goBack} className="tj-end-cta">
                  <FiArrowLeft size={15} />
                  <span>Return to About Us</span>
                </button>
              </div>

              {render3D && caps.ok && !reducedMotion ? (
                <Suspense fallback={
                  <div className="tj-portrait-frame">
                    <div className="tj-portrait-halo" aria-hidden="true" />
                    <img
                      src="/leadership-journey/textures/teju_hero_cutout.webp"
                      alt="Teju Baghel, Managing Director of Jai Hind Group"
                      className="tj-portrait-fallback"
                    />
                  </div>
                }>
                  <TejuPortrait3D
                    progressRef={progressRef}
                    webglOk={caps.ok}
                    reducedMotion={reducedMotion}
                    variant="finale"
                  />
                </Suspense>
              ) : (
                <div className="tj-portrait-frame">
                  <div className="tj-portrait-halo" aria-hidden="true" />
                  <img
                    src="/leadership-journey/textures/teju_hero_cutout.webp"
                    alt="Teju Baghel, Managing Director of Jai Hind Group"
                    className="tj-portrait-fallback"
                    decoding="async"
                  />
                </div>
              )}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
