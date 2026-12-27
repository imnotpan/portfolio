"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type VideoLinkProps = {
  /** YouTube id, or silent videos of the site itself: with more than one, the player lets you choose. An address that ends
   * in #id opens the page with that one on. */
  youtube?: string;
  /** The same video as on YouTube in a better copy, with its sound. */
  film?: string;
  files?: { id: string; label: string; src: string; poster: string }[];
  title: string;
  closeLabel: string;
  className?: string;
  children: ReactNode;
};

/** A plain link to the video that opens it on the page when JavaScript is available. */
export function VideoLink({ youtube, film, files = [], title, closeLabel, className, children }: VideoLinkProps) {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const file = files[on];
  const href = youtube ? `https://www.youtube.com/watch?v=${youtube}` : files[0].src;
  const ids = files.map((one) => one.id).join(" ");

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  useEffect(() => {
    if (!ids) return;
    const look = () => {
      const asked = ids.split(" ").indexOf(location.hash.slice(1));
      if (asked < 0) return;
      setOn(asked);
      setOpen(true);
    };
    look();
    addEventListener("hashchange", look);
    return () => removeEventListener("hashchange", look);
  }, [ids]);

  return (
    <>
      <a
        className={className}
        href={href}
        target={youtube ? "_blank" : undefined}
        rel={youtube ? "noopener" : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>
      {open ? (
        <dialog
          ref={dialog}
          className="player"
          aria-label={title}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === dialog.current) dialog.current?.close();
          }}
        >
          <div className="player-frame">
            <div className="player-bar">
              {files.length > 1 ? (
                <div className="player-choice" role="group" aria-label={title}>
                  {files.map((one, index) => (
                    <button key={one.id} type="button" aria-pressed={index === on} onClick={() => setOn(index)}>
                      {one.label}
                    </button>
                  ))}
                </div>
              ) : (
                <span>{title}</span>
              )}
              <button type="button" className="player-close" onClick={() => dialog.current?.close()}>
                {closeLabel}
              </button>
            </div>
            {film ? (
              <video src={film} controls autoPlay playsInline />
            ) : youtube ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <video key={file.id} src={file.src} poster={file.poster} controls autoPlay muted playsInline loop />
            )}
          </div>
        </dialog>
      ) : null}
    </>
  );
}
