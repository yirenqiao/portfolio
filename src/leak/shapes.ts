import { glyph, rng, shuffle, type Vec3 } from "../engine/grain.js";
import { dayOfYear, HALF, type Kind, LAST, ofYear, percent, share, TAKEN, TOTAL, YEARS, big } from "./data";

/* Where every grain sits in each of the six scenes.
   One grain stands for `unit` accounts, so the number of grains is the data itself. */

export type Place = "under" | "over" | "overleft" | "left" | "right" | "in" | "center" | "row";
export interface Label { scene: number; at: Vec3; place: Place; text: string; strong?: string }
export interface Box { w: number; h: number; short: boolean }
export interface Model { shapes: Float32Array[]; seeds: Float32Array; labels: Label[]; floor: number; drips: [number, number][]; grains: number }

const TAU = Math.PI * 2;
/* What a grain is made of. The part after the comma is its brightness. */
const GOLD = 0, PEARL = 1, SILVER = 3;
const matter = (m: number, light = 1) => m + Math.min(0.98, light / 2);

/** The years in which the list was already being kept. Earlier leaks were added much later. */
export const DISC_YEARS = YEARS.filter((y) => y >= 2014);
export const ROWS: { kind: Kind; text: string }[] = [
  { kind: "Names", text: "Names" }, { kind: "Phone numbers", text: "Phone numbers" }, { kind: "Physical addresses", text: "Street addresses" },
  { kind: "Usernames", text: "Usernames" }, { kind: "IP addresses", text: "IP addresses" }, { kind: "Passwords", text: "Passwords" },
];
export const THEN = 2015;

