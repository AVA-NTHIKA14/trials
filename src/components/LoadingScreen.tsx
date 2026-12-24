"use client";

import { useEffect, useRef } from "react";

type Props = {
  ready: boolean;
  onReveal: () => void;
  onExited: () => void;
};

type HandMode = "wall" | "shoulder" | "hips" | "balance" | "fling" | "cheer";
type Mouth = "grit" | "strain" | "o" | "yell" | "grin";
type Pose = {
  p: number;
  hx: number;
  hy: number;
  lean: number;
  feet: number[][];
  hands: HandMode;
  mouth: Mouth;
  say: string;
  sweat: number;
  pow: number;
  powAt: number;
  shake: number;
  wave: number;
};

const LEAD = 0.3;
const END = 4.75;
const HOLD_AT = 3.3;
const HOLD_LIMIT = 2.2;
const SPEED = 1.15;

const X0 = 6;
const X1 = 434;
const GROUND = 85;
const K = 0.75;

const MOUTH: Record<Mouth, string> = {
  grit: "M-.8 3.6h7",
  strain: "M-.6 4.2q3.1-2.4 6.2 0",
  o: "M2.5 2.4a1.6 2 0 1 0 .01 0",
  yell: "M-.5 2.4q3 5.6 6 0z",
  grin: "M-1 2.4q3.5 4 7 0z",
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const io = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const edgeAt = (p: number) => X0 + p * (X1 - X0);
const Q = (v: number) => (v / K).toFixed(2);

/** Two-bone solver: returns [elbow/knee x, y, wrist/ankle x, y]. */
function ik(ax: number, ay: number, bx: number, by: number, l1: number, l2: number, dir: number) {
  let dx = bx - ax;
  let dy = by - ay;
  let d = Math.hypot(dx, dy) || 0.01;
  const m = l1 + l2 - 0.01;
  if (d > m) {
    bx = ax + (dx / d) * m;
    by = ay + (dy / d) * m;
    dx = bx - ax;
    dy = by - ay;
    d = m;
  }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + (dx * a) / d - (dir * h * dy) / d, ay + (dy * a) / d + (dir * h * dx) / d, bx, by];
}

/** Feet stepping in place: phase, centre x, stride amplitude, lift height. */
function steps(x: number, f: number, amp: number, lift: number) {
  return [0, 1].map((i) => {
    const a = f + i * Math.PI;
    return [x + amp * Math.sin(a), GROUND - Math.max(0, Math.cos(a)) * lift];
  });
}

/**
 * One continuous story:
 * 1. four shoves, 2. shoulder in and a slip, 3. back off and wind up, 4. kick and sit down.
 * Time is in seconds of story time; the caller scales it and can pause at HOLD_AT while
 * the atlas is still finishing, so the mascot never claims 100% before the page is ready.
 */
