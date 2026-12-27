import type { WorldId } from "./world";

/** The world that is on at the top of the page: the rest of the page has it behind too. */
let now: WorldId = "dome";
const ears = new Set<(id: WorldId) => void>();

export const channel = {
  get now() {
    return now;
  },
  set(id: WorldId) {
    if (id === now) return;
    now = id;
    for (const ear of ears) ear(id);
  },
  listen(ear: (id: WorldId) => void) {
    ears.add(ear);
    return () => void ears.delete(ear);
  },
  /** The picture behind the page, so that the portal can drag it, and the size of its pixels. */
  picture: null as { ctx: CanvasRenderingContext2D; pixel: number } | null,
};
