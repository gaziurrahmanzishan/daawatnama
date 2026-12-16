"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/** Image-built wedding gate: the frame stays, only the two door leaves swing open onto the stage. */
export type GateLayers = {
  /** Gate with the doorway cut out (transparent), and the two door leaves cut from it. */
  frame: string; left: string; right: string;
  /** Frame image width/height. */
  aspect: number;
  /** Doorway box as fractions of the frame (x, y, w, h); ry = arch height as a fraction of h. */
  door: { x: number; y: number; w: number; h: number; ry: number };
  /** Scenery around the gate: sky (fills the screen) and a ground strip the gate stands on. */
  sky: string; ground?: string;
};

type Props = {
  design: Design;
  lang: Lang;
  gate: GateLayers;
  stage?: string;
  seal?: string;
  monogram: string;
  guestName?: string | null;
  onOpen: () => void;
  onDone: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;

export default function GateOpening({ design, lang, gate, stage, seal, monogram, guestName, onOpen, onDone }: Props) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0); // closed, light, doors open, walk in
  const bn = lang === "bn";
  const g = gate.door;

  const start = () => {
    if (step) return;
    setStep(1);
    onOpen();
    setTimeout(() => setStep(2), 450);
    setTimeout(() => setStep(3), 2100);
    setTimeout(onDone, 3600);
  };

  // The gate fits the screen; its base sits on the ground strip.
  const boxH = `min(80dvh, calc(96vw / ${gate.aspect}))`;

  return (
    <motion.div className="fixed inset-0 z-50 select-none overflow-hidden" style={{ background: design.colors.bg, cursor: step ? "default" : "pointer" }}
      onClick={start} role="button" aria-label={t(UI.open, lang)}
      animate={step === 3 ? { opacity: [1, 1, 0] } : { opacity: 1 }} transition={step === 3 ? { duration: 1.5, times: [0, 0.6, 1] } : {}}>
      <motion.div className="absolute inset-0" style={{ transformOrigin: `50% calc(100% - 7dvh - ${boxH} * ${1 - g.y - g.h * 0.55})` }}
        animate={step === 3 ? { scale: 3.2 } : { scale: 1 }} transition={{ duration: 1.5, ease: [0.55, 0, 0.45, 1] }}>
        {/* scenery */}
        <img src={gate.sky} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 60% at 50% 70%, transparent, rgba(60,20,30,.28))" }} />
        {gate.ground && (
          <div className="absolute inset-x-0 bottom-0" style={{ height: `calc(7dvh + ${boxH} * .06)`, backgroundImage: `url(${gate.ground})`, backgroundRepeat: "repeat-x", backgroundSize: "auto 100%", backgroundPosition: "center bottom" }} />
        )}

        {/* the gate */}
        <div className="absolute left-1/2" style={{ bottom: "7dvh", height: boxH, aspectRatio: String(gate.aspect), transform: "translateX(-50%)", perspective: 1400 }}>
          {/* stage seen through the doorway, lit from inside */}
          <div className="absolute overflow-hidden" style={{ left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: `${g.w * 100}%`, height: `${g.h * 100}%`, borderRadius: `50% 50% 0 0 / ${g.ry * 100}% ${g.ry * 100}% 0 0`, background: "#2a0e16" }}>
            {stage && <motion.img src={stage} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.25, opacity: 0.4 }}
              animate={step >= 2 ? { scale: 1.05, opacity: 1 } : {}} transition={{ duration: 1.6, ease: "easeOut" }} />}
            <motion.div className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 55%, rgba(255,226,170,.85), rgba(255,190,120,.25) 60%, transparent)" }}
              initial={{ opacity: 0 }} animate={step >= 1 ? { opacity: [0, 1, 0.15] } : {}} transition={{ duration: 1.8 }} />
          </div>

          <img src={gate.frame} alt="" className="pointer-events-none absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 20px 26px rgba(60,20,30,.4))" }} />

          {/* door leaves, hinged at the outer edges */}
          <div className="absolute" style={{ left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: `${g.w * 100}%`, height: `${g.h * 100}%`, transformStyle: "preserve-3d" }}>
            {(["left", "right"] as const).map((side) => {
              const L = side === "left";
              return (
                <motion.div key={side} className="absolute top-0 h-full w-1/2" style={{ [side]: 0, transformOrigin: `${side} center`, transformStyle: "preserve-3d" } as React.CSSProperties}
                  initial={false} animate={step >= 2 ? { rotateY: L ? -76 : 76 } : { rotateY: 0 }} transition={{ duration: 1.5, ease: EASE }}>
                  <img src={L ? gate.left : gate.right} alt="" className="absolute inset-0 h-full w-full" />
                  <motion.div className="absolute inset-0" style={{ background: `linear-gradient(${L ? 90 : 270}deg, transparent, rgba(40,10,20,.45))`, WebkitMaskImage: `url(${L ? gate.left : gate.right})`, maskImage: `url(${L ? gate.left : gate.right})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}
                    initial={{ opacity: 0 }} animate={step >= 2 ? { opacity: 1 } : {}} transition={{ duration: 1.2 }} />
                </motion.div>
              );
            })}
            {/* light leaking through the seam when tapped */}
            <motion.div className="pointer-events-none absolute inset-y-[8%] left-1/2 w-[6%] -translate-x-1/2" style={{ background: "linear-gradient(90deg, transparent, rgba(255,236,190,.95), transparent)", filter: "blur(4px)" }}
              initial={{ opacity: 0 }} animate={step === 1 ? { opacity: 1, scaleX: 1.6 } : { opacity: 0 }} transition={{ duration: 0.4 }} />
            {/* monogram seal on the seam */}
            {seal && (
              <motion.div className="pointer-events-none absolute left-1/2 flex items-center justify-center" style={{ top: "58%", width: "34%", aspectRatio: "1", x: "-50%", y: "-50%" }}
                animate={step >= 1 ? { opacity: 0, scale: 1.25 } : { opacity: 1, scale: [1, 1.04, 1] }}
                transition={step >= 1 ? { duration: 0.45 } : { duration: 2.4, repeat: Infinity }}>
                <img src={seal} alt="" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 6px 10px rgba(60,20,10,.45))" }} />
                <span className="relative" style={{ fontFamily: design.fonts.script, fontSize: "clamp(16px, 5vw, 30px)", color: "#5a1a1a", textShadow: "0 1px 0 rgba(255,236,180,.8)" }}>{monogram}</span>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {step === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[7dvh] text-center">
          {guestName && <p className="mb-2 text-lg" style={{ color: design.colors.ink, fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display, textShadow: "0 1px 10px rgba(255,240,230,.9)" }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-sm uppercase tracking-[0.3em]" style={{ color: design.colors.ink, textShadow: "0 1px 8px rgba(255,240,230,.9)" }} animate={{ opacity: [0.45, 1, 0.45] }} transition={{ duration: 2, repeat: Infinity }}>
            {t(UI.tapToOpen, lang)}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}
