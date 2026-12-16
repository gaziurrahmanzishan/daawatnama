"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";
import { RopeAndBead } from "./SceneLayers";
import type { Design } from "@/designs/registry";
import { formatTime, t } from "@/lib/i18n";
import type { Lang, ScheduleItem } from "@/lib/types";
import ScheduleIcon from "./ScheduleIcon";

export default function Schedule({ items, lang, design }: { items: ScheduleItem[]; lang: Lang; design: Design }) {
  const c = design.colors;
  const sorted = [...items].sort((a, b) => a.time.localeCompare(b.time));
  const ref = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(-1);
  const L = design.layers;
  const rich = !!(L?.rope && L?.bead);
  return (
    <ol ref={ref} className="relative mx-auto mt-8 max-w-sm">
      {rich ? <RopeAndBead rope={L!.rope!} bead={L!.bead!} target={ref} steps={sorted.length} onStep={setActive} /> : <motion.span
        className="absolute left-1/2 top-2 w-px -translate-x-1/2"
        style={{ background: c.accent, bottom: 8 }}
        initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />}
      {sorted.map((s, i) => (
        <motion.li
          key={s.id}
          className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 py-4"
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
        >
          <div className="flex justify-end" style={{ color: c.accent }}>
            <motion.span className={`flex items-center justify-center rounded-full ${L?.icons?.[s.icon] ? "h-16 w-16" : "h-14 w-14"}`}
              style={{ background: c.surface, border: `1px solid ${c.line}` }}
              animate={rich ? (i <= active ? { scale: 1.08, boxShadow: `0 0 0 2px ${c.accent2}, 0 0 22px ${c.accent2}aa` } : { scale: 1, boxShadow: "0 0 0 0px transparent, 0 0 0px transparent" }) : {}}
              transition={{ duration: 0.4 }}>
              {L?.icons?.[s.icon] ? <img src={L.icons[s.icon]} alt="" aria-hidden className="h-11 w-11 object-contain" style={{ filter: "drop-shadow(0 3px 4px rgba(90,40,10,.3))" }} /> : <ScheduleIcon name={s.icon} />}
            </motion.span>
          </div>
          {rich ? <span className="h-3 w-3" /> : <span className="relative z-10 h-3 w-3 rounded-full" style={{ background: c.accent, boxShadow: `0 0 0 4px ${c.bg}` }} />}
          <div>
            <p className="text-lg leading-tight" style={{ fontFamily: "var(--f-heading)" }}>{formatTime(s.time, lang)}</p>
            <p className="text-sm" style={{ color: c.muted }}>{t(s.title, lang)}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
