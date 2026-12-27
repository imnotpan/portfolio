"use client";

import { useEffect, useRef } from "react";

const MANY = 4;
/** How far the mouse goes between two of them. */
const APART = 46;
const TONES = ["#ffffff", "#ff4fa8", "#d7ff3a", "#5fecff"];

/** A couple of pixels that fall from the pointer when it moves. Only with a mouse. */
export function Sparks() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ok = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const bits = [...host.current!.children] as HTMLElement[];
    let from: [number, number] | null = null;
    let turn = 0;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !ok.matches) return;
      const [x, y] = [event.clientX, event.clientY];
      if (from && Math.hypot(x - from[0], y - from[1]) < APART) return;
      const first = !from;
      from = [x, y];
      if (first) return;
      const side = turn % 2 ? 9 : -7;
      bits[turn++ % MANY].animate(
        [
          { transform: `translate(${x + 4}px, ${y + 14}px)`, opacity: 1 },
          { transform: `translate(${x + 4 + side}px, ${y + 22}px)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${x + 4 + side * 1.4}px, ${y + 46}px)`, opacity: 0 },
        ],
        { duration: 520, easing: "steps(9)" },
      );
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="sparks" ref={host} aria-hidden="true">
      {TONES.map((tone) => <i key={tone} style={{ background: tone }} />)}
    </div>
  );
}
