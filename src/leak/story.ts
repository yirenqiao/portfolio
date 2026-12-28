import { make, type Engine, type Frame, type Vec3 } from "../engine/grain.js";
import { buildShapes, type Box, type Label, type Model, type Place } from "./shapes";

/* The part that runs outside React: it reads the scroll position, moves the camera and draws.
   React owns the text and the labels. This loop only fades and moves the elements that React made. */

export const SCENES = 6;
export const FONT = '"Bodoni Moda Variable", serif';
const LAST = SCENES - 1, HOLD = 0.6;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll progress from 0 to 1 becomes a scene number. The scene stands still for a while, then the grains move on. */
export function sceneAt(progress: number): number {
  const p = clamp(progress) * (LAST + HOLD), k = Math.min(LAST, Math.floor(p));
  return k >= LAST ? LAST : k + clamp((p - k - HOLD) / (1 - HOLD));
}
/** How visible the text of scene k is while the story is at s. */
export const visible = (s: number, k: number) => clamp(1 - Math.abs(s - k) * 3.4);
/** One grain stands for fewer accounts on a computer than on a phone. */
export const unitFor = (small: boolean) => (small ? 200_000 : 50_000);

interface Camera { zoom: number; center: Vec3; rot: [number, number]; off: [number, number] }
const BASE: Vec3[] = [[0.15, 0.032, 0.022], [0.105, 0.028, 0.018], [0.05, 0.014, 0.012], [0.075, 0.018, 0.014], [0.03, 0.012, 0.011], [0.12, 0.026, 0.019]];
const FLOOR = [1, 1, 1, 1, 0, 0];

export interface StoryParts {
  track: HTMLElement; stage: HTMLElement; canvas: HTMLCanvasElement;
  says(): (HTMLElement | null)[]; tags(): (HTMLElement | null)[];
  onLabels(labels: Label[]): void;
  calm: boolean;
  /** draws one fixed picture, for screenshots */
  still?: number;
  /** puts the picture in the middle, for posters */
  middle?: boolean;
}

