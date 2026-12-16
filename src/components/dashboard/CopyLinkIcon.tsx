"use client";

import { useState } from "react";

/** One-tap copy of an invitation link, shown beside the Live badge. Works inside a card link without opening it. */
export default function CopyLinkIcon({ path, bn }: { path: string; bn: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const link = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const el = document.createElement("textarea");
      el.value = link;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  const label = copied ? (bn ? "কপি হয়েছে" : "Copied") : bn ? "লিংক কপি করুন" : "Copy link";
  return (
    <button type="button" onClick={copy} title={label} aria-label={label}
      className={`relative inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition ${copied ? "bg-leaf text-white" : "bg-ink/5 text-ink hover:bg-ink/10"}`}>
      {copied ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>
      )}
      <span>{copied ? (bn ? "কপি হয়েছে" : "Copied") : bn ? "কপি" : "Copy"}</span>
    </button>
  );
}
