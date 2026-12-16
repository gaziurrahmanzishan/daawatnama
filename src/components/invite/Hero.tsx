"use client";

import { motion } from "motion/react";
import type { Design } from "@/designs/registry";
import type { Look } from "@/designs/looks";
import { RADIUS } from "@/designs/looks";
import { Ampersand, HeroFrame } from "@/designs/ornaments";
import { formatDate, t, UI } from "@/lib/i18n";
import type { EventItem, InvitationData, Lang } from "@/lib/types";
import { Chandelier } from "./SceneLayers";
import Stitched from "./Stitched";

type Props = {
  design: Design;
  look: Look;
  d: InvitationData;
  lang: Lang;
  opened: boolean;
  preview?: boolean;
  single: boolean;
  firstEvent?: EventItem;
  monogram: string;
};

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.9, delay, ease },
});

/** One host's name in the design's lettering (stitched, script, spaced caps or big serif). */
export function Name({ text, design, look, lang, size = 1, align = "center" }: { text: string; design: Design; look: Look; lang: Lang; size?: number; align?: "center" | "left" }) {
  const c = design.colors;
  const bn = lang === "bn";
  if (design.skin?.heading) {
    return <Stitched variant={design.skin.heading} text={text} size={(bn ? 62 : 70) * size} thread={c.accent} outline={c.accent2} maxWidth={340} />;
  }
  if (bn) {
    return <span className="block font-bold leading-[1.15]" style={{ fontFamily: design.fonts.bnDisplay, color: c.accent, fontSize: `${3.4 * size}rem`, textAlign: align }}>{text}</span>;
  }
  if (look.names === "caps") {
    return <span className="block uppercase leading-[1.05]" style={{ fontFamily: design.fonts.display, color: c.accent, fontSize: `${2.7 * size}rem`, letterSpacing: "0.16em", textAlign: align }}>{text}</span>;
  }
  if (look.names === "serif") {
    return <span className="block leading-[1]" style={{ fontFamily: design.fonts.display, color: c.accent, fontSize: `${3.8 * size}rem`, fontStyle: "italic", textAlign: align }}>{text}</span>;
  }
  return <span className="block leading-[1.1]" style={{ fontFamily: design.fonts.script, color: c.accent, fontSize: `${4 * size}rem`, textAlign: align }}>{text}</span>;
}

/** Date line under the names: hairlines either side, weekday + date, venue under it. */
function DateLine({ design, e, lang, align = "center" }: { design: Design; e: EventItem; lang: Lang; align?: "center" | "left" }) {
  const c = design.colors;
  return (
    <div className={align === "left" ? "text-left" : "text-center"}>
      <div className={`flex items-center gap-3 ${align === "left" ? "" : "justify-center"}`}>
        {align === "center" && <span className="h-px w-10" style={{ background: c.accent2 }} />}
        <span className="text-[0.95rem] font-medium tracking-[0.12em]" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{formatDate(e.date, lang)}</span>
        <span className="h-px w-10" style={{ background: c.accent2 }} />
      </div>
      <p className="mt-1.5 text-xs tracking-[0.2em]" style={{ color: c.muted }}>{t(e.venueName, lang)}</p>
    </div>
  );
}

function Eyebrow({ design, text, align = "center" }: { design: Design; text: string; align?: "center" | "left" }) {
  return <p className={`text-[11px] uppercase tracking-[0.35em] ${align === "left" ? "text-left" : "text-center"}`} style={{ color: design.colors.muted }}>{text}</p>;
}

function Names({ design, look, d, lang, single, size = 1, align = "center" }: Pick<Props, "design" | "look" | "d" | "lang" | "single"> & { size?: number; align?: "center" | "left" }) {
  return (
    <div className="w-full">
      <motion.div {...rise(0.1)}><Name text={t(d.hostA.name, lang)} design={design} look={look} lang={lang} size={size} align={align} /></motion.div>
      {!single && (
        <>
          {align === "center" ? <Ampersand design={design} /> : <p className="my-1 text-2xl" style={{ fontFamily: design.fonts.script, color: design.colors.accent2 }}>&amp;</p>}
          <motion.div {...rise(0.25)}><Name text={t(d.hostB.name, lang)} design={design} look={look} lang={lang} size={size} align={align} /></motion.div>
        </>
      )}
      {single && t(d.hostA.parents, lang) && <p className="mt-2 text-lg" style={{ fontFamily: "var(--f-heading)", color: design.colors.ink }}>{t(d.hostA.parents, lang)}</p>}
    </div>
  );
}

