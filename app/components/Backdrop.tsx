"use client";

import { useEffect, useRef } from "react";
import { channel } from "../lib/channel";
import { snow, World, type WorldId } from "../lib/world";

/**
 * One of the worlds, still behind the page while the page goes by, but alive: it follows the mouse and walks a little
 * with the scroll. On the home it is the world that is on at the top; other pages ask for theirs.
 */
export function Backdrop({ world: fixed, under }: { world?: WorldId; under?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const ctx = view.getContext("2d", { willReadFrequently: !fixed })!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // It only works while one of the sections without a picture of its own is on the screen.
    const open = under ? [...document.querySelectorAll(under)] : [];
    const seen = new Set<Element>();
    let world: World | null = null;
    let frame = 0;
    let last = 0;
    let mouse = 0;
    let lean = 0;
    let noise = 0;
    let gone = false;
    let from = window.scrollY;
    let turn = 0;

    const tune = async (id: WorldId) => {
      const mine = ++turn;
      const next = await World.load(id);
      if (gone || mine !== turn) return;
      noise = world && !still && (!open.length || seen.size) ? 0.5 : 0;
      world = next;
      paint();
    };
    const measure = () => {
      const [width, height] = [view.parentElement!.clientWidth, view.parentElement!.clientHeight];
      const unit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--w")) || 3;
      const pixel = Math.max(unit, Math.ceil(height / 230));
      Object.assign(view, { width: Math.ceil(width / pixel), height: Math.ceil(height / pixel) });
      Object.assign(view.style, { width: `${view.width * pixel}px`, height: `${view.height * pixel}px` });
      if (!fixed) channel.picture = { ctx, pixel };
      paint();
    };
    const paint = () => {
      if (!world || !view.width) return;
      const over = Math.round(view.height * 0.8);
      world.behind(ctx, view.width, view.height, over);
      world.before(ctx, view.width, view.height, over);
      if (noise > 0) snow(ctx, view.width, view.height, world.time, noise);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.hidden || now - last < 30 || (open.length && !seen.size)) return;
      const dt = Math.min(90, now - last);
      last = now;
      if (!world) return;
      lean += (mouse - lean) * (1 - Math.exp(-dt / 220));
      noise = Math.max(0, noise - dt / 300);
      world.lean = lean;
      world.time += dt;
      world.run += (window.scrollY - from) * 0.05 + (dt / 1000) * 5;
      from = window.scrollY;
      paint();
    };
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = event.clientX / window.innerWidth - 0.5;
    };

    const watch = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) seen.add(target);
        else seen.delete(target);
      }
      from = window.scrollY;
    });
    open.forEach((one) => watch.observe(one));
    const size = new ResizeObserver(measure);
    size.observe(view.parentElement!);
    const hush = fixed ? () => {} : channel.listen((id) => void tune(id));
    void tune(fixed ?? channel.now).catch(() => {});
    if (!still) {
      window.addEventListener("pointermove", onMouse, { passive: true });
      frame = requestAnimationFrame(loop);
    }
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
      hush();
      window.removeEventListener("pointermove", onMouse);
      if (!fixed) channel.picture = null;
    };
  }, [fixed, under]);

  return (
    <div className={fixed ? "wall wall-dim" : "wall"} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
