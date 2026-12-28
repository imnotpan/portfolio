"use client";

import { useEffect, useRef } from "react";
import { World, type WorldId } from "../lib/world";

/**
 * One of the worlds, still behind the page while the page goes by, but alive: it follows the mouse and walks a little
 * with the scroll. Each page asks for its own.
 */
export function Backdrop({ world: id }: { world: WorldId }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let world: World | null = null;
    let frame = 0;
    let last = 0;
    let mouse = 0;
    let lean = 0;
    let gone = false;
    let from = window.scrollY;

    const measure = () => {
      const [width, height] = [view.parentElement!.clientWidth, view.parentElement!.clientHeight];
      const unit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--w")) || 3;
      const pixel = Math.max(unit, Math.ceil(height / 230));
      Object.assign(view, { width: Math.ceil(width / pixel), height: Math.ceil(height / pixel) });
      Object.assign(view.style, { width: `${view.width * pixel}px`, height: `${view.height * pixel}px` });
      paint();
    };
    const paint = () => {
      if (!world || !view.width) return;
      const over = Math.round(view.height * 0.8);
      world.behind(ctx, view.width, view.height, over);
      world.before(ctx, view.width, view.height, over);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || now - last < 30) return;
      const dt = Math.min(90, now - last);
      last = now;
      if (!world) return;
      lean += (mouse - lean) * (1 - Math.exp(-dt / 220));
      world.lean = lean;
      world.time += dt;
      world.run += (window.scrollY - from) * 0.05 + (dt / 1000) * 5;
      from = window.scrollY;
      paint();
    };
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = event.clientX / window.innerWidth - 0.5;
    };

    const size = new ResizeObserver(measure);
    size.observe(view.parentElement!);
    void World.load(id).then((loaded) => {
      if (gone) return;
      world = loaded;
      paint();
    }, () => {});
    if (!still) {
      window.addEventListener("pointermove", onMouse, { passive: true });
      frame = requestAnimationFrame(loop);
    }
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("pointermove", onMouse);
    };
  }, [id]);

  return (
    <div className="wall wall-dim" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
