import moveData from "../data/moves.json";
import data from "../data/stage.json";
import { loadImage, stamp } from "./sprites";
import { luck, snow, World, type Climb, type WorldId } from "./world";

export type Hero = keyof typeof moveData;
/** Who is on, what they can do and what they are doing. */
export type Cast = { id: Hero; anims: string[]; anim: string } | null;

type Moves = { frames: number[][]; anims: Record<string, number[][]> };
export const MOVES = moveData as unknown as Record<Hero, Moves>;
export const ORDER = data.order as Hero[];
export const sheetOf = (id: Hero) => `/media/cards/${id}-moves.webp${stamp(MOVES[id].frames)}`;
/** What goes round: it plays for about two seconds. The rest is seen once, or twice when it is short. */
export const LOOPS = new Set(["idle", "run", "walk"]);
/** When they run the world goes by: pixels per second. */
export const PACE: Record<string, number> = { run: 96, walk: 34, dash: 170, charge: 130 };

/** Where each one feels at home, until somebody chooses another place. */
export const HOME: Record<Hero, WorldId> = {
  gunner: "dome", shaman: "forest", paladin: "field", wolf: "pagoda", lizard: "nova", engineer: "western", boss: "castle", cowboy: "western", orc: "field", fox: "dome",
  knight: "castle", judge: "nova", beaver: "forest", goblin: "castle", hood: "pagoda", bull: "western", princess: "nova", bouncer: "dome", rat: "dome",
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Goes a little too far and comes back: scenery that lands. */
const land = (t: number) => 1 + 1.6 * (t - 1) ** 3 + 0.6 * (t - 1) ** 2;
/** Milliseconds for a world to go up, and how late the nearest layer starts, compared with what each one takes. */
const CHANGE = 1500;
const LATE = 0.9;
/** And for a character to come in, like a tape that finds its picture, and to go when the tape is out. */
export const [ENTER, LEAVE] = [760, 300];
/** How much of the picture is missing while it comes in: less and less, and one last tug when it looked done. */
export const missing = (t: number) => (t < 0.6 ? (1 - t / 0.6) ** 1.3 : t > 0.76 && t < 0.86 ? 0.14 : 0);

/** What they do when nobody asks for anything. */
const calm = (anims: string[]) => (anims.includes("idle") ? "idle" : anims[0]);

type Actor = { id: Hero; sheet: HTMLImageElement; anims: string[]; anim: string; step: number; left: number; laps: number };

/**
 * The big picture: a character in the middle of one of the worlds. Both are painted at the size of their pixels and shown
 * at the same whole multiple. The camera is always as far away, whoever is on: a rat is small and a king is big.
 */
export class Scene {
  time = 0;
  lean = 0;
  /** Pixels of the drawing per pixel of the window. */
  zoom = 6;
  /** The world that is on, and the one somebody has chosen, if any. */
  world: World | null = null;
  chosen: WorldId | null = null;
  /** How high the ground is from the bottom, in pixels of the window. */
  rise = 200;
  /** Middle of the character, from the left. */
  middle = 0.5;
  /** Rows of the drawing to see over the ground: with more, the camera is further away. */
  view = 140;

  private ctx: CanvasRenderingContext2D;
  /** The world that was on, as it was, while the new one goes up over it: from 0 to 1. */
  private past: CanvasRenderingContext2D;
  private going = 1;
  private size: [number, number] = [0, 0];
  private w = 0;
  private h = 0;
  private actor: Actor | null = null;
  /** How much of the way in it has come, and the one that is leaving, with how far it has gone. */
  private body = 0;
  private leaver: Actor | null = null;
  private up = 1;
  private noise = 0;
  private pace = 0;
  private leaned = 0;
  /** Below zero, somebody has asked for this character: it stays until they ask for another one. */
  private rest = 0;
  private ticket = 0;

  /** With reduced motion nothing travels and nothing changes on its own: they breathe, do what somebody asks for and go back to breathing. */
  constructor(
    private canvas: HTMLCanvasElement,
    private tell: (cast: Cast) => void,
    private tuned: (world: WorldId) => void,
    private done: () => void,
    readonly still = false,
  ) {
    this.ctx = canvas.getContext("2d")!;
    const page = (width: number, height: number) => Object.assign(document.createElement("canvas"), { width, height }).getContext("2d")!;
    this.past = page(1, 1);
  }

  resize(width: number, height: number) {
    this.size = [width, height];
    this.zoom = Math.max(2, Math.round((height - this.rise) / this.view));
    this.w = Math.ceil(width / this.zoom);
    this.h = Math.ceil(height / this.zoom);
    Object.assign(this.canvas, { width: this.w, height: this.h });
    Object.assign(this.canvas.style, { width: `${this.w * this.zoom}px`, height: `${this.h * this.zoom}px` });
  }

  private get over() {
    return Math.round((this.size[1] - this.rise) / this.zoom);
  }

  /** A cartridge has gone in: its character appears, in the world that has been chosen or in its own. */
  async show(id: Hero, byHand: boolean) {
    const mine = ++this.ticket;
    const [sheet, world] = await Promise.all([loadImage(sheetOf(id)), World.load(this.chosen ?? HOME[id])]);
    if (mine !== this.ticket) return;
    const anims = Object.keys(MOVES[id].anims);
    this.change(world, () => {
      this.actor = { id, sheet, anims, anim: "", step: 0, left: 0, laps: 1 };
    });
    this.rest = byHand ? -1 : 0;
    this.body = 0;
    this.act(this.still ? calm(anims) : anims[0]);
  }

  /** The cartridge is out: there is nobody. */
  clear() {
    this.ticket++;
    if (!this.actor) return;
    this.leaver = this.actor;
    this.up = 0;
    this.actor = null;
    this.pace = 0;
    this.tell(null);
  }

  async travel(id: WorldId) {
    this.chosen = id;
    const world = await World.load(id);
    if (this.chosen === id) this.change(world);
  }

  /** One world goes up over the other, layer by layer, like the scenery of a theatre. Whoever is there stays. */
  private change(world: World, meanwhile = () => {}) {
    const { world: was, past } = this;
    if (was) {
      Object.assign(past.canvas, { width: this.w, height: this.h });
      was.behind(past, this.w, this.h, this.over);
      was.before(past, this.w, this.h, this.over);
    }
    meanwhile();
    if (!was) this.noise = 0.3;
    if (was?.id === world.id) return;
    world.held = true;
    this.world = world;
    this.tuned(world.id);
    this.going = was && !this.still ? 0 : 1;
  }

  play(anim: string) {
    if (!this.actor || !this.actor.anims.includes(anim)) return;
    this.act(anim);
    this.rest = -1;
  }

  /** The next thing they know how to do. */
  another() {
    if (this.actor) this.play(this.actor.anims[(this.actor.anims.indexOf(this.actor.anim) + 1) % this.actor.anims.length]);
  }

  /** Is this point of the window on the character? */
  touches(x: number, y: number) {
    const [width, height] = this.size;
    return Boolean(this.actor) && Math.abs(x - width * this.middle) < 30 * this.zoom && y < height - this.rise + 10 && y > height - this.rise - 90 * this.zoom;
  }

  private act(anim: string) {
    const actor = this.actor!;
    const frames = MOVES[actor.id].anims[anim];
    const total = frames.reduce((sum, [, ms]) => sum + ms, 0);
    Object.assign(actor, { anim, step: 0, left: frames[0][1], laps: LOOPS.has(anim) ? Math.max(1, Math.round((actor.anims.length < 3 ? 5200 : 2300) / total)) : total < 700 && anim !== "die" ? 2 : 1 });
    this.tell({ id: actor.id, anims: actor.anims, anim });
  }

  tick(dt: number) {
    this.time += dt;
    this.noise = this.still ? 0 : Math.max(0, this.noise - dt / 340);
    this.going = Math.min(1, this.going + dt / CHANGE);
    const sway = this.still ? 0 : this.lean + Math.sin(this.time / 3100) * 0.12;
    this.leaned += (sway - this.leaned) * (1 - Math.exp(-dt / 170));
    const goal = this.still || this.body < 0.6 ? 0 : (PACE[this.actor?.anim ?? ""] ?? 0);
    this.pace += (goal - this.pace) * (1 - Math.exp(-dt / 110));
    if (this.world) {
      this.world.lean = this.leaned;
      if (!this.still) this.world.time += dt;
      this.world.run += (this.pace * dt) / 1000;
    }
    this.up = this.still ? 1 : Math.min(1, this.up + dt / LEAVE);
    const actor = this.actor;
    if (!actor) return;
    this.body = this.still ? 1 : Math.min(1, this.body + dt / ENTER);
    if (this.body < 0.4) return;
    actor.left -= dt;
    while (actor.left <= 0) {
      const frames = MOVES[actor.id].anims[actor.anim];
      if (++actor.step >= frames.length) {
        actor.step = 0;
        if (--actor.laps <= 0) return this.onward();
      }
      actor.left += frames[actor.step][1];
    }
  }

  /** After each animation comes the next one; after the last, the next cartridge, unless somebody chose this one. */
  private onward() {
    const actor = this.actor!;
    if (this.still) return this.act(calm(actor.anims));
    const next = actor.anims.indexOf(actor.anim) + 1;
    if (actor.anim === "die") this.body = 0;
    if (next < actor.anims.length) return this.act(actor.anims[next]);
    if (this.rest >= 0) this.done();
    this.rest = 0;
    this.act(actor.anims[0]);
  }

  draw() {
    const { ctx, w, h, world } = this;
    if (!world || !w) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const over = this.over;
    let climb: Climb | undefined;
    if (this.going < 1) {
      ctx.drawImage(this.past.canvas, 0, 0);
      climb = (layer, of) => {
        const t = clamp(this.going * (1 + LATE) - (layer / (of - 1)) * LATE);
        return Math.round((1 - (layer ? land(t) : ease(t))) * h);
      };
    }
    world.behind(ctx, w, h, over, climb);
    const x = Math.round(w * this.middle);
    if (this.leaver && this.up < 1) this.figure(this.leaver, x, over, 0.15 + this.up * 0.85);
    if (this.actor) this.figure(this.actor, x, over, missing(this.body));
    world.before(ctx, w, h, over, climb);
    if (this.noise > 0) snow(ctx, w, h, this.time, ease(clamp(this.noise)));
  }

  /** The character with its shadow. */
  private figure({ id, sheet, anims, anim, step }: Actor, x: number, ground: number, lost: number) {
    drawFigure(this.ctx, { id, sheet, idle: calm(anims), anim, step }, x, ground, lost, this.time);
  }
}

/**
 * A character on its shadow. `lost`: how much of the picture the tape has lost, from 0 to 1. Its rows slip to the sides in
 * bands, and where one is missing there is static. The colours are always the ones of the drawing.
 */
export function drawFigure(ctx: CanvasRenderingContext2D, who: { id: Hero; sheet: HTMLImageElement; idle: string; anim: string; step: number }, x: number, ground: number, lost: number, time: number) {
  const { frames, anims } = MOVES[who.id];
  const [fx, fy, fw, fh, ox, oy] = frames[anims[who.anim][who.step][0]];
  const [left, top] = [x + ox, ground + oy];

  const wide = clamp(Math.round(frames[anims[who.idle][0][0]][2] * 0.32), 10, 34);
  ctx.fillStyle = `rgb(11 8 22 / ${(0.42 * (1 - lost)).toFixed(2)})`;
  for (let row = -2; row <= 2; row++) {
    const half = Math.round(wide * Math.sqrt(1 - (row / 2.6) ** 2));
    ctx.fillRect(x - half, ground + row, half * 2, 1);
  }
  if (lost <= 0) {
    ctx.drawImage(who.sheet, fx, fy, fw, fh, left, top, fw, fh);
    return;
  }
  const beat = Math.floor(time / 50);
  for (let row = 0, band = 0; row < fh; band++) {
    const tall = Math.min(fh - row, 1 + Math.floor(luck(band * 3 + beat * 17) * 5));
    const fate = luck(band * 7 + beat * 29 + 3);
    if (fate > lost * 1.15 - 0.15) {
      const slip = (luck(band * 5 + beat * 13 + 1) - 0.5) * (4 + 70 * lost) * (fate < 0.45 + lost ? 1 : 0.1);
      ctx.drawImage(who.sheet, fx, fy + row, fw, tall, left + Math.round(slip), top + row, fw, tall);
    } else {
      for (let n = 0; n < tall; n++) {
        const at = luck(band * 11 + n * 5 + beat * 37);
        if (at > 0.7) continue;
        ctx.fillStyle = n % 3 === 0 ? "#ffffff" : n % 3 === 1 ? "#8f86b8" : "#0b0816";
        ctx.fillRect(left + Math.round(at * 1.4 * fw) - 3, top + row + n, 2 + Math.floor(at * 90) % 9, 1);
      }
    }
    row += tall;
  }
}
