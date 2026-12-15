"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Doves } from "./SceneLayers";

/**
 * Plays a pre-rendered opening video. The first `loopEnd` seconds loop while the
 * guest has not tapped; a tap plays the rest, then the overlay fades into the
 * invitation. With `loopEnd` 0 the first frame holds still until the tap.
 * If the design has a seal, it sits on the doors with the monogram and lifts
 * away on the tap; its birds (layers.doves) fly out as the doors open.
 * If the video cannot play (error, slow network, data saver) the
 * `fallback` (a code-drawn opening) is shown instead.
 */
type Props = {
  design: Design;
  lang: Lang;
  src: string;
  poster?: string;
  loopEnd?: number;
  title: string;
  subtitle: string;
  guestName?: string | null;
  monogram?: string;
  onOpen: () => void;
  onDone: () => void;
  fallback: React.ReactNode;
};

export default function VideoOpening({ design, lang, src, poster, loopEnd = 2, title, subtitle, guestName, monogram, onOpen, onDone, fallback }: Props) {
  const c = design.colors;
  const seal = design.layers?.seal;
  const doves = design.layers?.doves;
  const bn = lang === "bn";
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"loading" | "idle" | "playing" | "fading" | "failed">("loading");
  const isOpen = state === "playing" || state === "fading";
  const opened = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const slow = setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), 5000);
    // loopEnd 0: start playing (so phones actually load the file), then hold the first frame until the tap.
    const hold = () => { if (!opened.current && loopEnd <= 0) { v.pause(); v.currentTime = 0; } };
    let isReady = false;
    const ready = () => {
      if (isReady) return;
      isReady = true; clearTimeout(slow); setState((s) => (s === "loading" ? "idle" : s));
      if (loopEnd > 0) v.play().catch(() => {});
    };
    if (loopEnd <= 0) v.play().then(hold).catch(() => {});
    const tick = () => {
      if (!opened.current && loopEnd > 0 && v.currentTime >= loopEnd) v.currentTime = 0.05;
      if (opened.current && v.duration && v.duration - v.currentTime < 1.2) setState((s) => (s === "playing" ? "fading" : s));
    };
    const ended = () => setState("fading");
    const fail = () => { clearTimeout(slow); setState("failed"); };
    v.addEventListener("canplay", ready);
    v.addEventListener("timeupdate", tick);
    v.addEventListener("ended", ended);
    v.addEventListener("error", fail);
    if (v.readyState >= 3) ready();
    else if (v.error) fail();
    return () => { clearTimeout(slow); v.removeEventListener("canplay", ready); v.removeEventListener("timeupdate", tick); v.removeEventListener("ended", ended); v.removeEventListener("error", fail); };
  }, [loopEnd]);

  useEffect(() => {
    if (state !== "fading") return;
    const id = setTimeout(onDone, 1100);
    return () => clearTimeout(id);
  }, [state, onDone]);

  if (state === "failed") return <>{fallback}</>;

  const start = () => {
    if (opened.current || state === "loading") return;
    opened.current = true;
    const v = ref.current!;
    if (loopEnd > 0) v.currentTime = Math.max(v.currentTime, loopEnd);
    v.play().catch(() => {});
    setState("playing");
    onOpen();
  };

  return (
    <motion.div className="fixed inset-0 z-50 select-none overflow-hidden" style={{ background: c.bg, cursor: opened.current ? "default" : "pointer" }}
      onClick={start} role="button" aria-label={t(UI.open, lang)}
      animate={{ opacity: state === "fading" ? 0 : 1 }} transition={{ duration: 1 }}>
      <video ref={ref} src={src} poster={poster} muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover" />
      {state === "loading" && poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {seal && (
        <motion.div className="pointer-events-none absolute left-1/2 top-1/2 w-[38vw] max-w-[190px]" style={{ x: "-50%", y: "-50%", aspectRatio: "1", filter: "drop-shadow(0 14px 18px rgba(40,20,5,.45))" }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={isOpen ? { scale: [1, 1.12, 0.4], opacity: [1, 1, 0], y: ["-50%", "-58%", "-120%"], rotate: [0, -6, -30] } : { scale: [1, 1.035, 1], opacity: 1 }}
          transition={isOpen ? { duration: 0.9, ease: "easeIn" } : { scale: { duration: 3.2, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.8 } }}>
          <img src={seal} alt="" className="absolute inset-0 h-full w-full" />
          {monogram && <span className="absolute inset-0 flex items-center justify-center text-center leading-none"
            style={{ fontFamily: design.fonts.script, fontSize: "clamp(26px, 9vw, 46px)", color: c.ink, textShadow: "0 1px 0 rgba(255,250,235,.9)" }}>{monogram}</span>}
        </motion.div>
      )}
      {doves && <Doves up={doves.up} down={doves.down} play={isOpen} />}
      {!opened.current && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 text-center">
          {guestName && <p className="mb-2 text-lg drop-shadow" style={{ color: "#fff", fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-xs uppercase tracking-[0.3em] drop-shadow" style={{ color: "#fff" }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>{t(UI.tapToOpen, lang)}</motion.p>
        </div>
      )}
    </motion.div>
  );
}
