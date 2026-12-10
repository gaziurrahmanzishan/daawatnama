"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/**
 * Code-drawn 3D openings, one family per design mood. All share a Shell that
 * handles the tap, the fade-out and the hand-off to the invitation.
 */
export type Opening3DProps = {
  kind: "garland" | "bloom" | "arch" | "popup" | "envelope";
  design: Design;
  lang: Lang;
  title: string;
  subtitle: string;
  guestName?: string | null;
  heroImage?: string;
  onOpen: () => void;
  onDone: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const GRAIN_LIGHT = GRAIN.replace("0 0 0 .3 0", "0 0 0 .1 0");
const DURATION: Record<Opening3DProps["kind"], number> = { garland: 3600, bloom: 4000, arch: 4000, popup: 3600, envelope: 3800 };

export default function Opening3D(p: Opening3DProps) {
  const [open, setOpen] = useState(false);
  const c = p.design.colors;
  const bn = p.lang === "bn";
  const start = () => {
    if (open) return;
    setOpen(true);
    p.onOpen();
    setTimeout(p.onDone, DURATION[p.kind]);
  };
  const fadeAt = (DURATION[p.kind] - 900) / DURATION[p.kind];
  const Scene = { garland: Garland, bloom: Bloom, arch: Arch, popup: Popup, envelope: Envelope }[p.kind];

  return (
    <motion.div
      className="fixed inset-0 z-50 select-none overflow-hidden"
      style={{ background: c.bg, perspective: 1200, cursor: open ? "default" : "pointer" }}
      onClick={start}
      role="button"
      aria-label={t(UI.open, p.lang)}
      animate={open ? { opacity: [1, 1, 0] } : { opacity: 1 }}
      transition={open ? { duration: DURATION[p.kind] / 1000, times: [0, fadeAt, 1] } : {}}
    >
      {/* revealed backdrop */}
      {p.heroImage && (
        <motion.img src={p.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: p.design.dark ? 0.6 : 0.95 }} initial={{ scale: 1.2 }} animate={open ? { scale: 1.02 } : {}} transition={{ duration: 3, ease: "easeOut" }} />
      )}
      <div className="absolute inset-0" style={{ background: `radial-gradient(70% 55% at 50% 45%, transparent, ${c.bg}b0)` }} />

      <Scene design={p.design} open={open} />

      {!open && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 z-30 text-center">
          {p.guestName && <p className="mb-2 text-lg" style={{ color: c.ink, fontFamily: bn ? p.design.fonts.bnDisplay : p.design.fonts.display }}>{t(UI.dear, p.lang)} {p.guestName}</p>}
          <motion.p className="text-xs uppercase tracking-[0.3em]" style={{ color: c.muted }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>{t(UI.tapToOpen, p.lang)}</motion.p>
        </div>
      )}
    </motion.div>
  );
}

type SceneProps = { design: Design; open: boolean };

/* ---------- Genda: a curtain of marigold strands that parts and sways ---------- */
function Garland({ design, open }: SceneProps) {
  const c = design.colors;
  const strands = 14;
  return (
    <div className="absolute inset-0 z-10" style={{ transformStyle: "preserve-3d" }}>
      {Array.from({ length: strands }).map((_, i) => {
        const fromCentre = i - (strands - 1) / 2; // negative = left
        const dir = Math.sign(fromCentre) || 1;
        return (
          <motion.div key={i} className="absolute top-0 flex flex-col items-center"
            style={{ left: `${(i / strands) * 100 + 100 / strands / 2}%`, x: "-50%", transformOrigin: "top center" }}
            initial={false}
            animate={open ? { x: `${-50 + dir * (260 + Math.abs(fromCentre) * 30)}%`, rotateZ: dir * -8, rotateY: dir * 25 } : { rotateZ: [-1.5, 1.5, -1.5] }}
            transition={open ? { duration: 1.6, delay: 0.05 * (strands / 2 - Math.abs(fromCentre)), ease: EASE } : { duration: 3 + (i % 3), repeat: Infinity, ease: "easeInOut" }}>
            <div className="h-3 w-px" style={{ background: "#7a5a1e" }} />
            {Array.from({ length: 13 }).map((__, k) => (
              <Marigold key={k} color={k % 3 === 2 ? "#f4c430" : k % 2 ? "#f08a24" : "#e9a826"} leaf={k % 4 === 3} />
            ))}
          </motion.div>
        );
      })}
      {/* toran across the top */}
      <div className="absolute inset-x-0 top-0 flex justify-around" style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,.25))" }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <svg key={i} viewBox="0 0 20 34" className="h-10 w-6"><path d="M10 0C18 10 18 24 10 34 2 24 2 10 10 0Z" fill="#4f7a2a" /><path d="M10 2V32" stroke="#335a17" strokeWidth="1" /></svg>
        ))}
      </div>
      <motion.span className="absolute inset-0" style={{ background: `${GRAIN}`, mixBlendMode: "multiply", opacity: 0.5 }} />
      {open && <Petals colors={["#f08a24", "#e9a826", "#f4c430", c.accent]} />}
    </div>
  );
}

