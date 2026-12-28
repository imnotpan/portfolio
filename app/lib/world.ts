import data from "../data/worlds.json";
import { loadImage, stamp } from "./sprites";

export type WorldId = keyof typeof data;

/** at: x, y, width and height on the sheet. The rest is explained in scripts/build-worlds.py. */
type Strip = { at: number[]; y: number; z: number; m?: number; x?: number; drift?: number; flip?: number; fill?: string; lean?: number; top?: number; blink?: number };
type Plan = { sky: string; ground: string; accent: string; motes: string; start: number; back: Strip[]; floor: Strip[]; front: Strip[] };

export const PLANS = data as unknown as Record<WorldId, Plan>;
/** Rows over the ground for which the heights of the strips were chosen. */
const USUAL = 130;
/** Pixels that the ground moves when the mouse goes from one side of the window to the other. */
const SWAY = 22;

/** Specks in the air: colours, how many, pixels per second to the side and down, and how much they wander. */
const AIR: Record<string, { tones: string[]; n: number; vx: number; vy: number; roam: number }> = {
  spark: { tones: ["#f2ffe9", "#f8efac", "#8fd14f"], n: 16, vx: 7, vy: -3, roam: 6 },
  ember: { tones: ["#ff9a3d", "#ff5a36", "#ffd27a"], n: 22, vx: 3, vy: -15, roam: 7 },
  dust: { tones: ["#fff6df", "#f7984a", "#fdc67d"], n: 18, vx: -26, vy: 2, roam: 4 },
  mote: { tones: ["#7ff4ff", "#ff7ac2", "#e9e4ff"], n: 20, vx: 3, vy: -6, roam: 8 },
  pollen: { tones: ["#fff3b0", "#ffd23a", "#ffffff"], n: 18, vx: 9, vy: 2, roam: 7 },
  snow: { tones: ["#ffffff", "#f4f7f8", "#dfe6e6"], n: 46, vx: -9, vy: 16, roam: 6 },
  leaf: { tones: ["#8a9a3c", "#c9c04a", "#5d7a34"], n: 16, vx: -12, vy: 11, roam: 10 },
  star: { tones: ["#ffffff"], n: 0, vx: 0, vy: 0, roam: 0 },
};

/** A world that is still going up: rows that each of its layers has left to climb, from the sky (0) to the nearest. */
export type Climb = (layer: number, of: number) => number;

export const luck = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;
const wrap = (v: number, size: number) => ((v % size) + size) % size;

/**
 * One of Kevin's backgrounds, alive: every strip moves at the speed of its distance, clouds go on their own, and there is
 * something in the air. It is painted at the size of its pixels; the canvas is then shown at a whole multiple.
 */
export class World {
  /** How far the ground has gone by, in pixels. */
  run = 0;
  /** Where the head is, from -0.5 to 0.5. */
  lean = 0;
  /** Somebody stands in the middle and has to stay there: when the head moves, the ground is what keeps still. */
  held = false;
  time = 0;

  private constructor(
    readonly id: WorldId,
    private sheet: HTMLImageElement,
  ) {
    this.plan = PLANS[id];
  }

  readonly plan: Plan;

  static async load(id: WorldId) {
    return new World(id, await loadImage(`/media/worlds/${id}.webp${stamp(PLANS[id])}`));
  }

  /** The sky, each strip of the back, the floor, and each strip of the front. */
  private get layers() {
    return this.plan.back.length + this.plan.front.length + 2;
  }

  /** Everything behind the character. `over` is the row of the ground. */
  behind(ctx: CanvasRenderingContext2D, w: number, h: number, over: number, climb?: Climb) {
    const { plan, layers } = this;
    const left = (layer: number) => climb?.(layer, layers) ?? 0;
    ctx.imageSmoothingEnabled = false;
    const sky = Math.max(0, left(0));
    ctx.fillStyle = plan.sky;
    ctx.fillRect(0, sky, w, h);
    if (sky) {
      ctx.fillStyle = "#e0ffff";
      ctx.fillRect(0, sky, w, 1);
      // Nothing goes ahead of its sky: it would hang over the world that was there.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sky + 1, w, h);
      ctx.clip();
    }
    const floor = left(plan.back.length + 1);
    if (!floor) {
      ctx.fillStyle = plan.ground;
      ctx.fillRect(0, over, w, h - over);
    }
    plan.back.forEach((strip, n) => this.strip(ctx, strip, w, h, over, left(n + 1)));
    if (floor) {
      ctx.fillStyle = plan.ground;
      ctx.fillRect(0, over + floor, w, h);
    } else this.air(ctx, w, h, 0.6);
    for (const strip of plan.floor) this.strip(ctx, strip, w, h, over, floor);
    if (sky) ctx.restore();
  }

  /** For a place without ground and nobody in it: which strips of the back, and the row where each one starts. */
  view(ctx: CanvasRenderingContext2D, w: number, h: number, rows: { strip: number; y: number; x?: number }[]) {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = this.plan.sky;
    ctx.fillRect(0, 0, w, h);
    for (const { strip, y, x } of rows) this.strip(ctx, { ...this.plan.back[strip], y, x, m: 0, lean: undefined }, w, h, 0);
  }

