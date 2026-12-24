/** One mutable object shared by the home page and the contained globe, plus four events. */
export type Cell = { I: number; J: number };
export const S = {
  reduced: false,
  intro: 0, deal: 0, // intro, 0..1: the plates are dealt onto the contained globe
  mouse: { x: 0, y: 0, has: false }, // pointer in px; `has` once a mouse has moved over the page
  user: { x: 0, y: 0 }, userT: { x: 0, y: 0 }, fling: { x: 0, y: 0 }, follow: 12, // the visitor's offset of the plane, its target, its inertia
  paused: false, // true while a project dialog is open
};
type Events = { hover: (project: number) => void; centre: (project: number, cell: Cell) => void; pick: (project: number, cell: Cell) => void; ready: () => void };
const handlers: { [K in keyof Events]: Set<Events[K]> } = { hover: new Set(), centre: new Set(), pick: new Set(), ready: new Set() };
export const on = <K extends keyof Events>(name: K, fn: Events[K]) => (handlers[name].add(fn), () => void handlers[name].delete(fn));
export const emit = <K extends keyof Events>(name: K, ...args: Parameters<Events[K]>) => handlers[name].forEach((fn) => (fn as (...a: unknown[]) => void)(...args));
