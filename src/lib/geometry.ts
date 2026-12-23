import { S, type Cell } from "./state";

export const PX = 1.22, PY = 1.47; // pitch of the plates, plane units (a plate is 1 x 1.25)
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Sets the project highlighted from the index (-1 for none). */
export const setFocus = (n: number) => { S.focus = n; };

/** The plate at a point of the endless plane, or null between plates. */
export function cellAt(X: number, Y: number): (Cell & { id: number }) | null {
  const J = Math.round(Y / PY), bx = mod(J, 2) * 0.5 * PX, I = Math.round((X - bx) / PX);
  if (Math.abs(X - bx - I * PX) > 0.5 || Math.abs(Y - J * PY) > 0.625) return null;
  return { I, J, id: mod(I + 7 * J, 48) };
}
/** Slides the plane so that a plate sits exactly on the apex (the flight into a plate starts with this). */
export function centreOn(cell: Cell) {
  S.userT.x = cell.I * PX + mod(cell.J, 2) * 0.5 * PX - S.scroll.x; S.userT.y = cell.J * PY - S.scroll.y;
  S.fling.x = S.fling.y = 0; S.follow = 7;
}
/** Slides the plane so the middle plate of a project sits on the apex (used by the index). */
export function glideTo(project: number) {
  const want = project * 3 + 1, cx = S.user.x + S.scroll.x, cy = S.user.y + S.scroll.y, Jc = Math.round(cy / PY);
  let best = { X: cx, Y: cy }, bd = Infinity;
  for (let J = Jc - 24; J <= Jc + 24; J++) {
    const bx = mod(J, 2) * 0.5 * PX, base = mod(want - 7 * J, 48);
    const I = base + 48 * Math.round(((cx - bx) / PX - base) / 48);
    const X = I * PX + bx, Y = J * PY, dist = Math.hypot(X - cx, Y - cy);
    if (dist < bd) { bd = dist; best = { X, Y }; }
  }
  S.userT.x = best.X - S.scroll.x; S.userT.y = best.Y - S.scroll.y;
  S.fling.x = S.fling.y = 0; S.follow = 4.5;
}
