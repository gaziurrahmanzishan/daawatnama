"use client";

import { motion } from "motion/react";
import type { Design } from "@/designs/registry";
import type { Look } from "@/designs/looks";
import { RADIUS } from "@/designs/looks";
import { gcalLink, mapsLink } from "@/lib/calendar";
import { formatDate, formatTime, num, t, UI } from "@/lib/i18n";
import type { EventItem, Lang } from "@/lib/types";
import { btn, btnStyle } from "./DateReveal";

const BN_MONTHS_SHORT = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

function dayParts(date: string, lang: Lang) {
  const d = new Date(`${date}T12:00:00+06:00`);
  return {
    day: num(String(d.getUTCDate()), lang),
    mon: lang === "bn" ? BN_MONTHS_SHORT[d.getUTCMonth()] : d.toLocaleDateString("en-GB", { month: "short", timeZone: "Asia/Dhaka" }).toUpperCase(),
  };
}

function PinIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" /><circle cx="12" cy="10" r="2.4" /></svg>;
}
function CalIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>;
}

/** The two buttons every event has: directions (opens Google Maps, no embedded map) and add to calendar. */
function Actions({ e, design, lang, coupleTitle, align = "center" }: { e: EventItem; design: Design; lang: Lang; coupleTitle: string; align?: "center" | "left" }) {
  return (
    <div className={`mt-6 flex flex-wrap gap-2 text-sm ${align === "left" ? "" : "justify-center"}`}>
      <a href={mapsLink(e)} target="_blank" rel="noreferrer" className={btn(design, false)} style={btnStyle(design, false)}>
        <PinIcon /> {t(UI.directions, lang)}
      </a>
      <a href={gcalLink(e, coupleTitle)} target="_blank" rel="noreferrer" className={btn(design, true)} style={btnStyle(design, true)}>
        <CalIcon /> {t(UI.addToCalendar, lang)}
      </a>
    </div>
  );
}

