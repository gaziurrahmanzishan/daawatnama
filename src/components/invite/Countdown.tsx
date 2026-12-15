"use client";

import { useEffect, useState } from "react";
import type { Design } from "@/designs/registry";
import { eventStart, num, t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function Countdown({ date, time, lang, design }: { date: string; time: string; lang: Lang; design: Design }) {
  const target = eventStart(date, time).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - (now ?? target));
  const parts = [
    { v: Math.floor(diff / 86400000), l: UI.days },
    { v: Math.floor(diff / 3600000) % 24, l: UI.hours },
    { v: Math.floor(diff / 60000) % 60, l: UI.minutes },
    { v: Math.floor(diff / 1000) % 60, l: UI.seconds },
  ];
  const c = design.colors;
  const drape = design.layers?.drape;
  return (
    <div className={`text-center ${drape ? "relative overflow-hidden rounded-3xl px-4 py-8" : ""}`}>
      {drape && <>
        <img src={drape} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${c.bg}66, ${c.bg}22 50%, ${c.bg}66)` }} />
      </>}
      <div className="relative">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: c.muted }}>{t(UI.countdown, lang)}</p>
      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4">
        {parts.map((p, i) => (
          <div key={i} className="rounded-2xl border py-4" style={{ borderColor: c.line, background: drape ? `${c.surface}e6` : c.surface, backdropFilter: drape ? "blur(2px)" : undefined }}>
            <div className="text-3xl tabular-nums sm:text-4xl" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>
              {now === null ? "–" : num(String(p.v).padStart(2, "0"), lang)}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wider" style={{ color: c.muted }}>{t(p.l, lang)}</div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
