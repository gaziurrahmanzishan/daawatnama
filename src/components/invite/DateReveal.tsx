"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import type { Design } from "@/designs/registry";
import type { Look } from "@/designs/looks";
import { RADIUS } from "@/designs/looks";
import { gcalLink, icsHref } from "@/lib/calendar";
import { formatTime, num, t, UI } from "@/lib/i18n";
import type { EventItem, Lang } from "@/lib/types";

const BN_DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BN_DAYS_SHORT = ["র", "সো", "ম", "বু", "বৃ", "শু", "শ"];
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const ease = [0.22, 1, 0.36, 1] as const;

type Parts = { day: number; weekday: string; month: string; year: number; wd: number; m: number };

function parts(date: string, lang: Lang): Parts {
  const d = new Date(`${date}T12:00:00+06:00`);
  const bn = lang === "bn";
  return {
    day: d.getUTCDate(), year: d.getUTCFullYear(), wd: d.getUTCDay(), m: d.getUTCMonth(),
    weekday: bn ? BN_DAYS[d.getUTCDay()] : d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Asia/Dhaka" }),
    month: bn ? BN_MONTHS[d.getUTCMonth()] : d.toLocaleDateString("en-GB", { month: "long", timeZone: "Asia/Dhaka" }),
  };
}

/**
 * Save-the-date. It plays by itself when it scrolls into view (no tapping), in the design's own style,
 * and ends with "Add to calendar" buttons.
 */
export default function DateReveal({ event, events, coupleTitle, lang, design, look, preview }: {
  event: EventItem; events: EventItem[]; coupleTitle: string; lang: Lang; design: Design; look: Look; preview?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  const on = seen || !!preview;
  const p = parts(event.date, lang);
  const c = design.colors;
  const props = { p, lang, design, on, look, event };

  return (
    <div ref={ref} className="text-center">
      <div className="mx-auto max-w-sm">
        {look.date === "calendar" && <CalendarPage {...props} />}
        {look.date === "flip" && <Flip {...props} />}
        {look.date === "arch" && <ArchDate {...props} />}
        {look.date === "ticket" && <Ticket {...props} />}
        {look.date === "bloom" && <Bloom {...props} />}
      </div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1.6, duration: 0.7 }}
        className="mt-8 flex flex-wrap justify-center gap-2 text-sm">
        <a href={gcalLink(event, coupleTitle)} target="_blank" rel="noreferrer" className={btn(design, false)} style={btnStyle(design, false)}>
          <CalIcon /> {t(UI.addToCalendar, lang)}
        </a>
        <a href={icsHref(events, coupleTitle)} download="daawat.ics" className={btn(design, true)} style={btnStyle(design, true)}>
          {lang === "bn" ? "আইফোন / আউটলুক" : "iPhone / Outlook"}
        </a>
      </motion.div>
      <p className="mt-3 text-[11px]" style={{ color: c.muted }}>{lang === "bn" ? "এক দিন আগে মনে করিয়ে দেবে" : "You'll get a reminder a day before"}</p>
    </div>
  );
}

export function btn(design: Design, ghost: boolean) {
  return design.skin?.button ? `fabric-btn ${ghost ? "ghost " : ""}${design.skin.button} inline-flex items-center gap-2 px-5 py-2.5` : `inline-flex items-center gap-2 px-5 py-2.5 ${ghost ? "border" : ""}`;
}
export function btnStyle(design: Design, ghost: boolean): React.CSSProperties {
  const c = design.colors;
  const radius = design.skin?.button ? undefined : "999px";
  return ghost ? { borderColor: c.accent, color: c.accent, borderRadius: radius } : { background: c.accent, color: design.dark ? c.bg : "#fff", borderRadius: radius };
}
function CalIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>;
}

type VP = { p: Parts; lang: Lang; design: Design; on: boolean; look: Look; event: EventItem };

