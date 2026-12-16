"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";

/**
 * Pre-lit image layers that make a design feel 3D: a chandelier that drops in and lights up,
 * embroidered side borders that move with parallax, and so on. Used only when a design
 * supplies the images (see Design.layers in the registry).
 */

/** Chandelier hanging at the top of the hero: drops in on its chain, sways, then lights up. */
export function Chandelier({ off, on, play, delay = 0, className = "w-[54%] max-w-[260px]", aspect = 832 / 1248 }: { off: string; on: string; play: boolean; delay?: number; className?: string; aspect?: number }) {
  return (
    <motion.div
      className={`pointer-events-none absolute left-1/2 top-0 z-10 ${className}`}
      style={{ x: "-50%", transformOrigin: "50% 0%", aspectRatio: aspect, marginTop: aspect > 1 ? 0 : "-14%" }}
      initial={{ y: "-105%" }}
      animate={play ? { y: "0%", rotate: [0, 2.2, -1.6, 1, -0.5, 0] } : {}}
      transition={{ y: { duration: 1.8, delay, ease: [0.22, 1.2, 0.36, 1] }, rotate: { duration: 4, delay: delay + 1.2, ease: "easeInOut" } }}
    >
      <img src={off} alt="" className="absolute inset-0 h-full w-full" />
      <motion.img src={on} alt="" className="absolute inset-0 h-full w-full"
        initial={{ opacity: 0 }} animate={play ? { opacity: [0, 0.6, 0.3, 1] } : {}}
        transition={{ duration: 1.1, delay: delay + 2.1, times: [0, 0.3, 0.5, 1] }} />
      {/* warm bloom around the candles */}
      <motion.div className="absolute left-1/2 top-[58%] h-[70%] w-[130%] rounded-full"
        style={{ x: "-50%", y: "-50%", background: "radial-gradient(closest-side, rgba(255,196,110,.55), rgba(255,170,80,.18) 55%, transparent)", mixBlendMode: "screen" }}
        initial={{ opacity: 0 }} animate={play ? { opacity: [0, 1, 0.85, 1] } : {}}
        transition={{ duration: 2.4, delay: delay + 2.1, times: [0, 0.4, 0.7, 1] }} />
    </motion.div>
  );
}

/** Two tall embroidered strips down the sides of the page, scrolling a little faster than the text. */
export function SideBorders({ src }: { src: string }) {
  const { scrollY } = useScroll();
  const pos = useTransform(scrollY, (y) => `0px ${-y * 0.35}px`);
  const strip = "pointer-events-none fixed top-0 z-20 h-dvh w-[22px] sm:w-[34px]";
  const bg = { backgroundImage: `url(${src})`, backgroundRepeat: "repeat-y", backgroundSize: "100% auto", backgroundPosition: pos, filter: "drop-shadow(0 0 6px rgba(0,0,0,.45))" };
  return (
    <>
      <motion.div aria-hidden className={strip} style={{ ...bg, left: "max(0px, calc(50% - 300px))" }}
        initial={{ y: "-100%" }} animate={{ y: 0 }} transition={{ duration: 1.4, ease: "easeOut", delay: 0.4 }} />
      <motion.div aria-hidden className={strip} style={{ ...bg, right: "max(0px, calc(50% - 300px))", scaleX: -1 }}
        initial={{ y: "-100%" }} animate={{ y: 0 }} transition={{ duration: 1.4, ease: "easeOut", delay: 0.55 }} />
    </>
  );
}

/** Gold rope down the middle of the day's timeline with a bead that slides down as you scroll. */
export function RopeAndBead({ rope, bead, target, steps, onStep }: {
  rope: string; bead: string; target: React.RefObject<HTMLElement | null>; steps: number; onStep: (i: number) => void;
}) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 65%", "end 45%"] });
  const top = useTransform(scrollYProgress, (p) => `${Math.min(1, Math.max(0, p)) * 100}%`);
  const spin = useTransform(scrollYProgress, [0, 1], [0, 540]);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (steps < 1) return;
    onStep(Math.round(Math.min(1, Math.max(0, p)) * (steps - 1)));
  });
  return (
    <>
      <span aria-hidden className="absolute left-1/2 top-0 bottom-0 w-[9px] -translate-x-1/2"
        style={{ backgroundImage: `url(${rope})`, backgroundRepeat: "repeat-y", backgroundSize: "100% auto", filter: "drop-shadow(1px 2px 2px rgba(0,0,0,.35))" }} />
      <motion.img aria-hidden src={bead} alt="" className="absolute left-1/2 z-20 h-9 w-9"
        style={{ top, x: "-50%", y: "-50%", rotate: spin, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.45)) drop-shadow(0 0 10px rgba(255,200,90,.55))" }} />
    </>
  );
}

