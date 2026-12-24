/**
 * The selected-work atlas: only the six selected projects' plates wrapped on a contained paper globe.
 * One plane, three draw calls (ground, shadows, plates); every position is computed in the vertex shader.
 */
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { SELECTED_PLATE_COUNT, SELECTED_PROJECTS } from "@/lib/data";
import { S, emit } from "@/lib/state";
import { PX, PY, cellAt, glideTo } from "@/lib/geometry";

export { PX, PY, cellAt, glideTo };
const NC = 18, NR = 12; // instance window: always larger than the visible hemisphere
const CAM_Z = 12, FOV = 30;
const PLATES = SELECTED_PLATE_COUNT; // 18 plates: 6 selected projects x 3 plates
const PLANE = /* glsl */ `
uniform vec2 uOffset;   // where the plane has been dragged to (plane units, for the ground marks)
uniform float uKappa;   // curvature of the globe, 1 / radius
uniform vec4 uPointer;  // xy: the pointer on the plane, z: strength 0..1, w: radius
uniform float uDeal;    // 0..1 intro: plates are dealt from the apex outward
const vec2 PITCH = vec2(1.22, 1.47);
const vec2 FIELD = vec2(18.0, 12.0);
// plane -> globe: azimuthal equidistant wrap around the apex (0, 0); n is the surface normal
vec3 globe(vec2 q, float lift, out vec3 n) {
  float r = max(length(q), 1e-5), a = r * uKappa;
  vec2 d = q / r;
  n = vec3(d * sin(a), cos(a));
  return vec3(d * sin(a), cos(a) - 1.0) / uKappa + n * lift;
}
// centre of this instance after wrapping, its endless cell (I, J) and its plate id (0..17)
vec2 tile(vec2 cell, out vec2 ij, out float id) {
  vec2 span = FIELD * PITCH;
  float ry = cell.y * PITCH.y - uOffset.y;
  float wy = floor(ry / span.y + 0.5);
  float J = cell.y - wy * FIELD.y;
  float rx = cell.x * PITCH.x + mod(J, 2.0) * 0.5 * PITCH.x - uOffset.x;   // odd rows are shifted half a pitch
  float wx = floor(rx / span.x + 0.5);
  float I = cell.x - wx * FIELD.x;
  ij = vec2(I, J);
  id = mod(I + 7.0 * J, ${PLATES}.0);
  return vec2(rx - wx * span.x, ry - wy * span.y);
}
// x: scale, y: lift above the paper, z: swell under the pointer (0..1)
vec3 stance(vec2 c) {
  vec2 d = c - uPointer.xy;
  float w = uPointer.z * exp(-dot(d, d) / (uPointer.w * uPointer.w));
  float t = clamp(uDeal * 2.6 - length(c) * 0.1, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  return vec3(t * (1.0 + 0.07 * w), 0.012 + 0.26 * w + (1.0 - t) * 0.9, w);
}
`;
const PAPER = /* glsl */ `
uniform vec3 uDay; uniform vec3 uNight; uniform vec3 uRimDay; uniform vec3 uRimNight;
uniform vec3 uKey;      // key light direction (world)
uniform float uTheme;   // kept at 0 on the home page: daylight paper
vec3 paper(vec3 n, vec3 v, out float night) {
  night = smoothstep(-0.4, 0.4, uTheme * 2.8 - 1.4 + n.x * 0.9);
  float lit = 0.8 + 0.2 * smoothstep(-0.3, 0.9, dot(n, uKey));
  vec3 col = mix(uDay, uNight, night) * lit;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  return mix(col, mix(uRimDay, uRimNight, night), rim * 0.6);
}
`;
const GROUND_VERT = /* glsl */ `
${PLANE}
varying vec2 vQ; varying vec3 vN; varying vec3 vW;
void main() {
  vec3 n; vec3 p = globe(position.xy, 0.0, n);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vQ = position.xy; vN = mat3(modelMatrix) * n; vW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
const GROUND_FRAG = /* glsl */ `
${PAPER}
uniform vec2 uOffset; uniform vec4 uPointer; uniform vec3 uInk;
varying vec2 vQ; varying vec3 vN; varying vec3 vW;
const vec2 PITCH = vec2(1.22, 1.47);
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float night; vec3 col = paper(n, v, night);
  // crop marks at the corners of every cell: they travel with the plates
  vec2 c = vQ + uOffset;
  float J = floor(c.y / PITCH.y + 0.5);
  float lx = c.x - mod(J, 2.0) * 0.5 * PITCH.x;
  vec2 l = vec2(mod(lx + 0.5 * PITCH.x, PITCH.x) - 0.5 * PITCH.x, c.y - J * PITCH.y);
  vec2 e = 0.5 * PITCH - abs(l);
  float aa = fwidth(c.x) + fwidth(c.y);
  float mark = max((1.0 - smoothstep(0.003, 0.003 + aa, e.y)) * step(e.x, 0.05), (1.0 - smoothstep(0.003, 0.003 + aa, e.x)) * step(e.y, 0.05));
  col = mix(col, mix(uInk, uRimNight * 1.6, night), mark * 0.42 * smoothstep(0.1, 0.5, dot(n, v)));
  vec2 d = vQ - uPointer.xy;
  col += uPointer.z * 0.035 * exp(-dot(d, d) / (uPointer.w * uPointer.w * 1.6));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.016;
  gl_FragColor = vec4(col, 1.0);
}`;
const SHADOW_VERT = /* glsl */ `
${PLANE}
attribute vec2 aCell;
varying vec2 vP; varying float vSwell; varying float vScale;
void main() {
  vec2 ij; float id; vec2 c = tile(aCell, ij, id);
  vec3 st = stance(c);
  vec3 n; vec3 p = globe(c + position.xy * st.x + vec2(0.05, -0.07) * (1.0 + 7.0 * st.z), 0.005, n);
  vP = position.xy; vSwell = st.z; vScale = st.x;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`;
const SHADOW_FRAG = /* glsl */ `
uniform vec3 uInk; uniform float uTheme;
varying vec2 vP; varying float vSwell; varying float vScale;
void main() {
  vec2 d = abs(vP) - vec2(0.5, 0.625);
  float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  float blur = 0.06 + 0.2 * vSwell;
  float a = (1.0 - smoothstep(-blur * 0.5, blur, sd)) * mix(0.34, 0.22, vSwell);
  gl_FragColor = vec4(uInk, a * (1.0 - 0.75 * uTheme) * step(0.02, vScale));
}`;
const TILE_VERT = /* glsl */ `
${PLANE}
attribute vec2 aCell;
varying vec2 vUv; varying float vId; varying vec3 vN; varying vec3 vW; varying float vSwell;
void main() {
  vec2 ij; float id; vec2 c = tile(aCell, ij, id);
  vec3 st = stance(c);
  vec3 n; vec3 p = globe(c + position.xy * st.x, st.y, n);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vUv = uv; vId = id; vN = mat3(modelMatrix) * n; vW = world.xyz; vSwell = st.z;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
const TILE_FRAG = /* glsl */ `
${PAPER}
uniform sampler2D uAtlas;   // 8 x 6 atlas (first 18 slots painted)
uniform vec3 uBack;         // raking light for the sheen
uniform vec2 uVel;          // velocity of the plane: chromatic split
varying vec2 vUv; varying float vId; varying vec3 vN; varying vec3 vW; varying float vSwell;
vec3 plate(float id, vec2 st) {
  st = clamp(st, 0.006, 0.994);
  return texture2D(uAtlas, vec2(mod(id, 8.0) + st.x, 5.0 - floor(id / 8.0) + st.y) / vec2(8.0, 6.0)).rgb;
}
void main() {
  float id = floor(vId + 0.5);
  vec2 ca = uVel * 0.0011;
  vec3 col = vec3(plate(id, vUv + ca).r, plate(id, vUv).g, plate(id, vUv - ca).b);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float night; vec3 pap = paper(n, v, night);
  col *= 0.85 + 0.19 * smoothstep(-0.3, 0.9, dot(n, uKey));
  col += pow(max(dot(reflect(-uBack, n), v), 0.0), 14.0) * 0.2 * (1.0 - 0.5 * night) + vSwell * 0.03;
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y) * 1.25);
  col *= 1.0 - 0.1 * (1.0 - smoothstep(0.0, 0.012, edge));
  col = mix(col, pap, pow(1.0 - max(dot(n, v), 0.0), 2.5) * 0.7);
  gl_FragColor = vec4(col, 1.0);
}`;
const rad = (deg: number) => (deg * Math.PI) / 180;
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** A centred globe that fills most of the panel, whatever its aspect ratio. */
function buildPose(aspect: number) {
  const th = Math.tan(rad(FOV / 2));
  const target = Math.min(1, aspect) * 0.86 * th; // projected angular radius / tan(half fov)
  const a = Math.atan(target), sa = Math.sin(a);
  const R = (CAM_Z * sa) / (1 - sa);
  return { th, k: 1 / R };
}
function Atlas({ atlas, hostRef }: { atlas: HTMLCanvasElement; hostRef: RefObject<HTMLDivElement | null> }) {
  const group = useRef<THREE.Group>(null!);
  const { gl, scene, camera, size } = useThree();
  const aspect = size.width / size.height;
  const pose = useMemo(() => buildPose(aspect), [aspect]);
  const assets = useMemo(() => {
    const texture = new THREE.CanvasTexture(atlas);
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const v3 = (hex: string) => { const c = new THREE.Color(); c.setStyle(hex, THREE.NoColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };
    const U = {
      uOffset: { value: new THREE.Vector2() }, uKappa: { value: pose.k }, uPointer: { value: new THREE.Vector4(0, 0, 0, 1.25) }, uDeal: { value: 0 },
      uDay: { value: v3("#F6F5F4") }, uNight: { value: v3("#1E1E1E") }, uRimDay: { value: v3("#D6D5D2") }, uRimNight: { value: v3("#3D3D3D") }, uInk: { value: v3("#1E1E1E") },
      uKey: { value: new THREE.Vector3(-0.45, 0.75, 0.5).normalize() }, uBack: { value: new THREE.Vector3(-0.17, 0.78, -0.6).normalize() },
      uTheme: { value: 0 }, uAtlas: { value: texture }, uVel: { value: new THREE.Vector2() },
    };
    const cells = new Float32Array(NC * NR * 2);
    for (let j = 0, n = 0; j < NR; j++) for (let i = 0; i < NC; i++) { cells[n++] = i - NC / 2; cells[n++] = j - NR / 2; }
    const instanced = (w: number, h: number, sx: number, sy: number) => {
      const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(w, h, sx, sy) as unknown as THREE.InstancedBufferGeometry);
      g.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
      g.instanceCount = NC * NR;
      return g;
    };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 46, 84, 84), new THREE.ShaderMaterial({ uniforms: U, vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG }));
    const shadows = new THREE.Mesh(instanced(1.6, 1.85, 1, 1), new THREE.ShaderMaterial({ uniforms: U, vertexShader: SHADOW_VERT, fragmentShader: SHADOW_FRAG, transparent: true, depthWrite: false }));
    const tiles = new THREE.Mesh(instanced(1, 1.25, 4, 5), new THREE.ShaderMaterial({ uniforms: U, vertexShader: TILE_VERT, fragmentShader: TILE_FRAG }));
    for (const m of [ground, shadows, tiles]) m.frustumCulled = false; // positions are computed in the shader
    return { U, ground, shadows, tiles };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas, gl]);
  const assetsRef = useRef(assets);
  const camRef = useRef(camera);
  const st = useRef({ inv: new THREE.Matrix4(), k: pose.k, ox: 0, oy: 0, px: 0, py: 0, first: true, vx: 0, vy: 0, bend: 0, parX: 0, parY: 0, swell: 0, hover: -1, centre: -1, cursor: "", frames: 0, cleared: false, drawnX: Number.NaN, drawnY: Number.NaN, rect: { left: 0, top: 0, width: 1, height: 1 } });
  const drag = useRef<null | { id: number; x: number; y: number; t0: number; t: number; moved: number; gx: number; gy: number; vx: number; vy: number }>(null);
  const tmp = useMemo(() => ({ o: new THREE.Vector3(), d: new THREE.Vector3() }), []);
  useEffect(() => {
    assetsRef.current = assets;
    camRef.current = camera;
    st.current.frames = 0;
  }, [assets, camera, pose]);
  useEffect(() => {
    const host = hostRef.current;
    /** pointer (px) -> point of the plane under it (apex at 0, 0), or null when the ray misses the globe */
    const castAt = (px: number, py: number): [number, number] | null => {
      const s = st.current, r = s.rect, th = pose.th;
      const nx = ((px - r.left) / r.width) * 2 - 1, ny = 1 - ((py - r.top) / r.height) * 2;
      const o = tmp.o.set(0, 0, CAM_Z).applyMatrix4(s.inv), d = tmp.d.set(nx * th * (r.width / r.height), ny * th, -1).transformDirection(s.inv);
      const R = 1 / s.k, cz = o.z + R; // the globe is centred on (0, 0, -R)
      const b = o.x * d.x + o.y * d.y + cz * d.z, disc = b * b - (o.x * o.x + o.y * o.y + cz * cz - R * R);
      if (disc < 0) return null;
      const t = -b - Math.sqrt(disc);
      if (t < 0) return null;
      const hx = (o.x + d.x * t) / R, hy = (o.y + d.y * t) / R, hz = (cz + d.z * t) / R, len = Math.hypot(hx, hy);
      const arc = Math.acos(Math.min(1, Math.max(-1, hz))) * R;
      return len < 1e-6 ? [0, 0] : [(hx / len) * arc, (hy / len) * arc];
    };
    if (!host) return;
    const s = st.current;
    const live = () => !S.paused;
    const isUi = (t: EventTarget | null) => t instanceof Element && !!t.closest("a,button,input,[data-ui]");
    const down = (e: PointerEvent) => {
      if (!live() || isUi(e.target) || (e.pointerType === "mouse" && e.button !== 0)) return;
      const q = castAt(e.clientX, e.clientY);
      if (!q) return;
      const now = performance.now();
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: now, t: now, moved: 0, gx: q[0] + s.ox, gy: q[1] + s.oy, vx: 0, vy: 0 };
      S.fling.x = S.fling.y = 0;
      S.follow = 14;
      if (e.pointerType === "mouse") {
        e.preventDefault();
        try { host.setPointerCapture(e.pointerId); } catch { /* capture is optional */ }
      }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        S.mouse.x = e.clientX; S.mouse.y = e.clientY; S.mouse.has = !S.reduced;
      }
      const d = drag.current;
      if (!d || d.id !== e.pointerId || S.reduced) return;
      d.moved += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y);
      const q = castAt(e.clientX, e.clientY), now = performance.now(), dt = Math.max(8, now - d.t) / 1000;
      // keep the grabbed point of the plane under the pointer; off the globe, fall back to the screen delta
      let dx = q ? d.gx - q[0] - s.ox : -(e.clientX - d.x) * 0.006, dy = q ? d.gy - q[1] - s.oy : (e.clientY - d.y) * 0.012;
      const len = Math.hypot(dx, dy);
      if (len > 1.2) { dx *= 1.2 / len; dy *= 1.2 / len; }
      const tx = S.user.x + dx, ty = S.user.y + dy;
      d.vx += ((tx - S.userT.x) / dt - d.vx) * 0.5; d.vy += ((ty - S.userT.y) / dt - d.vy) * 0.5;
      S.userT.x = tx; S.userT.y = ty;
      d.x = e.clientX; d.y = e.clientY; d.t = now;
    };
    const up = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      S.follow = 12;
      try { host.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      if (d.moved < 7 && performance.now() - d.t0 < 600) {
        const q = castAt(e.clientX, e.clientY), cell = q && cellAt(q[0] + s.ox, q[1] + s.oy);
        S.userT.x = S.user.x; S.userT.y = S.user.y;
        if (cell) emit("pick", SELECTED_PROJECTS[Math.floor(cell.id / 3)].number, cell);
      } else if (performance.now() - d.t < 120) {
        const cl = (v: number) => Math.max(-14, Math.min(14, v));
        S.fling.x = cl(d.vx); S.fling.y = cl(d.vy);
      }
    };
    const cancel = () => { drag.current = null; };
    const leave = () => { if (!drag.current) S.mouse.has = false; };
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerleave", leave);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [hostRef, pose, tmp]);
  useFrame((_, raw) => {
    const dt = Math.min(Math.max(raw, 1e-3), 0.1), s = st.current, g = group.current;
    const { U } = assetsRef.current;
    const cam = camRef.current as THREE.PerspectiveCamera;
    if (cam.fov !== FOV) { cam.fov = FOV; cam.updateProjectionMatrix(); }
    const r = gl.domElement.getBoundingClientRect();
    s.rect = { left: r.left, top: r.top, width: r.width || 1, height: r.height || 1 };
    const tabHidden = document.hidden;
    const offscreen = r.bottom < 0 || r.top > window.innerHeight;
    const hidden = tabHidden || S.paused || offscreen;
    const host = hostRef.current;
    if (tabHidden) return;
    if (hidden) {
      if (s.hover !== -1) { s.hover = -1; emit("hover", -1); }
      if (host) { S.mouse.has = false; host.style.cursor = ""; }
      if (!s.cleared) { gl.clear(true, true, true); s.cleared = true; }
      return;
    }
    // ---- the plane's offset: the visitor's drag, its inertia and a small pointer parallax
    if (!drag.current) {
      const f = Math.exp(-3.2 * dt);
      S.userT.x += S.fling.x * dt; S.userT.y += S.fling.y * dt;
      S.fling.x *= f; S.fling.y *= f;
    }
    const fol = S.reduced ? 1 : 1 - Math.exp(-S.follow * dt);
    S.user.x += (S.userT.x - S.user.x) * fol; S.user.y += (S.userT.y - S.user.y) * fol;
    const settled = Math.abs(S.userT.x - S.user.x) + Math.abs(S.userT.y - S.user.y) < 0.004;
    const overRect = S.mouse.has && !hidden
      && S.mouse.x >= s.rect.left && S.mouse.x <= s.rect.left + s.rect.width
      && S.mouse.y >= s.rect.top && S.mouse.y <= s.rect.top + s.rect.height;
    const mx = overRect ? ((S.mouse.x - s.rect.left) / s.rect.width) * 2 - 1 : 0;
    const my = overRect ? 1 - ((S.mouse.y - s.rect.top) / s.rect.height) * 2 : 0;
    const pf = 1 - Math.exp(-4 * dt);
    s.parX += (mx - s.parX) * pf; s.parY += (my - s.parY) * pf;
    const ox = S.user.x + s.parX * 0.24, oy = S.user.y - s.parY * 0.16;
    // ---- speed bends the plane like a lens
    if (s.first) { s.px = ox; s.py = oy; s.first = false; }
    const vf = 1 - Math.exp(-10 * dt);
    s.vx += ((ox - s.px) / dt - s.vx) * vf; s.vy += ((oy - s.py) / dt - s.vy) * vf;
    s.px = ox; s.py = oy;
    const speed = Math.hypot(s.vx, s.vy), want = S.reduced ? 0 : Math.min(0.012, speed * 0.0015);
    s.bend += (want - s.bend) * (1 - Math.exp(-(want > s.bend ? 9 : 2.5) * dt));
    s.k = pose.k + s.bend;
    s.ox = ox; s.oy = oy;
    g.position.set(0, 0, 0);
    g.rotation.set(0, 0, 0);
    g.updateMatrixWorld();
    s.inv.copy(g.matrixWorld).invert();
    // ---- what the pointer is over (only inside this globe panel)
    const q = overRect && !drag.current ? castAt(S.mouse.x, S.mouse.y) : null;
    let hover = -1;
    if (q) {
      U.uPointer.value.x = q[0]; U.uPointer.value.y = q[1];
      const cell = cellAt(q[0] + ox, q[1] + oy);
      if (cell) hover = SELECTED_PROJECTS[Math.floor(cell.id / 3)].number;
    }
    s.swell += ((q ? 1 : 0) - s.swell) * (1 - Math.exp(-6 * dt));
    U.uPointer.value.z = s.swell * (S.reduced ? 0 : 1);
    if (hover !== s.hover) { s.hover = hover; emit("hover", hover); }
    if (host) {
      const cursor = drag.current ? "grabbing" : S.reduced ? (hover >= 0 ? "pointer" : "default") : hover >= 0 ? "pointer" : "grab";
      if (cursor !== s.cursor) { s.cursor = cursor; host.style.cursor = cursor; }
    }
    // ---- the project at the centre of the globe, once the dial has settled
    if (!drag.current && (speed < 0.14 || S.reduced)) {
      const cell = cellAt(S.user.x, S.user.y);
      if (cell && cell.id !== s.centre) { s.centre = cell.id; emit("centre", SELECTED_PROJECTS[Math.floor(cell.id / 3)].number, cell); }
    }
    // ---- uniforms
    const wx = PLATES * PX, wy = 12 * PY;
    U.uOffset.value.set(mod(ox, wx), mod(oy, wy));
    U.uKappa.value = s.k;
    U.uDeal.value = S.reduced ? 1 : S.deal;
    U.uTheme.value = 0;
    const vl = Math.min(1, 14 / Math.max(speed, 1e-3));
    U.uVel.value.set(s.vx * vl, s.vy * vl);
    // ---- render only while the globe can be seen (reduced motion: one still frame per change)
    const moved = Math.abs(ox - s.drawnX) + Math.abs(oy - s.drawnY) > 0.0006;
    const still = S.reduced && s.frames > 3 && settled && !moved && !drag.current;
    if (!still) {
      gl.render(scene, cam);
      s.cleared = false;
      s.drawnX = ox; s.drawnY = oy;
      const target = S.reduced ? 4 : 8;
      if (s.frames < target) s.frames += 1;
      if (s.frames === target) emit("ready");
    }
  }, 1);
  return <group ref={group}><primitive object={assets.ground} /><primitive object={assets.shadows} /><primitive object={assets.tiles} /></group>;
}
export default function Globe({ atlas, hostRef }: { atlas: HTMLCanvasElement; hostRef: RefObject<HTMLDivElement | null> }) {
  const created = ({ gl }: { gl: THREE.WebGLRenderer }) => {
    gl.setClearColor(0x000000, 0);
  };
  return (
    <Canvas dpr={[1, 1.75]} flat gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 120 }} style={{ pointerEvents: "none" }} onCreated={created}>
      <Atlas atlas={atlas} hostRef={hostRef} />
    </Canvas>
  );
}
