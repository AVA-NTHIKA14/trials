import { SELECTED_PLATE_COUNT, SELECTED_PROJECTS } from "./data";
import { S, type Cell } from "./state";

export const PX = 1.22, PY = 1.47; // pitch of the plates, plane units (a plate is 1 x 1.25)
const PLATES = SELECTED_PLATE_COUNT; // 18 plates: six selected projects x three plates
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** The plate at a point of the wrapped plane, or null between plates. */
export function cellAt(X: number, Y: number): (Cell & { id: number }) | null {
  const J = Math.round(Y / PY), bx = mod(J, 2) * 0.5 * PX, I = Math.round((X - bx) / PX);
  if (Math.abs(X - bx - I * PX) > 0.5 || Math.abs(Y - J * PY) > 0.625) return null;
  return { I, J, id: mod(I + 7 * J, PLATES) };
}

/** Slides the plane so the middle plate of a selected project sits on the apex. Takes the real project number. */
export function glideTo(projectNumber: number) {
  const index = SELECTED_PROJECTS.findIndex((project) => project.number === projectNumber);
  if (index < 0) return;
  const want = mod(index * 3 + 1, PLATES), cx = S.user.x, cy = S.user.y, Jc = Math.round(cy / PY);
  let best = { X: cx, Y: cy }, bd = Infinity;
  for (let J = Jc - PLATES; J <= Jc + PLATES; J++) {
    const bx = mod(J, 2) * 0.5 * PX, base = mod(want - 7 * J, PLATES);
    const I = base + PLATES * Math.round(((cx - bx) / PX - base) / PLATES);
    const X = I * PX + bx, Y = J * PY, dist = Math.hypot(X - cx, Y - cy);
    if (dist < bd) { bd = dist; best = { X, Y }; }
  }
  S.userT.x = best.X;
  S.userT.y = best.Y;
  S.fling.x = S.fling.y = 0;
  S.follow = S.reduced ? 60 : 5;
  if (S.reduced) { S.user.x = best.X; S.user.y = best.Y; }
}
