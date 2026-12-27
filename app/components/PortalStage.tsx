"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { channel } from "../lib/channel";
import { Portal } from "../lib/portal";

/** Layers of the city on adscadia.com, from the sky to the smoke, and how much each one moves. */
const CITY = [0, 1, 3, 4, 5, 6, 7, 8].map((n, i) => ({ n, depth: i / 7 }));

const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** The hole in the world behind the page that the scroll opens until Adscadia fills the screen. While inside, the whole page changes clothes. */
export function PortalStage({ say, children }: { say: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = track.current!;
    const view = canvas.current!;
    const section = host.closest("section")!;
    const pieces = [...section.querySelectorAll(".studio > *")];
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portal = new Portal(view);
    let pixel = 0;
    let frame = 0;
    let last = 0;
    let near = false;
    let radius = 0;
    let mouse = 0;
    let lean = 0;
    const layers = [...host.querySelectorAll<HTMLElement>("[data-depth]")];

    const progress = () => {
      const box = host.getBoundingClientRect();
      return Math.max(-1, -box.top / Math.max(1, box.height - window.innerHeight));
    };
    const world = () => {
      // The solid bar stays until the last button of the studio has gone past it.
      const inside = (still ? section.getBoundingClientRect().top < 60 : progress() > 0.52) && pieces.some((piece) => piece.getBoundingClientRect().bottom > 48);
      if (inside) root.dataset.world = "adscadia";
      else delete root.dataset.world;
    };
    const measure = () => {
      pixel = channel.picture?.pixel ?? 0;
      if (pixel) portal.resize(view.parentElement!.clientWidth, view.parentElement!.clientHeight, pixel);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!near || document.hidden || now - last < 32) return;
      const dt = Math.min(90, now - last);
      last = now;
      const p = progress();
      host.dataset.beat = p < 0 ? "shut" : p < 0.42 ? "hole" : p < 0.62 ? "through" : "in";
      lean += (mouse - lean) * 0.08;
      const rise = 1 - ease((p - 0.1) / 0.75);
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth);
        layer.style.translate = `${Math.round(lean * depth * -26)}px ${Math.round(rise * (40 + depth * 260))}px`;
      }
      const behind = channel.picture;
      if (!behind) return;
      if (behind.pixel !== pixel) measure();
      const small = Math.min(view.width, view.height) * 0.27;
      const goal = p < 0 ? 0 : ease(p / 0.14) * small + ease((p - 0.24) / 0.44) * (portal.whole - small);
      radius += (goal - radius) * (1 - Math.exp(-dt / 70));
      const open = radius >= portal.whole - 1;
      view.style.visibility = open || (p < 0 && radius < 0.5) ? "hidden" : "visible";
      if (!open && (p >= 0 || radius >= 0.5)) portal.draw(radius < 0.5 ? 0 : radius, now / 1000, behind.ctx);
    };

    const watch = new IntersectionObserver(([entry]) => (near = entry.isIntersecting));
    const size = new ResizeObserver(measure);
    const onMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = event.clientX / window.innerWidth - 0.5;
    };
    window.addEventListener("scroll", world, { passive: true });
    world();
    if (!still) {
      measure();
      size.observe(host);
      window.addEventListener("pointermove", onMouse, { passive: true });
      watch.observe(host);
      frame = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", world);
      window.removeEventListener("pointermove", onMouse);
      delete root.dataset.world;
    };
  }, []);

  return (
    <div className="portal-track" ref={track} data-beat="shut">
      <div className="portal-stage">
        <div className="city" aria-hidden="true">
          {CITY.map(({ n, depth }) => (
            <i key={n} data-depth={depth} style={{ backgroundImage: `url("/media/adscadia/city-${n}.webp")` }} />
          ))}
        </div>
        <canvas ref={canvas} className="portal-hole" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="portal-mark" src="/media/adscadia/mark.webp" alt="" width={61} height={70} />
        <p className="portal-say" aria-hidden="true">{say}</p>
        {children}
      </div>
    </div>
  );
}
