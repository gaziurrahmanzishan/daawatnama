"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { num, t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const BN_DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

/** A round "seal" the guest taps; it cracks open into petals and shows the date. */
export default function DateReveal({ date, lang, design, preview }: { date: string; lang: Lang; design: Design; preview?: boolean }) {
  const c = design.colors;
  const [open, setOpen] = useState(false);
  const d = new Date(`${date}T12:00:00+06:00`);
  const bn = lang === "bn";
  const weekday = bn ? BN_DAYS[d.getUTCDay()] : d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Asia/Dhaka" });
  const month = bn ? BN_MONTHS[d.getUTCMonth()] : d.toLocaleDateString("en-GB", { month: "long", timeZone: "Asia/Dhaka" });
  const shown = open || preview;

  return (
    <div className="text-center">
      <h2 className="text-3xl" style={{ fontFamily: "var(--f-heading)" }}>{t(UI.saveTheDate, lang)}</h2>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t(UI.tapToReveal, lang)}
        className="relative mx-auto mt-6 block h-64 w-64 rounded-full"
        style={{ cursor: shown ? "default" : "pointer" }}
      >
        {/* ring */}
        <span className="absolute inset-0 rounded-full" style={{ border: `6px double ${c.accent}`, boxShadow: `0 10px 30px -12px ${c.accent}88` }} />
        <span className="absolute inset-3 rounded-full" style={{ background: c.surface, border: `1px dashed ${c.line}` }} />
        {/* the date */}
        <motion.span
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={false}
          animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.8 }}
          transition={{ duration: 0.6, delay: shown && !preview ? 0.35 : 0 }}
        >
          <span className="text-xs uppercase tracking-[0.3em]" style={{ color: c.muted }}>{weekday}</span>
          <span className="text-7xl leading-none" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{num(d.getUTCDate(), lang)}</span>
          <span className="mt-1 text-sm tracking-widest">{month} {num(d.getUTCFullYear(), lang)}</span>
        </motion.span>
        {/* the seal: 8 petals that fly apart */}
        <AnimatePresence>
          {!shown && (
            <motion.span key="seal" className="absolute inset-3" exit={{ opacity: 0, transition: { delay: 0.5 } }}>
              {Array.from({ length: 8 }).map((_, i) => {
                const a0 = (i * 45 * Math.PI) / 180, a1 = ((i + 1) * 45 * Math.PI) / 180, mid = (a0 + a1) / 2;
                const pt = (a: number) => `${50 + 75 * Math.cos(a)}% ${50 + 75 * Math.sin(a)}%`;
                return (
                  <motion.span
                    key={i}
                    className="absolute inset-0 overflow-hidden rounded-full"
                    style={{ clipPath: `polygon(50% 50%, ${pt(a0)}, ${pt(a1)})`, background: i % 2 ? c.accent : `color-mix(in srgb, ${c.accent} 72%, #000)` }}
                    exit={{ x: Math.cos(mid) * 170, y: Math.sin(mid) * 170, rotate: 40, opacity: 0, transition: { duration: 0.75, ease: "easeOut" } }}
                  />
                );
              })}
              <motion.span
                className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-center text-xs leading-tight"
                style={{ background: c.surface, color: c.accent, border: `2px solid ${c.accent}` }}
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
                exit={{ scale: 0, transition: { duration: 0.3 } }}
              >
                {t(UI.tapToReveal, lang)}
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
