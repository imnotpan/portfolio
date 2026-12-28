"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The featured works, side by side. Each picture gets the whole zoom that covers its place: its pixels stay square. */
export function Panels({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const size = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        const zoom = Math.ceil(Math.max(contentRect.width / 240, contentRect.height / 135) - 0.02);
        (target as HTMLElement).style.setProperty("--zoom", String(Math.max(1, zoom)));
      }
    });
    list.current!.querySelectorAll(".panel-picture").forEach((picture) => size.observe(picture));
    return () => size.disconnect();
  }, []);

  return <ul className="panels" ref={list}>{children}</ul>;
}