/** Starts the story. Returns a function that stops it, or null when the browser has no WebGL2. */
export function runStory(o: StoryParts): (() => void) | null {
  const engine: Engine | null = make(o.canvas, { keep: o.still !== undefined });
  if (!engine) return null;
  const E = engine, stop = new AbortController(), on = { signal: stop.signal, passive: true } as const;
  const coarse = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700, unit = unitFor(coarse);
  let scale = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 1.75), model!: Model, cams: Camera[] = [], size = 1, narrow = false, places: { l: Label; w: number; h: number }[] = [];

  function layout() {
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight, asp = w / h; narrow = w <= 820 || asp <= 1;
    const box: Box = narrow ? { w: Math.min(1.7, asp * 2 * 0.86), h: 0.92, short: w < 620 } : { w: Math.min(2.25, asp * 2 * 0.54), h: 1.42, short: w < 1100 };
    model = buildShapes(unit, box, FONT); E.setShapes(model.shapes, model.seeds);
    const base: Camera = { zoom: 1, center: [0, 0, 0], rot: [0, 0], off: o.middle ? [0, 0.03] : narrow ? [0, 0.38] : [-(0.35 + (asp > 2 ? 0.05 : 0)), 0.03] };
    cams = [{ ...base, rot: [0.1, 0.035], zoom: 1.02 }, { ...base, rot: [0.14, 0.09], zoom: 0.97 }, { ...base, rot: [-0.14, 0.07] }, { ...base, rot: [0.08, 0.05] }, { ...base, rot: [0.04, 0.02], zoom: 0.96 }, { ...base, rot: [0.05, 0.02], zoom: narrow ? 0.93 : 1 }];
    size = (coarse ? 0.005 : 0.003) * (narrow ? 0.85 : 1);
    places = model.labels.map((l) => ({ l, w: 0, h: 0 })); o.onLabels(model.labels);
  }

  const pointer = { x: 0, y: 0, nx: 0, ny: 0, v: 0 }, wave = [0, 0, 9, 0], ripples = new Float32Array(16);
  let last: [number, number] | null = null, raf = 0, prev = performance.now(), time = o.still !== undefined ? 7.3 : 0, slow = 0, seen = true;
  const goal = () => { if (o.still !== undefined) return o.still; const r = o.track.getBoundingClientRect(); return sceneAt(-r.top / (r.height - o.stage.clientHeight)); };
  let s = goal(), intro = o.still !== undefined || o.calm || s > 0.02 ? 1 : 0, cam!: Camera;

  const between = (a: Camera, b: Camera, t: number): Camera => ({
    zoom: lerp(a.zoom, b.zoom, t), center: a.center.map((v, i) => lerp(v, b.center[i]!, t)) as Vec3,
    rot: [lerp(a.rot[0], b.rot[0], t), lerp(a.rot[1], b.rot[1], t)], off: [lerp(a.off[0], b.off[0], t), lerp(a.off[1], b.off[1], t)],
  });
  const world = (e: PointerEvent): [number, number, number, number] => {
    const r = o.canvas.getBoundingClientRect(), nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = 1 - ((e.clientY - r.top) / r.height) * 2;
    return [nx, ny, ((nx - cam.off[0]) * (r.width / r.height)) / cam.zoom + cam.center[0], (ny - cam.off[1]) / cam.zoom + cam.center[1]];
  };
  const SHIFT: Record<Place, (w: number, h: number) => [number, number]> = {
    under: (w) => [-w / 2, 10], over: (w, h) => [-w / 2, -h - 12], overleft: (w, h) => [-w, -h - 12], left: (w, h) => [-w - 14, -h / 2], right: (_, h) => [10, -h / 2],
    in: (w, h) => [-w / 2, -h / 2], center: (w, h) => [-w / 2, -h / 2], row: (_, h) => [0, -h],
  };

  function frame(now: number) {
    raf = 0; const dt = clamp((now - prev) / 1000, 0, 0.05); prev = now; if (o.still === undefined) time += dt;
    const g = goal(); s = o.still !== undefined ? g : o.calm ? Math.round(g) : Math.abs(g - s) > 1.5 ? g : lerp(s, g, 1 - Math.exp(-dt * 6));
    // A reader who scrolls does not have to wait for the opening. On a slow computer it can take long.
    if (intro < 1) intro = s > 0.02 ? 1 : Math.min(1, intro + dt / 2.8);
    const a = Math.min(LAST, Math.floor(s + 1e-4)), b = Math.min(LAST, a + 1), m = clamp(s - a), e = smooth(m), sway = o.calm ? 0 : 1;
    cam = between(cams[a]!, cams[b]!, e);
    cam.rot = [cam.rot[0] + (pointer.nx * 0.08 + Math.sin(time * 0.21) * 0.025) * sway, cam.rot[1] - pointer.ny * 0.03 * sway];
    pointer.v *= Math.exp(-dt * 2.6); wave[2]! += dt * 1.5; wave[3]! *= Math.exp(-dt * 1.6);
    const drip = a === 0 ? 1 - m : 0, asp = o.canvas.clientWidth / o.canvas.clientHeight;
    for (let i = 0; i < 4; i++) {
      const d = model.drips[(i * 2) % Math.max(1, model.drips.length)]; if (!d || o.calm) { ripples[i * 4 + 3] = 0; continue; }
      const f = (time * 0.24 + i * 0.27) % 1;
      ripples.set([(d[0] - cam.center[0]) * cam.zoom + cam.off[0] * asp, (model.floor - cam.center[1]) * cam.zoom + cam.off[1] - 0.03, f * 0.5, drip * (1 - f) * (1 - f) * intro], i * 4);
    }
    const mirror = lerp(FLOOR[a]!, FLOOR[b]!, e), base = BASE[a]!.map((v, i) => lerp(v, BASE[b]![i]!, e)) as Vec3, opening = intro < 1;
    const st: Frame = {
      a: opening ? 5 : a, b: opening ? 0 : b, mix: opening ? 0.3 + 0.7 * smooth(intro) : m, time, zoom: cam.zoom, center: cam.center, rot: cam.rot, off: cam.off, floor: model.floor - (1 - mirror) * 0.9,
      size, drip: opening ? 0 : drip, calm: o.calm ? 1 : 0, ptr: [pointer.x, pointer.y, o.calm ? 0 : pointer.v, 0], wave, light: [cam.off[0] * 0.9 + pointer.nx * 0.12, 0.3 + pointer.ny * 0.1], rip: ripples, base, glow: 0.95, reflect: mirror > 0.02,
    };
    E.draw(st);
    o.says().forEach((el, k) => { if (!el) return; const v = opening && k === 0 ? smooth(clamp(intro * 2.4 - 1.2)) : visible(opening ? 0 : s, k); el.style.opacity = String(v); el.toggleAttribute("data-off", v <= 0.01); });
    const tags = o.tags();
    places.forEach((t, i) => {
      const el = tags[i]; if (!el) return; const v = opening ? 0 : clamp(1 - Math.abs(s - t.l.scene) * 6); el.style.opacity = String(v); if (v <= 0) return;
      const w = (t.w ||= el.offsetWidth), h = (t.h ||= el.offsetHeight), [x, y] = E.project(t.l.at, st), [dx, dy] = SHIFT[t.l.place](w, h);
      el.style.transform = `translate(${clamp(x + dx, 6, o.canvas.clientWidth - w - 6).toFixed(1)}px,${(y + dy).toFixed(1)}px)`;
    });
    if (o.still !== undefined) { document.body.dataset.ready = "1"; if (time < 7.6) { time += 0.05; wake(); } return; }
    // On a slow computer only the sharpness goes down. The number of grains stays the same, because it is the data.
    slow = lerp(slow, dt, 0.05); if (slow > 0.036 && scale > 0.8 && time > 4) { scale = Math.max(0.8, scale * 0.82); slow = 0.016; E.resize(scale); }
    wake();
  }
  function wake() { if (!raf && seen && !document.hidden && !stop.signal.aborted) raf = requestAnimationFrame(frame); }

  E.resize(scale); layout();
  let lw = innerWidth, lh = innerHeight, timer = 0;
  addEventListener("resize", () => { clearTimeout(timer); timer = window.setTimeout(() => { E.resize(scale); if (Math.abs(innerWidth - lw) > 30 || Math.abs(innerHeight - lh) > 160) { lw = innerWidth; lh = innerHeight; layout(); } wake(); }, 160); }, on);
  addEventListener("scroll", wake, on);
  document.addEventListener("visibilitychange", () => { prev = performance.now(); wake(); }, on);
  o.stage.addEventListener("pointermove", (e) => { const [nx, ny, x, y] = world(e); if (last) pointer.v = clamp(pointer.v + Math.hypot(x - last[0], y - last[1]) * 5); last = [x, y]; Object.assign(pointer, { x, y, nx, ny }); wake(); }, on);
  o.stage.addEventListener("pointerdown", (e) => { if (o.calm || (e.target as Element).closest("a,button")) return; const [, , x, y] = world(e); wave.splice(0, 4, x, y, 0, 1); }, on);
  o.stage.addEventListener("pointerleave", () => { last = null; }, on);
  const watch = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; prev = performance.now(); wake(); }); watch.observe(o.stage);
  wake();
  return () => { stop.abort(); watch.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); };
}
