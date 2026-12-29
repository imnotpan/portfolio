import data from "../data/stage.json";
import { Eye } from "./eye";
import { loadImage } from "./sprites";
import { ORDER, type Hero } from "./stage";

const [CW, CH] = data.cart;
/** On the sheet of the cartridges: front, side and back in a row, and the top under the front. */
const EDGE = 12;
const [CELL_W, CELL_H] = [CW * 2 + EDGE, CH + EDGE];
/** Its outline, from top to bottom: how far in it is, and from which row to which. The corners are round and the foot is narrower. */
const OUTLINE = [[1, 1, 2], [0, 2, 35], [2, 35, CH]];
/** The character of the label has a layer of its own, with some air around it, and ends where the label ends. */
const [AIR_X, AIR_Y] = data.air;
const FOOT = 30;
/** Heights: the front of the table, and the whole canvas. */
const PLANKS = 11;
export const DECK_H = 118;
/** How far back things are: the table, and what stands on it. */
const TABLE = 96;
const CART = 16;
const CONSOLE = 22;
/** The console: how deep it is, and where the slot is on its lid (from the left, and from the front). */
const LID = 62;
const SLOT = [34, 30];
/**
 * It is drawn in arte/consola.aseprite, and scripts/arte.py leaves its layers one under the other: the lid, what does not
 * move, the light, and the lip that goes over the cartridge. On each one, the corner of its front is at BOX_X, BOX_Y.
 */
const [BOX_W, BOX_H, BOX_X, BOX_Y] = [128, 48, 8, 24];
const LAYERS = { lid: 0, body: 1, light: 2, lip: 3 };
/** Rows of its lid: the far ones move less with the head. */
const LID_ROWS = 11;
/** How much of a cartridge goes in. */
const DEEP = 15;
/** Between one cartridge and the next. */
const STEP = CW + 7;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Cart = { id: Hero; i: number; x: number; y: number; up: number; hover: boolean; seen: boolean };

/**
 * What is nearest to the eye: a table with a game console and all the cartridges in a row that goes round. They are boxes
 * with drawings on them, as in the games of the first consoles with 3D. Whoever is chosen slides to the console and goes in.
 */
export class Deck {
  carts: Cart[] = ORDER.map((id, i) => ({ id, i, x: 0, y: 0, up: 0, hover: false, seen: false }));
  lean = 0;
  /** Which cartridge is at the slot. It goes on counting as the row goes round. */
  goal = -0.9;
  private pos = -0.9;
  private in = false;
  /** The one that is in the slot. */
  private loaded: Hero | null = null;
  private ctx: CanvasRenderingContext2D;
  private art!: Record<"carts" | "figures" | "console" | "planks", HTMLImageElement>;
  private eye = new Eye();
  private w = 0;
  private shake = 0;
  private leaned = 0;
  private left = 0;
  private held = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private put_in: (id: Hero) => void,
    private taken_out: () => void,
    readonly still = false,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  async load() {
    const [carts, figures, console, planks] = await Promise.all(["carts", "figures", "console", "planks"].map((name) => loadImage(`/media/stage/${name}.webp?v=2`)));
    this.art = { carts, figures, console, planks };
  }

  /** `middle` is where the console goes, from the left of the window. */
  resize(width: number, pixel: number, middle: number) {
    this.w = Math.ceil(width / pixel);
    Object.assign(this.canvas, { width: this.w, height: DECK_H });
    Object.assign(this.canvas.style, { width: `${this.w * pixel}px`, height: `${DECK_H * pixel}px` });
    this.left = Math.round((width * middle) / pixel) - 56;
    this.eye.x = this.w / 2;
    this.eye.y = this.top - 86;
  }

  private get top() {
    return DECK_H - PLANKS;
  }
  private get consoleAt(): [number, number] {
    const [, base] = this.eye.place(0, this.top, CONSOLE);
    return [this.left, Math.round(base) - 20 + (this.shake > 0 ? 1 : 0)];
  }
  private onLid([x, v]: number[]): [number, number] {
    const [cx, cy] = this.consoleAt;
    const q = (this.eye.focus + CONSOLE) / (this.eye.focus + CONSOLE + v);
    return [Math.round(cx + 56 + (x - 56) * q), Math.round(this.eye.y + (cy - this.eye.y) * q)];
  }
  // ------------------------------------------------------------- what people can do
  pick(x: number, y: number) {
    return this.carts.find((cart) => cart.seen && x >= cart.x - 3 && x < cart.x + CW + 3 && y >= cart.y - 12 && y < cart.y + CH + 6);
  }

  get selected() {
    return ORDER[this.at(Math.round(this.goal))];
  }

  private at(n: number) {
    return ((n % ORDER.length) + ORDER.length) % ORDER.length;
  }

