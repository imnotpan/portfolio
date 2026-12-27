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
          if (++tries < 3) setTimeout(() => (image.src = `${src}?r=${tries}`), 700 * tries);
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
