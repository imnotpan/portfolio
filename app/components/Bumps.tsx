"use client";

import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";

/** One piece per screen, and each one turns into the next (home.css says how). Gives them the whole zoom that covers the
    window, tells each one how far it has come and gone, and stops what nobody can see. */
export function Bumps({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const host = list.current!;
    const pieces = [...host.children] as HTMLElement[];
    // The first one covers the character at the top.
    const show = host.closest<HTMLElement>(".show")!;
    const works = host.closest("section")!;
    let frame = 0;
    const measure = () => {
      const { clientWidth, clientHeight } = pieces[0].firstElementChild!;
      host.style.setProperty("--zoom", String(Math.max(1, Math.ceil(Math.max(clientWidth / 240, clientHeight / 135) - 0.02))));
      ask();
    };
    const share = (value: number) => Math.min(1, Math.max(0, value));
    const place = () => {
      frame = 0;
      // Looked up each time: while the site is being edited it is made again.
      const room = show.querySelector<HTMLElement>(".room")!;
      const tall = pieces[0].firstElementChild!.clientHeight;
      // Screens that have gone by since each one started.
      const screens = pieces.map((piece) => -piece.getBoundingClientRect().top / tall);
      const come = screens.map(share);
      const out = share(screens[screens.length - 1] - 1);
      const over = share(1 - works.getBoundingClientRect().top / room.clientHeight);
      show.style.setProperty("--gone", over.toFixed(4));
      room.toggleAttribute("data-covered", over === 1);
      // For the title of the section, which stands on the first one.
      works.style.setProperty("--come", come[0].toFixed(4));
      works.style.setProperty("--go", come[1].toFixed(4));
      pieces.forEach((piece, n) => {
        const last = n === pieces.length - 1;
        const [here, gone, left] = [come[n], last ? 0 : come[n + 1], last ? out : 0];
        piece.style.setProperty("--in", here.toFixed(4));
        piece.style.setProperty("--gone", gone.toFixed(4));
        piece.style.setProperty("--out", left.toFixed(4));
        // The front is only there while something moves: at rest there is nothing to work out.
        if (left > 0) piece.dataset.moving = "out";
        else if (here < 1) piece.dataset.moving = "in";
        else delete piece.dataset.moving;
        piece.toggleAttribute("data-covered", gone === 1 || left === 1 || here === 0);
        piece.toggleAttribute("data-early", here < 0.5);
      });
    };
    const ask = () => (frame ||= requestAnimationFrame(place));
    const size = new ResizeObserver(measure);
    size.observe(pieces[0].firstElementChild!);
    addEventListener("scroll", ask, { passive: true });
    ask();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      removeEventListener("scroll", ask);
    };
  }, []);

  /** With the keyboard, to the place where the piece is whole: its words stand on it and are not seen anywhere else. */
  const bring = ({ target }: FocusEvent<HTMLElement>) => {
    const words = target.closest<HTMLElement>(".bump-text");
    if (!words || !target.matches(":focus-visible") || getComputedStyle(words).position !== "sticky") return;
    requestAnimationFrame(() => scrollTo({ top: scrollY + words.parentElement!.getBoundingClientRect().top + words.clientHeight }));
  };

  return <ul className="bumps" ref={list} onFocus={bring}>{children}</ul>;
}
