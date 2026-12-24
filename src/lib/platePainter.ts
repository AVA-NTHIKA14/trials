import { ACCENT, PAPER, PLATE_INK, PLATE_NAMES, SELECTED_PLATE_COUNT, SELECTED_PROJECTS, pad2, type Project } from "./data";
import { fontFamilies } from "./fonts";

export type FontSet = { serif: string; sans: string; mono: string };
const DEFAULT_FONTS: FontSet = fontFamilies;

type Ctx = CanvasRenderingContext2D;

const resolve = (c: string, accent: string) => (c === "A" ? accent : c);
const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
const mixColour = (a: string, b: string, t: number, accent = ACCENT) => {
  const [r1, g1, b1] = rgb(resolve(a, accent)), [r2, g2, b2] = rgb(resolve(b, accent));
  return hex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};
const darken = (c: string, t: number, accent = ACCENT) => mixColour(c, "#000000", t, accent);
const lighten = (c: string, t: number, accent = ACCENT) => mixColour(c, "#FFFFFF", t, accent);
const lum = (c: string, accent = ACCENT) => {
  const [r, g, b] = rgb(resolve(c, accent));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
/** Plate ink on a light colour, paper on a dark one. */
const on = (c: string, accent = ACCENT) => (lum(c, accent) > 0.48 ? PLATE_INK : PAPER);
const rgba = (c: string, a: number, accent = ACCENT) => {
  const [r, g, b] = rgb(resolve(c, accent));
  return `rgba(${r},${g},${b},${a})`;
};

const supportsSpacing = (ctx: Ctx) => "letterSpacing" in ctx;
function setFont(ctx: Ctx, size: number, family: string, italic = false, weight = 400, spacing = 0) {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${family}`;
  if (supportsSpacing(ctx)) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${spacing}em`;
}
function measure(ctx: Ctx, str: string, spacing = 0, size = 10): number {
  if (supportsSpacing(ctx)) return ctx.measureText(str).width;
  let w = 0;
  for (const ch of str) w += ctx.measureText(ch).width;
  return w + Math.max(0, str.length - 1) * spacing * size;
}
function drawText(ctx: Ctx, str: string, x: number, y: number, align: "left" | "right" | "center" = "left", spacing = 0, size = 10) {
  const w = measure(ctx, str, spacing, size);
  let left = x;
  if (align === "right") left = x - w;
  else if (align === "center") left = x - w / 2;
  if (supportsSpacing(ctx)) {
    ctx.fillText(str, left, y);
    return;
  }
  let cur = left;
  for (const ch of str) {
    ctx.fillText(ch, cur, y);
    cur += ctx.measureText(ch).width + spacing * size;
  }
}
function fitSize(ctx: Ctx, str: string, maxWidth: number, family: string, opts: { italic?: boolean; spacing?: number; start?: number; max?: number } = {}) {
  const start = opts.start ?? 60;
  const spacing = opts.spacing ?? -0.02;
  setFont(ctx, start, family, !!opts.italic, 400, spacing);
  const natural = measure(ctx, str, spacing, start);
  const size = natural > 0 ? (start * maxWidth) / natural : start;
  return Math.min(opts.max ?? 200, size);
}
function serif(ctx: Ctx, size: number, fonts: FontSet, italic = false, spacing = -0.02) {
  setFont(ctx, size, fonts.serif, italic, 400, spacing);
}
function mono(ctx: Ctx, size: number, fonts: FontSet, color: string) {
  ctx.fillStyle = color;
  setFont(ctx, size, fonts.mono, false, 500, 0.08);
}
function textLine(ctx: Ctx, str: string, x: number, y: number, fonts: FontSet, color: string, size = 2.3, align: "left" | "right" | "center" = "left") {
  mono(ctx, size, fonts, color);
  drawText(ctx, str, x, y, align, 0.08, size);
}
function corners(ctx: Ctx, project: Project, color: string, fonts: FontSet) {
  textLine(ctx, `No. ${pad2(project.number)}`, 6, 9, fonts, color);
  textLine(ctx, project.year, 94, 9, fonts, color, 2.3, "right");
}
function foot(ctx: Ctx, project: Project, color: string, fonts: FontSet) {
  textLine(ctx, project.title.toUpperCase(), 6, 119, fonts, color);
  textLine(ctx, project.kind.toUpperCase(), 94, 119, fonts, color, 2.3, "right");
}
function shadow(ctx: Ctx, blur: number, ox: number, oy: number, alpha = 0.36) {
  ctx.shadowColor = `rgba(30,30,30,${alpha})`;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = ox;
  ctx.shadowOffsetY = oy;
}
function noShadow(ctx: Ctx) {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}
function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function circle(ctx: Ctx, x: number, y: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function words(str: string) { return str.split(/\s+/).filter(Boolean); }
function initial(str: string) { return (str.match(/[A-Za-zÀ-ÿ]/)?.[0] ?? "I").toUpperCase(); }
function initials(str: string) {
  const w = words(str);
  return (w.length > 1 ? w[w.length - 2][0] + w[w.length - 1][0] : initial(str)).toUpperCase();
}

/** Paints one plate in a 100 x 125 unit space, then finishes it with vignette and grain. */
export function drawPlate(
  ctx: Ctx,
  project: Project,
  plate: number,
  x: number,
  y: number,
  width: number,
  accent = ACCENT,
  fonts: FontSet = DEFAULT_FONTS
) {
  const height = width * 1.25;
  const { g, k, p, s } = project.colours;
  const G = resolve(g, accent), K = resolve(k, accent), P = resolve(p, accent), S = resolve(s, accent);
  const template = project.plates[plate % project.plates.length];
  const title = project.title;
  const last = words(title).slice(-1)[0] ?? title;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 100, width / 100);
  ctx.beginPath();
  ctx.rect(0, 0, 100, 125);
  ctx.clip();

  switch (template) {
    case 0: { // bottle
      const bg = ctx.createLinearGradient(0, 0, 100, 125);
      bg.addColorStop(0, lighten(S, 0.16, accent));
      bg.addColorStop(1, darken(S, 0.16, accent));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 100, 125);
      ctx.fillStyle = darken(S, 0.28, accent); ctx.fillRect(0, 96, 100, 29);
      ctx.fillStyle = rgba(K, 0.14, accent); ctx.fillRect(0, 96, 100, 0.4);
      shadow(ctx, 7, 2, 4, 0.38);
      roundRect(ctx, 33, 46, 34, 50.5, 4);
      const glass = ctx.createLinearGradient(33, 0, 67, 0);
      glass.addColorStop(0, lighten(G, 0.2, accent));
      glass.addColorStop(0.55, G);
      glass.addColorStop(1, darken(G, 0.28, accent));
      ctx.fillStyle = glass; ctx.fill();
      noShadow(ctx);
      ctx.save();
      roundRect(ctx, 35, 62, 30, 32.5, 2.5);
      ctx.clip();
      ctx.fillStyle = P; ctx.fillRect(35, 62, 30, 32.5);
      ctx.fillStyle = rgba("#FFFFFF", 0.14); ctx.fillRect(35, 62, 30, 1.2);
      ctx.restore();
      ctx.fillStyle = rgba("#FFFFFF", 0.45);
      roundRect(ctx, 37.5, 50, 2.6, 42, 1.3); ctx.fill();
      shadow(ctx, 4, 1, 2, 0.35);
      roundRect(ctx, 43.5, 37.5, 13, 9, 1.2);
      ctx.fillStyle = K; ctx.fill();
      noShadow(ctx);
      ctx.fillStyle = PAPER;
      roundRect(ctx, 36.5, 66, 27, 18, 0.6); ctx.fill();
      const fs = fitSize(ctx, last, 22, fonts.serif, { max: 10 });
      serif(ctx, fs, fonts);
      ctx.fillStyle = PLATE_INK;
      drawText(ctx, last, 50, 77, "center");
      textLine(ctx, `No. ${pad2(project.number)}`, 50, 82, fonts, PLATE_INK, 1.7, "center");
      corners(ctx, project, on(S, accent), fonts);
      foot(ctx, project, on(darken(S, 0.28, accent), accent), fonts);
      break;
    }
    case 1: { // wordmark
      ctx.fillStyle = K; ctx.fillRect(0, 0, 100, 125);
      const lines = words(title);
      const longest = lines.reduce((a, b) => (measure(ctx, b, -0.02, 40) > measure(ctx, a, -0.02, 40) ? b : a), lines[0]);
      const size = Math.min(fitSize(ctx, longest, 78, fonts.serif, { max: 34 }), 30);
      const lh = size * 0.94;
      const top = 62 - ((lines.length - 1) * lh) / 2;
      lines.forEach((w, i) => {
        serif(ctx, size, fonts, i === lines.length - 1);
        ctx.fillStyle = i === lines.length - 1 ? P : on(K, accent);
        drawText(ctx, w, 11, top + i * lh + size * 0.34, "left", -0.02, size);
      });
      circle(ctx, 87, 16, 3.6, P);
      ctx.fillStyle = rgba(on(K, accent), 0.35);
      ctx.fillRect(11, 101, 78, 0.3);
      textLine(ctx, project.discipline.toUpperCase(), 11, 108, fonts, on(K, accent), 2.1);
      textLine(ctx, project.year, 89, 108, fonts, on(K, accent), 2.1, "right");
      break;
    }
    case 2: { // letter
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      const ch = initial(last);
      const size = Math.min(fitSize(ctx, ch, 92, fonts.serif, { italic: true, max: 118 }), 112);
      serif(ctx, size, fonts, true);
      ctx.fillStyle = P;
      drawText(ctx, ch, 50, 66 + size * 0.24, "center", -0.02, size);
      corners(ctx, project, on(G, accent), fonts);
      textLine(ctx, title.toUpperCase(), 6, 113, fonts, on(G, accent), 2.5);
      textLine(ctx, project.kind.toUpperCase(), 94, 119, fonts, on(G, accent));
      break;
    }
    case 3: { // book
      const bg = ctx.createLinearGradient(0, 0, 100, 125);
      bg.addColorStop(0, lighten(S, 0.12, accent));
      bg.addColorStop(1, darken(S, 0.2, accent));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 100, 125);
      shadow(ctx, 9, 3, 4, 0.42);
      ctx.fillStyle = darken(G, 0.08, accent);
      ctx.fillRect(25, 22, 51, 80);
      noShadow(ctx);
      ctx.fillStyle = lighten(G, 0.35, accent);
      ctx.fillRect(75, 24, 2.6, 76);
      ctx.fillStyle = darken(G, 0.24, accent);
      ctx.fillRect(25, 22, 5.5, 80);
      ctx.fillStyle = G;
      ctx.fillRect(30.5, 22, 44.5, 80);
      const lines = words(title);
      const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), lines[0]);
      const fs = Math.min(fitSize(ctx, longest, 37, fonts.serif, { max: 16 }), 15);
      lines.forEach((w, i) => {
        serif(ctx, fs, fonts, i === lines.length - 1);
        ctx.fillStyle = on(G, accent);
        drawText(ctx, w, 36, 58 + i * fs * 0.95, "left", -0.02, fs);
      });
      circle(ctx, 68, 33, 2.8, P);
      corners(ctx, project, on(S, accent), fonts);
      foot(ctx, project, on(S, accent), fonts);
      break;
    }
    case 4: { // photo
      const base = darken(lum(G, accent) < lum(K, accent) ? G : K, 0.4, accent);
      ctx.fillStyle = base; ctx.fillRect(0, 0, 100, 125);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glows = [
        { x: 28, y: 36, r: 42, c: P }, { x: 76, y: 52, r: 38, c: S },
        { x: 42, y: 92, r: 40, c: PAPER }, { x: 84, y: 104, r: 30, c: P },
      ];
      glows.forEach((gl, i) => {
        const rg = ctx.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, gl.r);
        rg.addColorStop(0, rgba(gl.c, i % 2 ? 0.55 : 0.72, accent));
        rg.addColorStop(0.5, rgba(gl.c, 0.24, accent));
        rg.addColorStop(1, rgba(gl.c, 0, accent));
        ctx.fillStyle = rg; ctx.fillRect(0, 0, 100, 125);
      });
      for (let i = 0; i < 9; i++) {
        const dx = 12 + ((i * 37) % 78), dy = 14 + ((i * 29) % 96), r = 7 + (i % 3) * 4;
        const rg = ctx.createRadialGradient(dx, dy, 0, dx, dy, r);
        rg.addColorStop(0, rgba(i % 2 ? P : PAPER, 0.13, accent));
        rg.addColorStop(1, rgba(i % 2 ? P : PAPER, 0, accent));
        ctx.fillStyle = rg; ctx.fillRect(dx - r, dy - r, r * 2, r * 2);
      }
      ctx.restore();
      ctx.strokeStyle = rgba(PAPER, 0.4); ctx.lineWidth = 0.3;
      ctx.strokeRect(6, 6, 88, 113);
      textLine(ctx, `No. ${pad2(project.number)} — ${project.kind.toUpperCase()}`, 10, 114, fonts, PAPER, 1.9);
      break;
    }
    case 5: { // spread
      ctx.fillStyle = darken(G, 0.22, accent); ctx.fillRect(0, 0, 100, 125);
      shadow(ctx, 8, 2, 4, 0.4);
      ctx.fillStyle = PAPER; ctx.fillRect(7, 30, 86, 62);
      noShadow(ctx);
      const pic = ctx.createLinearGradient(12, 35, 48, 87);
      pic.addColorStop(0, lighten(P, 0.12, accent));
      pic.addColorStop(1, darken(P, 0.34, accent));
      ctx.fillStyle = pic; ctx.fillRect(12, 35, 36, 52);
      circle(ctx, 30, 59, 9.5, PAPER);
      const gutter = ctx.createLinearGradient(46, 0, 54, 0);
      gutter.addColorStop(0, rgba("#000000", 0));
      gutter.addColorStop(0.5, rgba("#000000", 0.18));
      gutter.addColorStop(1, rgba("#000000", 0));
      ctx.fillStyle = gutter; ctx.fillRect(46, 30, 8, 62);
      const fs = fitSize(ctx, last, 36, fonts.serif, { italic: true, max: 15 });
      serif(ctx, fs, fonts, true); ctx.fillStyle = PLATE_INK;
      drawText(ctx, last, 55, 49, "left", -0.02, fs);
      ctx.fillStyle = rgba(PLATE_INK, 0.42);
      for (let i = 0; i < 10; i++) ctx.fillRect(55, 56 + i * 2.9, i === 9 ? 20 : 32, 0.65);
      corners(ctx, project, on(darken(G, 0.22, accent), accent), fonts);
      foot(ctx, project, on(darken(G, 0.22, accent), accent), fonts);
      break;
    }
    case 6: { // rings
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      const mode = (project.number - 1) % 4;
      const cx = 50, cy = mode === 1 ? 125 : 62;
      const R = mode === 1 ? 74 : 43;
      const factors = [1, 0.8, 0.6, 0.42, 0.24, 0.09];
      const colors = [P, G, S, G, P, on(P, accent)];
      factors.forEach((f, i) => circle(ctx, cx, cy, R * f, colors[i]));
      if (mode === 3) {
        ctx.strokeStyle = rgba(on(G, accent), 0.55); ctx.lineWidth = 0.35;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2));
          ctx.lineTo(cx + Math.cos(a) * (R + 7), cy + Math.sin(a) * (R + 7));
          ctx.stroke();
        }
      }
      const c = on(G, accent);
      corners(ctx, project, c, fonts);
      if (mode !== 1) foot(ctx, project, c, fonts);
      else textLine(ctx, project.title.toUpperCase(), 6, 118, fonts, on(G, accent));
      break;
    }
    case 7: { // posters
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 125);
      ctx.fillStyle = darken(PAPER, 0.14); ctx.fillRect(0, 96, 100, 29);
      const posters = [
        { x: 10, c: G, kind: "disc" }, { x: 37, c: P, kind: "bars" }, { x: 64, c: K, kind: "initial" },
      ];
      posters.forEach((po) => {
        shadow(ctx, 5, 2, 3, 0.36);
        ctx.fillStyle = po.c; ctx.fillRect(po.x, 42, 26, 38);
        noShadow(ctx);
        if (po.kind === "disc") circle(ctx, po.x + 13, 61, 8, P);
        if (po.kind === "bars") {
          ctx.fillStyle = G;
          for (let i = 0; i < 5; i++) ctx.fillRect(po.x + 4, 48 + i * 6, 18 - (i % 2) * 5, 2.6);
        }
        if (po.kind === "initial") {
          const size = fitSize(ctx, initial(last), 18, fonts.serif, { italic: true, max: 26 });
          serif(ctx, size, fonts, true); ctx.fillStyle = on(K, accent);
          drawText(ctx, initial(last), po.x + 13, 68, "center", -0.02, size);
        }
      });
      corners(ctx, project, PLATE_INK, fonts);
      foot(ctx, project, PLATE_INK, fonts);
      break;
    }
    case 8: { // ticket
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      ctx.save();
      ctx.translate(50, 62); ctx.rotate(-0.14);
      shadow(ctx, 7, 2, 4, 0.4);
      roundRect(ctx, -38, -22, 76, 44, 1.5);
      ctx.fillStyle = PAPER; ctx.fill();
      noShadow(ctx);
      circle(ctx, -38, 0, 3.5, G);
      circle(ctx, 38, 0, 3.5, G);
      ctx.strokeStyle = rgba(PLATE_INK, 0.45); ctx.lineWidth = 0.4;
      ctx.setLineDash([1.4, 1.4]);
      ctx.beginPath(); ctx.moveTo(20, -21); ctx.lineTo(20, 21); ctx.stroke();
      ctx.setLineDash([]);
      textLine(ctx, "Admit one", -32, -13, fonts, PLATE_INK, 1.9);
      const fs = fitSize(ctx, title, 46, fonts.serif, { max: 14 });
      serif(ctx, fs, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, title, -32, 3, "left", -0.02, fs);
      ctx.fillStyle = PLATE_INK;
      for (let i = 0; i < 22; i++) {
        const w = i % 3 === 0 ? 0.9 : 0.45;
        ctx.fillRect(-32 + i * 2.1, 12, w, 5);
      }
      serif(ctx, 17, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, pad2(project.number), 29, 7, "center", -0.02, 17);
      ctx.restore();
      corners(ctx, project, on(G, accent), fonts);
      foot(ctx, project, on(G, accent), fonts);
      break;
    }
    case 9: { // arches
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      const arches = [
        { w: 76, h: 88, c: S }, { w: 57, h: 69, c: P },
        { w: 38, h: 50, c: K }, { w: 19, h: 31, c: G },
      ];
      arches.forEach((a) => {
        const r = a.w / 2, top = 106 - (a.h - r);
        ctx.beginPath();
        ctx.moveTo(50 - r, 106);
        ctx.lineTo(50 - r, top);
        ctx.arc(50, top, r, Math.PI, 0);
        ctx.lineTo(50 + r, 106);
        ctx.closePath();
        ctx.fillStyle = a.c; ctx.fill();
      });
      corners(ctx, project, on(G, accent), fonts);
      foot(ctx, project, on(G, accent), fonts);
      break;
    }
    case 10: { // cards
      const bg = ctx.createLinearGradient(0, 0, 100, 125);
      bg.addColorStop(0, lighten(G, 0.12, accent));
      bg.addColorStop(1, darken(G, 0.18, accent));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 100, 125);
      const cards = [
        { x: 45, y: 57, r: -0.3, c: K }, { x: 54, y: 62, r: 0.16, c: S }, { x: 50, y: 69, r: -0.07, c: PAPER },
      ];
      cards.forEach((ca, i) => {
        ctx.save();
        ctx.translate(ca.x, ca.y); ctx.rotate(ca.r);
        shadow(ctx, 6, 2, 4, 0.42);
        ctx.fillStyle = ca.c; ctx.fillRect(-25, -15, 50, 30);
        noShadow(ctx);
        if (i === 2) {
          const fs = fitSize(ctx, initials(title), 24, fonts.serif, { italic: true, max: 18 });
          serif(ctx, fs, fonts, true); ctx.fillStyle = on(ca.c, accent);
          drawText(ctx, initials(title), -18, 6, "left", -0.02, fs);
        }
        ctx.restore();
      });
      corners(ctx, project, on(G, accent), fonts);
      foot(ctx, project, on(G, accent), fonts);
      break;
    }
    case 11: { // magazine
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 125);
      textLine(ctx, `Issue ${pad2(project.number)}  ·  ${project.year}`, 6, 9, fonts, PLATE_INK, 2.1);
      textLine(ctx, "€ 14", 94, 9, fonts, PLATE_INK, 2.1, "right");
      const word = last.toUpperCase();
      const fs = fitSize(ctx, word, 88, fonts.serif, { max: 26 });
      serif(ctx, fs, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, word, 6, 34 + fs * 0.28, "left", -0.02, fs);
      ctx.fillStyle = P; ctx.fillRect(6, 42, 88, 58);
      circle(ctx, 66, 59, 21, S);
      ctx.fillStyle = PLATE_INK;
      ctx.beginPath();
      ctx.moveTo(6, 100);
      ctx.quadraticCurveTo(38, 68, 94, 92);
      ctx.lineTo(94, 100);
      ctx.closePath(); ctx.fill();
      textLine(ctx, project.kind.toUpperCase(), 6, 108, fonts, PLATE_INK, 2.1);
      textLine(ctx, project.discipline.toUpperCase(), 6, 113.5, fonts, PLATE_INK, 2.1);
      ctx.fillStyle = PLATE_INK;
      for (let i = 0; i < 12; i++) ctx.fillRect(76 + i * 1.5, 105, i % 3 === 0 ? 0.9 : 0.45, 8);
      break;
    }
    case 12: { // specimen
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 125);
      textLine(ctx, `${pad2(project.number)} — ${project.title.toUpperCase()}`, 6, 9, fonts, PLATE_INK, 2.1);
      serif(ctx, 84, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, "Aa", 6, 66, "left", -0.02, 84);
      circle(ctx, 88, 27, 4.5, P);
      const rows = ["ABCDEFGHIJKLM", "abcdefghijklm", "0123456789"];
      rows.forEach((r, i) => {
        const size = fitSize(ctx, r, 88, fonts.serif, { italic: i === 2, max: 13 });
        serif(ctx, size, fonts, i === 2);
        ctx.fillStyle = i === 2 ? P : PLATE_INK;
        drawText(ctx, r, 6, 82 + i * 12, "left", -0.02, size);
      });
      textLine(ctx, "INSTRUMENT SERIF · 400", 6, 119, fonts, PLATE_INK, 1.9);
      break;
    }
    case 13: { // stripes
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      const widths = [3, 6, 2, 9, 4], gaps = [5, 3, 7, 4], cols = [P, S, K, P, S];
      const odd = project.number % 2 === 1;
      let x = 6, ci = 0;
      for (let i = 0; i < widths.length; i++) {
        const w = widths[i], bend = odd ? 6 : 0;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + w, 0);
        ctx.lineTo(x + w + bend, 30); ctx.lineTo(x + w + bend, 125);
        ctx.lineTo(x + bend, 125); ctx.lineTo(x + bend, 30);
        ctx.closePath();
        ctx.fillStyle = cols[ci % cols.length]; ctx.fill();
        x += w + (gaps[i] ?? 0); ci++;
      }
      circle(ctx, 50, 58, 19, PAPER);
      const fs = fitSize(ctx, initial(last), 24, fonts.serif, { italic: true, max: 26 });
      serif(ctx, fs, fonts, true); ctx.fillStyle = PLATE_INK;
      drawText(ctx, initial(last), 50, 66, "center", -0.02, fs);
      ctx.fillStyle = PAPER; ctx.fillRect(0, 110, 100, 15);
      foot(ctx, project, PLATE_INK, fonts);
      break;
    }
    case 14: { // box
      const bg = ctx.createLinearGradient(0, 0, 100, 125);
      bg.addColorStop(0, lighten(S, 0.18, accent));
      bg.addColorStop(1, darken(S, 0.2, accent));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 100, 125);
      shadow(ctx, 8, 3, 5, 0.42);
      ctx.beginPath();
      ctx.moveTo(26, 44); ctx.lineTo(42, 36); ctx.lineTo(80, 36); ctx.lineTo(64, 44); ctx.closePath();
      ctx.fillStyle = lighten(G, 0.25, accent); ctx.fill();
      noShadow(ctx);
      ctx.beginPath();
      ctx.moveTo(64, 44); ctx.lineTo(80, 36); ctx.lineTo(80, 89); ctx.lineTo(64, 97); ctx.closePath();
      ctx.fillStyle = darken(G, 0.22, accent); ctx.fill();
      ctx.fillStyle = G; ctx.fillRect(26, 44, 38, 53);
      ctx.fillStyle = P;
      ctx.fillRect(26, 66, 38, 10);
      ctx.beginPath();
      ctx.moveTo(64, 66); ctx.lineTo(80, 58); ctx.lineTo(80, 68); ctx.lineTo(64, 76); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PAPER; ctx.fillRect(30, 48, 30, 14);
      const fs = fitSize(ctx, last, 25, fonts.serif, { max: 8.5 });
      serif(ctx, fs, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, last, 45, 57, "center", -0.02, fs);
      corners(ctx, project, on(S, accent), fonts);
      foot(ctx, project, on(S, accent), fonts);
      break;
    }
    case 15: { // halftone
      ctx.fillStyle = G; ctx.fillRect(0, 0, 100, 125);
      const cell = 100 / 26, cellY = 104 / 27;
      const dist = (x: number, y: number, cx: number, cy: number) => Math.hypot(x - cx, y - cy);
      ctx.fillStyle = K;
      for (let j = 0; j < 27; j++) {
        for (let i = 0; i < 26; i++) {
          const x = (i + 0.5) * cell + (j % 2 ? cell * 0.5 : 0);
          const y = (j + 0.5) * cellY;
          const m = Math.max(1 - dist(x, y, 58, 46) / 50, 0.8 * (1 - dist(x, y, 28, 92) / 40));
          const r = 0.62 * cell * Math.pow(Math.max(0.07, m), 1.25);
          if (r > 0.12) circle(ctx, x, y, r, K);
        }
      }
      ctx.fillStyle = K; ctx.fillRect(0, 104, 100, 16);
      const fs = fitSize(ctx, title, 84, fonts.serif, { italic: true, max: 11 });
      serif(ctx, fs, fonts, true); ctx.fillStyle = on(K, accent);
      drawText(ctx, title, 50, 115, "center", -0.02, fs);
      corners(ctx, project, on(G, accent), fonts);
      break;
    }
    case 16: { // sleeve
      const bg = ctx.createLinearGradient(0, 0, 100, 125);
      bg.addColorStop(0, lighten(G, 0.16, accent));
      bg.addColorStop(1, darken(G, 0.2, accent));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 100, 125);
      circle(ctx, 63, 62, 27, PLATE_INK);
      ctx.strokeStyle = rgba(PAPER, 0.14); ctx.lineWidth = 0.3;
      for (let r = 14; r < 26; r += 1.6) {
        ctx.beginPath(); ctx.arc(63, 62, r, 0, Math.PI * 2); ctx.stroke();
      }
      circle(ctx, 63, 62, 9, P);
      circle(ctx, 63, 62, 1.8, PLATE_INK);
      shadow(ctx, 7, 2, 4, 0.42);
      ctx.fillStyle = K; ctx.fillRect(18, 34, 56, 56);
      noShadow(ctx);
      ctx.save();
      ctx.beginPath(); ctx.rect(18, 34, 28, 56); ctx.clip();
      circle(ctx, 46, 62, 20, G);
      ctx.restore();
      textLine(ctx, "Side A", 22, 44, fonts, on(K, accent), 2);
      textLine(ctx, "33 rpm", 70, 86, fonts, on(K, accent), 2, "right");
      corners(ctx, project, on(G, accent), fonts);
      foot(ctx, project, on(G, accent), fonts);
      break;
    }
    case 17: { // grid
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 100, 125);
      serif(ctx, 50, fonts); ctx.fillStyle = PLATE_INK;
      drawText(ctx, pad2(project.number), 6, 52, "left", -0.02, 50);
      textLine(ctx, project.discipline.toUpperCase(), 94, 14, fonts, PLATE_INK, 2.1, "right");
      textLine(ctx, project.year, 94, 20, fonts, PLATE_INK, 2.1, "right");
      ctx.fillStyle = P; ctx.fillRect(51, 64, 43, 43);
      ctx.save();
      ctx.beginPath(); ctx.rect(51, 64, 43, 43); ctx.clip();
      circle(ctx, 51, 64, 43 * 0.22, PAPER);
      ctx.restore();
      ctx.fillStyle = PLATE_INK; ctx.fillRect(6, 64, 20, 20);
      ctx.fillStyle = S; ctx.fillRect(6, 87, 20, 20);
      circle(ctx, 28, 97, 8, P);
      foot(ctx, project, PLATE_INK, fonts);
      break;
    }
  }

  ctx.restore();

  // Radial vignette: transparent at radius 40, black 13% at radius 92 (100-unit space).
  const sc = width / 100;
  const cx = x + width / 2, cy = y + height / 2;
  const vig = ctx.createRadialGradient(cx, cy, 40 * sc, cx, cy, 92 * sc);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.13)");
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, width, height);
  // Pixel grain: a 128 px tile of black or white pixels, 0 to 7% alpha.
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
  const grain = grainPattern(ctx);
  if (grain) {
    ctx.fillStyle = grain;
    ctx.fillRect(x, y, width, height);
  }
  ctx.restore();
}

