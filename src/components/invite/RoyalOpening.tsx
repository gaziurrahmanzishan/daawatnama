"use client";

import { Doves } from "./SceneLayers";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/**
 * "Royal box" opening: a fabric-covered gift box tied with a satin ribbon.
 * Tap → the bow unties, the doors swing open in 3D, the curtains behind draw
 * back to the sides, and the invitation is revealed. Everything is drawn with
 * CSS/SVG (light, shade, fabric grain), so it works with every design's colours.
 * Optional image layers (`layers`) replace the drawn parts when supplied.
 */
/** cover: full 9:16 box front, split down the middle into two doors. curtain: one left panel (mirrored for the right). */
export type Layers = {
  cover?: string; curtain?: string; valance?: string;
  /** Background revealed behind the doors (defaults to the hero image). */
  stage?: string;
  /** Cover image width/height ratio, so the doors keep its shape. */
  coverAspect?: number;
  /** Where an empty locket sits on the cover (fractions of the cover), to engrave the monogram. */
  locket?: { x: number; y: number; w: number };
  /** Dove flap frames (wings up / wings down) for a flock that flies out on tap. */
  doves?: { up: string; down: string };
};

type Props = {
  design: Design;
  lang: Lang;
  title: string;
  subtitle: string;
  monogram: string;
  guestName?: string | null;
  heroImage?: string;
  layers?: Layers;
  onOpen: () => void;
  onDone: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;
// Fabric grain: tiny SVG noise tile, multiplied over the colour.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const WEAVE = "repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 1px, transparent 1px 3px)";

export default function RoyalOpening({ design, lang, title, subtitle, monogram, guestName, heroImage, layers = {}, onOpen, onDone }: Props) {
  const c = design.colors;
  const bn = lang === "bn";
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0); // 0 closed, 1 untie, 2 doors, 3 curtains

  // Gentle 3D tilt that follows the finger / mouse while the box is closed.
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [7, -7]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-9, 9]), { stiffness: 120, damping: 14 });
  const glossX = useTransform(mx, [-1, 1], ["10%", "90%"]);
  const gloss = useTransform(glossX, (x) => `radial-gradient(circle at ${x} 20%, rgba(255,255,255,.28), transparent 45%)`);

  useEffect(() => {
    if (stage !== 0) return;
    const onMove = (e: PointerEvent) => { mx.set((e.clientX / window.innerWidth) * 2 - 1); my.set((e.clientY / window.innerHeight) * 2 - 1); };
    const onTilt = (e: DeviceOrientationEvent) => { if (e.gamma != null && e.beta != null) { mx.set(Math.max(-1, Math.min(1, e.gamma / 25))); my.set(Math.max(-1, Math.min(1, (e.beta - 45) / 25))); } };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTilt);
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("deviceorientation", onTilt); };
  }, [stage, mx, my]);

  const start = () => {
    if (stage) return;
    mx.set(0); my.set(0);
    setStage(1);
    onOpen();
    setTimeout(() => setStage(2), 750);
    setTimeout(() => setStage(3), 1900);
    setTimeout(onDone, 4200);
  };

  const fabric = design.dark ? c.surface : c.accent;
  const doorBg = `${GRAIN}, ${WEAVE}, radial-gradient(120% 80% at 50% 40%, color-mix(in srgb, ${fabric} 92%, #fff), color-mix(in srgb, ${fabric} 78%, #000))`;
  const gold = c.accent2;
  const ribbon = design.dark ? c.accent : c.surface;

  return (
    <motion.div
      className="fixed inset-0 z-50 select-none overflow-hidden"
      style={{ background: `color-mix(in srgb, ${c.bg} 70%, #000)`, perspective: 1300, cursor: stage ? "default" : "pointer" }}
      onClick={start}
      role="button"
      aria-label={t(UI.open, lang)}
      animate={stage === 3 ? { opacity: [1, 1, 0] } : { opacity: 1 }}
      transition={stage === 3 ? { duration: 2.3, times: [0, 0.8, 1] } : {}}
    >
      {/* ---------- STAGE behind the doors: scene + curtains ---------- */}
      <div className="absolute inset-0" style={{ background: c.bg }}>
        {(layers.stage || heroImage) && (
          <motion.img src={layers.stage || heroImage} alt="" className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: design.dark ? 0.6 : 0.95, filter: !layers.stage && heroImage === design.art ? design.artFilter : undefined }}
            initial={{ scale: 1.25 }} animate={stage >= 3 ? { scale: 1.02 } : {}} transition={{ duration: 2.6, ease: "easeOut" }} />
        )}
        <div className="absolute inset-0" style={{ background: `radial-gradient(70% 55% at 50% 50%, transparent, ${c.bg}aa)` }} />

        {!(layers.cover && !layers.curtain) && (["left", "right"] as const).map((side) => {
          const L = side === "left";
          const src = layers.curtain;
          return (
            <motion.div key={side} className="absolute top-0 h-full w-1/2"
              style={{ [side]: 0, transformOrigin: `${side} top`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,.35))" } as React.CSSProperties}
              initial={false}
              animate={stage >= 3 ? { scaleX: 0.3, skewY: L ? 4 : -4, clipPath: L ? "polygon(0 0,100% 0,100% 52%,70% 64%,100% 100%,0 100%)" : "polygon(0 0,100% 0,100% 100%,0 100%,30% 64%,0 52%)" } : { scaleX: 1, skewY: 0, clipPath: "polygon(0 0,100% 0,100% 50%,100% 64%,100% 100%,0 100%)" }}
              transition={{ duration: 1.6, ease: EASE }}>
              {src ? <img src={src} alt="" className="h-full w-full object-cover" style={{ transform: L ? undefined : "scaleX(-1)" }} /> : (
                <div className="h-full w-full" style={{
                  background: `${GRAIN}, repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.18) 7%, rgba(0,0,0,.05) 11%, rgba(0,0,0,.3) 14.3%), linear-gradient(180deg, color-mix(in srgb, ${c.surface} 85%, ${c.accent}), color-mix(in srgb, ${c.surface} 70%, ${c.accent}))`,
                }} />
              )}
              {/* tie-back tassel */}
              <motion.div className="absolute top-[60%]" style={{ [L ? "right" : "left"]: "-6px" } as React.CSSProperties}
                initial={{ opacity: 0 }} animate={stage >= 3 ? { opacity: 1 } : {}} transition={{ delay: 1.2 }}>
                <Tassel color={gold} />
              </motion.div>
            </motion.div>
          );
        })}
        {/* valance across the top */}
        {layers.valance ? <img src={layers.valance} alt="" className="absolute inset-x-0 top-0 w-full" /> : !(layers.cover && !layers.curtain) && (
          <svg className="absolute inset-x-0 top-0 h-20 w-full" viewBox="0 0 400 80" preserveAspectRatio="none" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,.3))" }}>
            <defs>
              <linearGradient id="val" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`color-mix(in srgb, ${c.surface} 80%, ${c.accent})`} /><stop offset="1" stopColor={`color-mix(in srgb, ${c.surface} 60%, ${c.accent})`} /></linearGradient>
            </defs>
            <path d="M0 0H400V40Q375 72 350 40Q325 72 300 40Q275 72 250 40Q225 72 200 40Q175 72 150 40Q125 72 100 40Q75 72 50 40Q25 72 0 40Z" fill="url(#val)" />
            <path d="M0 40Q25 72 50 40Q75 72 100 40Q125 72 150 40Q175 72 200 40Q225 72 250 40Q275 72 300 40Q325 72 350 40Q375 72 400 40" fill="none" stroke={gold} strokeWidth="2" />
          </svg>
        )}
      </div>

      {/* ---------- THE BOX: two doors with a ribbon ---------- */}
      {layers.cover && (
        <motion.div className="absolute inset-0" initial={false} animate={{ opacity: stage >= 2 ? 0 : 1 }} transition={{ duration: 0.8 }}
          style={{ background: `url(${layers.cover}) center/cover`, filter: "blur(28px) brightness(.55)", transform: "scale(1.2)" }} />
      )}
      <motion.div className={layers.cover ? "absolute left-1/2 top-1/2" : "absolute inset-0"}
        style={{ transformStyle: "preserve-3d", rotateX: rx, rotateY: ry, ...(layers.cover ? { x: "-50%", y: "-50%", aspectRatio: String(layers.coverAspect ?? 0.555), height: `min(94dvh, calc(94vw / ${layers.coverAspect ?? 0.555}))`, filter: "drop-shadow(0 24px 40px rgba(0,0,0,.55))" } : {}) }}>
        {(["left", "right"] as const).map((side) => {
          const L = side === "left";
          const src = layers.cover;
          return (
            <motion.div key={side} className="absolute top-0 h-full w-1/2"
              style={{ [side]: 0, transformOrigin: `${side} center`, transformStyle: "preserve-3d", boxShadow: "0 0 40px rgba(0,0,0,.35)" } as React.CSSProperties}
              initial={false}
              animate={stage >= 2 ? { rotateY: L ? -112 : 112 } : { rotateY: 0 }}
              transition={{ duration: 1.5, ease: EASE }}>
              {/* face */}
              <div className="absolute inset-0 overflow-hidden" style={{ background: src ? undefined : doorBg, backfaceVisibility: "hidden" }}>
                {src && <img src={src} alt="" className="absolute top-0 h-full w-[200%] max-w-none object-cover" style={{ left: L ? 0 : "-100%" }} />}
                {!src && <DoorPanel side={side} gold={gold} line={c.line} />}
                {/* satin ribbon half */}
                {!src && <motion.div className="absolute inset-x-0 top-[42%] h-9"
                  style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${ribbon} 70%, #fff) 0%, ${ribbon} 35%, color-mix(in srgb, ${ribbon} 80%, #000) 100%)`, boxShadow: "0 3px 6px rgba(0,0,0,.25)", transformOrigin: L ? "right" : "left" }}
                  animate={stage >= 1 ? { scaleX: 0, opacity: 0 } : { scaleX: 1 }} transition={{ duration: 0.6, ease: "easeIn" }} />}
                {/* light sweep when tapped */}
                {src && (
                  <motion.div className="absolute inset-0" style={{ background: "linear-gradient(105deg, transparent 35%, rgba(255,240,200,.55) 50%, transparent 65%)", backgroundSize: "300% 100%", mixBlendMode: "screen" }}
                    initial={{ backgroundPosition: "120% 0" }} animate={stage >= 1 ? { backgroundPosition: "-60% 0" } : {}} transition={{ duration: 0.9, ease: "easeInOut" }} />
                )}
                {/* shade that deepens as the door turns away */}
                <motion.div className="absolute inset-0" style={{ background: `linear-gradient(${L ? 90 : 270}deg, rgba(0,0,0,.0), rgba(0,0,0,.25))` }}
                  animate={stage >= 2 ? { opacity: 1 } : { opacity: 0.35 }} transition={{ duration: 1.2 }} />
                <motion.div className="absolute inset-0" style={{ background: gloss }} />
              </div>
              {/* inside of the door */}
              <div className="absolute inset-0" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", background: `${GRAIN}, linear-gradient(${L ? 270 : 90}deg, color-mix(in srgb, ${c.surface} 70%, #000), color-mix(in srgb, ${c.surface} 90%, #000))` }} />
            </motion.div>
          );
        })}

        {layers.cover && layers.locket && (
          <motion.div className="pointer-events-none absolute flex items-center justify-center"
            style={{ left: `${layers.locket.x * 100}%`, top: `${layers.locket.y * 100}%`, width: `${layers.locket.w * 100}%`, x: "-50%", y: "-50%", aspectRatio: "0.74" }}
            animate={stage >= 1 ? { opacity: [1, 1, 0], scale: [1, 1.12, 1.12] } : { opacity: 1 }} transition={{ duration: 0.75 }}>
            <span className="text-center leading-none" style={{ fontFamily: design.fonts.script, fontSize: "clamp(24px, 8.5vw, 46px)", color: "#3d2508", textShadow: "0 1px 0 rgba(255,236,180,.8), 0 -1px 0 rgba(60,30,0,.5)" }}>{monogram}</span>
          </motion.div>
        )}
        {/* bow + medallion on the seam */}
        {!layers.cover && <>
        <motion.div className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-[38%]"
          animate={stage >= 1 ? { scale: 0.2, rotate: 25, opacity: 0, y: -40 } : { scale: 1 }} transition={{ duration: 0.7, ease: "easeIn" }}>
          <Bow color={ribbon} />
        </motion.div>
        <motion.div className="pointer-events-none absolute left-1/2 top-[42%] flex h-36 w-28 -translate-x-1/2 items-center justify-center"
          style={{ marginTop: 40 }}
          animate={stage >= 1 ? { opacity: 0, scale: 0.85, y: 30 } : { opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }}>
          <svg viewBox="0 0 112 144" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }}>
            <path d="M56 4C70 4 74 14 88 14 100 14 108 24 108 36 108 46 102 52 102 72 102 92 108 98 108 108 108 120 100 130 88 130 74 130 70 140 56 140 42 140 38 130 24 130 12 130 4 120 4 108 4 98 10 92 10 72 10 52 4 46 4 36 4 24 12 14 24 14 38 14 42 4 56 4Z" fill={c.surface} stroke={gold} strokeWidth="2.5" />
            <path d="M56 14C66 14 70 22 82 22 92 22 98 30 98 38 98 48 92 54 92 72 92 90 98 96 98 106 98 114 92 122 82 122 70 122 66 130 56 130 46 130 42 122 30 122 20 122 14 114 14 106 14 96 20 90 20 72 20 54 14 48 14 38 14 30 20 22 30 22 42 22 46 14 56 14Z" fill="none" stroke={gold} strokeWidth="1" strokeDasharray="3 3" />
          </svg>
          <span className="relative text-3xl" style={{ fontFamily: design.fonts.script, color: gold, textShadow: "0 1px 0 rgba(255,255,255,.6)" }}>{monogram}</span>
        </motion.div>
        </>}
      </motion.div>

      {/* guest name + hint */}
      {stage === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 text-center">
          {guestName && <p className="mb-2 text-lg drop-shadow" style={{ color: "#fff", fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-xs uppercase tracking-[0.3em]" style={{ color: "rgba(255,255,255,.85)" }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
            {t(UI.tapToOpen, lang)}
          </motion.p>
        </div>
      )}
      {layers.doves && <Doves up={layers.doves.up} down={layers.doves.down} play={stage >= 1} />}
    </motion.div>
  );
}

