"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import data from "../data/stage.json";
import type { Deck } from "../lib/deck";
import type { HomeCopy } from "../lib/homeCopy";
import type { Cast, Hero, Scene } from "../lib/stage";
import type { WorldId } from "../lib/world";
import { channel } from "../lib/channel";

const IDS = data.order as Hero[];
/** The look of a television with a tube over the first screen. To take it off, write false here: nothing else depends on it. */
const CRT = true;
/** In the order of their columns on places.webp. */
const WORLDS: WorldId[] = ["dome", "castle", "nova", "western", "field", "pagoda", "forest"];

/**
 * The first thing people see: a character in the middle of one of Kevin's worlds. At the bottom there is a console, and each
 * character is a cartridge on the table around it. Everything can be changed: who is on, what they do, and where.
 * Without scripts there is a still picture and a plain shelf.
 */
export function Room({ deck, children }: { deck: HomeCopy["deck"]; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const table = useRef<HTMLCanvasElement>(null);
  const stage = useRef<{ scene: Scene; deck: Deck; pick: (id: Hero) => void } | null>(null);
  const [cast, setCast] = useState<Cast>(null);
  const [name, setName] = useState<Hero>("gunner");
  const [world, setWorld] = useState<WorldId>("dome");

  useEffect(() => {
    const host = section.current!;
    const [view, desk] = [picture.current!, table.current!];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let clean = () => {};

    void Promise.all([import("../lib/stage"), import("../lib/deck")])
      .then(async ([{ Scene: Picture }, { Deck: Table }]) => {
        let byHand = false;
        const tuned = (id: WorldId) => {
          setWorld(id);
          channel.set(id);
        };
        const scene: Scene = new Picture(view, setCast, tuned, () => carts.step(1), still);
        const carts: Deck = new Table(
          desk,
          (id) => {
            setName(id);
            void scene.show(id, byHand);
            byHand = false;
          },
          () => scene.clear(),
          still,
        );
        await carts.load();
        if (gone) return;
        const pick = (id: Hero) => {
          byHand = true;
          if (carts.selected === id) scene.another();
          else carts.choose(id);
        };
        stage.current = { scene, deck: carts, pick };

        let unit = 3;
        let seen = true;
        let frame = 0;
        let last = performance.now();
        let owed = 0;
        let grip: { x: number; from: number; moved: boolean } | null = null;

        const measure = () => {
          const style = getComputedStyle(host);
          const [width, height] = [host.clientWidth, host.clientHeight];
          unit = parseFloat(style.getPropertyValue("--w")) || 3;
          scene.middle = parseFloat(style.getPropertyValue("--middle")) || 0.5;
          scene.rise = Math.max(parseFloat(style.getPropertyValue("--rise")) * unit, parseFloat(style.getPropertyValue("--floor")) * height);
          scene.view = parseFloat(style.getPropertyValue("--view")) || 140;
          carts.resize(width, unit, scene.middle);
          scene.resize(width, height);
        };
        const at = (event: MouseEvent, canvas: HTMLCanvasElement): [number, number] => {
          const box = canvas.getBoundingClientRect();
          return [(event.clientX - box.left) / unit, (event.clientY - box.top) / unit];
        };
        const hover = (id?: Hero) => {
          for (const cart of carts.carts) cart.hover = cart.id === id;
        };
        const onMouse = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          scene.lean = carts.lean = event.clientX / window.innerWidth - 0.5;
          host.style.setProperty("--lean", String(Math.round(scene.lean * 4)));
        };
        const onMove = (event: PointerEvent) => {
          if (grip) {
            const far = event.clientX - grip.from;
            if (Math.abs(far) > 6) grip.moved = true;
            if (grip.moved) carts.drag((event.clientX - grip.x) / unit);
            grip.x = event.clientX;
            return;
          }
          if (event.pointerType !== "mouse") return;
          const found = carts.pick(...at(event, desk));
          hover(found?.id);
        };
        const onDown = (event: PointerEvent) => {
          if (event.button) return;
          grip = { x: event.clientX, from: event.clientX, moved: false };
          desk.setPointerCapture(event.pointerId);
        };
        const onUp = (event: PointerEvent) => {
          if (!grip) return;
          const { moved } = grip;
          grip = null;
          if (moved) {
            byHand = true;
            return carts.drop();
          }
          const found = carts.pick(...at(event, desk));
          if (found) pick(found.id);
          else if (event.type === "pointerup") onTap(event);
        };
        const onLeave = () => hover();
        const onTap = (event: MouseEvent) => {
          const box = host.getBoundingClientRect();
          if (scene.touches(event.clientX - box.left, event.clientY - box.top)) scene.another();
        };

        const loop = (now: number) => {
          frame = requestAnimationFrame(loop);
          const dt = Math.min(90, now - last);
          last = now;
          // Under the works it is still there, but nobody sees it.
          if (!seen || document.hidden || window.scrollY >= host.clientHeight) return;
          owed += dt;
          if (owed < 15) return;
          carts.tick(owed);
          scene.tick(owed);
          scene.draw();
          carts.draw();
          owed = 0;
          if (!("live" in host.dataset) && scene.world) host.dataset.live = "";
        };

        const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
        const size = new ResizeObserver(measure);
        size.observe(host);
        watch.observe(host);
        window.addEventListener("pointermove", onMouse, { passive: true });
        view.addEventListener("click", onTap);
        desk.addEventListener("pointerdown", onDown);
        desk.addEventListener("pointermove", onMove);
        desk.addEventListener("pointerup", onUp);
        desk.addEventListener("pointercancel", onUp);
        desk.addEventListener("pointerleave", onLeave);
        measure();
        carts.choose(IDS[0]);
        frame = requestAnimationFrame(loop);
        clean = () => {
          cancelAnimationFrame(frame);
          size.disconnect();
          watch.disconnect();
          window.removeEventListener("pointermove", onMouse);
          view.removeEventListener("click", onTap);
          desk.removeEventListener("pointerdown", onDown);
          desk.removeEventListener("pointermove", onMove);
          desk.removeEventListener("pointerup", onUp);
          desk.removeEventListener("pointercancel", onUp);
          desk.removeEventListener("pointerleave", onLeave);
          stage.current = null;
        };
      })
      .catch((error) => console.warn("The stage did not start:", error));
    return () => {
      gone = true;
      clean();
    };
  }, []);

  const touch = (id: Hero, on: boolean) => {
    const cart = stage.current?.deck.carts.find((one) => one.id === id);
    if (cart) cart.hover = on;
  };

  return (
    <section className="room" ref={section} aria-labelledby="intro-title">
      <canvas ref={picture} className="room-picture" aria-hidden="true" />
      <canvas ref={table} className="room-table" aria-hidden="true" />

      {CRT && <div className="crt" aria-hidden="true" />}

      <div className="room-title">{children}</div>

      {/* Who is on and, under the name, everything it does. */}
      <div className="room-who">
        <h2 className="sr-only">{deck.title}</h2>
        <p className="who-name">{deck.names[name]}</p>
        <ul className="who-moves" aria-label={deck.does}>
          {cast?.anims.map((anim) => (
            <li key={anim}>
              <button type="button" aria-pressed={anim === cast.anim} onClick={() => stage.current?.scene.play(anim)}>
                {deck.moves[anim as keyof typeof deck.moves]}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Where it is: a small model of each world, in three layers. */}
      <ul className="places" aria-label={deck.places}>
        {WORLDS.map((id, i) => (
          <li key={id}>
            <button type="button" aria-pressed={id === world} onClick={() => void stage.current?.scene.travel(id)}>
              <i style={{ "--x": i } as CSSProperties}><b /><b /><b /></i>
              <span><small aria-hidden="true">{deck.world} </small>{deck.worlds[id as keyof typeof deck.worlds]}</span>
            </button>
          </li>
        ))}
      </ul>

      {/* The table for the keyboard and for screen readers, and the whole shelf where there are no scripts. */}
      <ul className="shelf" aria-label={deck.title}>
        {IDS.map((id, i) => (
          <li key={id}>
            <button type="button" aria-pressed={cast?.id === id} onClick={() => stage.current?.pick(id)} onFocus={() => touch(id, true)} onBlur={() => touch(id, false)}>
              <i style={{ "--x": i % 10, "--y": Math.floor(i / 10) } as CSSProperties} />
              {deck.names[id]}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
