"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export { OPENINGS } from "@/designs/openings";
import RoyalOpening, { type Layers } from "./RoyalOpening";
import Opening3D, { type Opening3DProps } from "./Openings3D";
import VideoOpening from "./VideoOpening";
import PaperEnvelope from "./PaperEnvelope";
import GateOpening from "./GateOpening";
import LoomOpening from "./LoomOpening";


type Props = {
  design: Design;
  lang: Lang;
  opening: string;
  title: string;
  subtitle: string;
  guestName?: string | null;
  monogram?: string;
  heroImage?: string;
  layers?: Layers;
  onOpen: () => void;
};

const EASE = [0.65, 0, 0.35, 1] as const;

export default function Opening(props: Props) {
  const [done, setDone] = useState(false);
  if (done) return null;
  const finish = () => setDone(true);
  const { design } = props;

  const G = design.layers;
  const render = (kind: string): React.ReactNode => {
    if (kind === "video") {
      const fallbackKind = design.defaultOpening === "video" ? "royal" : design.defaultOpening;
      if (!design.video) return render(fallbackKind);
      return <VideoOpening design={design} lang={props.lang} src={design.video} poster={design.videoPoster} loopEnd={design.videoLoop} monogram={props.monogram} title={props.title} subtitle={props.subtitle} guestName={props.guestName} onOpen={props.onOpen} onDone={finish} fallback={render(fallbackKind)} />;
    }
    if (kind === "loom") {
      return <LoomOpening design={design} lang={props.lang} title={props.title} subtitle={props.subtitle} guestName={props.guestName} onOpen={props.onOpen} onDone={finish} />;
    }
    if (kind === "royal" && G?.gate) {
      return <GateOpening design={design} lang={props.lang} gate={G.gate} stage={G.stage} guestName={props.guestName} onOpen={props.onOpen} onDone={finish} />;
    }
    if (kind === "royal") {
      return <RoyalOpening design={design} lang={props.lang} title={props.title} subtitle={props.subtitle} monogram={props.monogram ?? ""} guestName={props.guestName} heroImage={props.heroImage} layers={props.layers} onOpen={props.onOpen} onDone={finish} />;
    }
    const L = design.layers;
    if (kind === "envelope" && L?.envelope) {
      return <PaperEnvelope design={design} lang={props.lang} monogram={props.monogram ?? ""} guestName={props.guestName} env={L.envelope} stage={L.stage} curtain={L.curtain} doves={L.doves} petals={L.petals} onOpen={props.onOpen} onDone={finish} />;
    }
    if (["garland", "bloom", "arch", "popup", "envelope"].includes(kind)) {
      return <Opening3D kind={kind as Opening3DProps["kind"]} design={design} lang={props.lang} title={props.title} subtitle={props.subtitle} guestName={props.guestName} heroImage={props.heroImage} onOpen={props.onOpen} onDone={finish} />;
    }
    return <ClassicOpening {...props} opening={kind} />;
  };
  return <>{render(props.opening)}</>;
}

function ClassicOpening({ design, lang, opening, title, subtitle, guestName, onOpen }: Props) {
  const [phase, setPhase] = useState<"cover" | "opening" | "done">("cover");
  const c = design.colors;
  const bn = lang === "bn";

  const start = () => {
    if (phase !== "cover") return;
    setPhase("opening");
    onOpen();
    setTimeout(() => setPhase("done"), 2100);
  };

  const face = (
    <CoverFace design={design} lang={lang} title={title} subtitle={subtitle} guestName={guestName} bn={bn} />
  );

  if (phase === "done") return null;
  const opened = phase === "opening";

  return (
    <div
      className="fixed inset-0 z-50 cursor-pointer select-none overflow-hidden"
      style={{ perspective: 1400 }}
      onClick={start}
      role="button"
      aria-label={t(UI.open, lang)}
    >
      <AnimatePresence>
        <Exit kind={opening} opened={opened} design={design} face={face} />
      </AnimatePresence>
      {!opened && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-10 text-center text-sm tracking-[0.3em] uppercase"
          style={{ color: c.muted }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {t(UI.tapToOpen, lang)}
        </motion.div>
      )}
    </div>
  );
}

