const images = new Map<string, Promise<HTMLImageElement>>();

/** Loads once, and tries again before giving up. */
export function loadImage(src: string) {
  if (!images.has(src)) {
    images.set(
      src,
      new Promise((resolve, reject) => {
        let tries = 0;
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => {
          if (++tries < 3) setTimeout(() => (image.src = `${src}${src.includes("?") ? "&" : "?"}r=${tries}`), 700 * tries);
          else {
            images.delete(src);
            reject(new Error(src));
          }
        };
        image.src = src;
      }),
    );
  }
  return images.get(src)!;
}

/**
 * Goes at the end of the address of a sheet: it changes when the places of its drawings do. Browsers keep the pictures for a
 * day, and an old sheet read with new places comes out in pieces.
 */
export function stamp(places: unknown) {
  let hash = 5381;
  for (const letter of JSON.stringify(places)) hash = ((hash * 33) ^ letter.charCodeAt(0)) >>> 0;
  return `?v=${hash.toString(36)}`;
}