let grainTile: HTMLCanvasElement | null = null;
function grainPattern(ctx: Ctx): CanvasPattern | null {
  if (typeof document === "undefined") return null;
  if (!grainTile) {
    grainTile = document.createElement("canvas");
    grainTile.width = grainTile.height = 128;
    const g = grainTile.getContext("2d");
    if (g) {
      const img = g.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) {
        const white = Math.random() > 0.5;
        const v = white ? 255 : 0;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = Math.round(Math.random() * 0.07 * 255);
      }
      g.putImageData(img, 0, 0);
    }
  }
  return ctx.createPattern(grainTile, "repeat");
}

/** Waits for the four faces used on the plates before painting. */
export async function waitForPlateFonts(fonts: FontSet = DEFAULT_FONTS) {
  if (typeof document === "undefined" || !document.fonts) return;
  const first = (f: string) => f.split(",")[0].trim().replace(/^['"]|['"]$/g, "");
  try {
    await Promise.all([
      document.fonts.load(`400 20px ${first(fonts.serif)}`),
      document.fonts.load(`italic 400 20px ${first(fonts.serif)}`),
      document.fonts.load(`400 14px ${first(fonts.sans)}`),
      document.fonts.load(`500 12px ${first(fonts.mono)}`),
    ]);
  } catch {
    // Fall back to loaded system faces if a face cannot be resolved.
  }
}

/** Paints an 8 x 6 atlas holding only the selected projects' plates (18 of 48 slots), eight at a time. */
export async function paintAtlas(
  canvas: HTMLCanvasElement,
  cell = 8,
  accent = ACCENT,
  fonts: FontSet = DEFAULT_FONTS,
  onBatch?: (painted: number) => void
) {
  const w = canvas.width / 8, h = canvas.height / 6;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await waitForPlateFonts(fonts);
  for (let start = 0; start < SELECTED_PLATE_COUNT; start += cell) {
    for (let n = start; n < Math.min(SELECTED_PLATE_COUNT, start + cell); n++) {
      const project = SELECTED_PROJECTS[Math.floor(n / 3)];
      const plate = n % 3;
      drawPlate(ctx, project, plate, (n % 8) * w, Math.floor(n / 8) * h, w, accent, fonts);
    }
    onBatch?.(Math.min(SELECTED_PLATE_COUNT, start + cell));
    if (start + cell < SELECTED_PLATE_COUNT) await new Promise<void>((r) => requestAnimationFrame(() => r()));
  }
}

/** Paints the flat 6 x 3 contact sheet of selected plates used when WebGL is unavailable. */
export function paintContactSheet(canvas: HTMLCanvasElement, accent = ACCENT, fonts: FontSet = DEFAULT_FONTS) {
  const cols = 6, rows = 3, w = 150, gap = 26, h = w * 1.25, vgap = 26, pad = 24;
  canvas.width = pad * 2 + cols * w + (cols - 1) * gap;
  canvas.height = pad * 2 + rows * h + (rows - 1) * vgap;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ids = Array.from({ length: SELECTED_PLATE_COUNT }, (_, n) => n);
  ids.forEach((id, n) => {
    const col = n % cols, row = Math.floor(n / cols);
    const x = pad + col * (w + gap);
    const y = pad + row * (h + vgap);
    ctx.fillStyle = "rgba(30,30,30,0.18)";
    ctx.fillRect(x + 4, y + 5, w, h);
    drawPlate(ctx, SELECTED_PROJECTS[Math.floor(id / 3)], id % 3, x, y, w, accent, fonts);
  });
}

export { PLATE_NAMES };