function CoverFace({ design, title, subtitle, guestName, bn, lang }: { design: Design; lang: Lang; title: string; subtitle: string; guestName?: string | null; bn: boolean }) {
  const c = design.colors;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center" style={{ background: c.bg, color: c.ink }}>
      {guestName && (
        <div className="mb-6">
          <div className="text-sm opacity-70" style={{ fontFamily: bn ? design.fonts.bnBody : design.fonts.body }}>
            {t(UI.dear, lang)}
          </div>
          <div className="text-2xl" style={{ fontFamily: bn ? design.fonts.bnDisplay : design.fonts.display, color: c.accent }}>
            {guestName}
          </div>
        </div>
      )}
      <div className="text-xs tracking-[0.35em] uppercase opacity-70" style={{ fontFamily: bn ? design.fonts.bnBody : design.fonts.body }}>
        {subtitle}
      </div>
      <div className="mt-3 text-5xl leading-tight" style={{ fontFamily: bn ? design.fonts.bnDisplay : design.fonts.script, color: c.accent }}>
        {title}
      </div>
      <div className="mt-8 h-px w-24" style={{ background: c.accent }} />
    </div>
  );
}

function Exit({ kind, opened, design, face }: { kind: string; opened: boolean; design: Design; face: React.ReactNode }) {
  const c = design.colors;
  const full = "absolute inset-0";

  switch (kind) {
    case "thread":
      return (
        <>
          <motion.div className={`${full} overflow-hidden`} style={{ clipPath: "inset(0 0 50% 0)" }} animate={opened ? { y: "-55%" } : {}} transition={{ delay: 0.9, duration: 1.1, ease: EASE }}>
            {face}
          </motion.div>
          <motion.div className={`${full} overflow-hidden`} style={{ clipPath: "inset(50% 0 0 0)" }} animate={opened ? { y: "55%" } : {}} transition={{ delay: 0.9, duration: 1.1, ease: EASE }}>
            {face}
          </motion.div>
          <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-full -translate-y-1/2" viewBox="0 0 100 4" preserveAspectRatio="none">
            <motion.path d="M0 2 H100" stroke={c.accent} strokeWidth="0.6" strokeDasharray="2 1.5" fill="none"
              initial={{ pathLength: 0 }} animate={opened ? { pathLength: 1, opacity: [1, 1, 0] } : { pathLength: 0.08 }}
              transition={{ duration: 0.9, ease: "easeInOut", opacity: { delay: 0.9, duration: 1.2 } }} />
          </svg>
        </>
      );

    case "gate":
      return (
        <>
          {[0, 1].map((i) => (
            <motion.div key={i} className="absolute top-0 h-full w-1/2 overflow-hidden"
              style={{ left: i ? "50%" : 0, transformOrigin: i ? "right center" : "left center", background: c.surface, borderLeft: i ? `1px solid ${c.accent}` : undefined }}
              animate={opened ? { rotateY: i ? 105 : -105 } : {}} transition={{ duration: 1.6, ease: EASE }}>
              <div className="absolute top-0 h-full w-[200%]" style={{ left: i ? "-100%" : 0 }}>{face}</div>
              <JaliOverlay color={c.accent} />
            </motion.div>
          ))}
        </>
      );

    case "fold":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="absolute left-0 w-full overflow-hidden"
              style={{ top: `${i * 33.34}%`, height: "33.34%", transformOrigin: i === 0 ? "top" : i === 2 ? "bottom" : "center", boxShadow: "0 0 30px rgba(0,0,0,.08)" }}
              animate={opened ? (i === 1 ? { opacity: 0, scale: 0.96 } : { rotateX: i === 0 ? 92 : -92, opacity: 0.6 }) : {}}
              transition={{ duration: 1.3, delay: i === 1 ? 0.8 : 0.1, ease: EASE }}>
              <div className="absolute left-0 h-[300%] w-full" style={{ top: `${-i * 100}%` }}>{face}</div>
            </motion.div>
          ))}
        </>
      );

    case "seal":
      return (
        <>
          {[0, 1].map((i) => (
            <motion.div key={i} className={`${full} overflow-hidden`}
              style={{ clipPath: i ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)" }}
              animate={opened ? { x: i ? "60%" : "-60%" } : {}} transition={{ delay: 0.7, duration: 1.2, ease: EASE }}>
              {face}
            </motion.div>
          ))}
          {[0, 1].map((i) => (
            <motion.div key={`s${i}`} className="pointer-events-none absolute left-1/2 top-[62%] h-20 w-10 overflow-hidden"
              style={{ marginLeft: i ? 0 : -40 }}
              animate={opened ? { rotate: i ? 35 : -35, x: i ? 60 : -60, y: 80, opacity: 0 } : {}}
              transition={{ duration: 1, ease: "easeIn" }}>
              <div className="h-20 w-20 rounded-full shadow-lg" style={{ marginLeft: i ? -40 : 0, background: `radial-gradient(circle at 35% 30%, ${c.accent2}, ${c.accent} 60%)` }}>
                <div className="flex h-full items-center justify-center text-2xl text-white/90" style={{ fontFamily: "var(--f-bn)" }}>দা</div>
              </div>
            </motion.div>
          ))}
        </>
      );

    case "shutter":
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <motion.div key={i} className="absolute top-0 h-full overflow-hidden" style={{ left: `${i * 12.5}%`, width: "12.6%" }}
              animate={opened ? { rotateY: 90, opacity: 0 } : {}} transition={{ duration: 0.8, delay: i * 0.1, ease: EASE }}>
              <div className="absolute top-0 h-full w-[800%]" style={{ left: `${-i * 100}%` }}>{face}</div>
            </motion.div>
          ))}
        </>
      );

    case "scroll":
      return (
        <>
          <motion.div className={full} animate={opened ? { clipPath: "inset(50% 0 50% 0)" } : { clipPath: "inset(0% 0 0% 0)" }} transition={{ duration: 1.4, ease: EASE }}>
            {face}
          </motion.div>
          {[0, 1].map((i) => (
            <motion.div key={i} className="absolute left-[6%] right-[6%] h-4 rounded-full shadow-md"
              style={{ top: i ? "auto" : 0, bottom: i ? 0 : "auto", background: `linear-gradient(${c.accent2}, ${c.accent})` }}
              animate={opened ? { top: i ? "auto" : "50%", bottom: i ? "50%" : "auto", opacity: [1, 1, 0] } : {}}
              transition={{ duration: 1.4, ease: EASE, opacity: { duration: 1.9 } }} />
          ))}
        </>
      );

    case "ink":
      return (
        <>
          <motion.div className={full} animate={opened ? { clipPath: "circle(0% at 50% 55%)" } : { clipPath: "circle(150% at 50% 55%)" }} transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}>
            {face}
          </motion.div>
          {opened && [0, 1, 2].map((i) => (
            <motion.div key={i} className="pointer-events-none absolute left-1/2 top-[55%] rounded-full border-2"
              style={{ borderColor: c.accent, width: 20, height: 20, marginLeft: -10, marginTop: -10 }}
              initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 60, opacity: 0 }} transition={{ duration: 1.8, delay: i * 0.25, ease: "easeOut" }} />
          ))}
        </>
      );

    case "moon":
      return (
        <motion.div className={full} animate={opened ? { opacity: 0, y: -60 } : {}} transition={{ delay: 0.8, duration: 1.2, ease: EASE }}>
          {face}
          <Stars color={c.accent} />
          <motion.div className="absolute h-24 w-24 rounded-full" style={{ top: "12%", left: "-20%", boxShadow: `18px -6px 0 0 ${c.accent}` }}
            animate={opened ? { left: "110%", top: "6%" } : { left: "8%" }} transition={{ duration: opened ? 1.8 : 1.4, ease: EASE }} />
        </motion.div>
      );

    case "diya":
      return (
        <>
          <motion.div className={full} animate={opened ? { opacity: 0 } : {}} transition={{ delay: 0.9, duration: 1 }}>{face}</motion.div>
          <motion.div className="pointer-events-none absolute left-1/2 top-[72%] h-10 w-10 -translate-x-1/2 rounded-full"
            style={{ background: `radial-gradient(circle, #fff6c8, ${c.accent2} 40%, transparent 70%)` }}
            animate={opened ? { scale: [1, 40], opacity: [1, 0] } : { scale: [1, 1.25, 1] }}
            transition={opened ? { duration: 1.8, ease: "easeIn" } : { duration: 1.6, repeat: Infinity }} />
        </>
      );

    case "lantern":
      return (
        <>
          <motion.div className={full} animate={opened ? { y: "-100%" } : {}} transition={{ delay: 0.7, duration: 1.3, ease: EASE }}>{face}</motion.div>
          {opened && <Lanterns color={c.accent} glow={c.accent2} />}
        </>
      );

    case "confetti":
      return (
        <>
          <motion.div className={full} animate={opened ? { scale: 1.15, opacity: 0 } : {}} transition={{ delay: 0.5, duration: 0.9 }}>{face}</motion.div>
          {opened && <Burst colors={["#e6397a", "#ffc107", "#00a6a6", "#7b4ce0", "#ff7a2f"]} shape="rect" />}
        </>
      );

    case "petals":
    default:
      return (
        <>
          <motion.div className={full} animate={opened ? { opacity: 0, scale: 1.05 } : {}} transition={{ delay: 0.7, duration: 1.1 }}>{face}</motion.div>
          {opened && <Burst colors={[c.accent, c.accent2, "#f5b423"]} shape="petal" />}
        </>
      );
  }
}