function DoorPanel({ side, gold, line }: { side: "left" | "right"; gold: string; line: string }) {
  const L = side === "left";
  return (
    <>
      {/* embossed frame */}
      <div className="absolute inset-4 rounded-sm" style={{ [L ? "right" : "left"]: 6, border: `1.5px solid ${gold}`, boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), inset 0 -1px 0 rgba(0,0,0,.25), 0 1px 0 rgba(255,255,255,.2)" } as React.CSSProperties} />
      <div className="absolute inset-7 rounded-sm" style={{ [L ? "right" : "left"]: 14, border: `1px dashed ${line}`, opacity: 0.7 } as React.CSSProperties} />
      {/* corner flourishes */}
      {[0, 1].map((v) => (
        <svg key={v} viewBox="0 0 60 60" className="absolute h-16 w-16" style={{ [v ? "bottom" : "top"]: 10, [L ? "left" : "right"]: 10, transform: `scale(${L ? 1 : -1}, ${v ? -1 : 1})`, filter: "drop-shadow(0 1px 1px rgba(0,0,0,.3))" } as React.CSSProperties}>
          <path d="M4 56C4 28 28 4 56 4M10 50c4-14 12-26 26-32M18 30c-6 0-10 4-10 10M30 18c0-6 4-10 10-10" fill="none" stroke={gold} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="22" cy="22" r="3" fill={gold} />
        </svg>
      ))}
      {/* seam bevel */}
      <div className="absolute inset-y-0 w-2" style={{ [L ? "right" : "left"]: 0, background: `linear-gradient(${L ? 90 : 270}deg, transparent, rgba(0,0,0,.35))` } as React.CSSProperties} />
    </>
  );
}

function Bow({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 110" className="h-24 w-44" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,.35))" }}>
      <defs>
        <linearGradient id="bowL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={`color-mix(in srgb, ${color} 60%, #fff)`} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={`color-mix(in srgb, ${color} 70%, #000)`} /></linearGradient>
        <linearGradient id="bowR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`color-mix(in srgb, ${color} 60%, #fff)`} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={`color-mix(in srgb, ${color} 70%, #000)`} /></linearGradient>
      </defs>
      <path d="M100 52C78 20 30 6 18 26S34 82 100 58Z" fill="url(#bowL)" />
      <path d="M100 52C122 20 170 6 182 26S166 82 100 58Z" fill="url(#bowR)" />
      <path d="M94 58L70 104 84 100 92 108 104 60ZM106 58L130 104 116 100 108 108 96 60Z" fill="url(#bowL)" opacity=".95" />
      <path d="M40 30C56 30 76 40 94 52M160 30C144 30 124 40 106 52" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="2" />
      <ellipse cx="100" cy="55" rx="13" ry="11" fill="url(#bowR)" stroke="rgba(0,0,0,.2)" />
    </svg>
  );
}

function Tassel({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 30 90" className="h-20 w-7" style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,.35))" }}>
      <path d="M15 0V14" stroke={color} strokeWidth="2" />
      <circle cx="15" cy="20" r="7" fill={color} />
      <path d="M8 26h14l4 56H4Z" fill={color} />
      <path d="M8 34v46M12 34v48M15 34v48M18 34v48M22 34v46" stroke="rgba(0,0,0,.2)" strokeWidth="1" />
      <rect x="6" y="26" width="18" height="5" rx="2" fill={`color-mix(in srgb, ${color} 70%, #fff)`} />
    </svg>
  );
}