  /** What passes between the character and the eye. */
  before(ctx: CanvasRenderingContext2D, w: number, h: number, over: number, climb?: Climb) {
    const { front, back } = this.plan;
    front.forEach((strip, n) => this.strip(ctx, strip, w, h, over, climb?.(back.length + 2 + n, this.layers) ?? 0));
    if (climb) return;
    this.air(ctx, w, h, 1.4);
    if (this.plan.motes === "star") this.meteor(ctx, w);
  }

  /** Pixels that something moves to the side with the head, by its distance. */
  private sway(z: number) {
    return this.lean * SWAY * (this.held ? 1 - z : -z);
  }

  private height(strip: Strip, over: number) {
    if (strip.top) return strip.y;
    const m = strip.m ?? 0;
    return Math.round(over + strip.y * (1 + ((m === 1 ? over : Math.min(USUAL, over)) / USUAL - 1) * m));
  }

  private strip(ctx: CanvasRenderingContext2D, strip: Strip, w: number, h: number, over: number, left = 0) {
    const [sx, sy, sw, sh] = strip.at;
    // What hangs from the ceiling comes down.
    const y = this.height(strip, over) + (strip.top ? -left : left);
    if (y >= h) return;
    if (strip.fill && y + sh < h) {
      ctx.fillStyle = strip.fill;
      ctx.fillRect(0, Math.max(0, y + sh), w, h);
    }
    if (strip.blink && Math.floor(this.time / 420) % 4 === 0) ctx.globalAlpha = 0.7;
    const far = (strip.x ?? 0) - (this.plan.start + this.run) * strip.z + ((strip.drift ?? 0) * this.time) / 1000;
    if (strip.lean === undefined) this.tiles(ctx, strip, sx, sy, sw, sh, Math.round(far + this.sway(strip.z)), y, w);
    else {
      // A floor: the head moves the near rows more than the far ones.
      const deep = Math.max(1, -strip.y);
      for (let row = 0; row < sh && y + row < h; row++) {
        const near = strip.lean + (1 - strip.lean) * (row / deep);
        this.tiles(ctx, strip, sx, sy + row, sw, 1, Math.round(far + this.sway(near)), y + row, w);
      }
    }
    ctx.globalAlpha = 1;
  }

  private tiles(ctx: CanvasRenderingContext2D, strip: Strip, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number) {
    for (let n = Math.floor(-x / sw); x + n * sw < w; n++) {
      const left = x + n * sw;
      if (strip.flip && n & 1) {
        ctx.setTransform(-1, 0, 0, 1, left + sw, y);
        ctx.drawImage(this.sheet, sx, sy, sw, sh, 0, 0, sw, sh);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else ctx.drawImage(this.sheet, sx, sy, sw, sh, left, y, sw, sh);
    }
  }

  private air(ctx: CanvasRenderingContext2D, w: number, h: number, z: number) {
    const { tones, n, vx, vy, roam } = AIR[this.plan.motes];
    const t = this.time / 1000;
    const near = z > 1;
    for (let i = 0; i < n; i++) {
      if (near !== i % 4 < 1) continue;
      const [a, b] = [luck(i + 1), luck(i + 40)];
      const pace = (0.6 + luck(i + 80) * 0.8) * (near ? 1.4 : 1);
      const x = wrap(a * w * 3 + vx * pace * t + Math.sin(t * (0.5 + b) + i) * roam - this.run * z + this.sway(z), w + 8) - 4;
      const y = wrap(b * h * 3 + vy * pace * t + Math.cos(t * (0.4 + a) + i * 2) * (roam / 2), h + 8) - 4;
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    }
  }

  /** Now and then a star falls. */
  private meteor(ctx: CanvasRenderingContext2D, w: number) {
    const t = this.time % 7300;
    if (t > 520) return;
    const turn = Math.floor(this.time / 7300);
    const at = Math.floor(t / 26);
    for (let n = 0; n < 7; n++) {
      ctx.fillStyle = n < 2 ? "#ffffff" : n < 4 ? "#9fdcff" : "#4b8fd0";
      ctx.fillRect(Math.floor((0.35 + luck(turn + 3) * 0.6) * w) - (at - n) * 2, 8 + Math.floor(luck(turn + 9) * 24) + (at - n), 2, 1);
    }
  }
}

/** The picture is lost for a moment, as when somebody changes the channel. `much` goes from 1 to 0. */
export function snow(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, much: number) {
  const beat = Math.floor(time / 42);
  for (let y = 0; y < h; y++) {
    const band = luck(Math.floor(y / 5) + beat * 7);
    if (band < much) {
      const dx = Math.round((luck(y * 3 + beat) - 0.5) * 16 * much);
      ctx.drawImage(ctx.canvas, 0, y, w, 1, dx, y, w, 1);
    }
    for (let n = 0; n < Math.ceil((w / 14) * much * much); n++) {
      const a = luck(y * 13 + n * 57 + beat * 101);
      ctx.fillStyle = n % 3 === 0 ? "#ffffff" : n % 3 === 1 ? "#8f86b8" : "#0b0816";
      ctx.fillRect(Math.floor(a * w), y, 2 + (n % 5), 1);
    }
  }
}
