"use client";

import { motion } from "motion/react";
import type { Design } from "@/designs/registry";
import type { Look } from "@/designs/looks";
import { RADIUS } from "@/designs/looks";
import { num, t } from "@/lib/i18n";
import type { Lang, StoryItem } from "@/lib/types";

/** Our story in the design's own style: tilted cards, a vertical timeline, or polaroid snapshots. */
export default function Story({ items, design, look, lang }: { items: StoryItem[]; design: Design; look: Look; lang: Lang }) {
  const c = design.colors;
  const r = RADIUS[look.radius];
  const onAccent = design.dark ? c.bg : "#fff8ee";

  if (look.story === "polaroid") {
    return (
      <div className="mt-10 grid grid-cols-1 gap-8 px-2">
        {items.map((s, k) => (
          <motion.figure key={s.id} className={`relative w-[86%] bg-white p-3 pb-6 ${k % 2 ? "ml-auto" : ""}`}
            style={{ boxShadow: `0 18px 34px -18px ${c.ink}88`, rotate: k % 2 ? 2.5 : -2.5 }}
            initial={{ opacity: 0, y: 40, rotate: k % 2 ? 8 : -8 }} whileInView={{ opacity: 1, y: 0, rotate: k % 2 ? 2.5 : -2.5 }}
            viewport={{ once: true, margin: "-40px" }} transition={{ type: "spring", stiffness: 70, damping: 14 }}>
            <span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-4deg]" style={{ background: `${c.accent2}88` }} />
            <div className="flex h-36 items-center justify-center" style={{ background: `linear-gradient(140deg, ${c.accent}22, ${c.accent2}44)` }}>
              <span className="text-5xl" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{num(s.year, lang)}</span>
            </div>
            <figcaption className="mt-3 text-center" style={{ color: "#2b2420" }}>
              <p className="text-xl" style={{ fontFamily: design.fonts.script }}>{t(s.title, lang)}</p>
              <p className="mt-1 text-sm leading-relaxed opacity-75">{t(s.text, lang)}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    );
  }

  if (look.story === "cards") {
    return (
      <ol className="relative mx-3 mt-8 space-y-7">
        {items.map((s, k) => (
          <motion.li key={s.id} className="story-card relative px-6 py-6 text-center"
            style={{ rotate: k % 2 ? 1.2 : -1.2, borderRadius: r, background: c.surface, border: `1px solid ${c.line}`, boxShadow: `0 16px 34px -26px ${c.ink}77` }}
            initial={{ opacity: 0, y: 28, rotate: k % 2 ? 4 : -4 }} whileInView={{ opacity: 1, y: 0, rotate: k % 2 ? 1.2 : -1.2 }}
            viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, ease: "easeOut" }}>
            <span className="mx-auto mb-3 inline-block rounded-full px-3 py-0.5 text-xs tracking-widest" style={{ background: c.accent, color: onAccent }}>{num(s.year, lang)}</span>
            <p className="text-xl" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{t(s.title, lang)}</p>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: c.muted }}>{t(s.text, lang)}</p>
          </motion.li>
        ))}
      </ol>
    );
  }

  // timeline: alternating sides along a centre line
  return (
    <ol className="relative mt-10">
      <span className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2" style={{ background: `linear-gradient(${c.accent2}00, ${c.accent2}, ${c.accent2}00)` }} />
      {items.map((s, k) => (
        <motion.li key={s.id} className="relative mb-10 grid grid-cols-2 gap-8"
          initial={{ opacity: 0, x: k % 2 ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7 }}>
          <span className="absolute left-1/2 top-1 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full text-[10px]"
            style={{ background: c.surface, border: `1.5px solid ${c.accent}`, color: c.accent }}>{num(s.year.slice(-2), lang)}</span>
          <div className={k % 2 ? "col-start-2 text-left" : "text-right"}>
            <p className="text-xs tracking-[0.3em]" style={{ color: c.accent }}>{num(s.year, lang)}</p>
            <p className="mt-1 text-xl leading-tight" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{t(s.title, lang)}</p>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: c.muted }}>{t(s.text, lang)}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
