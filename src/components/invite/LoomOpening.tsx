"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { MOTIFS, paletteFor, size, Teeth, WeaveRow } from "@/designs/weave";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/**
 * "তাঁতে বোনা" opening, made for the Jamdani (তাঁতঘর) theme but working with any design's colours.
 * Warp threads hang down the screen and a shuttle runs back and forth: with every pass a row of the
 * centre motif appears, bottom to top, the way a jamdani grows on the loom. Then the names show.
 * Tap → the woven cloth rolls up onto the loom beam and the invitation is underneath.
 * Image layers `loom` (workshop photo) and `shuttle` replace the drawn parts when supplied.
 */
type Props = {
  design: Design;
  lang: Lang;
  title: string;
  subtitle: string;
  guestName?: string | null;
  onOpen: () => void;
  onDone: () => void;
};

const PX = 10;
const ROW = 0.085; // seconds per woven row

export default function LoomOpening({ design, lang, title, subtitle, guestName, onOpen, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const c = design.colors;
  const bn = lang === "bn";
  const L = design.layers;
  // The loom scene is always dark, like a weaver's workshop, whatever the page colours are.
  const ground = design.dark ? c.bg : "#16110e";
  // On the dark loom: gold zari, red, and off-white cotton (light designs keep their gold as accent2).
  const pal = design.dark ? paletteFor(c, true) : { g: c.accent2, r: c.accent, w: "#efe4cf" };
  const grid = MOTIFS.medallion;
  const { w, h } = size(grid, PX);
  const rows = grid.length;
  const weaveTime = rows * ROW + 0.4;
  const textAt = weaveTime + 0.2;
  const passes = 8;

  const tap = () => {
    if (open) return;
    setOpen(true);
    onOpen();
    setTimeout(onDone, 1900);
  };

  return (
    <div className="fixed inset-0 z-50 cursor-pointer select-none overflow-hidden" onClick={tap} role="button" aria-label={t(UI.open, lang)}
      style={{ background: ground }}>
      {/* The cloth on the loom: everything here rolls up together on tap. */}
      <motion.div className="absolute inset-0" style={{ transformOrigin: "50% 0%" }}
        animate={open ? { y: "-102%", scaleY: 0.92 } : { y: 0, scaleY: 1 }}
        transition={{ duration: 1.5, ease: [0.7, 0, 0.3, 1] }}>
        {L?.loom && <img src={L.loom} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.55 }} />}
        <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 0%, ${ground}cc 70%, ${ground} 100%)` }} />
        {/* warp threads */}
        <div aria-hidden className="absolute inset-0" style={{ background: "repeating-linear-gradient(90deg, rgba(239,228,207,.16) 0 1px, transparent 1px 7px)" }} />
        {/* a slow sheen moving across the threads */}
        <motion.div aria-hidden className="absolute inset-y-0 w-1/2" style={{ background: "linear-gradient(90deg, transparent, rgba(255,226,160,.10), transparent)" }}
          initial={{ x: "-100%" }} animate={{ x: "300%" }} transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: 1 }} />

        {/* loom beam at the top, with the border teeth woven under it */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-7" style={{ background: "linear-gradient(180deg, #3a2618, #24170f)", boxShadow: "0 6px 14px rgba(0,0,0,.55)" }} />
        <svg aria-hidden className="absolute inset-x-0 top-7 h-6 w-full" viewBox="0 0 400 24" preserveAspectRatio="xMidYMin slice">
          <Teeth width={400} px={4} color={pal.g} down />
        </svg>
        <svg aria-hidden className="absolute inset-x-0 bottom-0 h-6 w-full" viewBox="0 0 400 24" preserveAspectRatio="xMidYMax slice">
          <Teeth width={400} px={4} y={4} color={pal.g} />
        </svg>

        <div className="relative flex h-full flex-col items-center justify-center px-8 text-center">
          {guestName && (
            <motion.div className="mb-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: textAt, duration: 0.8 }}>
              <p className="text-sm" style={{ color: "#cdbb9c", fontFamily: bn ? design.fonts.bnBody : design.fonts.body }}>{t(UI.dear, lang)}</p>
              <p className="text-2xl" style={{ color: pal.g, fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display }}>{guestName}</p>
            </motion.div>
          )}

          {/* the motif being woven, with the shuttle running over it */}
          <div className="relative" style={{ width: w, height: h, maxWidth: "62vw" }}>
            <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible" aria-hidden
              style={{ filter: "drop-shadow(0 0 10px rgba(212,169,78,.25))" }}>
              {/* rows appear bottom to top, one per pass of weft */}
              {grid.map((row, j) => (
                <motion.g key={j} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + (rows - 1 - j) * ROW, duration: 0.12 }}>
                  <WeaveRow row={row} j={j} pal={pal} px={PX} />
                </motion.g>
              ))}
            </svg>
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 w-[38vw] max-w-[170px] -translate-x-1/2">
            <motion.div
              initial={{ y: h, x: "-70vw", opacity: 0 }}
              animate={{
                y: [h, 0],
                x: Array.from({ length: passes + 1 }, (_, i) => (i % 2 ? "55vw" : "-55vw")),
                opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
              }}
              transition={{ duration: weaveTime, delay: 0.3, ease: "linear", x: { duration: weaveTime, delay: 0.3, ease: "easeInOut" } }}>
              {L?.shuttle ? <img src={L.shuttle} alt="" className="w-full" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,.6))" }} /> : <Shuttle gold={pal.g} />}
            </motion.div>
            </div>
          </div>

          <motion.p className="mt-8 text-[11px] uppercase tracking-[0.4em]" style={{ color: "#cdbb9c" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: textAt, duration: 0.8 }}>
            {bn ? "আপনার জন্য বোনা একটি দাওয়াত" : "An invitation, woven for you"}
          </motion.p>
          <motion.p className="mt-3 text-[2.1rem] leading-tight" style={{ color: pal.g, fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display, textShadow: "0 2px 18px rgba(0,0,0,.8)" }}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: textAt + 0.2, duration: 1 }}>
            {title}
          </motion.p>
          <motion.p className="mt-2 text-sm tracking-[0.15em]" style={{ color: "#e9dcc3", fontFamily: bn ? design.fonts.bnBody : design.fonts.body }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: textAt + 0.5, duration: 0.8 }}>
            {subtitle}
          </motion.p>
        </div>

        {!open && (
          <motion.p className="pointer-events-none absolute inset-x-0 bottom-12 text-center text-sm tracking-[0.3em]" style={{ color: "#cdbb9c" }}
            initial={{ opacity: 0 }} animate={{ opacity: [0.35, 1, 0.35] }} transition={{ delay: textAt + 0.8, duration: 2, repeat: Infinity }}>
            {t(UI.tapToOpen, lang)}
          </motion.p>
        )}
      </motion.div>

      {/* the roller the cloth winds onto */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-7" style={{ background: "linear-gradient(180deg, #4a3020, #24170f)", boxShadow: "0 8px 18px rgba(0,0,0,.6)" }}
        initial={{ opacity: 0 }} animate={open ? { opacity: [0, 1, 1, 0] } : { opacity: 0 }} transition={{ duration: 1.7, times: [0, 0.1, 0.8, 1] }} />
    </div>
  );
}

/** A wooden boat shuttle with brass tips and a gold thread trailing behind. */
function Shuttle({ gold }: { gold: string }) {
  return (
    <svg viewBox="0 0 200 44" className="w-full" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,.6))" }}>
      <defs>
        <linearGradient id="loom-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a34" />
          <stop offset="0.45" stopColor="#5b3820" />
          <stop offset="1" stopColor="#2e1b0e" />
        </linearGradient>
        <linearGradient id="loom-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d68a" />
          <stop offset="1" stopColor="#9a7428" />
        </linearGradient>
      </defs>
      <path d="M0 22 H40" stroke={gold} strokeWidth="1.2" opacity="0.9" />
      <path d="M30 22 C 60 6, 140 6, 170 22 C 140 38, 60 38, 30 22 Z" fill="url(#loom-wood)" />
      <path d="M30 22 L44 17 L44 27 Z" fill="url(#loom-brass)" />
      <path d="M170 22 L156 17 L156 27 Z" fill="url(#loom-brass)" />
      <rect x="78" y="16" width="44" height="12" rx="5" fill="#1a0f08" />
      <rect x="82" y="18" width="36" height="8" rx="4" fill={gold} />
      {[86, 92, 98, 104, 110].map((x) => <path key={x} d={`M${x} 18 v8`} stroke="#8a6a24" strokeWidth="0.8" />)}
      <path d="M60 12 C 90 8, 110 8, 140 12" stroke="#c08a58" strokeWidth="1" fill="none" opacity="0.5" />
    </svg>
  );
}
