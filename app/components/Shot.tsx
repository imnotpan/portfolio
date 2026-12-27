"use client";

import { useEffect, useRef } from "react";
import { drawFigure, ENTER, LOOPS, missing, MOVES, PACE, type Hero } from "../lib/stage";
import { loadImage } from "../lib/sprites";
import { World, type WorldId } from "../lib/world";

type ShotProps = {
  hero: Hero;
  /** What it does, one after the other, for as long as somebody looks. */
  moves: string[];
  world: WorldId;
  /** Said to whoever cannot see it. */
  label: string;
  /** The least pixels of the drawing that have to fit from side to side and from top to bottom. */
  need: [number, number];
  /** How far along the world it is, in pixels: two tiles of the same world don't show the same corner. */
  along?: number;
};

/** Milliseconds that somebody stays down before coming back. */
const DOWN = 1100;

/** One character in one of the worlds, doing one thing over and over, as on the home but in a tile of a wall. */
export function Shot({ hero, moves, world: place, label, need: [wide, high], along = 0 }: ShotProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const box = view.parentElement!;
    const ctx = view.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { frames, anims } = MOVES[hero];
    const calm = anims.idle ? "idle" : Object.keys(anims)[0];
    // A blow is seen once and they rest before the next one. What goes round needs no rest.
    const script = moves.length > 1 || LOOPS.has(moves[0]) ? moves : [calm, moves[0]];
    // The whole of it stays in the middle of the tile, also when a weapon goes much further to one side.
    const used = moves.flatMap((move) => anims[move].map(([frame]) => frames[frame]));
    const aside = Math.round((Math.min(...used.map((f) => f[4])) + Math.max(...used.map((f) => f[4] + f[2]))) / 2);

    let sheet: HTMLImageElement | null = null;
    let world: World | null = null;
    let [turn, step, left, laps] = [0, 0, 0, 1];
    let [body, down, pace] = [1, 0, 0];
    let [frame, last] = [0, 0];
    let seen = false;
    let gone = false;

    const start = (at: number) => {
      turn = at % script.length;
      step = 0;
      const steps = anims[script[turn]];
      left = steps[0][1];
      const total = steps.reduce((sum, [, ms]) => sum + ms, 0);
      laps = LOOPS.has(script[turn]) ? Math.max(1, Math.round((script[turn] === "idle" ? 1100 : 2300) / total)) : 1;
    };
    const paint = () => {
      if (!world || !sheet || !view.width) return;
      const over = Math.round(view.height * 0.8);
      world.behind(ctx, view.width, view.height, over);
      drawFigure(ctx, { id: hero, sheet, idle: calm, anim: script[turn], step }, Math.round(view.width / 2) - aside, over, missing(body), world.time);
      world.before(ctx, view.width, view.height, over);
    };
    const measure = () => {
      const zoom = Math.max(2, Math.floor(Math.min(box.clientWidth / wide, box.clientHeight / high)));
      Object.assign(view, { width: Math.ceil(box.clientWidth / zoom), height: Math.ceil(box.clientHeight / zoom) });
      Object.assign(view.style, { width: `${view.width * zoom}px`, height: `${view.height * zoom}px` });
      paint();
    };
    const advance = (dt: number) => {
      if (down > 0) {
        down -= dt;
        if (down <= 0) {
          body = 0;
          start(turn + 1);
        }
        return;
      }
      body = Math.min(1, body + dt / ENTER);
      if (body < 0.8) return;
      left -= dt;
      while (left <= 0) {
        const steps = anims[script[turn]];
        if (step + 1 >= steps.length && --laps <= 0) {
          if (script[turn] === "die") down = DOWN;
          else start(turn + 1);
          return;
        }
        step = (step + 1) % steps.length;
        left += steps[step][1];
      }
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!seen || document.hidden || now - last < 30) return;
      const dt = Math.min(90, now - last);
      last = now;
      if (!world) return;
      advance(dt);
      pace += ((body < 0.8 ? 0 : PACE[script[turn]] ?? 0) - pace) * (1 - Math.exp(-dt / 110));
      world.time += dt;
      world.run += (pace * dt) / 1000;
      paint();
    };

    const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { rootMargin: "80px" });
    const size = new ResizeObserver(measure);
    Promise.all([loadImage(`/media/cards/${hero}-moves.webp`), World.load(place)])
      .then(([figure, scenery]) => {
        if (gone) return;
        [sheet, world] = [figure, scenery];
        world.held = true;
        world.run = along;
        start(0);
        if (still) {
          // The moment that tells the most: the one where it reaches the furthest.
          turn = script.length - 1;
          const steps = anims[script[turn]];
          step = steps.reduce((best, [at], n) => (frames[at][2] > frames[steps[best][0]][2] ? n : best), 0);
        }
        size.observe(box);
        watch.observe(box);
        measure();
        if (!still) frame = requestAnimationFrame(loop);
      })
      .catch(() => {});
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
    };
  }, [hero, moves, place, wide, high, along]);

  return <canvas ref={canvas} role="img" aria-label={label} />;
}