function Details({ e, design, lang, align = "center" }: { e: EventItem; design: Design; lang: Lang; align?: "center" | "left" }) {
  const c = design.colors;
  return (
    <>
      <p className="mt-4 text-lg leading-snug" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{t(e.venueName, lang)}</p>
      <p className="mt-0.5 text-sm" style={{ color: c.muted }}>{t(e.address, lang)}</p>
      {e.dressCode && t(e.dressCode, lang) && (
        <p className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${align === "left" ? "" : ""}`} style={{ background: `${c.accent}14`, color: c.ink }}>
          <span className="uppercase tracking-[0.2em]" style={{ color: c.accent }}>{t(UI.dressCode, lang)}</span> {t(e.dressCode, lang)}
        </p>
      )}
      {e.note && t(e.note, lang) && <p className="mt-2 text-sm italic" style={{ color: c.muted }}>{t(e.note, lang)}</p>}
    </>
  );
}

const time = (e: EventItem, lang: Lang) => `${formatTime(e.time, lang)}${e.endTime ? ` – ${formatTime(e.endTime, lang)}` : ""}`;

export default function Events({ events, lang, design, look, coupleTitle }: { events: EventItem[]; lang: Lang; design: Design; look: Look; coupleTitle: string }) {
  const c = design.colors;
  const r = RADIUS[look.radius];
  const sorted = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const enter = (i: number) => ({ initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.7, delay: i * 0.08 } });

  if (look.events === "ticket") {
    return (
      <div className="mt-8 space-y-6">
        {sorted.map((e, i) => {
          const dp = dayParts(e.date, lang);
          return (
            <motion.article key={e.id} {...enter(i)} className="relative flex overflow-hidden" style={{ background: c.surface, borderRadius: r, boxShadow: `0 18px 40px -26px ${c.ink}66`, border: `1px solid ${c.line}` }}>
              <div className="flex w-24 shrink-0 flex-col items-center justify-center py-6" style={{ background: c.accent, color: design.dark ? c.bg : "#fff" }}>
                <span className="text-4xl leading-none" style={{ fontFamily: "var(--f-heading)" }}>{dp.day}</span>
                <span className="mt-1 text-xs tracking-[0.25em]">{dp.mon}</span>
                <span className="mt-3 px-2 text-center text-[10px] opacity-80">{formatTime(e.time, lang)}</span>
              </div>
              <div className="relative w-0 border-l-2 border-dashed" style={{ borderColor: c.line }}>
                <span className="absolute -left-[9px] -top-2 h-4 w-4 rounded-full" style={{ background: "var(--c-bg)" }} />
                <span className="absolute -bottom-2 -left-[9px] h-4 w-4 rounded-full" style={{ background: "var(--c-bg)" }} />
              </div>
              <div className="flex-1 p-5 text-left">
                <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: c.muted }}>{num(String(i + 1).padStart(2, "0"), lang)} · {formatDate(e.date, lang)}</p>
                <h3 className="mt-1 text-2xl leading-tight" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{t(e.title, lang)}</h3>
                <p className="text-sm" style={{ color: c.muted }}>{time(e, lang)}</p>
                <Details e={e} design={design} lang={lang} align="left" />
                <Actions e={e} design={design} lang={lang} coupleTitle={coupleTitle} align="left" />
              </div>
            </motion.article>
          );
        })}
      </div>
    );
  }

  if (look.events === "framed") {
    return (
      <div className="mt-8 space-y-8">
        {sorted.map((e, i) => (
          <motion.article key={e.id} {...enter(i)} className="relative p-2" style={{ background: c.surface, borderRadius: r, boxShadow: `0 20px 44px -30px ${c.ink}77` }}>
            <div className="relative px-6 py-9 text-center" style={{ border: `1px solid ${c.accent2}`, outline: `1px solid ${c.accent2}55`, outlineOffset: "4px", borderRadius: `calc(${r} - 6px)`, paddingTop: design.layers?.venue ? 0 : undefined }}>
              {design.layers?.venue && (
                <div className="relative -mx-6 mb-6 h-36 overflow-hidden" style={{ borderRadius: `calc(${r} - 7px) calc(${r} - 7px) 0 0` }}>
                  <img src={design.layers.venue} alt="" aria-hidden className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 45%, ${c.surface})` }} />
                </div>
              )}
              {[["-left-1.5 -top-1.5"], ["-right-1.5 -top-1.5"], ["-left-1.5 -bottom-1.5"], ["-right-1.5 -bottom-1.5"]].map(([pos]) => (
                <span key={pos} className={`absolute ${pos} h-3 w-3 rotate-45`} style={{ background: c.accent2 }} />
              ))}
              <p className="text-[10px] uppercase tracking-[0.4em]" style={{ color: c.muted }}>{formatDate(e.date, lang)}</p>
              <h3 className="mt-3 text-3xl leading-tight" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{t(e.title, lang)}</h3>
              <div className="mx-auto mt-3 flex items-center justify-center gap-3">
                <span className="h-px w-8" style={{ background: c.accent2 }} />
                <span className="text-sm tracking-widest" style={{ color: c.ink }}>{time(e, lang)}</span>
                <span className="h-px w-8" style={{ background: c.accent2 }} />
              </div>
              <Details e={e} design={design} lang={lang} />
              <Actions e={e} design={design} lang={lang} coupleTitle={coupleTitle} />
            </div>
          </motion.article>
        ))}
      </div>
    );
  }

  // card
  return (
    <div className="mt-8 space-y-6">
      {sorted.map((e, i) => {
        const dp = dayParts(e.date, lang);
        return (
          <motion.article key={e.id} {...enter(i)} className="relative overflow-hidden" style={{ background: c.surface, borderRadius: r, border: `1px solid ${c.line}`, boxShadow: `0 16px 36px -28px ${c.ink}66` }}>
            {design.layers?.venue ? (
              <div className="relative h-40 overflow-hidden">
                <motion.img src={design.layers.venue} alt="" aria-hidden loading="lazy" className="h-full w-full object-cover"
                  initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: "easeOut" }} />
                <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 50%, ${c.surface})` }} />
              </div>
            ) : <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${c.accent}, ${c.accent2}, ${c.accent})` }} />}
            <div className={`p-6 text-center ${design.layers?.venue ? "-mt-12 pt-0" : ""}`}>
              <div className="relative mx-auto flex h-16 w-16 flex-col items-center justify-center rounded-full" style={{ border: `1.5px solid ${c.accent}`, color: c.accent, background: c.surface }}>
                <span className="text-2xl leading-none" style={{ fontFamily: "var(--f-heading)" }}>{dp.day}</span>
                <span className="text-[10px] tracking-[0.2em]">{dp.mon}</span>
              </div>
              <h3 className="mt-4 text-2xl leading-tight" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{t(e.title, lang)}</h3>
              <p className="mt-1 text-sm" style={{ color: c.muted }}>{formatDate(e.date, lang)} · {time(e, lang)}</p>
              <Details e={e} design={design} lang={lang} />
              <Actions e={e} design={design} lang={lang} coupleTitle={coupleTitle} />
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