/** A month page; the day gets circled by a hand-drawn ink stroke. */
function CalendarPage({ p, lang, design, on, look }: VP) {
  const c = design.colors;
  const first = new Date(Date.UTC(p.year, p.m, 1)).getUTCDay();
  const days = new Date(Date.UTC(p.year, p.m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const heads = lang === "bn" ? BN_DAYS_SHORT : ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <>
      <motion.div initial={{ rotateX: -70, opacity: 0 }} animate={on ? { rotateX: 0, opacity: 1 } : {}} transition={{ duration: 1, ease }}
        className="relative mx-auto px-6 pb-6 pt-8" style={{ background: c.surface, borderRadius: RADIUS[look.radius], boxShadow: `0 24px 50px -30px ${c.ink}88, 0 0 0 1px ${c.line}`, transformOrigin: "top", perspective: 800 }}>
        <span className="absolute left-1/2 top-2 flex -translate-x-1/2 gap-16">
          {[0, 1].map((i) => <span key={i} className="h-3 w-3 rounded-full" style={{ background: c.bg, boxShadow: `inset 0 1px 2px ${c.ink}55` }} />)}
        </span>
        <p className="text-2xl" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{p.month}</p>
        <p className="text-xs tracking-[0.3em]" style={{ color: c.muted }}>{num(p.year, lang)}</p>
        <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-sm">
          {heads.map((h, i) => <span key={i} className="text-[10px] uppercase" style={{ color: c.muted }}>{h}</span>)}
          {cells.map((n, i) => (
            <span key={i} className="relative flex h-8 items-center justify-center tabular-nums" style={{ color: n === p.day ? c.accent : c.ink, fontWeight: n === p.day ? 700 : 400 }}>
              {n ? num(n, lang) : ""}
              {n === p.day && (
                <svg viewBox="0 0 60 50" className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)]" aria-hidden>
                  <motion.path d="M30 6 C 50 5, 57 20, 53 32 C 48 46, 14 47, 7 33 C 1 20, 14 5, 36 8" fill="none" stroke={c.accent} strokeWidth="2.4" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={on ? { pathLength: 1 } : {}} transition={{ delay: 0.9, duration: 1.1, ease: "easeInOut" }} />
                </svg>
              )}
            </span>
          ))}
        </div>
        <motion.p initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ delay: 1.8 }} className="mt-4 text-sm" style={{ color: c.ink, fontFamily: "var(--f-heading)" }}>{p.weekday}</motion.p>
      </motion.div>
    </>
  );
}

/** Split-flap cards that flip to the day, month and year. */
function Flip({ p, lang, design, on, look, event }: VP) {
  const c = design.colors;
  const cards = [num(String(p.day).padStart(2, "0"), lang), p.month, num(p.year, lang)];
  return (
    <>
      <div className="flex items-stretch justify-center gap-2" style={{ perspective: 600 }}>
        {cards.map((v, i) => (
          <motion.div key={i} initial={{ rotateX: 90, opacity: 0 }} animate={on ? { rotateX: 0, opacity: 1 } : {}} transition={{ delay: 0.2 + i * 0.35, duration: 0.7, ease }}
            className="relative flex min-w-[76px] flex-col items-center justify-center px-3 py-4"
            style={{ background: design.dark ? c.surface : c.ink, color: design.dark ? c.accent : c.surface, borderRadius: RADIUS[look.radius === "round" ? "soft" : look.radius], boxShadow: `0 16px 30px -16px ${c.ink}` }}>
            <span className={i === 0 ? "text-5xl leading-none" : "text-lg leading-tight"} style={{ fontFamily: "var(--f-heading)" }}>{v}</span>
            <span className="absolute inset-x-0 top-1/2 h-px" style={{ background: `${c.bg}33` }} />
          </motion.div>
        ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ delay: 1.4 }} className="mt-5 text-sm tracking-[0.2em]" style={{ color: c.muted }}>
        {p.weekday} · {formatTime(event.time, lang)}
      </motion.p>
    </>
  );
}

/** The day in a tall arch window, light sweeping across it. */
function ArchDate({ p, lang, design, on, event }: VP) {
  const c = design.colors;
  const wreath = design.layers?.wreath;
  if (wreath) return (
    <div className="relative mx-auto aspect-square w-[min(88vw,340px)]">
      <motion.img src={wreath} alt="" aria-hidden className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 14px 22px rgba(80,20,20,.25))" }}
        initial={{ opacity: 0, scale: 0.6, rotate: -40 }} animate={on ? { opacity: 1, scale: 1, rotate: 0 } : {}} transition={{ duration: 1.4, ease }} />
      <motion.div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full text-center"
        style={{ background: `radial-gradient(circle, ${c.surface} 60%, ${c.surface}00 72%)` }}
        initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.7, duration: 0.9, ease }}>
        <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: c.muted }}>{p.weekday}</p>
        <p className="text-[4.2rem] leading-none" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{num(p.day, lang)}</p>
        <p className="mt-1 text-base" style={{ fontFamily: "var(--f-heading)" }}>{p.month} {num(p.year, lang)}</p>
        <p className="mt-1 text-[11px]" style={{ color: c.muted }}>{formatTime(event.time, lang)}</p>
      </motion.div>
    </div>
  );
  return (
    <>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={on ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1, ease }}
        className="relative mx-auto w-56 overflow-hidden px-6 pb-8 pt-14"
        style={{ borderRadius: "999px 999px 10px 10px", background: c.surface, boxShadow: `0 0 0 1px ${c.accent2}, 0 0 0 7px ${c.surface}, 0 0 0 8px ${c.line}, 0 30px 50px -30px ${c.ink}88` }}>
        <motion.span className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12" style={{ background: `linear-gradient(90deg, transparent, ${c.accent2}55, transparent)` }}
          initial={{ x: -120 }} animate={on ? { x: 300 } : {}} transition={{ delay: 0.8, duration: 1.6, ease: "easeInOut" }} />
        <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: c.muted }}>{p.weekday}</p>
        <p className="mt-2 text-[5.5rem] leading-none" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{num(p.day, lang)}</p>
        <div className="mx-auto my-3 flex items-center justify-center gap-2">
          <span className="h-px w-8" style={{ background: c.accent2 }} />
          <span className="h-1.5 w-1.5 rotate-45" style={{ background: c.accent2 }} />
          <span className="h-px w-8" style={{ background: c.accent2 }} />
        </div>
        <p className="text-lg" style={{ fontFamily: "var(--f-heading)" }}>{p.month}</p>
        <p className="text-sm tracking-[0.3em]" style={{ color: c.muted }}>{num(p.year, lang)}</p>
        <p className="mt-3 text-xs" style={{ color: c.muted }}>{formatTime(event.time, lang)}</p>
      </motion.div>
    </>
  );
}

