"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, LayoutGrid, Move } from "lucide-react";
import {
  ACCENT, ARCHIVE_PROJECTS, ASIDE, BRAND, CITY, EMAIL, EYEBROW, LEDE, LINKS, NOW, PRACTICE, PROCESS, PROJECTS,
  QUOTE, QUOTE_AUTHOR, QUOTE_ROLE, REGION, ROLE, SELECTED_PROJECTS, TIMEZONE, TOOLS, emphasisParts, pad2, projectLabel,
  type Project,
} from "@/lib/data";
import { fontFamilies } from "@/lib/fonts";
import { glideTo } from "@/lib/geometry";
import { paintAtlas, paintContactSheet, waitForPlateFonts } from "@/lib/platePainter";
import { S, on } from "@/lib/state";
import { useFitText } from "@/lib/useFitText";
import LoadingScreen from "./LoadingScreen";
import PlateCanvas from "./PlateCanvas";
import ProjectDialog from "./ProjectDialog";

const Globe = dynamic(() => import("./Globe"), { ssr: false });
gsap.registerPlugin(ScrollTrigger, SplitText);

function localClock() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("hour")}:${get("minute")}:${get("second")}`;
}

function ArchiveRow({ project: p }: { project: Project }) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      className="index-row"
      aria-label={`Open ${p.title}, ${p.discipline}, ${p.year}`}
    >
      <span className="label idx-num">{pad2(p.number)}</span>
      <span className="idx-title-wrap"><i className="idx-dot" aria-hidden="true" /><span className="idx-title">{p.title}</span></span>
      <span className="label muted idx-discipline">{p.discipline}</span>
      <span className="label muted idx-year">{p.year}</span>
      <ArrowUpRight size={14} strokeWidth={1.5} className="idx-arrow" aria-hidden="true" />
    </Link>
  );
}

export default function Portfolio() {
  const [webgl, setWebgl] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [atlas, setAtlas] = useState<HTMLCanvasElement | null>(null);
  const [dialogProject, setDialogProject] = useState<number | null>(null);
  const [hoverProject, setHoverProject] = useState(-1);
  const [captionProject, setCaptionProject] = useState(SELECTED_PROJECTS[0]?.number ?? 1);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [navMoreOpen, setNavMoreOpen] = useState(false);
  const [introState, setIntroState] = useState<"pending" | "done">("pending");
  const [loading, setLoading] = useState(true);
  const [atlasPainted, setAtlasPainted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [vh, setVh] = useState(900);

  const rootRef = useRef<HTMLDivElement>(null);
  const nameFitRef = useRef<HTMLSpanElement>(null);
  const nameMobileFitRef = useRef<HTMLSpanElement>(null);
  const footerNameFitRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const navMoreRef = useRef<HTMLDetailsElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const captionTitleRef = useRef<HTMLSpanElement>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);
  const globeHostRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<HTMLElement>(null);
  const practiceRef = useRef<HTMLElement>(null);
  const archiveRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstPlateRef = useRef<HTMLCanvasElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const introStartedRef = useRef(false);
  const tagPosRef = useRef({ x: -200, y: -200 });
  const changingRef = useRef(false);
  const openProjectRef = useRef<(project: number) => void>(() => {});

  // Fit the display names to their containers.
  const caps = { desktop: vh * 0.36, mobile: vh * 0.2, footer: vh * 0.3 };
  useFitText(nameFitRef, [reduced, vh], { max: caps.desktop });
  useFitText(nameMobileFitRef, [reduced, vh], { max: caps.mobile });
  useFitText(footerNameFitRef, [vh], { max: caps.footer });

  // ---- Capabilities and reduced motion.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      S.reduced = mq.matches;
      setReduced(mq.matches);
      setVh(window.innerHeight);
      if (mq.matches) {
        introStartedRef.current = true;
        setIntroState("done");
        setLoading(false);
        document.documentElement.classList.remove("is-loading");
      }
    };
    sync();
    mq.addEventListener("change", sync);
    let has = false;
    try { has = !!document.createElement("canvas").getContext("webgl2"); } catch { has = false; }
    const init = () => setWebgl(has);
    queueMicrotask(init);
    const resize = () => setVh(window.innerHeight);
    window.addEventListener("resize", resize);
    return () => { mq.removeEventListener("change", sync); window.removeEventListener("resize", resize); };
  }, []);

  // ---- Local clock.
  useEffect(() => {
    const paint = () => {
      const now = localClock();
      document.querySelectorAll<HTMLElement>("[data-clock]").forEach((el) => { el.textContent = now; });
    };
    paint();
    const id = window.setInterval(paint, 1000);
    return () => window.clearInterval(id);
  }, []);

  // ---- Paint the selected-projects atlas (or the 2D contact sheet without WebGL) after the fonts load.
  useEffect(() => {
    if (!webgl) return;
    let cancelled = false;
    const cellW = window.innerWidth < 768 ? 256 : 384;
    const canvas = document.createElement("canvas");
    canvas.width = cellW * 8;
    canvas.height = Math.round(cellW * 1.25) * 6;
    paintAtlas(canvas, 8, ACCENT, fontFamilies).then(() => {
      if (!cancelled) {
        setAtlas(canvas);
        setAtlasPainted(true);
      }
    });
    return () => { cancelled = true; };
  }, [webgl]);

  useEffect(() => {
    if (webgl || !sheetRef.current) return;
    let cancelled = false;
    waitForPlateFonts().then(() => {
      if (!cancelled && sheetRef.current) {
        paintContactSheet(sheetRef.current, ACCENT, fontFamilies);
        setAtlasPainted(true);
      }
    });
    return () => { cancelled = true; };
  }, [webgl]);

  // ---- Smooth scroll and tag follow.
  useEffect(() => {
    S.reduced = reduced;
    if (reduced) {
      S.intro = 1; S.deal = 1;
      S.mouse.has = false;
      return;
    }
    const lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenisRef.current = lenis;
    if (document.documentElement.classList.contains("is-loading")) lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
      ScrollTrigger.update();
      const tag = tagRef.current;
      if (tag) {
        const pos = tagPosRef.current;
        pos.x += (S.mouse.x + 18 - pos.x) * 0.25;
        pos.y += (S.mouse.y + 20 - pos.y) * 0.25;
        tag.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  // ---- Project dialog opening / closing / switching.
  const openProject = useCallback((project: number) => {
    if (dialogProject === project && dialogRef.current) return;
    lenisRef.current?.stop();
    S.paused = true;
    S.mouse.has = false;
    setHoverProject(-1);
    if (tagRef.current) gsap.to(tagRef.current, { opacity: 0, duration: 0.2, overwrite: "auto" });
    changingRef.current = false;
    setDialogProject(project);
  }, [dialogProject]);
  useEffect(() => { openProjectRef.current = openProject; }, [openProject]);

  const closeProject = useCallback(() => {
    const dialog = dialogRef.current;
    S.paused = false;
    if (!dialog || reduced) {
      setDialogProject(null);
      lenisRef.current?.start();
      return;
    }
    gsap.killTweensOf(dialog);
    gsap.to(dialog, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: () => setDialogProject(null) });
    lenisRef.current?.start();
  }, [reduced]);

  const changeProject = useCallback((project: number) => {
    changingRef.current = true;
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
    setDialogProject(project);
  }, []);

  // ---- Intro starts when the loading screen lifts, or immediately for reduced motion.
  const runIntro = useCallback(() => {
    if (reduced || introStartedRef.current) return;
    introStartedRef.current = true;
    setIntroState("done");
    lenisRef.current?.start();
    gsap.to(S, { intro: 1, duration: 1.9, ease: "power3.out" });
    gsap.to(S, { deal: 1, duration: 1.3, ease: "power1.out" });
    const tl = gsap.timeline();
    tl.to("[data-hero-name]", { yPercent: 0, duration: 1.3, ease: "power4.out" }, 0.2);
    tl.fromTo("[data-nav-item]", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.8);
    tl.to("[data-hero-fade]", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.95);
  }, [reduced]);

  const finishLoading = useCallback(() => setLoading(false), []);

  // ---- Scene events. The globe always speaks in real project numbers.
  useEffect(() => {
    const offReady = on("ready", () => setSceneReady(true));
    const offHover = on("hover", (p) => {
      setHoverProject(p);
      if (tagRef.current) gsap.to(tagRef.current, { opacity: p >= 0 ? 1 : 0, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    });
    const offCentre = on("centre", (p) => setCaptionProject(p));
    const offPick = on("pick", (p) => openProjectRef.current(p));
    return () => { offReady(); offHover(); offCentre(); offPick(); };
  }, []);

  // Animate the globe caption whenever the centred selected project changes.
  useEffect(() => {
    if (reduced || !captionTitleRef.current) return;
    gsap.fromTo(
      captionTitleRef.current,
      { yPercent: 105, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.62, ease: "expo.out", overwrite: "auto" },
    );
  }, [captionProject, reduced]);

  // ---- Scroll-driven details and once-reveals (no pinned hero or wall).
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      // Nav role -> name after 30 % of a screen.
      const role = navRef.current?.querySelector<HTMLElement>("[data-nav-role]");
      const name = navRef.current?.querySelector<HTMLElement>("[data-nav-name]");
      if (role && name) {
        gsap.set(name, { yPercent: 110 });
        ScrollTrigger.create({
          start: () => window.innerHeight * 0.3,
          onEnter: () => {
            gsap.to(role, { yPercent: -110, duration: 0.7, ease: "expo.out", overwrite: "auto" });
            gsap.to(name, { yPercent: 0, duration: 0.7, ease: "expo.out", overwrite: "auto" });
          },
          onLeaveBack: () => {
            gsap.to(role, { yPercent: 0, duration: 0.7, ease: "expo.out", overwrite: "auto" });
            gsap.to(name, { yPercent: 110, duration: 0.7, ease: "expo.out", overwrite: "auto" });
          },
        });
      }

      // Tools line.
      gsap.fromTo(clientsTrackRef.current, { xPercent: 2 }, {
        xPercent: -42, ease: "none",
        scrollTrigger: { trigger: recognitionRef.current, start: "top bottom", end: "bottom top", scrub: true },
      });
      // Footer name.
      gsap.fromTo(footerNameFitRef.current, { yPercent: 70 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: footerRef.current, start: "top bottom", end: "bottom bottom", scrub: true },
      });

      // Reveals: split lines.
      rootRef.current?.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        SplitText.create(el, {
          type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
          onSplit(self) {
            gsap.set(el, { opacity: 1 });
            return gsap.from(self.lines, {
              yPercent: 110, duration: 0.95, ease: "expo.out", stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          },
        });
      });
      // Reveals: ledes, cards and lists.
      rootRef.current?.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 26, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
      // Archive rows.
      const rows = archiveRef.current?.querySelectorAll(".index-row");
      if (rows?.length) {
        gsap.from(rows, { y: 24, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.03, scrollTrigger: { trigger: rows[0], start: "top 94%", once: true } });
      }
      // Practice rules and names.
      const rules = practiceRef.current?.querySelectorAll(".practice-rule");
      const names = practiceRef.current?.querySelectorAll(".practice-name");
      gsap.from(rules ?? [], { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: practiceRef.current, start: "top 88%", once: true } });
      gsap.from(names ?? [], { yPercent: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: practiceRef.current, start: "top 88%", once: true } });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  // ---- Dialog fade / change animations.
  useLayoutEffect(() => {
    if (dialogProject == null || !dialogRef.current) return;
    const dialog = dialogRef.current;
    if (reduced) {
      dialog.style.opacity = "1";
      S.paused = true;
      return;
    }
    const texts = dialog.querySelectorAll('[data-anim="text"]');
    const plates = dialog.querySelectorAll('[data-anim="plate"]');
    const tl = gsap.timeline();
    if (changingRef.current) {
      tl.fromTo(dialog, { opacity: 1 }, { opacity: 1, duration: 0.01 });
      tl.fromTo(plates, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0);
      tl.fromTo(texts, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0);
    } else {
      tl.set(dialog, { opacity: 0 });
      tl.to(dialog, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0);
      tl.fromTo(texts, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, 0.1);
      tl.fromTo(plates, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0.1);
    }
    return () => { tl.kill(); };
  }, [dialogProject, reduced]);

  const copyEmail = async () => {
    setCopyFailed(false);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };
  const closeNavMenu = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.closest("details")?.removeAttribute("open");
  };
  useEffect(() => {
    if (!navMoreOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (navMoreRef.current) navMoreRef.current.open = false;
      setNavMoreOpen(false);
      navMoreRef.current?.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [navMoreOpen]);

  const selectedCount = SELECTED_PROJECTS.length;
  const selectedPosition = Math.max(0, SELECTED_PROJECTS.findIndex((p) => p.number === captionProject));
  const cap = PROJECTS[captionProject - 1] ?? SELECTED_PROJECTS[0];
  const prevSelected = SELECTED_PROJECTS[(selectedPosition - 1 + selectedCount) % selectedCount];
  const nextSelected = SELECTED_PROJECTS[(selectedPosition + 1) % selectedCount];
  const hov = hoverProject >= 0 ? PROJECTS[hoverProject - 1] : null;
  const qt = emphasisParts(QUOTE);
  const appReady = atlasPainted && (!webgl || sceneReady);
  const blocking = !reduced && loading && introState === "pending";

  const stepProject = useCallback((delta: number) => {
    const current = SELECTED_PROJECTS.findIndex((p) => p.number === captionProject);
    const next = SELECTED_PROJECTS[(Math.max(0, current) + delta + selectedCount) % selectedCount];
    setCaptionProject(next.number);
    if (webgl && atlas) glideTo(next.number);
  }, [captionProject, webgl, atlas, selectedCount]);

  return (
    <div ref={rootRef} className={`site${reduced ? " is-reduced" : ""}${!webgl ? " is-fallback" : ""}`} data-intro={reduced ? "done" : introState}>
      <a className="skip-link" href="#work" inert={blocking ? true : undefined}>Skip to selected work</a>
      <header ref={navRef} className="nav" inert={blocking ? true : undefined}>
        <a href="#top" className="nav-home" aria-label={`${BRAND} — back to top`}>
          <span className="activities" aria-hidden="true"><LayoutGrid size={13} strokeWidth={2} /></span>
          <span className="nav-slot">
            <span className="nav-role label" data-nav-role data-intro-nav>{ROLE}</span>
            <span className="nav-name" data-nav-name>{BRAND}</span>
          </span>
        </a>
        <nav className="nav-right" aria-label="Primary">
          <div className="nav-links">
            <a href="#work" className="nav-link label nav-item" data-nav-item data-intro-nav>Work</a>
            <a href="#contact" className="nav-link label nav-item" data-nav-item data-intro-nav>Contact</a>
            <details
              ref={navMoreRef}
              className="nav-more"
              onToggle={(event) => setNavMoreOpen(event.currentTarget.open)}
            >
              <summary className="nav-link label">More <ChevronDown size={13} aria-hidden="true" /></summary>
              <div className="nav-more-menu">
                <a href="#approach" onClick={closeNavMenu}>Approach</a>
                <a href="#archive" onClick={closeNavMenu}>Archive</a>
                <a href="#recognition" onClick={closeNavMenu}>Recognition</a>
              </div>
            </details>
          </div>
        </nav>
      </header>

      {!reduced && loading && (
        <LoadingScreen ready={appReady} onReveal={runIntro} onExited={finishLoading} />
      )}

      <div ref={tagRef} className="tag label" aria-hidden="true">
        <i className="tag-dot" />
        <span className="tag-title">{hov ? `${pad2(hoverProject)} — ${hov.title}` : ""}</span>
        <span className="tag-meta">{hov ? `${hov.discipline} · ${hov.year}` : ""}</span>
      </div>

      <main inert={blocking ? true : undefined}>
        <section id="top" className="home-hero" aria-labelledby="home-hero-title">
          <div className="home-hero-inner">
            <p className="label home-eyebrow" data-hero-fade>
              <i className="home-eyebrow-dot" aria-hidden="true" />
              {EYEBROW} · {CITY}
            </p>
            <h1 id="home-hero-title" className="hero-name home-name">
              <span className="name-mask"><span ref={nameFitRef} className="fit-line hero-name-desktop" data-hero-name>{BRAND}</span></span>
              <span className="name-mask name-mobile-mask"><span ref={nameMobileFitRef} className="fit-line hero-name-mobile" data-hero-name>{`Avanthika\nK S`}</span></span>
            </h1>

            <div className="home-hero-grid grid-12">
              <div className="home-hero-copy">
                <p className="home-hero-lede" data-hero-fade>{LEDE}</p>
                <div className="home-hero-actions" data-hero-fade>
                  <a className="home-btn home-btn-primary" href="#work">
                    See selected work <ArrowDown size={16} aria-hidden="true" />
                  </a>
                  <a className="home-btn home-btn-secondary" href="#approach">
                    How I work <ArrowDown size={16} aria-hidden="true" />
                  </a>
                </div>
                <p className="label home-hero-counts" data-hero-fade>
                  <span>06 selected builds</span><i aria-hidden="true">·</i><span>18 projects in all</span><i aria-hidden="true">·</i><span>ECE ’27</span>
                </p>
                <ul className="maker-pillars" aria-label="What I work across" data-hero-fade>
                  <li>
                    <span className="label pillar-index">01</span>
                    <span className="pillar-name">UI/UX &amp; product</span>
                    <span className="pillar-detail">Research, user flows, Figma prototypes and usability passes.</span>
                  </li>
                  <li>
                    <span className="label pillar-index">02</span>
                    <span className="pillar-name">Frontend</span>
                    <span className="pillar-detail">React, Next.js, TypeScript and accessible responsive interfaces.</span>
                  </li>
                  <li>
                    <span className="label pillar-index">03</span>
                    <span className="pillar-name">Embedded &amp; hardware</span>
                    <span className="pillar-detail">ESP32, sensors, displays, PWM drivers and bench-tested prototypes.</span>
                  </li>
                </ul>
              </div>

              <div className="home-hero-globe">
                <div className="globe-card">
                  <div className="globe-card-head">
                    <span className="label globe-card-title"><Move size={13} strokeWidth={1.6} aria-hidden="true" /> Selected work</span>
                    <span className="label muted">06 builds · 18 plates</span>
                  </div>
                  <div ref={globeHostRef} className="globe-stage" aria-hidden="true">
                    {webgl && atlas ? (
                      <Globe atlas={atlas} hostRef={globeHostRef} />
                    ) : webgl ? (
                      <span className="label globe-wait">Laying out the plates…</span>
                    ) : (
                      <div className="globe-fallback"><canvas ref={sheetRef} className="fallback-sheet" /></div>
                    )}
                  </div>
                  <div className="globe-caption">
                    <div className="globe-caption-copy" aria-live="polite">
                      <span className="label globe-kicker">{projectLabel(cap.number)} · {cap.card?.lane ?? cap.discipline}</span>
                      <div className="globe-caption-clip">
                        <span ref={captionTitleRef} className="globe-caption-title">{cap.title}</span>
                      </div>
                      <p className="globe-caption-text">{cap.tagline ?? cap.lede}</p>
                    </div>
                    <div className="globe-controls" data-ui>
                      <button type="button" className="globe-step" onClick={() => stepProject(-1)} aria-label={`Previous selected project: ${prevSelected.title}`}>
                        <ChevronLeft size={18} aria-hidden="true" />
                      </button>
                      <span className="label globe-position" aria-hidden="true">{selectedPosition + 1} / {selectedCount}</span>
                      <button type="button" className="globe-step" onClick={() => stepProject(1)} aria-label={`Next selected project: ${nextSelected.title}`}>
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                      <button type="button" className="home-btn home-btn-primary globe-open" onClick={() => openProject(captionProject)}>
                        <span>Open project</span><ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="label globe-note">{webgl ? "Drag the globe or use the arrows. Click a plate to open its project." : "Use the arrows to browse the selected builds, then open a project."}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="home-work" aria-labelledby="selected-work-title">
          <header className="home-section-head grid-12">
            <div className="home-section-heading">
              <p className="label chapter-label">02 — Selected work</p>
              <h2 id="selected-work-title" className="home-section-title" data-reveal="lines">Six builds, <em>one habit.</em></h2>
            </div>
            <p className="home-section-intro" data-reveal="fade">
              Different problems, one way of working: listen first, frame the real friction, then make the thing. Some of these are still in progress — each card says what I actually built.
            </p>
          </header>
          <div className="selected-work-grid">
            {SELECTED_PROJECTS.map((p) => {
              const fit = p.coverFit ?? "cover";
              return (
                <Link
                  href={`/projects/${p.slug}`}
                  key={p.number}
                  className={`work-card work-card-${p.slug}`}
                  aria-label={`Read the case study of ${p.title}`}
                  data-reveal="fade"
                >
                  <span className={`work-card-visual${fit === "contain" ? " is-contain" : ""}`}>
                    {p.coverImage ? (
                      <ViewTransition name={`project-cover-${p.slug}`} share="morph" default="none">
                        <Image src={p.coverImage.src} alt={p.coverImage.alt} fill sizes="(max-width: 767px) 92vw, (max-width: 1180px) 46vw, 42vw" />
                      </ViewTransition>
                    ) : (
                      <PlateCanvas project={p.number} plate={0} className="work-card-plate" label={`${p.title}, generated plate`} />
                    )}
                    <span className="label work-card-badge">{pad2(p.number)} · {p.year}</span>
                  </span>
                  <span className="work-card-body">
                    <span className="label work-card-meta">
                      <span>{p.card?.lane ?? p.discipline}</span>
                      <span>{p.card?.context ?? p.kind}</span>
                    </span>
                    <span className="work-card-title">
                      <span>{p.title}{p.slug === "koode-ai" && <span className="work-card-native" lang="ml">കൂടെ AI</span>}</span>
                      <ArrowUpRight size={20} aria-hidden="true" />
                    </span>
                    <span className="work-card-summary">{p.tagline ?? p.lede}</span>
                    <span className="work-card-note">
                      <span className="label">What I built</span>
                      {p.makerNote ?? p.role}
                    </span>
                    <span className="label work-card-stack">{p.stack.slice(0, 5).join(" · ")}</span>
                    <span className="label work-card-action">Read the case study <ArrowUpRight size={13} aria-hidden="true" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="home-work-foot">
            <a className="home-jump label" href="#archive">12 more builds &amp; experiments in the archive <ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </section>

        <section id="approach" ref={practiceRef} className="section practice-section" aria-labelledby="approach-title">
          <span id="practice" className="anchor-alias" aria-hidden="true" />
          <div className="grid-12 practice-head">
            <p className="label chapter-label practice-label">03 — How I work</p>
            <h2 id="approach-title" className="section-title practice-title" data-reveal="lines">Curiosity first. <em>Then a prototype.</em></h2>
            <div className="practice-lede" data-reveal="fade">
              <p className="lede">I’m in my final year of Electronics &amp; Communication Engineering at GEC Palakkad. That means I’m as comfortable asking how a circuit behaves as asking where someone gets stuck. I like bringing both questions to the same table.</p>
              <p className="label aside-ml">{ASIDE.practice}</p>
            </div>
          </div>

          <div className="process-block" data-reveal="fade">
            <div className="process-head">
              <p className="label process-label">From messy question to bench test</p>
              <p className="process-intro">The same loop whether I’m shaping a flow or debugging a sensor.</p>
            </div>
            <ol className="process-steps">
              {PROCESS.map((step) => (
                <li key={step.step} className="process-step">
                  <span className="label process-step-num">{step.step}</span>
                  <h3 className="process-name">{step.name}</h3>
                  <p className="process-text">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="practice-rows">
            {PRACTICE.map((row) => {
              const example = PROJECTS[row.project - 1];
              return (
                <article className="practice-row" key={row.name}>
                  <span className="practice-rule" aria-hidden="true" />
                  <span className="practice-wash" aria-hidden="true" />
                  <div className="practice-grid">
                    <span className="label practice-count">{row.count}</span>
                    <h3 className="practice-name">{row.name}</h3>
                    <p className="practice-text">{row.text}</p>
                    <p className="label practice-services">{row.services.join(" · ")}</p>
                    {example && (
                      <Link className="practice-example label" href={`/projects/${example.slug}`}>
                        Example — {example.title} <ArrowUpRight size={12} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="archive" ref={archiveRef} className="section archive-section" aria-labelledby="archive-title">
          <span id="index" className="anchor-alias" aria-hidden="true" />
          <div className="grid-12">
            <div className="index-col">
              <header className="home-section-head archive-head grid-12">
                <div className="home-section-heading">
                  <p className="label chapter-label">04 — The archive</p>
                  <h2 id="archive-title" className="home-section-title" data-reveal="lines">Twelve more, <em>still making.</em></h2>
                </div>
                <p className="home-section-intro" data-reveal="fade">
                  Class portals, accessibility tools, browser experiments, AI side builds and hardware exercises — the rest of the 18-project archive, with the rough edges left in.
                </p>
              </header>
              <div className="index-head label muted">
                <span>No.</span><span>Project</span><span>Discipline</span><span>Year</span>
              </div>
              <div className="index-list">
                {ARCHIVE_PROJECTS.slice(0, 4).map((p) => <ArchiveRow project={p} key={p.number} />)}
                <p className="index-divider label">Lab &amp; small experiments</p>
                {ARCHIVE_PROJECTS.slice(4).map((p) => <ArchiveRow project={p} key={p.number} />)}
                <div className="index-bottom-rule" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section id="recognition" ref={recognitionRef} className="section recognition-section" aria-labelledby="recognition-title">
          <div className="recognition-head">
            <p className="label chapter-label">05 — Now &amp; next</p>
            <h2 id="recognition-title" className="home-section-title recognition-title" data-reveal="lines">Still learning. <em>Still making.</em></h2>
          </div>
          <div className="grid-12 recognition-grid">
            <div className="recognition-left">
              <div className="awards-list" data-reveal="fade">
                {NOW.map((a) => (
                  <div className="award-row" key={`${a.year}-${a.label}`}>
                    <span className="label muted award-year">{a.year}</span>
                    <div className="award-prize"><span>{a.label}</span><span className="label muted">{a.rank}</span></div>
                    <span className="label muted award-project">{a.project ? PROJECTS[a.project - 1].title : ""}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="recognition-right">
              <p className="label muted">A note I keep coming back to</p>
              <blockquote className="quote" data-reveal="lines">{qt.before}<em>{qt.emphasis}</em>{qt.after}</blockquote>
              <p className="label muted">{QUOTE_AUTHOR}</p>
              <p className="label muted">{QUOTE_ROLE}</p>
            </div>
          </div>
          <div className="clients-band">
            <p className="label muted tools-caption">Tools &amp; stack</p>
            <div ref={clientsTrackRef} className="clients-track">
              {[0, 1].map((k) => TOOLS.map((name) => (
                <span key={`${k}-${name}`} className="client-item" aria-hidden={k === 1 ? true : undefined}>{name}<i className="client-slash" aria-hidden="true">/</i></span>
              )))}
            </div>
          </div>
        </section>

        <div className="finale">
          <section id="contact" ref={contactRef} className="contact grid-12" aria-labelledby="contact-title">
            <p className="label chapter-label contact-label">06 — Your turn</p>
            <h2 id="contact-title" className="contact-title" data-reveal="lines">Have a problem worth <em>thinking through?</em></h2>
            <div className="contact-right">
              <p className="lede" data-reveal="fade">I’m looking for internships and early-career roles across product design, frontend and embedded prototyping. I read every message myself and usually reply within a day or two.</p>
              <p className="label aside-ml">{ASIDE.contact}</p>
              <button type="button" className="mail-btn" onClick={copyEmail} aria-label={`Copy ${EMAIL} to clipboard`}>
                <span>{EMAIL}</span>
                {copied ? <Check size={15} strokeWidth={1.5} aria-hidden="true" /> : <Copy size={15} strokeWidth={1.5} aria-hidden="true" />}
              </button>
              <p className="label" role="status" aria-live="polite">
                {copied ? "Email copied." : copyFailed ? "Couldn’t copy. Select the email address above." : ""}
              </p>
            </div>
          </section>
          <footer ref={footerRef} className="footer">
            <div className="footer-top label">
              <span>© 2026 {BRAND}</span>
              <span className="muted">{REGION} · {EMAIL}</span>
              <span className="muted">{CITY} <span data-clock>--:--:--</span></span>
              <span className="muted aside-ml">{ASIDE.footer}</span>
            </div>
            <div className="footer-bottom">
              <div className="footer-name-mask"><span ref={footerNameFitRef} className="fit-line">{BRAND}</span></div>
              <div className="footer-links label">
                <a className="footer-link" href="/Avanthika-KS-Resume.pdf" target="_blank" rel="noopener noreferrer">Résumé ↗</a>
                <a className="footer-link" href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a className="footer-link" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <a className="footer-link" href={LINKS.mulearn} target="_blank" rel="noopener noreferrer">MuLearn ↗</a>
                <a href="#top" className="footer-link">Back to the top ↑</a>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {dialogProject != null && (
        <ProjectDialog
          project={dialogProject}
          onClose={closeProject}
          onChange={changeProject}
          dialogRef={dialogRef}
          firstPlateRef={firstPlateRef}
          contentRef={dialogContentRef}
        />
      )}
    </div>
  );
}
