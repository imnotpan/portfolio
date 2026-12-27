/**
 * The hole that opens in the world behind the page. It is painted over it at the size of its pixels: outside, the world
 * itself, alive, dragged and twisted towards the hole; at the edge, a ring in the colours of Adscadia; inside, nothing,
 * so that the city behind can be seen.
 */
export class Portal {
  private ctx: CanvasRenderingContext2D;
  private frame!: ImageData;
  private pixels!: Uint32Array;
  private far!: Float32Array;
  private turn!: Float32Array;
  private w = 0;
  private h = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  /** One pixel of the canvas is one of the picture behind, on the same spot of the window. */
  resize(width: number, height: number, pixel: number) {
    this.w = Math.max(1, Math.ceil(width / pixel));
    this.h = Math.max(1, Math.ceil(height / pixel));
    Object.assign(this.canvas, { width: this.w, height: this.h });
    Object.assign(this.canvas.style, { width: `${this.w * pixel}px`, height: `${this.h * pixel}px` });
    this.frame = this.ctx.createImageData(this.w, this.h);
    this.pixels = new Uint32Array(this.frame.data.buffer);
    this.far = new Float32Array(this.w * this.h);
    this.turn = new Float32Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const [dx, dy] = [x + 0.5 - this.w / 2, y + 0.5 - this.h / 2];
        this.far[y * this.w + x] = Math.hypot(dx, dy);
        this.turn[y * this.w + x] = Math.atan2(dy, dx);
      }
    }
  }

  /** Radius that leaves nothing of what was there. */
  get whole() {
    return Math.hypot(this.w, this.h) / 2 + 14;
  }

  draw(radius: number, time: number, behind: CanvasRenderingContext2D) {
    const { w, h, far, turn, pixels } = this;
    const [wide, tall] = [behind.canvas.width, behind.canvas.height];
    const wall = new Uint32Array(behind.getImageData(0, 0, wide, tall).data.buffer);
    const ring = Math.min(13, 3 + radius * 0.16);
    const reach = 26 + radius * 0.55;
    for (let i = 0; i < pixels.length; i++) {
      const d = far[i];
      const a = turn[i];
      const wave = Math.sin(a * 5 + time * 2.4) + Math.sin(a * 9 - time * 3.7) * 0.6;
      const edge = d - radius - wave * ring * 0.16;
      if (edge < 0) {
        pixels[i] = 0;
      } else if (edge < ring) {
        const k = edge / ring + Math.sin(a * 3 - time * 5 + d * 0.22) * 0.2;
        pixels[i] = k < 0.2 ? ACID : k < 0.52 ? BLOOD : k < 0.74 ? ROSE : INK;
      } else {
        const pull = radius > 0 ? Math.exp(-(edge - ring) / reach) : 0;
        const angle = a + pull * pull * 2.6;
        const from = d + pull * radius * 0.7;
        const x = Math.floor(w / 2 + Math.cos(angle) * from);
        const y = Math.floor(h / 2 + Math.sin(angle) * from);
        pixels[i] = wall[Math.min(tall - 1, Math.max(0, y)) * wide + Math.min(wide - 1, Math.max(0, x))];
      }
    }
    this.ctx.putImageData(this.frame, 0, 0);
  }
}

/** As they are stored: alpha, blue, green, red. */
const [INK, BLOOD, ROSE, ACID] = [0xff0e0d0e, 0xff4110c7, 0xff7a5cff, 0xff3affd7];