function pose(t: number, readyNow: boolean): Pose {
  const s: Pose = {
    p: 0.17,
    hx: 0,
    hy: 59,
    lean: 0,
    feet: [],
    hands: "wall",
    mouth: "grit",
    say: "laying out plates…",
    sweat: 0,
    pow: 0,
    powAt: 0,
    shake: 0,
    wave: 0,
  };

  if (t < 1.7) {
    // Hands on the bar, four shoves.
    const u = t / 1.7;
    const w = 2 * Math.PI * 4 * u;
    const heave = 0.5 - 0.5 * Math.cos(w);
    s.p = 0.17 + 0.31 * (u - (0.55 * Math.sin(w)) / (2 * Math.PI * 4));
    const e = edgeAt(s.p);
    s.lean = 0.5 + 0.08 * heave + 0.1 * io(seg(t, 1.4, 1.7));
    s.hx = e - 25 + 8.4 * io(seg(t, 1.4, 1.7));
    s.hy = 59 + 1.2 * heave;
    s.feet = steps(s.hx - 9 - 3 * seg(t, 1.3, 1.7), t * 7.5, 9, 5);
    s.hands = "wall";
    s.mouth = heave > 0.5 ? "strain" : "grit";
  } else if (t < 3.1) {
    // Shoulder in, legs scrabbling, then a slip.
    const b = t - 1.7;
    const slip = seg(b, 0.86, 1.06);
    const back = seg(b, 1.06, 1.4);
    s.p = b < 0.86 ? 0.48 + 0.26 * Math.sin((b / 0.86) * (Math.PI / 2)) : b < 1.06 ? 0.74 - 0.07 * io(slip) : 0.67 + 0.11 * io(back);
    const e = edgeAt(s.p);
    const turn = io(seg(b, 0, 0.22));
    const dip = Math.sin(slip * Math.PI);
    s.lean = lerp(0.6, 0.95, turn) + 0.25 * dip;
    s.hx = e - 3 - 24 * Math.sin(s.lean);
    s.hy = 61 + 5 * dip;
    s.feet = steps(s.hx - 13 - 9 * dip, b * 24, 7 + 3 * dip, 4);
    s.hands = "shoulder";
    s.mouth = dip > 0.2 ? "o" : "strain";
    s.sweat = b;
  } else if (t < 3.6) {
    // Back off, hands on hips, then wind up.
    const c = t - 3.1;
    const k = io(seg(c, 0, 0.28));
    const w = io(seg(c, 0.3, 0.5));
    s.p = 0.78;
    const e = edgeAt(s.p);
    const hx0 = e - 3 - 24 * Math.sin(0.95);
    s.hx = lerp(hx0, e - 46, k);
    s.hy = 59;
    s.lean = lerp(0.95, -0.05, k) + 0.18 * w;
    const ft = steps(s.hx - 2, c * 20 * (1 - k), 5 * (1 - k) + 3, 3 * (1 - k));
    ft[0] = [lerp(ft[0][0], s.hx - 16, w), lerp(ft[0][1], GROUND - 12, w)];
    s.feet = ft;
    s.hands = w > 0 ? "balance" : "hips";
    s.say = readyNow ? "almost there…" : "finishing the layout…";
    s.mouth = w > 0 ? "grit" : "o";
  } else {
    // Kick, the bar flies, he lands on his bottom.
    const d = t - 3.6;
    const k = eo(seg(d, 0, 0.1));
    const hit = seg(d, 0.1, 0.45);
    const fall = seg(d, 0.18, 0.55);
    const e0 = edgeAt(0.78);
    s.p = 0.78 + 0.22 * eo(hit);
    const bounce = fall < 1 ? 1 - Math.abs(Math.cos(fall * Math.PI * 1.5)) * (1 - fall) : 1;
    const sit = eo(fall);
    s.hx = lerp(e0 - 46, e0 - 24, k) - 10 * sit;
    s.hy = lerp(59, GROUND + 2, sit) - 3 * (1 - bounce) * (fall > 0 ? 1 : 0);
    s.lean = lerp(0.13, -0.35, k) + 0.2 * sit;
    s.feet = [
      [lerp(lerp(s.hx - 16, e0 - 1, k), s.hx + 26, sit), lerp(lerp(GROUND - 12, 64, k), 101, sit)],
      [lerp(s.hx - 4, s.hx + 33, sit), lerp(GROUND, 102, sit)],
    ];
    s.hands = d > 0.7 ? "cheer" : "fling";
    s.wave = d;
    s.pow = d > 0.1 && d < 0.4 ? 1 - seg(d, 0.1, 0.4) : 0;
    s.powAt = e0;
    s.shake = d > 0.1 && d < 0.38 ? 1 - seg(d, 0.1, 0.38) : 0;
    s.say = d > 0.55 ? "all set." : "almost there…";
    s.mouth = d < 0.1 ? "grit" : d < 0.55 ? "yell" : "grin";
  }
  return s;
}

