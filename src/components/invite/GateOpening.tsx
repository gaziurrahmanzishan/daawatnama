"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/** Full-screen gate picture; only its two door leaves (cut from the same picture) swing open. */
export type GateLayers = {
  /** The whole gate scene, and its two door leaves cut out of it. */
  image: string; left: string; right: string;
  /** Scene width/height. */
  aspect: number;
  /** Where the doors sit in the scene, as fractions (x, y, w, h). */
  door: { x: number; y: number; w: number; h: number };
};

type Props = {
  design: Design;
  lang: Lang;
  gate: GateLayers;
  stage?: string;
  guestName?: string | null;
  onOpen: () => void;
  onDone: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;

/**
 * The guest sees the decorated gate filling the screen. Tap: the two doors swing inward,
 * the stage shows through the doorway, and the camera moves forward through the door.
 */
export default function GateOpening({ design, lang, gate, stage, guestName, onOpen, onDone }: Props) {
  const [step, setStep] = useState<0 | 1 | 2>(0); // closed, doors open, walk in
  const [walk, setWalk] = useState({ zoom: 3, x: 0, y: 0 });
  const bn = lang === "bn";
  const d = gate.door;

  const start = () => {
    if (step) return;
    // Walk in until the doorway (the stage) fills the whole screen, centred.
    const vw = window.innerWidth, vh = window.innerHeight;
    const sw = Math.max(vw, vh * gate.aspect), sh = sw / gate.aspect;
    const zoom = Math.max(vw / (d.w * sw), vh / (d.h * sh)) * 1.03;
    setWalk({ zoom, x: -(d.x + d.w / 2 - 0.5) * sw, y: -(d.y + d.h / 2 - 0.5) * sh });
    setStep(1);
    onOpen();
    setTimeout(() => setStep(2), 1500);
    setTimeout(onDone, 3300);
  };

  const p = (n: number) => `${n * 100}%`;

  return (
    <motion.div className="fixed inset-0 z-50 select-none overflow-hidden" style={{ background: "#2a0e16", cursor: step ? "default" : "pointer" }}
      onClick={start} role="button" aria-label={t(UI.open, lang)}
      animate={step === 2 ? { opacity: [1, 1, 0] } : { opacity: 1 }} transition={step === 2 ? { duration: 1.8, times: [0, 0.7, 1] } : {}}>
      {/* the camera: slides the doorway to the centre while it moves in */}
      <motion.div className="absolute inset-0" animate={step === 2 ? { x: walk.x, y: walk.y } : { x: 0, y: 0 }} transition={{ duration: 1.8, ease: [0.5, 0, 0.3, 1] }}>
      {/* the scene covers the screen and keeps its proportions */}
      <motion.div className="absolute left-1/2 top-1/2"
        style={{ width: `max(100vw, 100dvh * ${gate.aspect})`, aspectRatio: String(gate.aspect), x: "-50%", y: "-50%", transformOrigin: `${p(d.x + d.w / 2)} ${p(d.y + d.h / 2)}` }}
        animate={step === 2 ? { scale: walk.zoom } : { scale: 1 }} transition={{ duration: 1.8, ease: [0.5, 0, 0.3, 1] }}>
        {/* stage behind the doors */}
        <div className="absolute overflow-hidden" style={{ left: p(d.x), top: p(d.y), width: p(d.w), height: p(d.h), background: "#2a0e16" }}>
          {stage && <img src={stage} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        </div>

        {/* the gate picture with the doorway left open */}
        <img src={gate.image} alt="" className="absolute inset-0 h-full w-full"
          style={{ clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 ${p(d.y)}, ${p(d.x)} ${p(d.y)}, ${p(d.x)} ${p(d.y + d.h)}, ${p(d.x + d.w)} ${p(d.y + d.h)}, ${p(d.x + d.w)} ${p(d.y)}, 0 ${p(d.y)})` }} />

        {/* the two doors, hinged at their outer edges, opening inward */}
        <div className="absolute" style={{ left: p(d.x), top: p(d.y), width: p(d.w), height: p(d.h), perspective: 1600, transformStyle: "preserve-3d" }}>
          {(["left", "right"] as const).map((side) => {
            const L = side === "left";
            return (
              <motion.div key={side} className="absolute top-0 h-full w-1/2" style={{ [side]: 0, transformOrigin: `${side} center` } as React.CSSProperties}
                initial={false} animate={step >= 1 ? { rotateY: L ? 80 : -80 } : { rotateY: 0 }} transition={{ duration: 1.6, ease: EASE }}>
                <img src={L ? gate.left : gate.right} alt="" className="absolute inset-0 h-full w-full" />
                {/* the leaf darkens as it turns away from the light */}
                <motion.div className="absolute inset-0" style={{ background: "rgba(40,12,18,.55)" }}
                  initial={false} animate={{ opacity: step >= 1 ? 1 : 0 }} transition={{ duration: 1.6, ease: EASE }} />
              </motion.div>
            );
          })}
        </div>
      </motion.div>
      </motion.div>

      {step === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[6dvh] text-center">
          {guestName && <p className="mb-2 text-lg" style={{ color: design.colors.ink, fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display, textShadow: "0 1px 10px rgba(255,240,230,.9)" }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-sm uppercase tracking-[0.3em]" style={{ color: design.colors.ink, textShadow: "0 1px 8px rgba(255,240,230,.9)" }} animate={{ opacity: [0.45, 1, 0.45] }} transition={{ duration: 2, repeat: Infinity }}>
            {t(UI.tapToOpen, lang)}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}
