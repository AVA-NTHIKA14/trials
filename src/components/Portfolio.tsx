"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { ArrowDown, ArrowUpRight, BatteryMedium, Check, Copy, LayoutGrid, Move, Volume2, Wifi } from "lucide-react";
import { ACCENT, ASIDE, BRAND, CITY, EMAIL, LEDE, LINKS, NOW, PRACTICE, PROJECTS, QUOTE, QUOTE_AUTHOR, QUOTE_ROLE, REGION, ROLE, STATEMENT, TIMEZONE, TOOLS, emphasisParts, pad2, projectLabel } from "@/lib/data";
import { fontFamilies } from "@/lib/fonts";
import { centreOn, glideTo, setFocus } from "@/lib/geometry";
import { paintAtlas, paintContactSheet, waitForPlateFonts } from "@/lib/platePainter";
import { S, measure, on, updateProgress, type Cell } from "@/lib/state";
import { useFitText } from "@/lib/useFitText";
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

// Adwaita light -> dark, interpolated on --bg / --fg / --muted only.
const DAY = { bg: [246, 245, 244], fg: [30, 30, 30], muted: [93, 92, 89], accent: [60, 110, 180] };
const NIGHT = { bg: [30, 30, 30], fg: [246, 245, 244], muted: [176, 176, 171], accent: [129, 176, 232] };

