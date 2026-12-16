"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Image layers for the wedding-car journey (see the "shubhojatra" design). */
export type Ride = {
  /** Far background (fills the scene). */
  sky: string;
  /** Middle strip of trees and houses, and the front road strip. Both tile sideways. */
  trees: string; road: string;
  /** The open-top car with the couple, facing left. Mirrored when it drives right. */
  car: string; carAspect: number;
  /** The car's own wheel discs (cut from the car picture), spun in place. x, y = centre, d = disc diameter, as fractions of the car image. */
  wheels: { src: string; x: number; y: number; d: number }[];
  /** Tyre diameter as a fraction of the car width, so the spin matches the distance driven. */
  tyre: number;
  /** Roadside milestone (date) and signboards (one per event). */
  milestone?: string; signs?: string[];
  /** Milestone width/height and where its blank face is (fractions), when it differs from the first one. */
  milestoneAspect?: number; milestoneFace?: { top: number; h: number; left?: number; w?: number };
};

export type Stop = {
  img: string; aspect: number;
  /** big: one large bold line (the day) above the title. */
  big?: string; title: string; sub?: string;
  /** where the blank face sits on the image, fractions (left/w default to a centred 68%) */
  face: { top: number; h: number; left?: number; w?: number };
};

type Props = {
  ride: Ride;
  dir: "left" | "right";
  stops: Stop[];
  caption?: string;
  font: string;
  ink: string;
  /** Editor preview: stay inside the frame instead of spanning the window. */
  preview?: boolean;
};

/**
 * A side-on road scene that plays as the guest scrolls: the car crosses the screen,
 * its wheels spin, and the sky, trees and road slide at different speeds for depth.
 * Roadside stops (milestone, signboards) ride with the road, so the car passes them.
 */
export default function CarRide({ ride, dir, stops, caption, font, ink, preview }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const s = dir === "left" ? 1 : -1;
  // Car crosses from one side to the other while the scene is on screen.
  const carLeft = useTransform(p, [0.12, 0.88], dir === "left" ? ["118%", "-18%"] : ["-18%", "118%"]);
  // Wheels roll by exactly the distance the car covers over the road (car travel + road slide).
  const [w, setW] = useState(390);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const carW = Math.min(0.64 * w, 560);
  const spin = useTransform(p, (v) => {
    const travel = (Math.min(Math.max((v - 0.12) / 0.76, 0), 1)) * 1.36 * w; // across the screen
    const dist = travel + 840 * v; // plus the road sliding the other way
    return -(dist / (Math.PI * ride.tyre * carW)) * 360;
  });
  // The world slides the other way, a little, at three speeds.
  const skyX = useTransform(p, [0, 1], [-20 * s, 20 * s]);
  const treesX = useTransform(p, [0, 1], [-160 * s, 160 * s]);
  const roadX = useTransform(p, [0, 1], [-420 * s, 420 * s]);
  const treesPos = useTransform(treesX, (v) => `${v}px 100%`);
  const roadPos = useTransform(roadX, (v) => `${v}px 100%`);

  return (
    <div ref={ref} className={`relative overflow-hidden ${preview ? "w-full" : "left-1/2 w-screen -translate-x-1/2"}`}
      style={{ height: "clamp(360px, 96vw, 560px)" }} aria-hidden={!caption}>
      <motion.img src={ride.sky} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover" style={{ x: skyX }} />
      {/* soft fade into the page at top and bottom */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(180deg, var(--c-bg) 0%, transparent 16%, transparent 88%, var(--c-bg) 100%)" }} />

      {caption && (
        <motion.p className="absolute inset-x-0 top-[9%] z-[3] px-6 text-center text-3xl sm:text-4xl"
          style={{ fontFamily: font, color: ink, textShadow: "0 2px 14px rgba(255,245,235,.9)" }}
          initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9 }}>
          {caption}
        </motion.p>
      )}

      {/* trees and village */}
      <motion.div aria-hidden className="absolute inset-x-0 bottom-[17%] h-[34%]"
        style={{ backgroundImage: `url(${ride.trees})`, backgroundRepeat: "repeat-x", backgroundSize: "auto 100%", backgroundPosition: treesPos }} />

      {/* roadside stops, riding with the road */}
      <motion.div className="absolute inset-x-0 bottom-[15%] z-[1] flex items-end justify-around px-[2%]" style={{ x: roadX }}>
        {stops.map((st, i) => (
          <motion.div key={i} className="relative" style={{ width: stops.length > 1 ? "clamp(96px, 27vw, 180px)" : "clamp(118px, 32vw, 210px)", aspectRatio: String(st.aspect), containerType: "inline-size" }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.15 }}>
            <img src={st.img} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 10px 10px rgba(70,20,30,.3))" }} />
            <div className="absolute flex flex-col items-center justify-center text-center leading-tight"
              style={{ top: `${st.face.top * 100}%`, height: `${st.face.h * 100}%`, left: `${(st.face.left ?? 0.16) * 100}%`, width: `${(st.face.w ?? 0.68) * 100}%` }}>
              {st.big && <span className="text-[30cqw] font-bold leading-none" style={{ fontFamily: "var(--f-heading)", color: "#8a1c3c", textShadow: "0 1px 0 rgba(255,255,255,.7)" }}>{st.big}</span>}
              <span className={`font-bold leading-tight [text-wrap:balance] ${st.big ? "mt-1 text-[10.5cqw]" : "text-[12.5cqw]"}`} style={{ fontFamily: "var(--f-heading)", color: "#5a1428" }}>{st.title}</span>
              {st.sub && <span className="mt-0.5 text-[8cqw] font-semibold leading-tight" style={{ color: "#7a4a3a" }}>{st.sub}</span>}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* road */}
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 z-[1] h-[22%]"
        style={{ backgroundImage: `url(${ride.road})`, backgroundRepeat: "repeat-x", backgroundSize: "auto 100%", backgroundPosition: roadPos }} />

      {/* the car */}
      <motion.div className="absolute bottom-[5%] z-[2]" style={{ left: carLeft, x: "-50%", width: "min(64%, 560px)", aspectRatio: String(ride.carAspect) }}>
        <motion.div className="relative h-full w-full" style={{ scaleX: dir === "right" ? -1 : 1 }}>
          {/* the body rocks gently on its springs; the wheels stay on the road */}
          <motion.img src={ride.car} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 14px 10px rgba(60,20,20,.35))" }}
            animate={{ y: [0, -1.5, 0, -1, 0] }} transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }} />
          {ride.wheels.map((wh, i) => (
            <motion.img key={i} src={wh.src} alt="" aria-hidden loading="lazy" className="absolute"
              style={{ left: `${(wh.x - wh.d / 2) * 100}%`, top: `${(wh.y - (wh.d / 2) * ride.carAspect) * 100}%`, width: `${wh.d * 100}%`, aspectRatio: "1", rotate: spin }} />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