function Marigold({ color, leaf }: { color: string; leaf?: boolean }) {
  if (leaf) return <svg viewBox="0 0 24 18" className="-my-0.5 h-4 w-6"><path d="M2 9C8 0 16 0 22 9 16 18 8 18 2 9Z" fill="#5c8a2e" /><path d="M2 9H22" stroke="#3d6a1a" strokeWidth=".8" /></svg>;
  return (
    <svg viewBox="0 0 40 40" className="-my-1.5 h-9 w-9" style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,.3))" }}>
      <defs><radialGradient id={`m${color.slice(1)}`} cx=".45" cy=".4" r=".6"><stop offset="0" stopColor="#fff3b0" /><stop offset=".35" stopColor={color} /><stop offset="1" stopColor="#b35a00" /></radialGradient></defs>
      {Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx="20" cy="9" rx="5" ry="9" fill={`url(#m${color.slice(1)})`} transform={`rotate(${i * 30} 20 20)`} />)}
      {Array.from({ length: 8 }).map((_, i) => <ellipse key={`b${i}`} cx="20" cy="13" rx="3.5" ry="6" fill={color} opacity=".9" transform={`rotate(${i * 45 + 20} 20 20)`} />)}
      <circle cx="20" cy="20" r="4" fill="#c46a00" />
    </svg>
  );
}

/* ---------- Shapla: a 3D water lily that blooms ---------- */
function Bloom({ design, open }: SceneProps) {
  const c = design.colors;
  const rings = [{ n: 8, len: 46, tilt: 72, col: "#f7c6d4" }, { n: 8, len: 40, tilt: 58, col: "#f2a7bd" }, { n: 6, len: 32, tilt: 42, col: "#ec8fab" }];
  return (
    <motion.div className="absolute inset-0 z-10 flex items-center justify-center" initial={false}
      animate={open ? { opacity: [1, 1, 0], scale: [1, 1.15, 1.6] } : {}} transition={{ duration: 3.2, times: [0, 0.55, 1] }}
      style={{ background: `radial-gradient(60% 45% at 50% 55%, color-mix(in srgb, ${c.bg} 60%, #bfe3df), ${c.bg})` }}>
      {/* ripples */}
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="absolute rounded-[50%] border" style={{ width: 220, height: 70, top: "57%", borderColor: "rgba(80,140,140,.35)" }}
          animate={{ scale: [0.6, 2.4], opacity: [0.6, 0] }} transition={{ duration: 3.5, delay: i * 1.1, repeat: Infinity }} />
      ))}
      {/* lily pads */}
      <div className="absolute top-[56%] h-24 w-72 rounded-[50%]" style={{ background: "radial-gradient(circle at 40% 40%, #8fbf7a, #4f8a4a)", transform: "rotateX(70deg)", boxShadow: "0 20px 30px rgba(0,0,0,.25)" }} />
      <div className="relative" style={{ width: 0, height: 0, top: "8%", transformStyle: "preserve-3d", transform: "rotateX(62deg)" }}>
        {rings.map((r, ri) => Array.from({ length: r.n }).map((_, i) => (
          <motion.span key={`${ri}-${i}`} className="absolute"
            style={{ width: r.len * 0.55, height: r.len * 2, left: -(r.len * 0.55) / 2, bottom: 0, transformOrigin: "50% 100%", rotateZ: (360 / r.n) * i + ri * 22,
              background: `linear-gradient(0deg, color-mix(in srgb, ${r.col} 70%, #fff), ${r.col} 60%, color-mix(in srgb, ${r.col} 85%, #a0306a))`, borderRadius: "50% 50% 50% 50% / 80% 80% 20% 20%", boxShadow: "inset 0 -6px 10px rgba(255,255,255,.4), 0 2px 6px rgba(120,30,70,.25)" }}
            initial={false}
            animate={{ rotateX: open ? r.tilt : 8 + ri * 2 }}
            transition={{ duration: 1.8, delay: open ? 0.15 * (2 - ri) : 0, ease: "easeOut" }} />
        )))}
        <span className="absolute h-6 w-6 rounded-full" style={{ left: -12, bottom: -12, background: "radial-gradient(circle, #ffe680, #e8b000)", transform: "rotateX(-62deg)" }} />
      </div>
    </motion.div>
  );
}