export default function Portfolio() {
  const [webgl, setWebgl] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [atlas, setAtlas] = useState<HTMLCanvasElement | null>(null);
  const [dialogProject, setDialogProject] = useState<number | null>(null);
  const [hoverProject, setHoverProject] = useState(-1);
  const [caption, setCaption] = useState({ project: 13, cell: { I: 0, J: 0 } as Cell });
  const [copied, setCopied] = useState(false);
  const [introState, setIntroState] = useState<"pending" | "done">("pending");
  const [vh, setVh] = useState(900);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLElement>(null);
  const heroUnderRef = useRef<HTMLDivElement>(null);
  const heroPillsRef = useRef<HTMLDivElement>(null);
  const approachRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const statementLabelRef = useRef<HTMLParagraphElement>(null);
  const nameFitRef = useRef<HTMLSpanElement>(null);
  const nameMobileFitRef = useRef<HTMLSpanElement>(null);
  const footerNameFitRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderNumRef = useRef<HTMLSpanElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const captionTitleRef = useRef<HTMLSpanElement>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);
  const recognitionRef = useRef<HTMLElement>(null);
  const practiceRef = useRef<HTMLElement>(null);
  const indexRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstPlateRef = useRef<HTMLCanvasElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const readyRef = useRef(false);
  const introStartedRef = useRef(false);
  const loadTimeRef = useRef(0);
  const tagPosRef = useRef({ x: -200, y: -200 });
  const captionCellRef = useRef<Cell>({ I: 0, J: 0 });
  const pendingCellRef = useRef<Cell | null>(null);
  const flightRef = useRef(false);
  const changingRef = useRef(false);
  const openProjectRef = useRef<(project: number, cell: Cell | null) => void>(() => {});

  // Fit hero and footer names to their containers.
  const caps = { desktop: vh * 0.34, mobile: vh * 0.19, footer: vh * 0.3 };
  useFitText(nameFitRef, [reduced, vh], { max: caps.desktop });
  useFitText(nameMobileFitRef, [reduced, vh], { max: caps.mobile });
  useFitText(footerNameFitRef, [vh], { max: caps.footer });

  // ---- Capabilities and reduced motion.
  useEffect(() => {
    loadTimeRef.current = performance.now();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      S.reduced = mq.matches;
      setReduced(mq.matches);
      setVh(window.innerHeight);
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

  // ---- Paint the atlas (or the 2D contact sheet without WebGL) after the fonts load.
  useEffect(() => {
    if (!webgl) return;
    let cancelled = false;
    const cellW = window.innerWidth < 768 ? 256 : 384;
    const canvas = document.createElement("canvas");
    canvas.width = cellW * 8;
    canvas.height = Math.round(cellW * 1.25) * 6;
    paintAtlas(canvas, 8, ACCENT, fontFamilies, (painted) => {
      if (!cancelled && loaderNumRef.current) loaderNumRef.current.textContent = `Laying out ${pad2(painted)} / 48 plates`;
    }).then(() => { if (!cancelled) setAtlas(canvas); });
    return () => { cancelled = true; };
  }, [webgl]);

  useEffect(() => {
    if (webgl || !sheetRef.current) return;
    let cancelled = false;
    waitForPlateFonts().then(() => {
      if (!cancelled && sheetRef.current) paintContactSheet(sheetRef.current, ACCENT, fontFamilies);
    });
    return () => { cancelled = true; };
  }, [webgl]);

  // ---- Smooth scroll, theme interpolation, tag follow.
  useEffect(() => {
    S.reduced = reduced;
    if (reduced) {
      S.intro = 1; S.deal = 1; S.theme = 0;
      const root = document.documentElement;
      root.style.setProperty("--bg", "#F6F5F4");
      root.style.setProperty("--fg", "#1E1E1E");
      root.style.setProperty("--muted", "#5D5C59");
      root.style.setProperty("--accent", "#3C6EB4");
      measure();
      return;
    }
    const lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const applyTheme = () => {
      const t = S.theme, l = (a: number, b: number) => Math.round(a + (b - a) * t);
      const root = document.documentElement;
      root.style.setProperty("--bg", `rgb(${l(DAY.bg[0], NIGHT.bg[0])},${l(DAY.bg[1], NIGHT.bg[1])},${l(DAY.bg[2], NIGHT.bg[2])})`);
      root.style.setProperty("--fg", `rgb(${l(DAY.fg[0], NIGHT.fg[0])},${l(DAY.fg[1], NIGHT.fg[1])},${l(DAY.fg[2], NIGHT.fg[2])})`);
      root.style.setProperty("--muted", `rgb(${l(DAY.muted[0], NIGHT.muted[0])},${l(DAY.muted[1], NIGHT.muted[1])},${l(DAY.muted[2], NIGHT.muted[2])})`);
      root.style.setProperty("--accent", `rgb(${l(DAY.accent[0], NIGHT.accent[0])},${l(DAY.accent[1], NIGHT.accent[1])},${l(DAY.accent[2], NIGHT.accent[2])})`);
    };
    const tick = (time: number) => {
      lenis.raf(time * 1000);
      ScrollTrigger.update();
      updateProgress();
      applyTheme();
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
    measure();
    const onResize = () => { measure(); ScrollTrigger.refresh(); };
    window.addEventListener("resize", onResize);
    ScrollTrigger.addEventListener("refresh", measure);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", measure);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  // ---- Project opening / closing / switching.
  const openProject = useCallback((project: number, cell: Cell | null) => {
    if (dialogProject === project && dialogRef.current) return;
    lenisRef.current?.stop();
    S.focus = -1;
    S.mouse.has = false;
    setHoverProject(-1);
    if (tagRef.current) gsap.to(tagRef.current, { opacity: 0, duration: 0.2 });
    document.body.style.cursor = "";
    const fly = !!cell && webgl && !reduced;
    flightRef.current = fly;
    pendingCellRef.current = fly ? cell : null;
    changingRef.current = false;
    setDialogProject(project);
  }, [dialogProject, webgl, reduced]);
  useEffect(() => { openProjectRef.current = openProject; }, [openProject]);

  const closeProject = useCallback(() => {
    const dialog = dialogRef.current;
    S.paused = false;
    if (!dialog) return;
    const flew = flightRef.current && S.openCell !== null;
    gsap.killTweensOf(S);
    gsap.to(dialog, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: () => setDialogProject(null) });
    if (flew) gsap.to(S, { open: 0, duration: 0.9, ease: "expo.inOut", onComplete: () => { S.openCell = null; } });
    else { S.open = 0; S.openCell = null; }
    lenisRef.current?.start();
  }, []);

  const changeProject = useCallback((project: number) => {
    flightRef.current = false;
    pendingCellRef.current = null;
    S.openCell = null;
    S.open = 0;
    changingRef.current = true;
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
    setDialogProject(project);
  }, []);

  // ---- Intro: 0.6 s after load, or at `ready` if later, never later than 1.0 s.
  const runIntro = useCallback(() => {
    if (reduced) return;
    setIntroState("done");
    if (loaderRef.current) gsap.to(loaderRef.current, { opacity: 0, y: -12, duration: 0.35, ease: "power2.in" });
    gsap.to(S, { intro: 1, duration: 1.9, ease: "power3.out" });
    gsap.to(S, { deal: 1, duration: 1.3, ease: "power1.out" });
    const tl = gsap.timeline();
    tl.to("[data-hero-name]", { yPercent: 0, duration: 1.3, ease: "power4.out" }, 0.2);
    tl.fromTo("[data-nav-item]", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.8);
    tl.to("[data-hero-fade]", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.95);
  }, [reduced]);

  const tryStartIntro = useCallback(() => {
    if (introStartedRef.current || reduced) return;
    const elapsed = (performance.now() - loadTimeRef.current) / 1000;
    if (!readyRef.current && elapsed < 1.0) return;
    introStartedRef.current = true;
    gsap.delayedCall(Math.max(0, 0.6 - elapsed), runIntro);
  }, [reduced, runIntro]);

  // ---- Scene events.
  useEffect(() => {
    const offReady = on("ready", () => {
      readyRef.current = true;
      tryStartIntro();
    });
    const offHover = on("hover", (p) => {
      setHoverProject(p);
      if (tagRef.current) gsap.to(tagRef.current, { opacity: p >= 0 ? 1 : 0, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    });
    const offCentre = on("centre", (p, cell) => {
      captionCellRef.current = cell;
      setCaption({ project: p + 1, cell });
      if (captionTitleRef.current) gsap.fromTo(captionTitleRef.current, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: "expo.out", overwrite: "auto" });
    });
    const offPick = on("pick", (p, cell) => openProjectRef.current(p + 1, cell));
    return () => { offReady(); offHover(); offCentre(); offPick(); };
  }, [tryStartIntro]);

  useEffect(() => {
    if (reduced || introStartedRef.current) return;
    // Initial hidden states are set in CSS via [data-intro="pending"].
    const counter = { n: 0 };
    gsap.to(counter, {
      n: 48, duration: 0.6, ease: "power1.in",
      onUpdate: () => { if (loaderNumRef.current) loaderNumRef.current.textContent = `Laying out ${pad2(Math.round(counter.n))} / 48 plates`; },
    });
    const cap = gsap.delayedCall(1.0, tryStartIntro);
    return () => { cap.kill(); };
  }, [reduced, tryStartIntro]);

  // ---- Scroll-driven timelines and once-reveals.
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const words = statementRef.current ? SplitText.create(statementRef.current, { type: "words", wordsClass: "statement-word" }) : null;
      gsap.set(words?.words ?? [], { opacity: 0.13 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: heroStageRef.current, start: "top top", end: "bottom bottom", scrub: true } });
      tl.to({}, { duration: 1 }, 0);
      tl.to("[data-hero-name]", { yPercent: -116, duration: 0.2, ease: "power2.in" }, 0.02);
      tl.to("[data-hero-fade]", { opacity: 0, y: -12, duration: 0.12, stagger: 0.015, ease: "power2.in" }, 0.02);
      tl.to(approachRef.current, { opacity: 1, duration: 0.05 }, 0.19);
      tl.fromTo(statementLabelRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.05, ease: "power2.out" }, 0.19);
      tl.to(words?.words ?? [], { opacity: 1, duration: 0.09, stagger: 0.036, ease: "none" }, 0.24);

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

      // Clients line.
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
      // Reveals: ledes and awards.
      rootRef.current?.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 26, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
      // Index rows.
      const rows = indexRef.current?.querySelectorAll(".index-row");
      gsap.from(".index-list", { opacity: 0, duration: 0.6, scrollTrigger: { trigger: ".index-list", start: "top 92%", once: true } });
      gsap.from(rows ?? [], { y: 26, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.03, scrollTrigger: { trigger: ".index-list", start: "top 92%", once: true } });
      // Practice rules and names.
      const rules = practiceRef.current?.querySelectorAll(".practice-rule");
      const names = practiceRef.current?.querySelectorAll(".practice-name");
      gsap.from(rules ?? [], { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: practiceRef.current, start: "top 88%", once: true } });
      gsap.from(names ?? [], { yPercent: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: practiceRef.current, start: "top 88%", once: true } });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  // ---- Dialog flight / fade animations.
  useLayoutEffect(() => {
    if (dialogProject == null || !dialogRef.current) return;
    const dialog = dialogRef.current;
    const first = firstPlateRef.current;
    if (first) {
      const r = first.getBoundingClientRect();
      S.openRect = { x: r.left, y: r.top, w: r.width, h: r.height };
    }
    const at = flightRef.current ? 0.76 : 0;
    if (flightRef.current && pendingCellRef.current) {
      S.openCell = pendingCellRef.current;
      centreOn(S.openCell);
      gsap.killTweensOf(S);
      gsap.fromTo(S, { open: 0 }, { open: 1, duration: 1.0, ease: "expo.inOut" });
    } else {
      S.openCell = null;
      S.open = 0;
    }
    const tl = gsap.timeline();
    const texts = dialog.querySelectorAll('[data-anim="text"]');
    const plates = dialog.querySelectorAll('[data-anim="plate"]');
    if (changingRef.current) {
      tl.fromTo(dialog, { opacity: 1 }, { opacity: 1, duration: 0.01 });
      tl.fromTo(plates, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0);
      tl.fromTo(texts, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0);
      tl.call(() => { S.paused = true; }, undefined, 0.6);
    } else {
      tl.set(dialog, { opacity: 0 });
      tl.to(dialog, { opacity: 1, duration: 0.35, ease: "power2.out" }, at);
      tl.fromTo(texts, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, at + 0.1);
      if (!flightRef.current) {
        tl.fromTo(plates, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, at + 0.1);
      }
      tl.call(() => { S.paused = true; }, undefined, at + 0.35);
    }
    return () => { tl.kill(); };
  }, [dialogProject]);

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { /* ignore permission errors */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const focusIndex = (n: number) => { if (S.reduced) return; setFocus(n - 1); glideTo(n - 1); };
  const blurIndex = () => setFocus(-1);
  const openCentred = () => openProject(caption.project, webgl && !reduced ? captionCellRef.current : null);

  const cap = PROJECTS[caption.project - 1];
  const hov = PROJECTS[hoverProject - 1];
  const st = emphasisParts(STATEMENT);
  const qt = emphasisParts(QUOTE);

  return (
    <div ref={rootRef} className={`site${reduced ? " is-reduced" : ""}${!webgl ? " is-fallback" : ""}`} data-intro={reduced ? "done" : introState}>
      <a className="skip-link" href="#index">Skip to project index</a>
      <header ref={navRef} className="nav">
        <a href="#top" className="nav-home" aria-label={`${BRAND} — back to top`}>
          <span className="activities" aria-hidden="true"><LayoutGrid size={13} strokeWidth={2} /></span>
          <span className="nav-slot">
            <span className="nav-role label" data-nav-role data-nav-item data-intro-nav>{ROLE}</span>
            <span className="nav-name" data-nav-name>{BRAND}</span>
          </span>
        </a>
        <nav className="nav-right" aria-label="Primary">
          <span className="nav-links">
            <a href="#work" className="nav-link label nav-item" data-nav-item data-intro-nav>Work</a>
            <a href="#index" className="nav-link label nav-item" data-nav-item data-intro-nav>Index (18)</a>
            <a href="#practice" className="nav-link label nav-item" data-nav-item data-intro-nav>Practice</a>
            <a href="#contact" className="nav-link label nav-item" data-nav-item data-intro-nav>Contact</a>
          </span>
          <span className="nav-status">
            <span className="nav-clock label nav-item" data-nav-item data-intro-nav aria-label={`Local time in ${CITY}`}>
              <i className="dot" aria-hidden="true" />
              <span>{CITY} <span data-clock>--:--:--</span></span>
            </span>
            <span className="status-icons" aria-hidden="true">
              <Wifi size={13} strokeWidth={1.8} /><Volume2 size={13} strokeWidth={1.8} /><BatteryMedium size={14} strokeWidth={1.8} />
            </span>
          </span>
        </nav>
      </header>

      {!reduced && (
        <div ref={loaderRef} className="loader label" aria-live="polite">
          <span ref={loaderNumRef}>Laying out 00 / 48 plates</span>
        </div>
      )}

      <div ref={tagRef} className="tag label" aria-hidden="true">
        <i className="tag-dot" />
        <span className="tag-title">{hov ? `${pad2(hoverProject)} — ${hov.title}` : ""}</span>
        <span className="tag-meta">{hov ? `${hov.discipline} · ${hov.year}` : ""}</span>
      </div>

      {webgl && atlas ? (
        <div className="globe-layer" aria-hidden="true"><Globe atlas={atlas} /></div>
      ) : !webgl ? (
        <div className="globe-layer fallback-globe" aria-hidden="true">
          <div className="fallback-sheet-wrap"><canvas ref={sheetRef} className="fallback-sheet" /></div>
        </div>
      ) : null}

      <main>
        <section id="top" ref={heroStageRef} className="stage hero-stage">
          <div ref={heroUnderRef} className="sticky-layer hero-under">
            <h1 className="hero-name">
              <span className="name-mask"><span ref={nameFitRef} className="fit-line hero-name-desktop" data-hero-name>{BRAND}</span></span>
              <span className="name-mask name-mobile-mask"><span ref={nameMobileFitRef} className="fit-line hero-name-mobile" data-hero-name>{`Avanthika\nK S`}</span></span>
            </h1>
            <div className="hero-meta grid-12">
              <div className="hero-lede intro-hide" data-hero-fade>
                <p className="lede">{LEDE}</p>
                <p className="label aside-ml">{ASIDE.hero}</p>
              </div>
              <div className="hero-counts intro-hide" data-hero-fade>
                <span className="label">(18) projects</span>
                <span className="label">(48) plates</span>
                <span className="label">ECE · 2027</span>
              </div>
            </div>
            <div ref={approachRef} className="approach">
              <p ref={statementLabelRef} className="label chapter-label">01 — Where I start</p>
              <p ref={statementRef} className="statement">{st.before}<em>{st.emphasis}</em>{st.after}</p>
            </div>
          </div>
          <div className="sticky-layer hero-over">
            <div ref={heroPillsRef} className="hero-pills intro-hide" data-hero-fade>
              <span className="pill"><Move size={13} strokeWidth={1.5} aria-hidden="true" /><span className="label">Drag the atlas</span></span>
              <span className="pill"><ArrowDown size={13} strokeWidth={1.5} aria-hidden="true" /><span className="label">Scroll</span></span>
            </div>
          </div>
        </section>

        <div className="reduced-statement">
          <p className="label chapter-label">01 — Where I start</p>
          <p className="statement">{st.before}<em>{st.emphasis}</em>{st.after}</p>
        </div>

        <section id="work" className="stage work-stage">
          <div className="sticky-layer work-layer">
            <div className="work-inner">
              <div className="work-intro">
                <h2 className="pill work-heading"><i className="chapter-dot" aria-hidden="true" />02 — From question to prototype</h2>
                <p className="work-story">A map for local government. A small device for asking for help. Different problems, one habit: start by listening.</p>
              </div>
              <div className="work-bottom">
                <div className="caption-card" data-ui aria-live="polite">
                  <div className="win-dots" aria-hidden="true"><i /><i /><i /></div>
                  <div className="caption-labels">
                    <span className="label">{projectLabel(caption.project)}</span>
                    <span className="label">{cap.discipline} · {cap.year}</span>
                  </div>
                  <div className="caption-clip"><span ref={captionTitleRef} className="caption-title">{cap.title}</span></div>
                  <p className="caption-story">{cap.lede}</p>
                  <button type="button" className="text-btn caption-open" onClick={openCentred}>
                    <span>Open project</span>
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
                <span className="pill work-hint"><Move size={13} strokeWidth={1.5} aria-hidden="true" /><span className="label">Drag · click a plate</span></span>
              </div>
            </div>
          </div>
          <div className="fallback-work">
            <p className="label chapter-label">02 — From question to prototype</p>
            <h2 className="section-title" data-reveal="lines">Projects, <em>laid flat.</em></h2>
            <div className="fallback-grid">
              {PROJECTS.map((p) => (
                <Link href={`/projects/${p.slug}`} key={p.number} className="fallback-card">
                  <PlateCanvas project={p.number} plate={0} className="fallback-card-plate" />
                  <span className="label fallback-card-line"><span>{pad2(p.number)}</span><span>{p.title}</span><span>{p.year}</span></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="index" ref={indexRef} className="section index-section">
          <div className="grid-12">
            <div className="index-col">
              <p className="label chapter-label">03 — The work, up close</p>
              <h2 className="section-title" data-reveal="lines">A few things I’ve <em>made real.</em></h2>
              <p className="story-intro">Some are still in progress. Some began as college projects or hackathon builds. Each one taught me something I carried into the next.</p>
              <div className="featured-stories">
                {[PROJECTS[0], PROJECTS[1], PROJECTS[4], PROJECTS.find((project) => project.slug === "fairspell")!].map((p) => (
                  <Link
                    href={`/projects/${p.slug}`}
                    className="featured-story"
                    key={p.number}
                    aria-label={`Explore the story of ${p.title}`}
                  >
                    <span className={`featured-visual${p.slug === "koode-ai" ? " koode-card-visual" : p.slug === "fairspell" ? " fairspell-card-visual" : ""}`}>
                      {p.coverImage ? (
                        <ViewTransition name={`project-cover-${p.slug}`} share="morph" default="none">
                          <Image src={p.coverImage.src} alt={p.coverImage.alt} fill sizes="(max-width: 767px) 90vw, 30vw" />
                        </ViewTransition>
                      ) : (
                        <PlateCanvas project={p.number} plate={0} className="featured-plate" />
                      )}
                    </span>
                    <span className="featured-meta label">
                      {p.slug === "lsg-track" ? (
                        <>
                          <span>Civic technology · GIS &amp; mapping</span>
                          <span>Full-stack · {p.year}</span>
                        </>
                      ) : (
                        <>
                          <span>{p.event ? `${p.event} · ${p.year}` : projectLabel(p.number)}</span>
                          <span>{p.kind}</span>
                        </>
                      )}
                    </span>
                    <span className="featured-title">{p.title}{p.slug === "koode-ai" && <span className="featured-title-native" lang="ml">കൂടെ AI</span>}<ArrowUpRight size={17} aria-hidden="true" /></span>
                    <span className="featured-brief">{p.tagline ?? p.lede}</span>
                    {p.slug === "lsg-track" && <span className="featured-brief featured-brief-detail">A GIS-based enterprise monitoring platform for visualising licensed establishments, compliance and inspection priorities.</span>}
                    {p.slug === "koode-ai" && <span className="featured-brief featured-brief-detail">A voice-first companion for reminders, clearer messages and family connection, designed with older adults in mind.</span>}
                    {p.slug === "fairspell" && <span className="featured-brief featured-brief-detail">An AI-assisted inclusive language checker that helps identify potentially biased wording, understand its context and explore more thoughtful alternatives.</span>}
                    <span className="featured-action label">Explore project <ArrowUpRight size={12} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
              <div className="index-head label muted">
                <span className="archive-heading">More work &amp; experiments</span><span>No.</span><span>Project</span><span>Discipline</span><span>Year</span>
              </div>
              <div className="index-list">
                {PROJECTS.slice(2, 4).map((p) => (
                  <Link
                    href={`/projects/${p.slug}`}
                    key={p.number}
                    className="index-row"
                    aria-label={`Open ${p.title}, ${p.discipline}, ${p.year}`}
                    onPointerEnter={() => focusIndex(p.number)}
                    onPointerLeave={blurIndex}
                    onFocus={() => focusIndex(p.number)}
                    onBlur={blurIndex}
                  >
                    <span className="label idx-num">{pad2(p.number)}</span>
                    <span className="idx-title-wrap"><i className="idx-dot" aria-hidden="true" /><span className="idx-title">{p.title}</span></span>
                    <span className="label muted idx-discipline">{p.discipline}</span>
                    <span className="label muted idx-year">{p.year}</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} className="idx-arrow" aria-hidden="true" />
                  </Link>
                ))}
                <p className="index-divider label">Lab &amp; side projects</p>
                {PROJECTS.slice(5).map((p) => (
                  <Link
                    href={`/projects/${p.slug}`}
                    key={p.number}
                    className="index-row"
                    aria-label={`Open ${p.title}, ${p.discipline}, ${p.year}`}
                    onPointerEnter={() => focusIndex(p.number)}
                    onPointerLeave={blurIndex}
                    onFocus={() => focusIndex(p.number)}
                    onBlur={blurIndex}
                  >
                    <span className="label idx-num">{pad2(p.number)}</span>
                    <span className="idx-title-wrap"><i className="idx-dot" aria-hidden="true" /><span className="idx-title">{p.title}</span></span>
                    <span className="label muted idx-discipline">{p.discipline}</span>
                    <span className="label muted idx-year">{p.year}</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} className="idx-arrow" aria-hidden="true" />
                  </Link>
                ))}
                <div className="index-bottom-rule" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section id="practice" ref={practiceRef} className="section practice-section">
          <div className="grid-12 practice-head">
            <p className="label chapter-label practice-label">04 — How I get there</p>
            <h2 className="section-title practice-title" data-reveal="lines">Curiosity first. <em>Then a prototype.</em></h2>
            <div className="practice-lede" data-reveal="fade">
              <p className="lede">I&apos;m studying Electronics &amp; Communication Engineering at GEC Palakkad. That means I’m as comfortable asking how a circuit behaves as asking where someone gets stuck. I like bringing both questions to the same table.</p>
              <p className="label aside-ml">{ASIDE.practice}</p>
            </div>
          </div>
          <div className="practice-rows">
            {PRACTICE.map((row) => (
              <div className="practice-row" key={row.name}>
                <span className="practice-rule" aria-hidden="true" />
                <span className="practice-wash" aria-hidden="true" />
                <div className="practice-grid">
                  <span className="label practice-count">{row.count}</span>
                  <h3 className="practice-name">{row.name}</h3>
                  <p className="practice-text">{row.text}</p>
                  <p className="label practice-services">{row.services.join(" · ")}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="recognition" ref={recognitionRef} className="section recognition-section">
          <div className="grid-12 recognition-grid">
            <div className="recognition-left">
              <p className="label chapter-label">05 — Still becoming</p>
              <div className="awards-list" data-reveal="fade">
                {NOW.map((a) => (
                  <div className="award-row" key={`${a.year}-${a.label}`}>
                    <span className="label muted award-year">{a.year}</span>
                    <div className="award-prize"><span>{a.label}</span><span className="label muted">{a.rank}</span></div>
                    <span className="label muted award-project">{PROJECTS[a.project - 1].title}</span>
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
                <span key={`${k}-${name}`} className="client-item">{name}<i className="client-slash">/</i></span>
              )))}
            </div>
          </div>
        </section>

        <div className="finale">
          <section id="contact" ref={contactRef} className="contact grid-12">
            <p className="label chapter-label contact-label">06 — Your turn</p>
            <h2 className="contact-title" data-reveal="lines">Have a problem worth <em>thinking through?</em></h2>
            <div className="contact-right">
              <p className="lede" data-reveal="fade">Available for opportunities in product design, frontend and prototypes. I read every message myself and usually reply within a day or two.</p>
              <p className="label aside-ml">{ASIDE.contact}</p>
              <button type="button" className="mail-btn" onClick={copyEmail} aria-label={copied ? "Copied to the clipboard" : `Copy ${EMAIL}`}>
                <span>{copied ? "Copied to the clipboard" : EMAIL}</span>
                {copied ? <Check size={15} strokeWidth={1.5} aria-hidden="true" /> : <Copy size={15} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            </div>
          </section>
          <footer ref={footerRef} className="footer">
            <div className="footer-top label">
              <span>© 2026 {BRAND}</span>
              <span className="muted">{REGION} · {EMAIL}</span>
              <span className="muted">{CITY} <span data-clock>--:--:--</span></span>
              <span className="mutedAside label">{ASIDE.footer}</span>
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
