"use client";

import { motion } from "motion/react";

const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 91.7 + n * 37.1) * 9731.3) % 1 + 1) % 1;
  return { x: 6 + r(1) * 88, y: 3 + r(2) * 30, d: 1.4 + r(3) * 2, delay: r(4) * 2 };
});

/** The couple seated together on the wedding stage, with the names above and the fairy lights twinkling. */
export default function StageScene({ src, eyebrow, names, sub, font, radius, className = "mt-20" }: { src: string; eyebrow: string; names: string; sub?: string; font: string; radius: string; className?: string }) {
  return (
    <motion.section className={`relative overflow-hidden ${className}`} style={{ borderRadius: radius, aspectRatio: "2 / 3", boxShadow: "0 30px 60px -30px rgba(80,20,40,.55)" }}
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9 }}>
      <motion.img src={src} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 3, ease: "easeOut" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(30,8,18,.62) 0%, rgba(30,8,18,.18) 30%, transparent 45%)" }} />
      {/* fairy lights twinkle */}
      {SPARKS.map((s, i) => (
        <motion.span key={i} aria-hidden className="absolute rounded-full"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.d * 4, height: s.d * 4, background: "radial-gradient(circle, #fff7d6 0%, rgba(255,214,140,.7) 35%, transparent 70%)" }}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.25, 0.8] }} transition={{ duration: 1.8 + s.delay, delay: s.delay, repeat: Infinity, ease: "easeInOut" }} />
      ))}
      <div className="relative px-6 pt-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.4em]" style={{ color: "#ffe7c2" }}>{eyebrow}</p>
        <p className="mt-3 text-4xl leading-tight sm:text-5xl" style={{ fontFamily: font, color: "#fff4e4", textShadow: "0 2px 18px rgba(0,0,0,.5)" }}>{names}</p>
        {sub && <p className="mt-3 text-sm tracking-[0.15em]" style={{ color: "#ffe7c2", textShadow: "0 1px 8px rgba(0,0,0,.5)" }}>{sub}</p>}
      </div>
    </motion.section>
  );
}