  /** The row goes round to this one by the shortest way. */
  choose(id: Hero) {
    const now = Math.round(this.goal);
    let away = this.at(ORDER.indexOf(id) - now);
    if (away > ORDER.length / 2) away -= ORDER.length;
    this.goal = now + away;
  }

  step(n: number) {
    this.goal = Math.round(this.goal) + n;
  }

  drag(pixels: number) {
    this.held = true;
    this.goal -= pixels / STEP;
  }

  drop() {
    this.held = false;
    this.goal = Math.round(this.goal);
  }

  // ------------------------------------------------------------- time
  tick(dt: number) {
    this.shake = Math.max(0, this.shake - dt);
    this.leaned += (this.lean - this.leaned) * (1 - Math.exp(-dt / 170));
    for (const cart of this.carts) cart.up += ((cart.hover ? 7 : 0) - cart.up) * (1 - Math.exp(-dt / 45));
    const far = this.goal - this.pos;
    const speed = Math.min(1, dt / 1000) * Math.max(2.1, Math.abs(far) * 6);
    this.pos = this.still || Math.abs(far) <= speed ? this.goal : this.pos + Math.sign(far) * speed;
    const inside = !this.held && this.pos === Math.round(this.goal);
    // With reduced motion one takes the place of another without the slot ever being empty.
    if (inside === this.in && !(this.still && inside && this.selected !== this.loaded)) return;
    this.in = inside;
    if (inside) {
      this.shake = this.still ? 0 : 80;
      this.loaded = this.selected;
      this.put_in(this.loaded);
    } else this.taken_out();
  }

  draw() {
    const { ctx, w, eye, top } = this;
    if (!w) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, DECK_H);
    eye.x = w / 2 + this.leaned * 46;
    this.table(top);