function JaliOverlay({ color }: { color: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-30" aria-hidden>
      <defs>
        <pattern id="jali" width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="18" cy="18" r="12" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="0" cy="0" r="12" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="36" cy="36" r="12" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="36" cy="0" r="12" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="0" cy="36" r="12" fill="none" stroke={color} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#jali)" />
    </svg>
  );
}

function Stars({ color }: { color: string }) {
  const stars = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 60, d: (i % 5) * 0.4, s: 1 + (i % 3) })), []);
  return (
    <div className="pointer-events-none absolute inset-0">
      {stars.map((s, i) => (
        <motion.span key={i} className="absolute rounded-full" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, background: color }}
          animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2.4, delay: s.d, repeat: Infinity }} />
      ))}
    </div>
  );
}

function Lanterns({ color, glow }: { color: string; glow: string }) {
  const items = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: (i * 41) % 95, d: (i % 7) * 0.12, s: 0.6 + ((i * 7) % 5) / 10 })), []);
  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((l, i) => (
        <motion.div key={i} className="absolute bottom-0" style={{ left: `${l.x}%`, scale: l.s }}
          initial={{ y: 80, opacity: 0 }} animate={{ y: "-110vh", opacity: [0, 1, 1, 0] }} transition={{ duration: 2, delay: l.d, ease: "easeOut" }}>
          <div className="h-10 w-7 rounded-t-[40%] rounded-b-md" style={{ background: `linear-gradient(${glow}, ${color})`, boxShadow: `0 0 24px ${glow}` }} />
        </motion.div>
      ))}
    </div>
  );
}

function Burst({ colors, shape }: { colors: string[]; shape: "petal" | "rect" }) {
  const bits = useMemo(
    () => Array.from({ length: 60 }, (_, i) => ({ x: ((i * 61) % 100) - 50, r: (i * 47) % 360, d: (i % 10) * 0.04, c: colors[i % colors.length], dist: 30 + ((i * 13) % 60) })),
    [colors],
  );
  return (
    <div className="pointer-events-none absolute inset-0">
      {bits.map((b, i) => (
        <motion.span key={i} className="absolute left-1/2 top-1/2 block"
          style={{ width: shape === "petal" ? 12 : 8, height: shape === "petal" ? 18 : 12, background: b.c, borderRadius: shape === "petal" ? "60% 60% 60% 0" : 2 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: `${b.x}vw`, y: [`0vh`, `-${b.dist / 2}vh`, `${b.dist}vh`], rotate: b.r + 360, opacity: [1, 1, 0] }}
          transition={{ duration: 2, delay: b.d, ease: "easeOut" }} />
      ))}
    </div>
  );
}
