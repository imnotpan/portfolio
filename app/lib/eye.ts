/**
 * The eye that looks at the stage. Everything that faces it is painted at its own size, pixel by pixel, wherever it
 * stands; only what runs away from it (sides, lids and floors) is in perspective, one row or one column of pixels at a time.
 */
export class Eye {
  x = 0;
  y = 0;
  constructor(readonly focus = 260) {}

  /** Where a point of the front of the stage goes when it is moved back. */
  place(x: number, y: number, z: number): [number, number] {
    const s = this.focus / (this.focus + z);
    return [this.x + (x - this.x) * s, this.y + (y - this.y) * s];
  }

  /** The other way round: the point of the front that is seen here at that depth, with the eye in the middle. */
  back(x: number, middle: number, z: number) {
    return middle + ((x - middle) * (this.focus + z)) / this.focus;
  }

  /** The side of a box: its front edge is at x, from y to y + tall. One call per column, from the front to the back. */
  side(x: number, y: number, tall: number, z: number, deep: number, column: (px: number, top: number, tall: number, u: number, last: boolean) => void) {
    const near = this.focus + z;
    const r = near / (near + deep);
    const from = Math.round(x);
    const end = Math.round(this.x + (x - this.x) * r);
    const steps = Math.abs(end - from);
    const way = Math.sign(end - from);
    for (let n = 0; n < steps; n++) {
      const q = 1 + (r - 1) * ((n + 0.5) / steps);
      const top = Math.round(this.y + (y - this.y) * q);
      column(way > 0 ? from + n : from - 1 - n, top, Math.round(this.y + (y + tall - this.y) * q) - top, near * (1 / q - 1), n === steps - 1);
    }
  }

  /** What lies flat and is seen from above: its front edge is at y, from x to x + wide. One call per row, from the front to the back. */
  lid(x: number, y: number, wide: number, z: number, deep: number, row: (py: number, left: number, wide: number, v: number, last: boolean) => void) {
    const near = this.focus + z;
    const r = near / (near + deep);
    const from = Math.round(y);
    const steps = from - Math.round(this.y + (y - this.y) * r);
    for (let n = 0; n < steps; n++) {
      const q = 1 + (r - 1) * ((n + 0.5) / steps);
      const left = Math.round(this.x + (x - this.x) * q);
      row(from - 1 - n, left, Math.round(this.x + (x + wide - this.x) * q) - left, near * (1 / q - 1), n === steps - 1);
    }
  }
}
