"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "../lib/copy";
import { contactEmail, discordUrl, discordUser, instagramChatUrl, type Locale } from "../lib/site";

/** Copies a text and says so for two seconds. */
function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const take = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // What had to be copied is written on the button.
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return [copied, take] as const;
}

/** Both texts take the same place, so the button never changes size. */
function Label({ copied, done, children }: { copied: boolean; done: string; children: ReactNode }) {
  return (
    <span className="swap">
      <span data-hidden={copied || undefined}>{children}</span>
      <span role="status">{copied ? done : ""}</span>
    </span>
  );
}

/** Opens the mail program and copies the address too: on many computers the link opens nothing. */
export function MailKey({ locale, href, className, children = contactEmail }: { locale: Locale; href: string; className: string; children?: ReactNode }) {
  const [copied, take] = useCopy(contactEmail);
  return (
    <a className={className} href={href} onClick={() => void take()}>
      <Label copied={copied} done={copy[locale].contact.mailCopied}>{children}</Label>
    </a>
  );
}

/** Its two low lines would read as one without some air. */
export function DiscordName() {
  return discordUser.split(/(_+)/).map((part, i) => (part.startsWith("_") ? <span key={i} className="low">{part}</span> : part));
}

/** Opens his profile and copies the name too: without a session, Discord shows a login page that does not say whose profile it was. */
export function DiscordKey({ locale, className }: { locale: Locale; className: string }) {
  const t = copy[locale].contact;
  const [copied, take] = useCopy(discordUser);
  return (
    <a className={`${className} discord`} href={discordUrl} target="_blank" rel="noopener noreferrer" title={t.discordHint} onClick={() => void take()}>
      <span className="discord-mark" aria-hidden="true" />
      <Label copied={copied} done={t.discordCopied}>Discord: <DiscordName /></Label>
    </a>
  );
}

export function InstagramKey({ className }: { className: string }) {
  return <a className={className} href={instagramChatUrl} target="_blank" rel="noopener noreferrer">Instagram</a>;
}
