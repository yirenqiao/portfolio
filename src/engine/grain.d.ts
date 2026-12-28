export type Vec3 = [number, number, number];

/** Everything that one frame needs. */
export interface Frame {
  a: number; b: number; mix: number; time: number; zoom: number; center: Vec3; rot: [number, number]; off: [number, number];
  floor: number; size: number; drip: number; calm: number; ptr: number[]; wave: number[]; light: [number, number]; rip: Float32Array;
  base: Vec3; glow: number; reflect: boolean;
}
export interface Engine {
  resize(scale: number): void;
  setShapes(shapes: Float32Array[], seeds: Float32Array): void;
  draw(frame: Frame): void;
  project(point: Vec3, frame: Frame): [number, number];
  gl: WebGL2RenderingContext;
}
export interface Glyph { pts: number[]; box: [number, number, number, number]; on(x: number, y: number): boolean }

export function make(canvas: HTMLCanvasElement, options?: { keep?: boolean }): Engine | null;
export function rng(seed: number): () => number;
export function shuffle(n: number, random: () => number): Uint32Array;
export function glyph(text: string, font: string, px: number, weight?: number): Glyph;