    // How far each cartridge is from the slot, in places.
    const [sx, sy] = this.onLid(SLOT);
    const count = ORDER.length;
    const [over, down] = [sy - CH - 6, sy + DEEP - CH];
    const [, floor] = eye.place(0, top, CART);
    const stand = Math.round(floor) - CH;
    const row: { cart: Cart; d: number }[] = [];
    for (const cart of this.carts) {
      cart.seen = false;
      let d = this.at2(cart.i - this.pos, count);
      if (d > count / 2) d -= count;
      row.push({ cart, d });
    }
    const spot = (d: number) => sx - CW / 2 + (d < 0 ? -57 + (d + 1) * STEP : 101 + (d - 1) * STEP);
    row.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    for (const { cart, d } of row) {
      if (Math.abs(d) < 1) continue;
      const x = Math.round(spot(d));
      if (x < -CW - 20 || x > w + 20) continue;
      cart.x = x;
      cart.y = stand;
      cart.seen = true;
      const up = Math.round(cart.up);
      this.shade(x + 2, floor, CW - 4, CART, 16);
      if (up > 1) this.halo(x, stand - up);
      this.cart(cart, x, stand - up, CART);
    }
    const flying: [Cart, number, number, number][] = [];
    this.console(row.find(({ d }) => Math.abs(d) < 0.34), sx, sy, over, down);
    for (const { cart, d } of row) {
      const t = Math.abs(d);
      if (t >= 1 || t < 0.34) continue;
      // From its place on the table to the top of the slot: a jump with half a turn on the way.
      const k = ease((1 - t) / 0.66);
      const from = spot(d < 0 ? -1 : 1);
      flying.push([cart, Math.round(mix(from, sx - CW / 2, k)), Math.round(mix(stand, over, k) - Math.sin(k * Math.PI) * 20), k * Math.PI * 2 * Math.sign(d || 1)]);
    }
    for (const [cart, x, y, turn] of flying) this.spun(cart, x, y, turn);
  }

  private at2(v: number, size: number) {
    return ((v % size) + size) % size;
  }

  // ------------------------------------------------------------- the things
  /** Some rows of a layer of the console, with the corner of its front at x, y. */
  private box(layer: keyof typeof LAYERS, x: number, y: number, from = 0, rows = BOX_H) {
    this.ctx.drawImage(this.art.console, 0, LAYERS[layer] * BOX_H + from, BOX_W, rows, x - BOX_X, y - BOX_Y + from, BOX_W, rows);
  }

  /** The shadow of something on what it stands on. */
  private shade(x: number, y: number, wide: number, z: number, deep: number) {
    this.ctx.fillStyle = "rgb(6 3 16 / 0.5)";
    this.eye.lid(x, y + 1, wide, z, deep, (py, left, w) => this.ctx.fillRect(left, py, w, 1));
  }

  private halo(x: number, y: number) {
    const { ctx } = this;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 2, y - 1, CW - 4, 1);
    ctx.fillRect(x + 1, y, CW - 2, 1);
    ctx.fillRect(x, y + 1, CW, 1);
    ctx.fillRect(x - 1, y + 2, CW + 2, 33);
    ctx.fillRect(x, y + 35, CW, 1);
    ctx.fillRect(x + 1, y + 36, CW - 2, CH - 35);
  }

  /** The table: planks that run away from the eye, darker in steps, and their front. */
  private table(y: number) {
    const { ctx, eye, w } = this;
    const middle = w / 2;
    const run = 1 / Math.max(1, y - eye.y);
    let back = y;
    eye.lid(0, y, w, 0, TABLE, (py, _left, _wide, v, last) => {
      back = Math.min(back, py);
      const q = eye.focus / (eye.focus + v);
      const tone = WOOD[Math.min(WOOD.length - 1, Math.floor((v / TABLE) * WOOD.length))];
      ctx.fillStyle = last ? "#0b0816" : tone[3];
      ctx.fillRect(0, py, w, 1);
      if (last) return;
      const from = Math.floor(((0 - eye.x) / q + eye.x - middle) / 22) - 1;
      const to = Math.ceil(((w - eye.x) / q + eye.x - middle) / 22) + 1;
      for (let k = from; k < to; k++) {
        const luck = (((k * 73) % 101) + 101) % 101;
        const [l, r] = [middle + k * 22 - eye.x, middle + (k + 1) * 22 - eye.x];
        const a = Math.round(eye.x + Math.max(l * (q - run / 2), l * (q + run / 2)));
        const b = Math.round(eye.x + Math.min(r * (q - run / 2), r * (q + run / 2)));
        const joint = (v + luck) % 74;
        if (joint < 2.2) continue;
        ctx.fillStyle = tone[(luck + Math.floor((v + luck) / 74)) % 3];
        ctx.fillRect(a, py, b - a - 1, 1);
      }
    });
    const start = Math.round(w / 2) % 96;
    for (let x = start - 96; x < w; x += 96) ctx.drawImage(this.art.planks, x, y);
  }

  /** Everything between its front and its back, in the colour of the lines: without it, the round corners between the lid and the side are holes. */
  private solid(x: number, y: number, z: number, rows: number) {
    const { ctx, eye } = this;
    const near = eye.focus + z;
    ctx.fillStyle = "#0b0816";
    for (let v = EDGE; v > 0; v--) {
      const q = near / (near + v);
      const [across, down] = [(px: number) => Math.round(eye.x + (px - eye.x) * q), (py: number) => Math.round(eye.y + (py - eye.y) * q)];
      for (const [edge, from, to] of OUTLINE) {
        if (rows <= from) continue;
        const [left, high] = [across(x + edge), down(y + from)];
        ctx.fillRect(left, high, across(x + CW - edge) - left, down(y + Math.min(to, rows)) - high);
      }
    }
  }

  /** A cartridge that looks at the eye: the box, the label and, a little in front of it, the character. */
  private cart(cart: Cart, x: number, y: number, z: number, rows = CH) {
    const { ctx, eye, art } = this;
    const [sx, sy] = [(cart.i % 5) * CELL_W, Math.floor(cart.i / 5) * CELL_H];
    this.solid(x, y, z, rows);
    eye.lid(x + 1, y + 1, CW - 2, z, EDGE, (py, left, wide, v, last) => {
      ctx.drawImage(art.carts, sx, sy + CH + Math.min(EDGE - 1, Math.floor(v)), CW, 1, left, py, wide, 1);
      ctx.fillStyle = "#0b0816";
      if (last) return ctx.fillRect(left, py, wide, 1);
      ctx.fillRect(left, py, 1, 1);
      ctx.fillRect(left + wide - 1, py, 1, 1);
    });
    const right = x + CW / 2 < eye.x;
    for (const [edge, from, to] of OUTLINE.slice(1)) {
      const high = Math.min(to, rows) - from;
      if (high <= 0) continue;
      eye.side(right ? x + CW - edge : x + edge, y + from, high, z, EDGE, (px, top, t, u, last) => {
        ctx.drawImage(art.carts, sx + CW + Math.min(EDGE - 1, Math.floor(u)), sy + from, 1, high, px, top, 1, t);
        ctx.fillStyle = "#0b0816";
        if (last) return ctx.fillRect(px, top, 1, t);
        ctx.fillRect(px, top, 1, 1);
        if (rows === CH) ctx.fillRect(px, top + t - 1, 1, 1);
      });
    }
    ctx.drawImage(art.carts, sx, sy, CW, rows, x, y, CW, rows);
    // The closer it is, the more it moves.
    const pop = Math.min(3, Math.round(cart.up / 2));
    const dx = Math.round(clamp((x + CW / 2 - eye.x) * (0.012 + pop * 0.005), -3, 3));
    const [fw, fh] = [CW + AIR_X * 2, CH + AIR_Y];
    const seen = Math.min(AIR_Y + FOOT + pop, AIR_Y + rows + pop);
    ctx.drawImage(art.figures, (cart.i % 10) * fw, Math.floor(cart.i / 10) * fh, fw, seen, x - AIR_X + dx, y - AIR_Y - pop, fw, seen);
  }

  /** The same box in the air, turning around itself. */
  private spun(cart: Cart, x: number, y: number, turn: number) {
    const { ctx, art } = this;
    const [sx, sy] = [(cart.i % 5) * CELL_W, Math.floor(cart.i / 5) * CELL_H];
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const corner = (a: number, z: number): [number, number] => {
      const near = 150 / (150 + z * cos - a * sin);
      return [x + CW / 2 + (a * cos + z * sin) * near, near];
    };
    const face = (sheet: HTMLImageElement, fx: number, fy: number, fw: number, fh: number, up: number, [x0, p0]: number[], [x1, p1]: number[]) => {
      const [from, to] = [Math.round(x0), Math.round(x1)];
      for (let px = from; px < to; px++) {
        const t = (px + 0.5 - from) / (to - from);
        const near = p0 + (p1 - p0) * t;
        const u = Math.min(fw - 1, Math.floor(((t * p1) / near) * fw));
        const high = Math.round(y + CH / 2 - up * near);
        ctx.drawImage(sheet, fx + u, fy, 1, fh, px, high, 1, Math.round(y + CH / 2 + (fh - up) * near) - high);
      }
    };
    const [half, deep] = [CW / 2, EDGE / 2];
    face(art.carts, sx + CW + EDGE, sy, CW, CH, CH / 2, corner(half, deep), corner(-half, deep));
    for (const [edge, from, to] of OUTLINE.slice(1)) {
      // The foot starts a little further in: the front and the back are over it, and no line of light is left between them.
      const out = half - (edge && edge + 1);
      face(art.carts, sx + CW, sy + from, EDGE, to - from, CH / 2 - from, corner(out, -deep), corner(out, deep));
      face(art.carts, sx + CW, sy + from, EDGE, to - from, CH / 2 - from, corner(-out, deep), corner(-out, -deep));
    }
    face(art.carts, sx, sy, CW, CH, CH / 2, corner(-half, -deep), corner(half, -deep));
    const [fw, fh] = [CW + AIR_X * 2, CH + AIR_Y];
    face(art.figures, (cart.i % 10) * fw, Math.floor(cart.i / 10) * fh, fw, AIR_Y + FOOT, CH / 2 + AIR_Y, corner(-fw / 2, -deep - 2), corner(fw / 2, -deep - 2));
  }

  /** The console, with its cartridge between the slot and its lip. */
  private console(guest: { cart: Cart; d: number } | undefined, sx: number, sy: number, over: number, down: number) {
    const { ctx, eye } = this;
    const [cx, cy] = this.consoleAt;
    this.shade(cx + 4, cy + 20, 112, CONSOLE, LID + 8);
    const outer = cx + 56 < eye.x ? cx + 110 : cx + 2;
    eye.side(outer, cy, 16, CONSOLE, LID, (px, top, tall, _u, last) => {
      ctx.fillStyle = "#0b0816";
      ctx.fillRect(px, top, 1, tall);
      if (last) return;
      ctx.fillStyle = "#625673";
      ctx.fillRect(px, top + 1, 1, tall - 2);
    });
    const back = (eye.focus + CONSOLE) / (eye.focus + CONSOLE + LID) - 1;
    for (let row = 0; row <= BOX_Y; row++) {
      const far = Math.min(1, (BOX_Y - row + 0.5) / LID_ROWS);
      this.box("lid", cx - Math.round((eye.x - cx - 56) * back * far), cy, row, 1);
    }
    this.box("lid", cx, cy, BOX_Y + 1, BOX_H - BOX_Y - 1);
    this.box("body", cx, cy);
    if (this.in) this.box("light", cx, cy);
    if (guest) {
      const y = Math.round(mix(down, over, clamp(Math.abs(guest.d) / 0.34) ** 0.6));
      this.cart(guest.cart, sx - CW / 2, y, CONSOLE + SLOT[1], clamp(sy + 1 - y, 1, CH));
    }
    this.box("lip", cx, cy);
  }
}

/** Planks: three tones and the gap between them, nearer and farther. */
const WOOD = [
  ["#573938", "#4f3435", "#5f4040", "#171023"],
  ["#493030", "#422b2e", "#513636", "#171023"],
  ["#3b272e", "#35232b", "#432c32", "#171023"],
];