export function buildShapes(unit: number, box: Box, font: string): Model {
  const N = Math.round(TOTAL / unit), R = rng(20261228), { w: bw, h: bh } = box, floor = -bh / 2 - 0.02;
  const shapes: Float32Array[] = [], labels: Label[] = [], seeds = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) seeds[i] = i % 4 === 3 ? 0 : R();
  const gauss = () => (R() + R() + R() + R() - 2) * 0.87;
  const scene = () => { const a = new Float32Array(N * 4); shapes.push(a); return a; };
  const put = (a: Float32Array, i: number, x: number, y: number, z: number, m: number) => { a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; a[i * 4 + 3] = m; };
  const shortYear = (y: number) => `’${String(y).slice(2)}`;

  /* Scene 0: the sign of an e-mail address, dripping */
  const drips: [number, number][] = [];
  {
    const a = scene(), g = glyph("@", font, 420), [x0, y0, x1, y1] = g.box, gw = x1 - x0, gh = y1 - y0, n = g.pts.length / 2;
    const s = Math.min((bw * 0.94) / gw, (bh * 0.82) / gh), base = floor + bh * 0.17;
    const toX = (px: number) => (px - (x0 + x1) / 2) * s, toY = (py: number) => base + (y1 - py) * s;
    const edge: [number, number][] = [], tips: [number, number][] = [];
    for (let k = 0; k < n; k++) { const i = g.pts[k * 2]!, j = g.pts[k * 2 + 1]!; if (!g.on(i, j + 1) && !g.on(i, j + 8)) edge.push([i, j]); }
    for (let t = 0; t < 6000 && tips.length < 9 && edge.length; t++) {
      const c = edge[(R() * edge.length) | 0]!, low = (c[1] - y0) / gh;
      if (low < 0.45 || R() > low) continue;
      if (tips.every((d) => Math.abs(d[0] - c[0]) > gw * 0.075)) tips.push(c);
    }
    drips.push(...tips.map((d): [number, number] => [toX(d[0]), 0.3 + R() * 0.7]));
    for (let i = 0; i < N; i++) {
      const r = R(), d = tips[(R() * tips.length) | 0];
      if (d && r < 0.055) { put(a, i, toX(d[0]) + gauss() * 0.004, toY(d[1]) - 0.004, gauss() * 0.01, matter(GOLD, 1.5)); seeds[i * 4 + 3] = 0.001 + ((Math.floor(R() * 3) / 3 + R() * 0.1 + d[0] * 0.137) % 1) * 0.998; }
      else if (d && r < 0.115) { const q = Math.sqrt(-Math.log(1 - R() * 0.97)) * 0.055, t = R() * TAU; put(a, i, toX(d[0]) + Math.cos(t) * q * 1.7, floor + R() * 0.004, Math.sin(t) * q * 1.5, matter(GOLD, 0.8)); }
      else { const k = (R() * n) | 0; put(a, i, toX(g.pts[k * 2]! + R() - 0.5), toY(g.pts[k * 2 + 1]! + R() - 0.5), gauss() * 0.05, matter(GOLD)); }
    }
  }

  /* Scenes 1 and 2: one column a year, then the largest leaks lifted out of their columns */
  {
    const a1 = scene(), a2 = scene(), order = shuffle(N, R), slot = bw / YEARS.length, w = slot * 0.8, depth = Math.min(0.15, slot * 1.5), top = bh * 0.88;
    const people = YEARS.map((y) => ofYear(y).reduce((t, l) => t + l.accounts, 0)), most = Math.max(...people);
    let at = 0;
    YEARS.forEach((year, c) => {
      const all = people[c]!, x0 = -bw / 2 + c * slot, h = (all / most) * top, n = c === YEARS.length - 1 ? N - at : Math.min(N - at, Math.round(all / unit));
      let cut = 1;
      const slabs = HALF.filter((l) => l.year === year).map((l) => { const f = l.accounts / all, slab = { l, lo: cut - f, hi: cut }; cut -= f; return slab; });
      for (let k = 0; k < n; k++) {
        const i = order[at + k]!, f = (k + R()) / n, x = x0 + R() * w, z = (R() - 0.5) * depth, y = floor + f * h + (f > 0.985 ? gauss() * 0.005 : 0);
        put(a1, i, x, y, z, matter(GOLD, all === most ? 1.25 : 1));
        const j = slabs.findIndex((s) => f >= s.lo && f < s.hi);
        if (j >= 0) put(a2, i, x, y + 0.012 * (slabs.length - j), z + 0.07, matter(PEARL, 1.25)); else put(a2, i, x, y, z, matter(GOLD, 0.36));
      }
      at += n;
      const middle = x0 + w / 2, front = depth / 2, shown = !box.short || c === 0 || c === YEARS.length - 1 || (year % 4 === 3 && c < YEARS.length - 2);
      if (shown) for (const s of [1, 2]) labels.push({ scene: s, at: [middle, floor, front], place: "under", text: shortYear(year) });
      if (all === most) labels.push({ scene: 1, at: [middle, floor + h, front], place: "over", text: "", strong: big(all) });
      slabs.forEach((s, j) => {
        if (!HALF.slice(0, 4).includes(s.l) || !s.l.name) return;
        const y = floor + ((s.lo + s.hi) / 2) * h + 0.012 * (slabs.length - j), name = s.l.name.replace(/ \(.*\)$/, "");
        if (year === 2019) labels.push({ scene: 2, at: [j ? x0 + w : x0, y, front], place: j ? "right" : "left", text: name, strong: big(s.l.accounts) });
        else labels.push({ scene: 2, at: [middle, floor + h + 0.03, front], place: "over", text: name, strong: big(s.l.accounts).replace(" million", "M") });
      });
    });
  }

  /* Scene 3: one circle a leak. Pearl means that passwords were in it. */
  {
    const a = scene(), groups = DISC_YEARS.map((y) => [...ofYear(y)].sort((p, q) => Number(q.kinds.includes("Passwords")) - Number(p.kinds.includes("Passwords"))));
    const many = Math.max(...groups.map((g) => g.length)), G = groups.length, gap = 1.1;
    let best = { cell: 0, k: 1 };
    for (let k = 2; k < 9; k++) { const cell = Math.min(bw / (G * k + (G - 1) * gap), (bh * 0.9) / Math.ceil(many / k)); if (cell > best.cell) best = { cell, k }; }
    const { cell, k } = best, wide = cell * (G * k + (G - 1) * gap), discs: { x: number; y: number; pw: boolean }[] = [];
    groups.forEach((g, c) => {
      const x0 = -wide / 2 + c * cell * (k + gap), year = DISC_YEARS[c]!, rows = Math.ceil(g.length / k);
      g.forEach((leak, j) => discs.push({ x: x0 + ((j % k) + 0.5) * cell, y: floor + (Math.floor(j / k) + 0.5) * cell, pw: leak.kinds.includes("Passwords") }));
      if (!box.short || c % 3 === 0) labels.push({ scene: 3, at: [x0 + (k * cell) / 2, floor, 0], place: "under", text: shortYear(year) });
      if (year === THEN || year === LAST) labels.push({ scene: 3, at: [x0 + k * cell, floor + rows * cell, 0], place: "overleft", text: "", strong: percent(share(g, "Passwords")) });
    });
    const order = shuffle(N, R), per = N / discs.length;
    for (let q = 0; q < N; q++) {
      const d = Math.min(discs.length - 1, Math.floor(q / per)), c = discs[d]!, j = q - Math.floor(d * per), n = Math.ceil(per);
      let r = Math.sqrt((j + 0.5) / n); const t = j * 2.399963;
      if (!c.pw) r = 0.72 + 0.28 * r;                       // without passwords: an empty ring
      put(a, order[q]!, c.x + r * Math.cos(t) * cell * 0.43, c.y + r * Math.sin(t) * cell * 0.43, (1 - r * r) * cell * 0.16, c.pw ? matter(PEARL, 1.2) : matter(GOLD, 0.8));
    }
  }

  /* Scene 4: what was in the leaks, then and now */
  {
    const a = scene(), before = ofYear(THEN), now = ofYear(LAST), row = (bh * 0.96) / ROWS.length, left = -bw / 2, full = bw * 0.86;
    const bars = ROWS.flatMap(({ kind, text }, i) => {
      const y = floor + bh * 0.96 - (i + 1) * row, s0 = share(before, kind), s1 = share(now, kind);
      labels.push({ scene: 4, at: [left, y + row * 0.6, 0], place: "row", text });
      labels.push({ scene: 4, at: [left + s0 * full, y + row * 0.43, 0], place: "right", text: i ? percent(s0) : `${THEN}: ${percent(s0)}` });
      labels.push({ scene: 4, at: [left + s1 * full, y + row * 0.17, 0], place: "right", text: "", strong: i ? percent(s1) : `${LAST}: ${percent(s1)}` });
      return [{ y: y + row * 0.38, h: row * 0.1, w: s0 * full, m: matter(SILVER, 1) }, { y: y + row * 0.06, h: row * 0.24, w: s1 * full, m: matter(GOLD, 1.15) }];
    });
    const area = bars.reduce((t, b) => t + b.w * b.h, 0), order = shuffle(N, R); let at = 0;
    bars.forEach((b, i) => {
      const n = i === bars.length - 1 ? N - at : Math.round((N * b.w * b.h) / area);
      for (let k = 0; k < n && at < N; k++, at++) put(a, order[at]!, left + R() * b.w, b.y + R() * b.h, (R() - 0.5) * 0.05, b.m);
    });
  }

  /* Scene 5: the ring is this year, and every pearl is a leak on its day */
  {
    const a = scene(), radius = Math.min(bw, bh) * 0.41, now = ofYear(LAST), angle = (d: number) => Math.PI / 2 - (d / 365) * TAU, today = dayOfYear(TAKEN);
    const used = new Map<number, number>(), pearls = now.map((l) => { const d = dayOfYear(l.date), slot = Math.round(d / 3.2), k = used.get(slot) ?? 0; used.set(slot, k + 1); const r = radius * (1.16 + k * 0.062); return [Math.cos(angle(d)) * r, Math.sin(angle(d)) * r] as const; });
    for (let i = 0; i < N; i++) {
      if (R() < 0.17) { const b = pearls[(R() * pearls.length) | 0]!, u = Math.acos(2 * R() - 1), v = R() * TAU, q = radius * 0.026; put(a, i, b[0] + q * Math.sin(u) * Math.cos(v), b[1] + q * Math.sin(u) * Math.sin(v), q * Math.cos(u) + 0.03, matter(PEARL, 1.35)); continue; }
      const f = R(), t = angle(f * today), thick = radius * (0.19 * Math.pow(1 - f, 0.7) + 0.055);
      let lane = R(), tries = 0; const dry = () => Math.sin(lane * 61) * 0.45 + Math.sin(lane * 149 + 2) * 0.35 + Math.sin(lane * 23 + f * 4) * 0.35;
      while (dry() < -0.75 + f * 0.95 && ++tries < 9) lane = R();
      const r = radius + (lane - 0.5) * thick + gauss() * 0.003;
      put(a, i, Math.cos(t) * r, Math.sin(t) * r, gauss() * 0.018, matter(GOLD, 1.05 - f * 0.35));
    }
    labels.push({ scene: 5, at: [0, 0, 0], place: "center", strong: String(now.length), text: `leaks in ${LAST}` });
    for (const [d, text] of [[0, "Jan"], [90, "Apr"], [181, "Jul"], [273, "Oct"]] as const) labels.push({ scene: 5, at: [Math.cos(angle(d)) * radius * 0.79, Math.sin(angle(d)) * radius * 0.79, 0], place: "in", text });
  }
  return { shapes, seeds, labels, floor, drips, grains: N };
}