/** An admit-one ticket that slides out, with a tear line and a stub. */
function Ticket({ p, lang, design, on, event }: VP) {
  const c = design.colors;
  return (
    <>
      <motion.div initial={{ x: -60, opacity: 0, rotate: -4 }} animate={on ? { x: 0, opacity: 1, rotate: -1.5 } : {}} transition={{ duration: 1, ease }}
        className="relative mx-auto flex max-w-[330px] overflow-hidden text-left" style={{ background: c.surface, borderRadius: 10, boxShadow: `0 22px 40px -24px ${c.ink}aa, 0 0 0 1px ${c.line}` }}>
        <div className="flex-1 px-5 py-5">
          <p className="text-[10px] uppercase tracking-[0.35em]" style={{ color: c.accent }}>{lang === "bn" ? "আমন্ত্রণ" : "Admit one"}</p>
          <p className="mt-2 text-5xl leading-none" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{num(p.day, lang)}</p>
          <p className="mt-1 text-lg" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{p.month} {num(p.year, lang)}</p>
          <p className="mt-2 text-xs" style={{ color: c.muted }}>{p.weekday} · {formatTime(event.time, lang)}</p>
          <p className="text-xs" style={{ color: c.muted }}>{t(event.venueName, lang)}</p>
        </div>
        <div className="relative w-20 border-l-2 border-dashed" style={{ borderColor: c.line, background: c.accent }}>
          <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full" style={{ background: c.bg }} />
          <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full" style={{ background: c.bg }} />
          <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-xs tracking-[0.3em]" style={{ color: design.dark ? c.bg : "#fff" }}>
            {num(String(p.day).padStart(2, "0"), lang)} · {num(String(p.m + 1).padStart(2, "0"), lang)}
          </p>
        </div>
      </motion.div>
    </>
  );
}