/* ---------- Noor: arched doors open, lanterns drop in and glow ---------- */
function Arch({ design, open }: SceneProps) {
  const c = design.colors;
  const gold = c.accent;
  const door = `${GRAIN}, repeating-conic-gradient(from 22.5deg at 50% 50%, rgba(255,255,255,.03) 0 45deg, transparent 0 90deg), radial-gradient(120% 80% at 50% 40%, color-mix(in srgb, ${c.surface} 85%, #fff), color-mix(in srgb, ${c.surface} 80%, #000))`;
  return (
    <div className="absolute inset-0 z-10" style={{ transformStyle: "preserve-3d" }}>
      {(["left", "right"] as const).map((side) => {
        const L = side === "left";
        return (
          <motion.div key={side} className="absolute top-0 h-full w-1/2" style={{ [side]: 0, transformOrigin: `${side} center`, background: door, boxShadow: "0 0 40px rgba(0,0,0,.5)" } as React.CSSProperties}
            initial={false} animate={open ? { rotateY: L ? 110 : -110 } : { rotateY: 0 }} transition={{ duration: 1.8, delay: 0.2, ease: EASE }}>
            <svg viewBox="0 0 100 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <path d={L ? "M8 196V70C8 34 40 14 96 10V196" : "M92 196V70C92 34 60 14 4 10V196"} fill="none" stroke={gold} strokeWidth=".9" />
              <path d={L ? "M14 190V74C14 42 42 22 92 18V190" : "M86 190V74C86 42 58 22 8 18V190"} fill="none" stroke={gold} strokeWidth=".4" strokeDasharray="2 1.5" />
            </svg>
            <svg viewBox="0 0 24 24" className="absolute top-[9%] h-8 w-8" style={{ [L ? "right" : "left"]: "12%", color: gold } as React.CSSProperties}><path d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 0 1 15 3Z" fill="currentColor" /></svg>
            <div className="absolute top-1/2 h-10 w-2 rounded-full" style={{ [L ? "right" : "left"]: 10, background: `linear-gradient(90deg, color-mix(in srgb, ${gold} 60%, #fff), ${gold})` } as React.CSSProperties} />
          </motion.div>
        );
      })}
      {/* light spill + lanterns */}
      <motion.div className="absolute inset-0" style={{ background: `radial-gradient(40% 50% at 50% 50%, color-mix(in srgb, ${gold} 55%, transparent), transparent 70%)` }}
        initial={{ opacity: 0 }} animate={open ? { opacity: [0, 0.9, 0.3] } : {}} transition={{ duration: 2.4, delay: 0.4 }} />
      {[18, 38, 62, 82].map((x, i) => (
        <motion.div key={x} className="absolute top-0 flex flex-col items-center" style={{ left: `${x}%`, x: "-50%" }}
          initial={{ y: -260 }} animate={open ? { y: 0 } : {}} transition={{ type: "spring", stiffness: 60, damping: 9, delay: 0.9 + i * 0.15 }}>
          <div className="w-px" style={{ height: 60 + (i % 2) * 50, background: gold }} />
          <motion.svg viewBox="0 0 30 50" className="h-14 w-9" animate={open ? { rotate: [-4, 4, -4] } : {}} transition={{ duration: 2.4, repeat: Infinity }} style={{ filter: `drop-shadow(0 0 12px ${gold})` }}>
            <path d="M15 0V5M9 5h12l3 7H6z" fill={gold} />
            <path d="M6 12c-3 8-3 20 0 28h18c3-8 3-20 0-28z" fill={`color-mix(in srgb, ${gold} 40%, #fff3c4)`} stroke={gold} />
            <path d="M15 16c3 4 3 10 0 14-3-4-3-10 0-14z" fill="#fff" opacity=".9" />
            <path d="M8 40h14l-3 6h-8z" fill={gold} />
          </motion.svg>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- Rongdhonu: pop-up card that unfolds, bunting + confetti ---------- */
function Popup({ design, open }: SceneProps) {
  const c = design.colors;
  const folk = ["#e5397f", "#14a3a0", "#f4b400", "#e2402b", "#7b4fd6"];
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
      <div className="relative h-[78%] w-[86%]" style={{ transformStyle: "preserve-3d" }}>
        {/* back panel (inside of the card) */}
        <motion.div className="absolute inset-0 rounded-2xl" style={{ background: `${GRAIN}, ${c.surface}`, border: `6px solid ${folk[0]}`, boxShadow: "0 20px 40px rgba(0,0,0,.25)" }}
          initial={false} animate={open ? { opacity: 0 } : {}} transition={{ delay: 1.6, duration: 0.8 }} />
        {/* bunting pops up from the inside */}
        <motion.svg viewBox="0 0 300 60" className="absolute inset-x-0 top-6 w-full" style={{ transformOrigin: "50% 0%" }}
          initial={{ rotateX: -90 }} animate={open ? { rotateX: 0 } : {}} transition={{ type: "spring", stiffness: 90, damping: 10, delay: 0.7 }}>
          <path d="M0 6Q150 40 300 6" fill="none" stroke="#6b4b2a" strokeWidth="1.5" />
          {Array.from({ length: 11 }).map((_, i) => { const x = 10 + i * 27; const y = 6 + Math.sin((x / 300) * Math.PI) * 16; return <path key={i} d={`M${x} ${y}h22l-11 22z`} fill={folk[i % folk.length]} />; })}
        </motion.svg>
        {/* front cover folds open like a book */}
        <motion.div className="absolute inset-0 rounded-2xl" style={{ transformOrigin: "left center", background: `${GRAIN}, linear-gradient(135deg, color-mix(in srgb, ${c.surface} 92%, #fff), ${c.surface})`, border: `6px solid ${folk[1]}`, boxShadow: "0 20px 40px rgba(0,0,0,.3)", backfaceVisibility: "hidden" }}
          initial={false} animate={open ? { rotateY: -170 } : { rotateY: 0 }} transition={{ duration: 1.5, ease: EASE }}>
          <FolkPeacock className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2" colors={folk} />
          <div className="absolute inset-3 rounded-xl" style={{ border: `2px dashed ${folk[2]}` }} />
        </motion.div>
      </div>
      {open && <Petals colors={folk} rect />}
    </div>
  );
}

function FolkPeacock({ className, colors }: { className: string; colors: string[] }) {
  return (
    <svg viewBox="0 0 120 120" className={className}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = -150 + i * 15;
        return <g key={i} transform={`rotate(${a + 90} 60 80)`}><path d="M60 80C56 50 56 30 60 14 64 30 64 50 60 80Z" fill={colors[1]} opacity=".85" /><circle cx="60" cy="20" r="6" fill={colors[i % 2 ? 2 : 4]} /><circle cx="60" cy="20" r="3" fill={colors[0]} /></g>;
      })}
      <path d="M60 60c-8 0-10 10-8 20s4 18 8 22c4-4 6-12 8-22s0-20-8-20Z" fill={colors[4]} />
      <circle cx="61" cy="56" r="6" fill={colors[4]} /><path d="M66 56l6 2-6 1z" fill={colors[2]} /><circle cx="62" cy="55" r="1.2" fill="#fff" />
      <path d="M58 50l-2-6M61 49v-6M64 50l2-6" stroke={colors[0]} strokeWidth="1.2" />
    </svg>
  );
}

/* ---------- Kagoj: handmade paper envelope, flaps unfold, letter rises ---------- */
function Envelope({ design, open }: SceneProps) {
  const c = design.colors;
  const paper = `${GRAIN_LIGHT}, linear-gradient(160deg, #fbf6ec, #efe3cc)`;
  const flap = (deg: number) => ({ rotateX: open ? deg : 0 });
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
      <motion.div className="relative h-56 w-80" style={{ transformStyle: "preserve-3d" }} initial={false}
        animate={open ? { y: 120, scale: 0.9, opacity: [1, 1, 0] } : { rotateX: 12, y: 0 }} transition={open ? { delay: 1.4, duration: 1.6 } : {}}>
        {/* letter inside */}
        <motion.div className="absolute inset-x-4 top-3 h-48 rounded" style={{ background: paper, boxShadow: "0 4px 12px rgba(0,0,0,.15)" }}
          initial={false} animate={open ? { y: -230 } : {}} transition={{ delay: 0.9, duration: 1.2, ease: EASE }}>
          <div className="absolute inset-3 rounded-sm" style={{ border: `1px solid ${c.line}` }} />
        </motion.div>
        {/* body */}
        <div className="absolute inset-0 rounded" style={{ background: paper, boxShadow: "0 18px 30px rgba(0,0,0,.2)" }} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(32deg, transparent 49.5%, rgba(0,0,0,.08) 50%, transparent 51%), linear-gradient(-32deg, transparent 49.5%, rgba(0,0,0,.08) 50%, transparent 51%)` }} />
        {/* top flap */}
        <motion.div className="absolute inset-x-0 top-0 h-1/2" style={{ transformOrigin: "top", clipPath: "polygon(0 0,100% 0,50% 100%)", background: paper, filter: "drop-shadow(0 3px 3px rgba(0,0,0,.2))", zIndex: open ? 0 : 5 }}
          initial={false} animate={flap(180)} transition={{ duration: 0.9, ease: EASE }} />
        {/* twine + dried sprig */}
        <motion.div className="absolute inset-0 z-10" initial={false} animate={open ? { opacity: 0, scale: 1.2 } : {}} transition={{ duration: 0.5 }}>
          <div className="absolute inset-y-0 left-[58%] w-1" style={{ background: "repeating-linear-gradient(0deg, #a88352 0 3px, #8a6838 3px 5px)" }} />
          <svg viewBox="0 0 60 80" className="absolute left-[52%] top-6 h-24 w-16">
            {[[-25, 0], [-10, 6], [8, 2], [22, -4]].map(([r, d], i) => <g key={i} transform={`rotate(${r} 30 78)`}><path d={`M30 78V${12 + d}`} stroke="#9a8a5a" strokeWidth="1" />{[0, 1, 2, 3].map((k) => <circle key={k} cx={30 + (k % 2 ? 3 : -3)} cy={14 + d + k * 6} r="2.4" fill="#fffaf0" stroke="#e8dcc0" strokeWidth=".5" />)}</g>)}
          </svg>
        </motion.div>
      </motion.div>
      {open && <Petals colors={["#f3e7cf", "#e8d5b0", "#d9c49a"]} />}
    </div>
  );
}

/* ---------- shared: falling petals / confetti ---------- */
function Petals({ colors, rect }: { colors: string[]; rect?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {Array.from({ length: 26 }).map((_, i) => {
        const x = (i * 37) % 100, d = 2 + (i % 5) * 0.4;
        return (
          <motion.span key={i} className="absolute top-0" style={{ left: `${x}%`, width: rect ? 8 : 12, height: rect ? 12 : 9, background: colors[i % colors.length], borderRadius: rect ? 2 : "60% 0 60% 0" }}
            initial={{ y: -40, rotate: 0, opacity: 0 }} animate={{ y: "105vh", rotate: 360 + i * 20, x: [0, (i % 2 ? 30 : -30), 0], opacity: [0, 1, 1, 0.8] }}
            transition={{ duration: d, delay: 0.3 + (i % 8) * 0.12, ease: "easeIn" }} />
        );
      })}
    </div>
  );
}
