"use client";

import { useEffect, useRef } from "react";
import { World } from "../lib/world";

/** What there is between the works: the Nova bay, seen as it goes by from a boat. */
export function Horizon({ moon = false }: { moon?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const host = view.parentElement!;
    const ctx = view.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let world: World | null = null;
    let frame = 0;
    let last = 0;
    let near = false;
    let mouse = 0;
    let gone = false;

    const paint = () => {
      if (!world || !view.width) return;
      const { width: w, height: h } = view;
      const sea = h - Math.round(h * 0.3);
      world.view(ctx, w, h, [
        { strip: 0, y: sea - 126 },
        // The moon is at 330 of its strip: always to the right, away from the title.
        ...(moon ? [{ strip: 1, y: sea - 38, x: Math.round(w * 0.72) - 330 }] : []),
        { strip: 2, y: sea - 108 },
        { strip: 5, y: sea - 62 },
        { strip: 7, y: sea - 48 },
        { strip: 6, y: sea },
      ]);
    };
    const measure = () => {
      const pixel = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--w")) || 3;
      Object.assign(view, { width: Math.ceil(host.clientWidth / pixel), height: Math.ceil(host.clientHeight / pixel) });
      Object.assign(view.style, { width: `${view.width * pixel}px`, height: `${view.height * pixel}px` });
      paint();
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!near || document.hidden || !world || now - last < 30) return;
      const dt = Math.min(90, now - last);
      last = now;
      world.time += dt;
      world.run += (dt / 1000) * 2.5;
      world.lean += (mouse - world.lean) * (1 - Math.exp(-dt / 260));
      paint();
    };
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = event.clientX / window.innerWidth - 0.5;
    };

    const size = new ResizeObserver(measure);
    const watch = new IntersectionObserver(([entry]) => (near = entry.isIntersecting), { rootMargin: "100px" });
    void World.load("nova").then((nova) => {
      if (gone) return;
      world = nova;
      // Not the same islands in both places.
      world.run = moon ? 0 : 300;
      size.observe(host);
      if (still) return;
      watch.observe(host);
      window.addEventListener("pointermove", onMouse, { passive: true });
      frame = requestAnimationFrame(loop);
    }, () => {});
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", onMouse);
    };
  }, [moon]);

  return <canvas className="horizon" ref={canvas} aria-hidden="true" />;
}
