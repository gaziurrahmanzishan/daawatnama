"use client";

import { motion } from "motion/react";
import type { Design } from "@/designs/registry";
import { formatShortDate, t } from "@/lib/i18n";
import type { EventItem, Lang } from "@/lib/types";

/** Thread-spool swatches: one row of colours per event. */
export default function DressCode({ events, lang, design }: { events: EventItem[]; lang: Lang; design: Design }) {
  const c = design.colors;
  const list = events.filter((e) => (e.dressColors?.length ?? 0) > 0 || t(e.dressCode ?? { bn: "", en: "" }, lang));
  const o = design.layers?.outfits;
  return (
    <div className="mt-6 space-y-4">
      {o && (o.women || o.men) && (
        <div className="relative flex items-end justify-center gap-2 pt-2">
          <div aria-hidden className="absolute inset-x-6 bottom-0 h-10 rounded-[50%]" style={{ background: `radial-gradient(closest-side, ${c.ink}22, transparent)` }} />
          {[o.women, o.men].filter(Boolean).map((src, i) => (
            <motion.div key={src} className="relative" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.18, ease: "easeOut" }}>
              {/* hangs from the top like clothes on a line and sways gently, each a little out of step */}
              <motion.img src={src} alt="" aria-hidden loading="lazy" className="h-64 w-auto object-contain sm:h-72"
                style={{ transformOrigin: "50% 2%", filter: "drop-shadow(0 16px 18px rgba(60,20,10,.28))" }}
                animate={{ rotate: i ? [2.2, -2.2, 2.2] : [-2.6, 2.6, -2.6], skewX: i ? [-0.8, 0.8, -0.8] : [1, -1, 1] }}
                transition={{ duration: i ? 3.6 : 3.1, delay: 0.9 + i * 0.5, repeat: Infinity, ease: "easeInOut" }} />
            </motion.div>
          ))}
        </div>
      )}
      {list.map((e) => (
        <div key={e.id} className="rounded-3xl border p-5" style={{ borderColor: c.line, background: c.surface }}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xl" style={{ fontFamily: "var(--f-heading)" }}>{t(e.title, lang)}</p>
            <p className="text-xs" style={{ color: c.muted }}>{formatShortDate(e.date, lang)}</p>
          </div>
          {e.dressCode && t(e.dressCode, lang) && <p className="mt-1 text-sm" style={{ color: c.muted }}>{t(e.dressCode, lang)}</p>}
          {!!e.dressColors?.length && (
            <div className="mt-4 flex flex-wrap gap-4">
              {e.dressColors.map((col, i) => (
                <motion.span
                  key={i} title={col}
                  className="relative block h-12 w-8"
                  initial={{ y: -18, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 14, delay: i * 0.08 }}
                >
                  {/* spool ends */}
                  <span className="absolute inset-x-0 top-0 h-2 rounded-sm" style={{ background: c.accent2, opacity: 0.85 }} />
                  <span className="absolute inset-x-0 bottom-0 h-2 rounded-sm" style={{ background: c.accent2, opacity: 0.85 }} />
                  {/* thread */}
                  <span className="absolute inset-x-1 top-2 bottom-2" style={{ background: `repeating-linear-gradient(170deg, ${col} 0 3px, color-mix(in srgb, ${col} 78%, #000) 3px 4px)` }} />
                </motion.span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