/** Petals open around the day like a flower (rangoli / alpona feel). */
function Bloom({ p, lang, design, on, event }: VP) {
  const c = design.colors;
  const petals = 12;
  const L = design.layers;
  if (L?.wreath) return (
    <>
      <div className="relative mx-auto aspect-square w-[min(94vw,420px)]">
        {/* embroidered flowers burst out from the middle, then the wreath stitches itself round */}
        {(L.petals ?? []).slice(0, 10).map((src, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <motion.img key={i} src={src} alt="" aria-hidden className="absolute left-1/2 top-1/2 w-8"
              style={{ marginLeft: -16, marginTop: -16 }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
              animate={on ? { x: Math.cos(a) * 190, y: Math.sin(a) * 190, opacity: [0, 1, 0], scale: 1, rotate: 200 } : {}}
              transition={{ delay: 0.15 + i * 0.04, duration: 1.4, ease: "easeOut" }} />
          );
        })}
        <motion.img src={L.wreath} alt="" aria-hidden className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 12px 18px rgba(31,42,90,.22))" }}
          initial={{ opacity: 0, scale: 0.5, rotate: -120 }} animate={on ? { opacity: 1, scale: [0.5, 1.04, 1], rotate: 0 } : {}} transition={{ delay: 0.35, duration: 1.5, ease }} />
        {/* a few petals keep drifting round the wreath */}
        {on && (L.petals ?? []).slice(0, 6).map((src, i) => (
          <motion.img key={`o${i}`} src={src} alt="" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 w-6" style={{ marginLeft: -12, marginTop: -12 }}
            animate={{ rotate: 360, x: [0, 1, 0].map((k) => Math.cos(i + k) * 175), y: [0, 1, 0].map((k) => Math.sin(i + k) * 175), opacity: [0, 0.9, 0] }}
            transition={{ delay: 2 + i * 0.7, duration: 6, repeat: Infinity, ease: "easeInOut" }} />
        ))}
        <motion.div className="absolute inset-[21%] flex flex-col items-center justify-center rounded-full text-center"
          initial={{ scale: 0, opacity: 0 }} animate={on ? { scale: [0, 1.12, 1], opacity: 1 } : {}} transition={{ delay: 1.1, duration: 0.9, ease }}>
          <span className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: c.muted }}>{p.weekday}</span>
          <span className="text-[clamp(72px,24vw,112px)] font-bold leading-none" style={{ fontFamily: "var(--f-heading)", color: c.accent, textShadow: "0 3px 0 rgba(255,255,255,.6), 0 8px 18px rgba(80,10,30,.18)" }}>{num(p.day, lang)}</span>
          <span className="mt-1 text-2xl font-bold" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{p.month}</span>
          <span className="text-base font-semibold" style={{ color: c.muted }}>{num(p.year, lang)}</span>
        </motion.div>
      </div>
      <p className="mt-2 text-sm" style={{ color: c.muted }}>{formatTime(event.time, lang)} · {t(event.venueName, lang)}</p>
    </>
  );
  return (
    <>
      <div className="relative mx-auto h-72 w-72">
        {Array.from({ length: petals }).map((_, i) => (
          <motion.span key={i} className="absolute left-1/2 top-1/2 h-24 w-11 origin-bottom"
            style={{ marginLeft: -22, marginTop: -96, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", background: i % 2 ? c.accent : c.accent2, opacity: 0.9 }}
            initial={{ rotate: i * (360 / petals), scaleY: 0 }} animate={on ? { rotate: i * (360 / petals), scaleY: 1 } : {}}
            transition={{ delay: 0.1 + i * 0.06, duration: 0.6, ease }} />
        ))}
        {Array.from({ length: petals }).map((_, i) => (
          <motion.span key={`d${i}`} className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full"
            style={{ background: c.surface, marginLeft: -4, marginTop: -4 }}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={on ? { x: Math.cos((i * 2 * Math.PI) / petals + 0.26) * 128, y: Math.sin((i * 2 * Math.PI) / petals + 0.26) * 128, opacity: 1 } : {}}
            transition={{ delay: 0.9 + i * 0.03, duration: 0.5 }} />
        ))}
        <motion.div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full"
          style={{ background: c.surface, boxShadow: `0 0 0 3px ${c.accent2}, 0 14px 30px -12px ${c.ink}88` }}
          initial={{ scale: 0 }} animate={on ? { scale: 1 } : {}} transition={{ delay: 0.7, duration: 0.7, ease }}>
          <span className="text-[10px] uppercase tracking-[0.25em]" style={{ color: c.muted }}>{p.weekday}</span>
          <span className="text-5xl leading-none" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{num(p.day, lang)}</span>
          <span className="mt-1 text-sm" style={{ fontFamily: "var(--f-heading)" }}>{p.month}</span>
          <span className="text-[11px]" style={{ color: c.muted }}>{num(p.year, lang)}</span>
        </motion.div>
      </div>
      <p className="mt-2 text-sm" style={{ color: c.muted }}>{formatTime(event.time, lang)} · {t(event.venueName, lang)}</p>
    </>
  );
}
