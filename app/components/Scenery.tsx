"use client";

import { useEffect, useRef } from "react";
import { World, type WorldId } from "../lib/world";

/** Milliseconds for all the layers to go up, and how late the nearest one starts compared with what each one takes. */
const [RISE, LATE] = [2000, 1.8];
const land = (t: number) => 1 + 1.6 * (t - 1) ** 3 + 0.6 * (t - 1) ** 2;

/** One of the worlds from side to side of the window. Its layers go up one by one, and then follow the scroll and the mouse. */
export function Scenery({ world: place, label }: { world: WorldId; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const box = view.parentElement!;
    const ctx = view.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let world: World | null = null;
    let up = still ? 1 : 0;
    let [near, open, gone] = [false, false, false];
    let [frame, last, mouse, lean] = [0, 0, 0, 0];
    let from = window.scrollY;

    const paint = () => {
      if (!world || !view.width) return;
      const { width: w, height: h } = view;
      const over = Math.round(h * 0.8);
      ctx.clearRect(0, 0, w, h);
      const climb =
        up < 1
          ? (layer: number, of: number) => Math.round((1 - land(Math.min(1, Math.max(0, up * (1 + LATE) - (layer / (of - 1)) * LATE)))) * h)
          : undefined;
      world.behind(ctx, w, h, over, climb);
      world.before(ctx, w, h, over, climb);
    };
    const measure = () => {
      const zoom = Math.max(2, Math.round(box.clientHeight / 180));
      Object.assign(view, { width: Math.ceil(box.clientWidth / zoom), height: Math.ceil(box.clientHeight / zoom) });
      Object.assign(view.style, { width: `${view.width * zoom}px`, height: `${view.height * zoom}px` });
      paint();
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!near || document.hidden || now - last < 24) return;
      const past = now - last;
      const dt = Math.min(90, past);
      last = now;
      if (!world) return;
      // On a slow computer the layers take the same time, in fewer steps.
      if (open) up = Math.min(1, up + Math.min(400, past) / RISE);
      lean += (mouse - lean) * (1 - Math.exp(-dt / 220));
      world.lean = lean;
      world.time += dt;
      world.run += (window.scrollY - from) * 0.12 + (dt / 1000) * 14;
      from = window.scrollY;
      paint();
    };
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = (event.clientX / window.innerWidth - 0.5) * 2;
    };

    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (entry.intersectionRatio > 0.12) open = true;
        from = window.scrollY;
      },
      { threshold: [0, 0.15] },
    );
    const size = new ResizeObserver(measure);
    World.load(place)
      .then((scenery) => {
        if (gone) return;
        world = scenery;
        size.observe(box);
        watch.observe(box);
        measure();
        if (still) return;
        window.addEventListener("pointermove", onMouse, { passive: true });
        frame = requestAnimationFrame(loop);
      })
      .catch(() => {});
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
      window.removeEventListener("pointermove", onMouse);
    };
  }, [place]);

  return <canvas ref={canvas} role="img" aria-label={label} />;
}
