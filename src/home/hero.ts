import { glyph, make, rng, shuffle, type Frame } from "../engine/grain.js";
import { FONT } from "../leak/story";

/* The gold on the first screen. It changes between three shapes, one for each kind of work:
   a ring of light, the sign of an e-mail address, and dots in order of danger. */

const TAU = Math.PI * 2, HOLD = 4.2, MOVE = 2.6;
const smooth = (t: number) => t * t * (3 - 2 * t), clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function heroShapes(N: number, w: number, h: number) {
  const R = rng(7), order = shuffle(N, R), gauss = () => (R() + R() + R() + R() - 2) * 0.87;
  const seeds = new Float32Array(N * 4).map((_, i) => (i % 4 === 3 ? 0 : R())), shapes = [0, 1, 2].map(() => new Float32Array(N * 4));
  const [ring, sign, dots] = shapes as [Float32Array, Float32Array, Float32Array], r0 = Math.min(w, h) * 0.46;
  const put = (a: Float32Array, i: number, x: number, y: number, z: number, m: number, light: number) => a.set([x, y, z, m + Math.min(0.98, light / 2)], i * 4);
  for (let i = 0; i < N; i++) {
    const t = R() * TAU, core = R();
    if (core < 0.2) { const r = Math.sqrt(-Math.log(1 - R() * 0.99)) * r0 * 0.13; put(ring, i, Math.cos(t) * r, Math.sin(t) * r, gauss() * 0.04, 4, 1.5); }
    else { const wide = 0.5 + 0.5 * Math.sin(t * 3 + 1) * Math.sin(t * 5), r = r0 * (0.97 + gauss() * (0.018 + 0.03 * wide)); put(ring, i, Math.cos(t) * r, Math.sin(t) * r, gauss() * 0.03, core > 0.9 ? 1 : 0, 0.7 + wide * 0.8); }
  }
  const g = glyph("@", FONT, 420), [x0, y0, x1, y1] = g.box, s = Math.min((w * 0.95) / (x1 - x0), (h * 0.95) / (y1 - y0)), n = g.pts.length / 2;
  for (let i = 0; i < N; i++) { const k = (R() * n) | 0; put(sign, i, (g.pts[k * 2]! + R() - 0.5 - (x0 + x1) / 2) * s, -(g.pts[k * 2 + 1]! + R() - 0.5 - (y0 + y1) / 2) * s, gauss() * 0.05, 0, 1); }
  const cols = 14, cell = Math.min(w, h) / cols, each = N / (cols * cols);
  for (let q = 0; q < N; q++) {
    const d = Math.floor(q / each), c = d % cols, row = Math.floor(d / cols), first = d < 9, r = Math.sqrt(R()) * cell * (first ? 0.42 : 0.27), t = R() * TAU;
    put(dots, order[q]!, (c - (cols - 1) / 2) * cell + r * Math.cos(t), ((cols - 1) / 2 - row) * cell + r * Math.sin(t), (1 - (r / cell) ** 2) * cell * 0.15, first ? 2 : 0, first ? 1.7 : 0.62);
  }
  return { shapes, seeds };
}

/** Starts the gold. Returns a function that stops it, or null without WebGL2. */
export function runHero(canvas: HTMLCanvasElement, calm: boolean): (() => void) | null {
  const E = make(canvas); if (!E) return null;
  const stop = new AbortController(), on = { signal: stop.signal, passive: true } as const, small = Math.min(innerWidth, innerHeight) < 600, N = small ? 46_000 : 120_000;
  let raf = 0, prev = performance.now(), time = 0, seen = true, scale = Math.min(devicePixelRatio || 1, 1.6), slow = 0, narrow = false, timer = 0;
  const p = { x: 9, y: 9, nx: 0, ny: 0, v: 0 }, wave = [0, 0, 9, 0], rip = new Float32Array(16);
  const layout = () => { E.resize(scale); const asp = canvas.clientWidth / canvas.clientHeight; narrow = asp < 1; const side = narrow ? asp * 1.6 : Math.min(1.42, asp * 0.86), m = heroShapes(N, side, side); E.setShapes(m.shapes, m.seeds); };
  const off = (): [number, number] => (narrow ? [0, 0.4] : [0.42, 0.02]);
  function frame(now: number) {
    raf = 0; const dt = clamp((now - prev) / 1000, 0, 0.05); prev = now; time += dt;
    const step = time / (HOLD + MOVE), a = calm ? 0 : Math.floor(step) % 3, m = calm ? 0 : clamp(((step % 1) * (HOLD + MOVE) - HOLD) / MOVE), o = off();
    p.v *= Math.exp(-dt * 2.6); wave[2]! += dt * 1.5; wave[3]! *= Math.exp(-dt * 1.6);
    const f: Frame = { a, b: (a + 1) % 3, mix: m, time, zoom: 1, center: [0, 0, 0], rot: calm ? [0, 0] : [p.nx * 0.12 + Math.sin(time * 0.23) * 0.14, -p.ny * 0.05 + Math.sin(time * 0.17) * 0.05], off: o, floor: -2, size: small ? 0.0046 : 0.0032, drip: 0, calm: calm ? 1 : 0, ptr: [p.x, p.y, calm ? 0 : p.v, 0], wave, light: [o[0] * 0.9 + p.nx * 0.1, 0.25 + smooth(m) * 0], rip, base: [0.066, 0.021, 0.017], glow: 0.9, reflect: false };
    E!.draw(f); if (calm) return;
    slow = slow + (dt - slow) * 0.05; if (slow > 0.036 && scale > 0.8 && time > 3) { scale = Math.max(0.8, scale * 0.82); slow = 0.016; E!.resize(scale); }
    wake();
  }
  function wake() { if (!raf && seen && !document.hidden && !stop.signal.aborted) raf = requestAnimationFrame(frame); }
  layout();
  addEventListener("resize", () => { clearTimeout(timer); timer = window.setTimeout(() => { layout(); wake(); }, 160); }, on);
  addEventListener("pointermove", (e) => { const nx = (e.clientX / innerWidth) * 2 - 1, ny = 1 - (e.clientY / canvas.clientHeight) * 2, o = off(), x = (nx - o[0]) * (canvas.clientWidth / canvas.clientHeight), y = ny - o[1]; if (p.x !== 9) p.v = clamp(p.v + Math.hypot(x - p.x, y - p.y) * 5); Object.assign(p, { x, y, nx, ny }); }, on);
  document.addEventListener("visibilitychange", () => { prev = performance.now(); wake(); }, on);
  const watch = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; prev = performance.now(); wake(); }); watch.observe(canvas);
  wake();
  return () => { stop.abort(); watch.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); };
}
