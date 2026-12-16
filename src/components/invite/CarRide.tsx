"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/** Image layers for the wedding-car journey (see the "shubhojatra" design). */
export type Ride = {
  /** Far background (fills the scene). */
  sky: string;
  /** Middle strip of trees and houses, and the front road strip. Both tile sideways. */
  trees: string; road: string;
  /** The open-top car with the couple, facing left. Mirrored when it drives right. */
  car: string; carAspect: number;
  /** One wheel, front-on, spun over the car's wheels. x, y = centre, d = diameter, as fractions of the car image. */
  wheel: string; wheels: { x: number; y: number; d: number }[];
  /** Roadside milestone (date) and signboards (one per event). */
  milestone?: string; signs?: string[];
};

export type Stop = { img: string; aspect: number; title: string; sub?: string; /** where the text sits on the image, fractions */ face: { top: number; h: number } };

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
  const spin = useTransform(p, [0, 1], [0, -1080]);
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
          <motion.div key={i} className="relative" style={{ width: stops.length > 1 ? "clamp(96px, 27vw, 180px)" : "clamp(118px, 32vw, 210px)", aspectRatio: String(st.aspect) }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.15 }}>
            <img src={st.img} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 10px 10px rgba(70,20,30,.3))" }} />
            <div className="absolute inset-x-[16%] flex flex-col items-center justify-center text-center leading-tight" style={{ top: `${st.face.top * 100}%`, height: `${st.face.h * 100}%` }}>
              <span className={stops.length > 1 ? "text-[clamp(11px,3.4vw,19px)]" : "text-[clamp(12px,3.6vw,22px)]"} style={{ fontFamily: font, color: "#5a1428" }}>{st.title}</span>
              {st.sub && <span className="mt-0.5 text-[clamp(8px,2.4vw,12px)]" style={{ color: "#7a4a3a" }}>{st.sub}</span>}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* road */}
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 z-[1] h-[22%]"
        style={{ backgroundImage: `url(${ride.road})`, backgroundRepeat: "repeat-x", backgroundSize: "auto 100%", backgroundPosition: roadPos }} />

      {/* the car */}
      <motion.div className="absolute bottom-[5%] z-[2]" style={{ left: carLeft, x: "-50%", width: "min(64%, 560px)", aspectRatio: String(ride.carAspect) }}>
        <motion.div className="relative h-full w-full" style={{ transform: dir === "right" ? "scaleX(-1)" : undefined }}
          animate={{ y: [0, -2.5, 0, -1.5, 0] }} transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}>
          <img src={ride.car} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 14px 10px rgba(60,20,20,.35))" }} />
          {ride.wheels.map((w, i) => (
            <motion.img key={i} src={ride.wheel} alt="" aria-hidden loading="lazy" className="absolute rounded-full"
              style={{ left: `${(w.x - w.d / 2) * 100}%`, top: `${(w.y - (w.d / 2) * ride.carAspect) * 100}%`, width: `${w.d * 100}%`, aspectRatio: "1", rotate: spin }} />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
