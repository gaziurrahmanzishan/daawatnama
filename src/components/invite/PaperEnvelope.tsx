"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Doves } from "./SceneLayers";

/**
 * Image-built envelope opening (Kagoj): the wax seal with the monogram cracks in two,
 * the paper flap lifts on its fold, paper butterflies fly out, the letter slides up out
 * of the pocket, then the envelope drops away and vellum curtains part onto the scene.
 */
export type EnvelopeLayers = {
  /** Pocket (envelope minus flap), flap, flap underside and the inside of the envelope, all on the same canvas. */
  front: string; flap: string; flapUnder: string; back: string;
  /** Width / height of that canvas. */
  aspect: number;
  /** Blank card that slides out. */
  letter: string;
  /** Where the wax seal sits (fractions of the canvas). */
  seal: { src: string; x: number; y: number; w: number };
};

type Props = {
  design: Design;
  lang: Lang;
  monogram: string;
  guestName?: string | null;
  env: EnvelopeLayers;
  stage?: string;
  curtain?: string;
  doves?: { up: string; down: string };
  petals?: string[];
  onOpen: () => void;
  onDone: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;

export default function PaperEnvelope({ design, lang, monogram, guestName, env, stage, curtain, doves, petals = [], onOpen, onDone }: Props) {
  const [step, setStep] = useState(0); // 0 closed, 1 seal cracks, 2 flap lifts, 3 letter out, 4 envelope away + curtains
  const bn = lang === "bn";
  const c = design.colors;

  const start = () => {
    if (step) return;
    setStep(1);
    onOpen();
    setTimeout(() => setStep(2), 550);
    setTimeout(() => setStep(3), 1350);
    setTimeout(() => setStep(4), 2700);
    setTimeout(onDone, 4900);
  };

  const box = { aspectRatio: String(env.aspect), height: `min(78dvh, calc(86vw / ${env.aspect}))` };
  const half = (L: boolean) => ({ clipPath: L ? "polygon(0 0, 55% 0, 47% 38%, 56% 62%, 49% 100%, 0 100%)" : "polygon(53% 0, 100% 0, 100% 100%, 47% 100%, 54% 62%, 45% 38%)" });

  return (
    <motion.div className="fixed inset-0 z-50 select-none overflow-hidden"
      style={{ background: c.bg, perspective: 1400, cursor: step ? "default" : "pointer" }}
      onClick={start} role="button" aria-label={t(UI.open, lang)}
      animate={step >= 4 ? { opacity: [1, 1, 0] } : { opacity: 1 }}
      transition={step >= 4 ? { duration: 2.2, times: [0, 0.75, 1] } : {}}>

      {/* the linen tabletop scene behind everything */}
      {stage && (
        <motion.img src={stage} alt="" className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.15, filter: "blur(3px) brightness(.92)" }}
          animate={step >= 4 ? { scale: 1.02, filter: "blur(0px) brightness(1)" } : {}} transition={{ duration: 2.2, ease: "easeOut" }} />
      )}

      {/* vellum curtains, closed until the envelope has gone */}
      {curtain && (["left", "right"] as const).map((side) => {
        const L = side === "left";
        return (
          <motion.img key={side} src={curtain} alt="" className="absolute top-0 h-full w-[56%] object-cover"
            style={{ [side]: "-3%", transformOrigin: `${side} top`, transform: L ? undefined : "scaleX(-1)", filter: "drop-shadow(0 10px 18px rgba(60,40,20,.25))" } as React.CSSProperties}
            initial={false}
            animate={step >= 4 ? { x: L ? "-78%" : "78%", rotate: L ? -3 : 3, opacity: 0.9 } : { x: "0%" }}
            transition={{ duration: 1.7, ease: EASE, delay: 0.15 }} />
        );
      })}

      {/* the envelope */}
      <motion.div className="absolute left-1/2 top-1/2" style={{ ...box, x: "-50%", y: "-50%", transformStyle: "preserve-3d" }}
        initial={{ rotateX: 8, scale: 0.96 }}
        animate={step >= 4 ? { y: "40%", rotateX: 18, scale: 0.85, opacity: 0 } : step >= 1 ? { rotateX: 0, scale: 1 } : { rotateX: 8, scale: 0.96 }}
        transition={step >= 4 ? { duration: 1.1, ease: "easeIn" } : { duration: 0.6, ease: EASE }}>
        <motion.div className="absolute inset-0" style={{ filter: "drop-shadow(0 26px 34px rgba(60,40,20,.38))", transformStyle: "preserve-3d" }}
          animate={step === 0 ? { y: [0, -6, 0] } : { y: 0 }} transition={step === 0 ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}>
          <img src={env.back} alt="" className="absolute inset-0 h-full w-full" />

          {/* the letter slides up out of the pocket */}
          <motion.div className="absolute left-[7%] top-[5%] w-[86%]" style={{ aspectRatio: "720 / 1080" }}
            initial={false}
            animate={step >= 4 ? { y: "-62%", scale: 1.25, opacity: 0 } : step >= 3 ? { y: "-58%" } : { y: "0%" }}
            transition={step >= 4 ? { duration: 1, ease: "easeIn" } : { duration: 1.2, ease: EASE }}>
            <img src={env.letter} alt="" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 -4px 10px rgba(60,40,20,.18))" }} />
            <div className="absolute inset-x-0 top-[16%] text-center">
              <p className="text-[10px] uppercase tracking-[0.35em]" style={{ color: c.muted }}>{t(UI.youAreInvited, lang)}</p>
              <p className="mt-3 text-4xl leading-none" style={{ fontFamily: design.fonts.script, color: c.ink }}>{monogram}</p>
            </div>
          </motion.div>

          <img src={env.front} alt="" className="absolute inset-0 h-full w-full" />

          {/* the flap lifts on its fold; its underside shows once it is past upright */}
          <motion.div className="absolute inset-0" style={{ transformOrigin: "50% 0%", transformStyle: "preserve-3d", zIndex: step >= 3 ? 0 : 2 }}
            initial={false} animate={{ rotateX: step >= 2 ? 178 : 0 }} transition={{ duration: 0.95, ease: EASE }}>
            <img src={env.flap} alt="" className="absolute inset-0 h-full w-full" style={{ backfaceVisibility: "hidden" }} />
            <img src={env.flapUnder} alt="" className="absolute inset-0 h-full w-full" style={{ backfaceVisibility: "hidden", transform: "rotateX(180deg)" }} />
          </motion.div>

          {/* wax seal with the monogram: cracks down the middle and both halves fall away */}
          <div className="pointer-events-none absolute" style={{ left: `${env.seal.x * 100}%`, top: `${env.seal.y * 100}%`, width: `${env.seal.w * 100}%`, aspectRatio: "1", transform: "translate(-50%, -50%)", zIndex: 3 }}>
            {[true, false].map((L) => (
              <motion.div key={String(L)} className="absolute inset-0" style={{ ...half(L), filter: "drop-shadow(0 6px 8px rgba(60,10,10,.35))" }}
                initial={false}
                animate={step >= 1 ? { x: L ? -26 : 26, y: 140, rotate: L ? -28 : 24, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                transition={step >= 1 ? { duration: 1.1, ease: [0.5, 0, 0.75, 0.2], delay: 0.18 } : {}}>
                <img src={env.seal.src} alt="" className="absolute inset-0 h-full w-full" />
                <span className="absolute inset-0 flex items-center justify-center leading-none"
                  style={{ fontFamily: design.fonts.display, fontWeight: 600, fontSize: "clamp(20px, 7vw, 38px)", color: "#4a090d", textShadow: "0 1.5px 0 rgba(255,175,150,.55), 0 -1px 0 rgba(30,0,0,.6)" }}>{monogram}</span>
              </motion.div>
            ))}
            {/* hairline crack flash */}
            <motion.span className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,230,200,.9), transparent)" }}
              initial={{ opacity: 0, scale: 0.4 }} animate={step >= 1 ? { opacity: [0, 0.9, 0], scale: [0.4, 1.1, 1.3] } : {}} transition={{ duration: 0.45 }} />
          </div>
        </motion.div>
      </motion.div>

      {doves && <Doves up={doves.up} down={doves.down} play={step >= 2} />}

      {/* dried petals tumble out with the letter */}
      {step >= 3 && petals.length > 0 && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-30">
          {Array.from({ length: 14 }, (_, i) => {
            const ang = (i / 14) * Math.PI * 2, dist = 28 + (i % 4) * 9;
            return (
              <motion.img key={i} src={petals[i % petals.length]} alt="" className="absolute left-1/2 top-[38%]"
                style={{ width: 22 + (i % 5) * 6, filter: "drop-shadow(0 3px 3px rgba(60,30,10,.25))" }}
                initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.5 }}
                animate={{ x: `${Math.cos(ang) * dist}vw`, y: [`0vh`, `${Math.sin(ang) * dist * 0.5 - 12}vh`, `${60 + (i % 3) * 10}vh`], opacity: [0, 1, 1, 0], rotate: 220 + i * 40, scale: 1 }}
                transition={{ duration: 2.6 + (i % 4) * 0.3, ease: "easeOut", delay: (i % 5) * 0.06 }} />
            );
          })}
        </div>
      )}

      {step === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-40 text-center">
          {guestName && <p className="mb-2 text-lg" style={{ color: c.ink, fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display, textShadow: "0 1px 8px rgba(255,255,255,.8)" }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-xs uppercase tracking-[0.3em]" style={{ color: c.ink, textShadow: "0 1px 8px rgba(255,255,255,.9)" }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>{t(UI.tapToOpen, lang)}</motion.p>
        </div>
      )}
    </motion.div>
  );
}
