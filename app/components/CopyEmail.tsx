"use client";

import { useState } from "react";
import { contactEmail } from "../lib/site";

export function CopyEmail({ label, copiedLabel, className = "button button-ghost" }: { label: string; copiedLabel: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(contactEmail);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          window.location.href = `mailto:${contactEmail}`;
        }
      }}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