const FLOCK = [
  { x: -38, y: -118, s: 0.95, d: 0, t: 2.6 },
  { x: 34, y: -125, s: 0.8, d: 0.12, t: 2.8 },
  { x: -12, y: -130, s: 0.7, d: 0.25, t: 2.5 },
  { x: 46, y: -105, s: 1.05, d: 0.35, t: 2.9 },
  { x: -48, y: -100, s: 0.75, d: 0.45, t: 2.7 },
  { x: 18, y: -122, s: 0.6, d: 0.55, t: 2.4 },
];

/** White doves that burst out from behind the box and fly up and away, flapping. */
export function Doves({ up, down, play }: { up: string; down: string; play: boolean }) {
  if (!play) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {FLOCK.map((b, i) => (
        <motion.div key={i} className="absolute top-[50%] w-[40vw] max-w-[210px]"
          style={{ aspectRatio: "1", left: "calc(50% - min(20vw, 105px))", marginTop: "calc(-1 * min(20vw, 105px))", filter: "drop-shadow(0 10px 14px rgba(0,0,0,.35))" }}
          initial={{ x: "0vw", y: "0vh", scale: 0.45 * b.s, opacity: 0 }}
          animate={{ x: `${b.x}vw`, y: `${b.y}vh`, scale: b.s, opacity: [0, 1, 1, 1] }}
          transition={{ duration: b.t + 0.8, delay: b.d, ease: [0.25, 0.05, 0.45, 1] }}>
          <div className="relative h-full w-full" style={{ transform: b.x < 0 ? "scaleX(-1)" : undefined }}>
            <img src={up} alt="" className="dove-a absolute inset-0 h-full w-full" style={{ animationDelay: `${-i * 0.07}s` }} />
            <img src={down} alt="" className="dove-b absolute inset-0 h-full w-full" style={{ animationDelay: `${-i * 0.07}s` }} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Fixed pseudo-random spread so server and client render the same petals.
const PETALS = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * 100, drift: (r(2) - 0.5) * 30, size: 18 + r(3) * 22, delay: r(4) * 2.6, dur: 5.5 + r(5) * 3.5, spin: (r(6) - 0.5) * 720 };
});

/** Rose petals that drift down across the screen once, after the card opens. With `loop`, a few keep falling the whole time (fewer on phones). */
export function PetalRain({ petals, play, loop }: { petals: string[]; play: boolean; loop?: boolean }) {
  if (!play || !petals.length) return null;
  const list = loop ? PETALS.slice(0, 12) : PETALS;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {list.map((p, i) => (
        <motion.img key={i} src={petals[i % petals.length]} alt="" className={`absolute top-0 ${loop && i % 3 === 2 ? "max-sm:hidden" : ""}`}
          style={{ left: `${p.x}%`, width: p.size, filter: "drop-shadow(0 3px 3px rgba(80,10,10,.25))" }}
          initial={{ y: "-12vh", x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: "112vh", x: [0, p.drift, -p.drift / 2, p.drift], rotate: p.spin, opacity: [0, 1, 1, 0.9] }}
          transition={loop
            ? { duration: p.dur * 1.8, delay: p.delay * 3, ease: "linear", repeat: Infinity, repeatDelay: p.delay * 2 }
            : { duration: p.dur, delay: p.delay, ease: "linear" }} />
      ))}
    </div>
  );
}

/** A small pre-lit object (letter box, gift box...) that floats gently above a section. */
export function Prop({ src, className = "w-36" }: { src: string; className?: string }) {
  return (
    <motion.div className={`mx-auto ${className}`} initial={{ opacity: 0, y: 24, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <motion.img src={src} alt="" aria-hidden loading="lazy" className="w-full" style={{ filter: "drop-shadow(0 18px 20px rgba(70,20,10,.28))" }}
        animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
    </motion.div>
  );
}
