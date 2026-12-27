import manifest from "../data/media.json";
import native from "../data/native.json";

export type MediaEntry = {
  src: string;
  width: number;
  height: number;
  nativeWidth: number;
  nativeHeight: number;
  scale: number;
  animated: boolean;
  pixelated: boolean;
  thumb?: string;
  poster?: string;
  webm?: string;
  video?: boolean;
  frames?: number;
  fps?: number;
  bg?: string;
  /** Average colour of each image edge (scripts/edge-colors.mjs). */
  edge?: { t: string; b: string; l: string; r: string };
  bytes: number;
};

const media = manifest as Record<string, MediaEntry>;

/** Pieces that were exported bigger than they were drawn go back to one pixel per pixel (scripts/build-native.py). */
for (const entry of Object.values(media)) {
  const own = (native as unknown as Record<string, { src: string; size: [number, number] }>)[entry.src];
  if (!own) continue;
  const [width, height] = own.size;
  Object.assign(entry, { src: own.src, width, height, nativeWidth: width, nativeHeight: height, scale: 1, pixelated: true, thumb: undefined });
}

export function getMedia(source: string): MediaEntry {
  const entry = media[source];
  if (!entry) throw new Error(`Missing media for "${source}". Run: npm run media`);
  return entry;
}