export default function LoadingScreen({ ready, onReveal, onExited }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const msgRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLElement>(null);
  const readyRef = useRef(ready);
  const exitingRef = useRef(false);
  const revealedRef = useRef(false);
  const exitedRef = useRef(false);
  const exitRef = useRef<() => void>(() => {});
  const onRevealRef = useRef(onReveal);
  const onExitedRef = useRef(onExited);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    onRevealRef.current = onReveal;
    onExitedRef.current = onExited;
  }, [onReveal, onExited]);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;

    document.documentElement.classList.add("is-loading");

    const q = <T extends SVGElement>(sel: string) => svg.querySelector<T>(sel)!;
    const fill = q<SVGRectElement>("#ldFill");
    const wall = q<SVGRectElement>("#ldWall");
    const pow = q<SVGGElement>("#ldPow");
    const drops = Array.from(q<SVGGElement>("#ldSweat").children) as SVGCircleElement[];
    const P = {
      l0a: q<SVGLineElement>(".sk-l0a"),
      l0b: q<SVGLineElement>(".sk-l0b"),
      l1a: q<SVGLineElement>(".sk-l1a"),
      l1b: q<SVGLineElement>(".sk-l1b"),
      a0a: q<SVGLineElement>(".sk-a0a"),
      a0b: q<SVGLineElement>(".sk-a0b"),
      a1a: q<SVGLineElement>(".sk-a1a"),
      a1b: q<SVGLineElement>(".sk-a1b"),
      torso: q<SVGLineElement>(".sk-torso"),
      f0: q<SVGEllipseElement>(".sk-f0"),
      f1: q<SVGEllipseElement>(".sk-f1"),
      head: q<SVGGElement>(".sk-head"),
      mouth: q<SVGPathElement>(".sk-mouth"),
    };

    const place = (el: SVGLineElement, x1: number, y1: number, x2: number, y2: number) => {
      el.setAttribute("x1", Q(x1));
      el.setAttribute("y1", Q(y1));
      el.setAttribute("x2", Q(x2));
      el.setAttribute("y2", Q(y2));
    };

    let smoothed: number[] | null = null;
    let lastT = -1;

    const draw = (t: number, readyNow: boolean) => {
      const s = pose(t, readyNow);
      const dt = t - lastT;
      lastT = t;
      const tx = s.hx + 20 * Math.sin(s.lean);
      const ty = s.hy - 20 * Math.cos(s.lean);
      const te = edgeAt(s.p);

      let hands: number[][];
      if (s.hands === "wall") hands = [[te - 2, ty + 2], [te - 2, ty + 7]];
      else if (s.hands === "shoulder") hands = [[te - 2, ty + 8], [te - 3, ty + 14]];
      else if (s.hands === "hips") hands = [[s.hx + 4, s.hy - 3], [s.hx - 4, s.hy - 3]];
      else if (s.hands === "balance") hands = [[tx + 15, ty - 6], [tx - 16, ty + 1]];
      else if (s.hands === "fling") hands = [[tx - 14, ty - 10], [tx - 17, ty + 3]];
      else {
        const w = Math.sin(s.wave * 9) * 3;
        hands = [[tx + 13 + w, ty - 15], [tx - 12 - w, ty - 15]];
      }

      if (smoothed) s.p = Math.max(s.p, smoothed[0]); // the bar only ever moves forward
      const goal = [s.p, s.hx, s.hy, s.lean, ...s.feet.flat(), ...hands.flat()];
      const k = smoothed && dt > 0 && dt < 0.25 ? 1 - Math.exp(-dt * 12) : 1;
      smoothed = smoothed ? smoothed.map((v, i) => v + (goal[i] - v) * k) : goal;
      s.p = smoothed[0];
      s.hx = smoothed[1];
      s.hy = smoothed[2];
      s.lean = smoothed[3];
      const feet = [
        [smoothed[4], smoothed[5]],
        [smoothed[6], smoothed[7]],
      ];
      hands = [
        [smoothed[8], smoothed[9]],
        [smoothed[10], smoothed[11]],
      ];

      const e = edgeAt(s.p);
      fill.setAttribute("width", (e - X0).toFixed(2));
      wall.setAttribute("x", (e - 3).toFixed(2));

      const sx = s.hx + 20 * Math.sin(s.lean);
      const sy = s.hy - 20 * Math.cos(s.lean);
      const hx = sx + 10.5 * Math.sin(s.lean);
      const hy = sy - 10.5 * Math.cos(s.lean);
      place(P.torso, s.hx, s.hy, sx, sy);

      feet.forEach(([fx, fy], i) => {
        const [kx, ky, bx, by] = ik(s.hx, s.hy, fx, fy, 13.5, 13.5, -1);
        place(i === 0 ? P.l0a : P.l1a, s.hx, s.hy, kx, ky);
        place(i === 0 ? P.l0b : P.l1b, kx, ky, bx, by);
        const foot = i === 0 ? P.f0 : P.f1;
        foot.setAttribute("cx", Q(bx + 1.5));
        foot.setAttribute("cy", Q(by));
      });

      hands.forEach(([x, y], i) => {
        const [ex, ey, wx, wy] = ik(sx, sy, x, y, 11, 11, 1);
        place(i === 0 ? P.a0a : P.a1a, sx, sy, ex, ey);
        place(i === 0 ? P.a0b : P.a1b, ex, ey, wx, wy);
      });

      P.head.setAttribute("transform", `translate(${Q(hx)} ${Q(hy)}) rotate(${(s.lean * 25).toFixed(1)})`);
      P.mouth.setAttribute("d", MOUTH[s.mouth]);

      drops.forEach((c, i) => {
        const age = s.sweat ? (s.sweat + i * 0.16) % 0.48 : -1;
        c.setAttribute("opacity", age < 0 ? "0" : (1 - age / 0.48).toFixed(2));
        if (age >= 0) {
          c.setAttribute("cx", (hx - 4 - age * 70).toFixed(1));
          c.setAttribute("cy", (hy - 6 - 40 * age + 150 * age * age).toFixed(1));
        }
      });

      pow.setAttribute("opacity", s.pow.toFixed(2));
      if (s.pow) {
        pow.setAttribute("transform", `translate(${s.powAt} 64) scale(${(1.4 - 0.6 * s.pow).toFixed(2)})`);
      }
      svg.style.translate = s.shake
        ? `${(Math.sin(t * 70) * 3 * s.shake).toFixed(1)}px ${(Math.cos(t * 55) * 2 * s.shake).toFixed(1)}px`
        : "";
      if (pctRef.current) pctRef.current.textContent = `${Math.round(s.p * 100)}%`;
      if (msgRef.current && msgRef.current.textContent !== s.say) msgRef.current.textContent = s.say;
    };

    let raf = 0;
    let exitTimer = 0;
    let fallbackTimer = 0;

    const finish = () => {
      if (exitedRef.current) return;
      exitedRef.current = true;
      onExitedRef.current();
    };

    const beginExit = () => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      document.documentElement.classList.remove("is-loading");
      if (!revealedRef.current) {
        revealedRef.current = true;
        onRevealRef.current();
      }

      const cv = canvasRef.current;
      const ctx = cv?.getContext("2d");
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!cv || !ctx || !W || !H || reduced) {
        root.classList.add("is-done");
        fallbackTimer = window.setTimeout(finish, 1200);
        return;
      }

      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const cover = document.createElement("canvas");
      cover.width = cv.width;
      cover.height = cv.height;
      const c2 = cover.getContext("2d");
      if (!c2) {
        root.classList.add("is-done");
        fallbackTimer = window.setTimeout(finish, 1200);
        return;
      }

      // Match the visible CSS field: paper ground with a 24px dot grid.
      const gap = 24;
      c2.scale(dpr, dpr);
      c2.fillStyle = "#F6F5F4";
      c2.fillRect(0, 0, W, H);
      c2.fillStyle = "rgba(60, 110, 180, 0.32)";
      for (let y = 0; y < H + gap; y += gap) {
        for (let x = 0; x < W + gap; x += gap) {
          c2.beginPath();
          c2.arc(x + gap / 2, y + gap / 2, 1.35, 0, Math.PI * 2);
          c2.fill();
        }
      }

      // Pixel bloom: 18px cells open from the centre outwards, leaving no grid lines behind.
      const CELL = 18 * dpr;
      const BAND = 0.45;
      const DUR = 0.42 / 0.5;
      const cols = Math.ceil(cv.width / CELL);
      const rows = Math.ceil(cv.height / CELL);
      const aspect = W / H;
      const maxR = Math.sqrt(1 + aspect * aspect);
      const dist = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dx = (((c + 0.5) * CELL) / cv.width) * 2 * aspect - aspect;
          const dy = (((r + 0.5) * CELL) / cv.height) * 2 - 1;
          dist[r * cols + c] = Math.sqrt(dx * dx + dy * dy);
        }
      }

      const paint = (p: number) => {
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(cover, 0, 0);
        const R = p * (maxR + BAND);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            let g = (R - dist[r * cols + c]) / BAND;
            if (g <= 0) continue;
            const x0 = Math.round(c * CELL);
            const y0 = Math.round(r * CELL);
            const x1 = Math.round((c + 1) * CELL);
            const y1 = Math.round((r + 1) * CELL);
            if (g >= 1) {
              ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
              continue;
            }
            g = g * g * (3 - 2 * g);
            const size = (x1 - x0) * g;
            const cx = (x0 + x1) / 2;
            const cy = (y0 + y1) / 2;
            ctx.clearRect(cx - size / 2, cy - size / 2, size, size);
          }
        }
      };

      paint(0);
      root.classList.add("is-bloom", "is-done");
      const t0 = performance.now() + 200;
      const tickBloom = (now: number) => {
        const raw = clamp((now - t0) / 1000 / DUR, 0, 1);
        paint(0.5 - 0.5 * Math.cos(Math.PI * raw));
        if (raw < 1) raf = requestAnimationFrame(tickBloom);
        else finish();
      };
      raf = requestAnimationFrame(tickBloom);
    };

    exitRef.current = beginExit;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") beginExit();
    };
    window.addEventListener("keydown", onKeyDown);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(END, true);
      fallbackTimer = window.setTimeout(beginExit, 400);
    } else {
      let clock = 0;
      let hold = 0;
      let ended = false;
      let prev = performance.now();
      draw(0, false);

      const tick = (now: number) => {
        if (exitingRef.current) return;
        const dt = Math.min(Math.max(0, now - prev), 1000 / 30) / 1000;
        prev = now;

        const t = Math.max(0, clock - LEAD);
        if (t >= HOLD_AT && !readyRef.current && hold < HOLD_LIMIT) {
          hold += dt;
          clock = LEAD + HOLD_AT;
        } else {
          clock += dt * SPEED;
        }

        draw(Math.max(0, clock - LEAD), readyRef.current || hold >= HOLD_LIMIT);

        if (!ended && clock > LEAD + END + 0.2) {
          ended = true;
          exitTimer = window.setTimeout(beginExit, 120);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(exitTimer);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("is-loading");
    };
  }, []);

  return (
    <div ref={rootRef} className="loading-screen" role="dialog" aria-modal="true" aria-label="Loading portfolio">
      <div className="loading-dots" aria-hidden="true" />
      <p className="loading-sr" role="status">Loading portfolio. A skip control is available.</p>

      <div className="loading-wrap">
        <svg
          ref={svgRef}
          className="loading-cap"
          viewBox="0 0 440 100"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="ldClip">
              <rect x="6" y="6" width="428" height="88" rx="44" />
            </clipPath>
          </defs>
          <g clipPath="url(#ldClip)">
            <rect x="6" y="6" width="428" height="88" fill="#FFFDF8" />
            <rect id="ldFill" x="6" y="6" width="60" height="88" fill="#3C6EB4" />
            <rect id="ldWall" x="63" y="6" width="6" height="88" fill="#1E1E1E" />
            <g transform="translate(0 4.6)">
              <g id="ldSweat" fill="#7CC6EA" stroke="#1E1E1E" strokeWidth="1.2">
                <circle r="3.2" />
                <circle r="3.2" />
                <circle r="3.2" />
              </g>
              <g id="ldPow" stroke="#1E1E1E" strokeWidth="3" opacity="0">
                <path d="M0-9v-7M6.4-6.4l5-5M9 0h7M6.4 6.4l5 5M0 9v7M-6.4 6.4l-5 5M-6.4-6.4l-5-5" />
              </g>
            </g>
          </g>
          <rect x="6" y="6" width="428" height="88" rx="44" stroke="#1E1E1E" strokeWidth="5" />
          <g transform="translate(0 4.6)">
            <g
              id="ldStick"
              transform="scale(.75)"
              stroke="#1E1E1E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <g className="sk-body">
                <line className="sk-l0a" />
                <line className="sk-l0b" />
                <ellipse className="sk-f0" rx="5" ry="2.4" fill="#1E1E1E" stroke="none" />
                <line className="sk-a0a" />
                <line className="sk-a0b" />
                <line className="sk-torso" />
                <line className="sk-l1a" />
                <line className="sk-l1b" />
                <ellipse className="sk-f1" rx="5" ry="2.4" fill="#1E1E1E" stroke="none" />
                <line className="sk-a1a" />
                <line className="sk-a1b" />
                <g className="sk-head">
                  <circle r="12" fill="#FFFDF8" />
                  <g className="sk-face">
                    <ellipse cx="-4" cy="-2" rx="1.7" ry="1.9" fill="#1E1E1E" stroke="none" />
                    <ellipse cx="4" cy="-2" rx="1.7" ry="1.9" fill="#1E1E1E" stroke="none" />
                    <path
                      className="sk-mouth"
                      fill="none"
                      strokeWidth="1.5"
                      transform="scale(1.33) translate(-2.6 0)"
                    />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </svg>

        <p className="loading-say" aria-hidden="true">
          <span ref={msgRef}>laying out plates…</span>
          <b ref={pctRef}>17%</b>
        </p>
      </div>

      <canvas ref={canvasRef} className="loading-bloom" aria-hidden="true" />
      <button type="button" className="loading-skip" onClick={() => exitRef.current()}>
        Skip loading
      </button>
    </div>
  );
}
