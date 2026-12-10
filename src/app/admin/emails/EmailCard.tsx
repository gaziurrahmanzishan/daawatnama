"use client";

import { useState } from "react";

export default function EmailCard({ name, subject, preview, copyHtml }: { name: string; subject: string; preview: string; copyHtml?: string }) {
  const [copied, setCopied] = useState("");
  const copy = async (text: string, k: string) => { await navigator.clipboard.writeText(text); setCopied(k); setTimeout(() => setCopied(""), 1500); };
  return (
    <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 p-4">
        <div>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-ink-soft">{subject}</p>
        </div>
        {copyHtml && (
          <div className="flex gap-2 text-xs">
            <button onClick={() => copy(subject, "s")} className="rounded-full border border-ink/20 px-3 py-1.5">{copied === "s" ? "✓" : "Subject কপি"}</button>
            <button onClick={() => copy(copyHtml, "h")} className="rounded-full bg-ink px-3 py-1.5 text-paper">{copied === "h" ? "✓ কপি হয়েছে" : "HTML কপি"}</button>
          </div>
        )}
      </div>
      <iframe srcDoc={preview} title={name} className="h-[640px] w-full border-0" />
    </div>
  );
}
