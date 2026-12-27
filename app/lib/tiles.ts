/**
 * Pixel art never gets a fractional zoom: each tile picks a whole number, so every art pixel stays square. To crop as
 * little as possible it takes the zoom below the one that fully covers the tile whenever that leaves at most `maxGap`
 * (filled with the art's own edge colours).
 */
export function pixelFit(nw: number, nh: number, w: number, h: number, { contain, maxGap }: { contain: boolean; maxGap: number }) {
  if (contain) return Math.max(1, Math.floor(Math.min(w / nw, h / nh)));
  const cover = Math.max(w / nw, h / nh);
  const lower = Math.floor(cover);
  const fits = lower >= 1 && lower * nw >= w * (1 - maxGap) && lower * nh >= h * (1 - maxGap);
  return fits ? lower : Math.ceil(cover);
}

/** `zoom` was chosen for tiles of this size. */
const USUAL = 297;

/** Small characters: a whole zoom centred on the character, always covering the tile. */
export function focusFit(nw: number, nh: number, w: number, h: number, zoom: number) {
  return Math.max(Math.ceil(Math.max(w / nw, h / nh)), Math.round((zoom * h) / USUAL));
}
