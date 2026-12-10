"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/**
 * Plays a pre-rendered opening video. The first `loopEnd` seconds loop while the
 * guest has not tapped; a tap plays the rest, then the overlay fades into the
 * invitation. If the video cannot play (error, slow network, data saver) the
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
  onOpen: () => void;
  onDone: () => void;
  fallback: React.ReactNode;
};

export default function VideoOpening({ design, lang, src, poster, loopEnd = 2, title, subtitle, guestName, onOpen, onDone, fallback }: Props) {
  const c = design.colors;
  const bn = lang === "bn";
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"loading" | "idle" | "playing" | "fading" | "failed">("loading");
  const opened = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const slow = setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), 5000);
    const ready = () => { clearTimeout(slow); setState((s) => (s === "loading" ? "idle" : s)); v.play().catch(() => {}); };
    const tick = () => {
      if (!opened.current && v.currentTime >= loopEnd) v.currentTime = 0.05;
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
    v.currentTime = Math.max(v.currentTime, loopEnd);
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
      {!opened.current && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 text-center">
          {guestName && <p className="mb-2 text-lg drop-shadow" style={{ color: "#fff", fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display }}>{t(UI.dear, lang)} {guestName}</p>}
          <motion.p className="text-xs uppercase tracking-[0.3em] drop-shadow" style={{ color: "#fff" }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>{t(UI.tapToOpen, lang)}</motion.p>
        </div>
      )}
    </motion.div>
  );
}