function Art({ d, design, className, style, opened }: { d: InvitationData; design: Design; className: string; style?: React.CSSProperties; opened: boolean }) {
  // The design's own hero layer wins over its default catalogue art; a couple's own photo wins over both.
  const own = d.heroImage && d.heroImage !== design.art ? d.heroImage : undefined;
  const src = own || design.layers?.hero || d.heroImage || design.layers?.stage;
  if (!src) return <div className={className} style={{ background: `linear-gradient(160deg, ${design.colors.accent}22, ${design.colors.accent2}33)`, ...style }} />;
  return (
    <motion.img src={src} alt="" className={className} onError={(e) => { e.currentTarget.style.display = "none"; }}
      style={{ filter: src === design.art ? design.artFilter : undefined, ...style }}
      initial={{ scale: 1.12 }} animate={opened ? { scale: 1 } : {}} transition={{ duration: 3, ease: "easeOut" }} />
  );
}

export default function Hero(p: Props) {
  const { design, look, d, lang, opened, preview, firstEvent } = p;
  const c = design.colors;
  const r = RADIUS[look.radius];
  const quote = d.quote && t(d.quote, lang);
  const L = design.layers;

  if (look.hero === "arch") {
    return (
      <section className="relative mx-auto mt-8 px-2 text-center">
        <div className="relative mx-auto w-[82%] max-w-[360px]">
          <div className="relative aspect-[3/4] overflow-hidden" style={{ borderRadius: "999px 999px 6px 6px", boxShadow: `0 0 0 6px ${c.surface}, 0 0 0 7px ${c.accent2}, 0 30px 60px -30px ${c.ink}66` }}>
            <Art d={d} design={design} opened={opened} className="absolute inset-0 h-full w-full object-cover" style={{ opacity: design.dark && !L?.hero ? 0.75 : 1 }} />
            <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 55%, ${c.surface}aa)` }} />
            {/* a lantern drops into the arch and lights up */}
            {L?.chandelier && <Chandelier off={L.chandelier.off} on={L.chandelier.on} play={opened} delay={preview ? 0.3 : 1.2} className="w-[58%]" />}
          </div>
          <span className="absolute -bottom-3 left-1/2 h-6 w-6 -translate-x-1/2 rotate-45" style={{ background: c.accent, boxShadow: `0 0 0 4px ${c.surface}` }} />
        </div>
        <div className="mt-10 px-4">
          <Eyebrow design={design} text={t(d.headline, lang)} />
          <div className="mt-4"><Names {...p} size={0.95} /></div>
          {firstEvent && <motion.div {...rise(0.4)} className="mt-7"><DateLine design={design} e={firstEvent} lang={lang} /></motion.div>}
          {quote && <p className="mx-auto mt-6 max-w-xs text-sm italic" style={{ color: c.muted }}>{quote}</p>}
        </div>
      </section>
    );
  }

  if (look.hero === "medallion") {
    return (
      <section className={`relative mx-auto text-center ${L?.chandelier ? "pt-48" : "mt-10"}`}>
        {/* a hanging lamp drops in above the medallion and lights up */}
        {L?.chandelier && <Chandelier off={L.chandelier.off} on={L.chandelier.on} play={opened} delay={preview ? 0.3 : 1.2} className="w-[34%] max-w-[150px]" />}
        {quote && <p className="mx-auto mb-6 max-w-xs text-sm italic" style={{ color: c.muted }}>{quote}</p>}
        <div className="relative mx-auto h-64 w-64">
          <motion.span className="absolute -inset-4 rounded-full" style={{ border: `1px dashed ${c.accent2}` }} animate={{ rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }} />
          <span className="absolute -inset-1.5 rounded-full" style={{ border: `2px solid ${c.accent}` }} />
          <div className="absolute inset-0 overflow-hidden rounded-full" style={{ boxShadow: `0 24px 50px -24px ${c.ink}88` }}>
            <Art d={d} design={design} opened={opened} className="h-full w-full object-cover" />
          </div>
          {L?.seal ? (
            <motion.span className="absolute -bottom-9 left-1/2 flex h-20 w-20 items-center justify-center" style={{ x: "-50%", filter: "drop-shadow(0 6px 8px rgba(40,20,5,.3))" }}
              initial={{ scale: 0, rotate: -90 }} animate={opened ? { scale: 1, rotate: 0 } : {}} transition={{ delay: 1.1, duration: 0.9, ease }}>
              <img src={L.seal} alt="" aria-hidden className="absolute inset-0 h-full w-full" />
              <span className="relative text-lg leading-none" style={{ fontFamily: L.sealInk ? design.fonts.display : design.fonts.script, fontWeight: L.sealInk ? 600 : undefined, color: L.sealInk ?? c.ink, textShadow: L.sealInk ? "0 1px 0 rgba(255,175,150,.55)" : undefined }}>{p.monogram}</span>
            </motion.span>
          ) : (
          <span className="absolute -bottom-5 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full text-sm" style={{ background: c.accent, color: design.dark ? c.bg : "#fff", fontFamily: design.fonts.display, boxShadow: `0 0 0 4px ${c.surface}` }}>{p.monogram}</span>
          )}
        </div>
        <div className={`${L?.seal ? "mt-16" : "mt-12"} px-4`}>
          <Eyebrow design={design} text={t(d.headline, lang)} />
          <div className="mt-4"><Names {...p} /></div>
          {firstEvent && <motion.div {...rise(0.4)} className="mt-7"><DateLine design={design} e={firstEvent} lang={lang} /></motion.div>}
        </div>
      </section>
    );
  }

  if (look.hero === "editorial") {
    return (
      <section className={`relative ${L?.chandelier ? "pt-28" : "mt-8"}`}>
        {/* a painted toran drops across the top and its bulbs light up */}
        {L?.chandelier && <Chandelier off={L.chandelier.off} on={L.chandelier.on} aspect={L.chandelier.aspect} play={opened} delay={preview ? 0.3 : 1.2} className="w-full max-w-[440px]" />}
        <div className="relative ml-auto aspect-[4/5] w-[62%] overflow-hidden" style={{ borderRadius: r }}>
          <Art d={d} design={design} opened={opened} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <p className="absolute left-0 top-4 origin-top-left -rotate-90 translate-y-40 text-[10px] uppercase tracking-[0.5em]" style={{ color: c.muted }}>{t(UI.youAreInvited, lang)}</p>
        <div className="relative -mt-14 px-1">
          <Eyebrow design={design} text={t(d.headline, lang)} align="left" />
          <div className="mt-3" style={{ textShadow: `0 2px 18px ${c.bg}` }}><Names {...p} size={1.1} align="left" /></div>
          <div className="mt-6 h-px w-24" style={{ background: c.accent }} />
          {firstEvent && <motion.div {...rise(0.4)} className="mt-5"><DateLine design={design} e={firstEvent} lang={lang} align="left" /></motion.div>}
          {quote && <p className="mt-6 max-w-xs text-sm italic" style={{ color: c.muted }}>{quote}</p>}
        </div>
      </section>
    );
  }

  if (look.hero === "letter") {
    return (
      <section className="relative mx-auto mt-10 px-1">
        <motion.div initial={{ rotate: -2.5, y: 30, opacity: 0 }} animate={opened ? { rotate: -1, y: 0, opacity: 1 } : {}} transition={{ duration: 1.2, ease }}
          className={`relative overflow-hidden px-7 pt-8 text-center ${L?.seal ? "pb-24" : "pb-16"}`}
          style={{ background: c.surface, borderRadius: r, boxShadow: `0 1px 0 ${c.line}, 0 30px 60px -28px ${c.ink}66`, outline: `1px solid ${c.line}`, outlineOffset: "-10px" }}>
          <div className={`relative mx-auto overflow-hidden ${L?.hero ? "aspect-[4/5]" : "h-40"}`} style={{ borderRadius: r }}>
            <Art d={d} design={design} opened={opened} className="absolute inset-0 h-full w-full object-cover" />
            {L?.chandelier && <Chandelier off={L.chandelier.off} on={L.chandelier.on} play={opened} delay={preview ? 0.3 : 1.4} className="w-[30%] max-w-[150px]" />}
          </div>
          <div className="mt-7"><Eyebrow design={design} text={t(d.headline, lang)} /></div>
          <div className="mt-4"><Names {...p} size={0.9} /></div>
          {firstEvent && <div className="mt-7"><DateLine design={design} e={firstEvent} lang={lang} /></div>}
          {quote && <p className="mx-auto mt-6 max-w-xs text-sm italic" style={{ color: c.muted }}>{quote}</p>}
          {L?.corner && [["left-2 bottom-2", "scaleY(-1)"], ["right-2 bottom-2", "scale(-1)"]].map(([pos, tf]) => (
            <img key={pos} src={L.corner} alt="" aria-hidden className={`pointer-events-none absolute ${pos} w-20`} style={{ transform: tf }} />
          ))}
          {L?.seal ? (
            <motion.span className="absolute bottom-2 left-1/2 flex h-20 w-20 items-center justify-center" style={{ x: "-50%", filter: "drop-shadow(0 6px 8px rgba(40,20,5,.3))" }}
              initial={{ scale: 0, rotate: -90 }} animate={opened ? { scale: 1, rotate: 0 } : {}} transition={{ delay: 1.1, duration: 0.9, ease }}>
              <img src={L.seal} alt="" aria-hidden className="absolute inset-0 h-full w-full" />
              <span className="relative text-lg leading-none" style={{ fontFamily: L.sealInk ? design.fonts.display : design.fonts.script, fontWeight: L.sealInk ? 600 : undefined, color: L.sealInk ?? c.ink, textShadow: L.sealInk ? "0 1px 0 rgba(255,175,150,.55)" : undefined }}>{p.monogram}</span>
            </motion.span>
          ) : (
          <span className="absolute bottom-4 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full text-sm"
            style={{ background: `radial-gradient(circle at 35% 30%, ${c.accent}, color-mix(in srgb, ${c.accent} 60%, #000))`, color: "#fff8ee", fontFamily: design.fonts.display, boxShadow: `0 6px 14px -4px ${c.ink}88` }}>{p.monogram}</span>
          )}
        </motion.div>
      </section>
    );
  }

  // fullbleed
  return (
    <section className="relative mx-auto mt-6 min-h-[600px] overflow-hidden" style={{ background: c.surface, borderRadius: r }}>
      <Art d={d} design={design} opened={opened} className="absolute inset-0 h-full w-full object-cover" style={{ opacity: design.dark ? 0.55 : 0.92 }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${c.surface}00 0%, ${c.surface}bb 48%, ${c.surface}f5 72%)` }} />
      <HeroFrame design={design} />
      {design.layers?.chandelier && <Chandelier off={design.layers.chandelier.off} on={design.layers.chandelier.on} play={opened} delay={preview ? 0.3 : 3.6} />}
      <div className={`relative flex min-h-[600px] flex-col items-center justify-end px-8 pb-14 text-center ${design.layers?.chandelier ? "pt-72" : "pt-40"}`}>
        {quote && <motion.p {...rise()} className="mb-5 max-w-sm text-sm italic" style={{ color: c.muted }}>{quote}</motion.p>}
        <Eyebrow design={design} text={t(d.headline, lang)} />
        <div className="mt-4 w-full"><Names {...p} /></div>
        {firstEvent && <motion.div {...rise(0.4)} className="mt-7"><DateLine design={design} e={firstEvent} lang={lang} /></motion.div>}
      </div>
    </section>
  );
}
