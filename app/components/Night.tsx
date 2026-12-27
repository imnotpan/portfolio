"use client";

import { useEffect, useRef } from "react";
import { World } from "../lib/world";

/** Rows of the drawing: it always covers the height of its section, so nothing hangs in the air. */
const TALL = 135;

/** The street at night that closes the page: every layer of the drawing moves by its distance. */
export function Night() {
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
      world.behind(ctx, view.width, view.height, view.height);
      world.before(ctx, view.width, view.height, view.height);
    };
    const measure = () => {
      const pixel = Math.max(1, Math.ceil(host.clientHeight / TALL));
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
      // It goes by slowly, there and back, and comes into place as it enters the window.
      const box = host.getBoundingClientRect();
      const goal = mouse + Math.sin(world.time / 9000) * 0.5 - (box.top / window.innerHeight) * 1.4;
      world.lean += (goal - world.lean) * (1 - Math.exp(-dt / 260));
      paint();
    };
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = event.clientX / window.innerWidth - 0.5;
    };

    const size = new ResizeObserver(measure);
    const watch = new IntersectionObserver(([entry]) => (near = entry.isIntersecting), { rootMargin: "100px" });
    void World.load("city").then((city) => {
      if (gone) return;
      world = city;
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
  }, []);

  return <canvas ref={canvas} aria-hidden="true" />;
}
