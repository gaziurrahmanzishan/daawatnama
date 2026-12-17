"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BigPreviewButton } from "./BigPreview";
import type { HeroSlideDef } from "./heroSlides";
import { num } from "@/lib/i18n";

export type PhoneLook = { screen: string; accent: string; font: string; bg: string };
type Slide = HeroSlideDef & { hasPhoto: boolean };

const DURATION = 6000;
const EASE = [0.22, 1, 0.36, 1] as const;

export default function HeroSlider({ bn, slides, looks, featured }: {
  bn: boolean;
  slides: Slide[];
  looks: Record<string, PhoneLook>;
  featured?: { id: string; name: string; price: string };
}) {
  const L = useCallback((x: { bn: string; en: string }) => (bn ? x.bn : x.en), [bn]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar
  const tabs = useRef<HTMLDivElement>(null);

  const go = useCallback((n: number) => { setI((n + slides.length) % slides.length); setTick((x) => x + 1); }, [slides.length]);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(id);
  }, [i, paused, tick, go]);

  // Keeps going on its own; only rests while the browser tab is in the background.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Keep the active tab in view on phones, where the row scrolls sideways.
  useEffect(() => {
    const row = tabs.current, el = row?.children[i] as HTMLElement | undefined;
    if (row && el && row.scrollWidth > row.clientWidth) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [i]);

  // Swipe on touch screens.
  const startX = useRef<number | null>(null);
  const s = slides[i];

  return (
    <section
      className="relative isolate overflow-hidden text-[#f6efe4]"
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {/* backgrounds: a colour wash per slide, a photo where there is one */}
      {slides.map((sl, k) => (
        <div key={sl.id} aria-hidden className="absolute inset-0 -z-10 transition-opacity duration-[1200ms]" style={{ opacity: k === i ? 1 : 0, background: sl.wash }}>
          {sl.hasPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sl.photo} alt="" loading={k === 0 ? "eager" : "lazy"} className={`absolute inset-0 h-full w-full object-cover opacity-55 ${k === i ? "hero-kenburns" : ""}`} />
          )}
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,6,10,.82)_0%,rgba(8,6,10,.55)_40%,rgba(8,6,10,.15)_75%,rgba(8,6,10,.35)_100%)]" />
      <div aria-hidden className="hero-lattice absolute inset-0 -z-10 opacity-[.07]" />

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-8 pt-12 lg:grid-cols-[0.9fr_1.5fr] lg:gap-8 lg:pt-20">
        {/* the constant promise */}
        <div className="flex flex-col justify-center">
          <h1 className="hero-head">
            {bn ? <>দাওয়াত হোক<br />একদম<br /><span className="text-[#f2b544]">স্পেশাল।</span></> : <>Make your<br />invitation<br /><span className="text-[#f2b544]">special.</span></>}
          </h1>
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-[#f6efe4]/85">
            {bn
              ? "আপনার দাওয়াত এক লিংকে, হোয়াটসঅ্যাপ, মেসেঞ্জার বা যেকোনো জায়গায় পাঠান। খোলে উপহারের মতো, সাথে গান, পথনির্দেশ আর RSVP।"
              : "Your invitation as one link you send on WhatsApp, Messenger or anywhere. It opens like a gift, with music, directions and RSVPs."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#designs" className="btn bg-[#f6efe4] px-6 py-3.5 text-base text-ink hover:bg-white">{bn ? "ডিজাইন বাছুন" : "Pick a design"}</a>
            {featured && (
              <BigPreviewButton item={featured} className="btn border border-[#f6efe4]/40 px-6 py-3.5 text-base text-[#f6efe4] hover:bg-white/10">
                {bn ? "একটা খুলে দেখুন" : "Watch one open"}
              </BigPreviewButton>
            )}
          </div>
        </div>

        {/* what changes */}
        <div className="relative min-h-[600px] md:min-h-[540px]">
          <AnimatePresence mode="wait">
            <motion.div key={s.id} className="grid h-full items-center gap-8 md:grid-cols-[0.85fr_1.35fr]"
              initial="in" animate="show" exit="out">
              <div>
                <motion.p variants={line(0)} className={`text-xs font-bold text-[#f2b544] ${bn ? "" : "uppercase tracking-[0.22em]"}`}>{L(s.eyebrow)}</motion.p>
                <motion.h2 variants={line(0.08)} className="hero-sub mt-3">{L(s.title)}</motion.h2>
                <motion.p variants={line(0.16)} className="mt-4 max-w-sm leading-relaxed text-[#f6efe4]/80">{L(s.copy)}</motion.p>
              </div>
              <div className="relative">
                {s.visual === "phones" && s.phones && <Phones phones={s.phones} looks={looks} L={L} chip={s.chip} />}
                {s.visual === "groups" && <Groups bn={bn} />}
                {s.visual === "replies" && <Replies bn={bn} />}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* tabs */}
      <div className="mx-auto max-w-7xl px-5 pb-8">
        <div ref={tabs} role="tablist" className="no-scrollbar flex gap-4 overflow-x-auto lg:grid lg:grid-cols-10 lg:overflow-visible">
          {slides.map((sl, k) => (
            <button key={sl.id} role="tab" aria-selected={k === i} onClick={() => go(k)}
              className="group min-w-[6.5rem] shrink-0 pt-3 text-left lg:min-w-0">
              <span className={`block truncate font-bold transition-all ${k === i ? "text-lg text-[#f6efe4] lg:text-xl" : "text-xs text-[#f6efe4]/55 group-hover:text-[#f6efe4]/85"} ${bn ? "" : "uppercase tracking-wider"}`}>{L(sl.tab)}</span>
              <span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-[#f6efe4]/20">
                {k === i && <span key={tick} className="hero-progress block h-full rounded-full bg-[#f2b544]" style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} />}
                {k < i && <span className="block h-full w-full rounded-full bg-[#f6efe4]/45" />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const line = (delay: number) => ({
  in: { opacity: 0, x: 60, filter: "blur(6px)" },
  show: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.7, delay, ease: EASE } },
  out: { opacity: 0, x: -60, filter: "blur(4px)", transition: { duration: 0.4, ease: EASE } },
});

function Phones({ phones, looks, L, chip }: { phones: NonNullable<HeroSlideDef["phones"]>; looks: Record<string, PhoneLook>; L: (x: { bn: string; en: string }) => string; chip?: { bn: string; en: string } }) {
  const tilt = [-7, 0, 7];
  const lift = [26, 0, 26];
  return (
    <div className="relative mx-auto flex max-w-[620px] items-end justify-center">
      {phones.map((p, k) => {
        const look = looks[p.design];
        if (!look) return null;
        return (
          <motion.div key={k}
            variants={{
              in: { opacity: 0, x: 160, y: lift[k], rotate: tilt[k] + 6, scale: 0.92 },
              show: { opacity: 1, x: 0, y: lift[k], rotate: tilt[k], scale: k === 1 ? 1.06 : 1, transition: { duration: 0.9, delay: 0.1 + k * 0.1, ease: EASE } },
              out: { opacity: 0, x: -140, transition: { duration: 0.45, delay: k * 0.04, ease: EASE } },
            }}
            className={`relative w-[34%] shrink-0 ${k === 1 ? "z-10 -mx-[2%]" : "z-0"}`}
          >
            <div className="aspect-[9/19] rounded-[26px] bg-[#0d0b0a] p-[5px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15">
              <div className="relative h-full overflow-hidden rounded-[21px]" style={{ background: look.bg }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={look.screen} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute left-1/2 top-[1.6%] h-[2.8%] w-[32%] -translate-x-1/2 rounded-full bg-[#0d0b0a]" />
                <div className="absolute inset-x-[7%] bottom-[7%] rounded-xl bg-[#fffaf2]/92 px-2 py-2 text-center text-[#3a2616] shadow-lg backdrop-blur">
                  <p className="line-clamp-2 text-[clamp(.68rem,1.15vw,.95rem)] leading-tight" style={{ fontFamily: look.font, color: look.accent }}>{L(p.names)}</p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.14em] opacity-60">{L({ bn: "বিশেষভাবে", en: "Specially for" })}</p>
                  <p className="line-clamp-2 text-[clamp(.56rem,.9vw,.72rem)] font-semibold leading-snug">{L(p.for)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
      {chip && (
        <motion.span variants={line(0.6)} className="absolute -bottom-12 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#fffaf2] px-4 py-2 text-xs font-semibold text-ink shadow-xl sm:text-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-[#25d366]" />{L(chip)}
        </motion.span>
      )}
    </div>
  );
}

const GROUPS = [
  { bn: "বরপক্ষের নিকটাত্মীয়", en: "Groom's close family", n: 46, ev: [["হলুদ", "Holud"], ["বিয়ে", "Wedding"], ["ওয়ালিমা", "Walima"]] },
  { bn: "কনের বান্ধবীরা", en: "Bride's friends", n: 22, ev: [["হলুদ", "Holud"], ["মেহেদি", "Mehndi"], ["বিয়ে", "Wedding"]] },
  { bn: "অফিসের সহকর্মী", en: "Office colleagues", n: 35, ev: [["ওয়ালিমা", "Walima"]] },
  { bn: "পাড়ার মুরুব্বিরা", en: "Neighbourhood elders", n: 18, ev: [["বিয়ে", "Wedding"], ["ওয়ালিমা", "Walima"]] },
];

function Groups({ bn }: { bn: boolean }) {
  return (
    <div className="mx-auto max-w-[460px] space-y-3">
      {GROUPS.map((g, k) => (
        <motion.div key={k}
          variants={{ in: { opacity: 0, x: 60 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, delay: 0.15 + k * 0.12, ease: EASE } }, out: { opacity: 0, x: -80, transition: { duration: 0.4 } } }}
          className="flex items-center gap-3 rounded-2xl bg-[#fffaf2] p-3.5 text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,.7)]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7a1f33] text-sm font-bold text-paper">{num(g.n, bn ? "bn" : "en")}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{bn ? g.bn : g.en}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {g.ev.map(([b, e]) => <span key={e} className="rounded-full bg-[#f2b544]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#6b4508]">{bn ? b : e}</span>)}
            </div>
          </div>
          <span className="text-xs text-ink-soft">{bn ? "জন" : "guests"}</span>
        </motion.div>
      ))}
    </div>
  );
}

function Count({ to, bn, className }: { to: number; bn: boolean; className?: string }) {
  const v = useMotionValue(0);
  const shown = useTransform(v, (x) => num(Math.round(x), bn ? "bn" : "en"));
  useEffect(() => { const c = animate(v, to, { duration: 1.6, delay: 0.3, ease: EASE }); return () => c.stop(); }, [to, v]);
  return <motion.span className={className}>{shown}</motion.span>;
}

function Replies({ bn }: { bn: boolean }) {
  const events = [
    { bn: "গায়ে হলুদ", en: "Holud", yes: 88, of: 110 },
    { bn: "বিয়ে", en: "Wedding", yes: 142, of: 174 },
    { bn: "ওয়ালিমা", en: "Walima", yes: 121, of: 160 },
  ];
  return (
    <div className="relative mx-auto max-w-[460px]">
      <motion.div variants={{ in: { opacity: 0, x: 120 }, show: { opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.15, ease: EASE } }, out: { opacity: 0, x: -100, transition: { duration: 0.4 } } }}
        className="rounded-[26px] bg-[#fffaf2] p-6 text-ink shadow-[0_30px_60px_-24px_rgba(0,0,0,.8)]">
        <p className="text-sm text-ink-soft">{bn ? "বিয়ের উত্তর" : "Wedding replies"}</p>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-leaf/10 py-3"><Count to={142} bn={bn} className="t-num block text-3xl text-leaf" /><span className="text-xs">{bn ? "আসছেন" : "Coming"}</span></div>
          <div className="rounded-2xl bg-red-50 py-3"><Count to={9} bn={bn} className="t-num block text-3xl text-red-700" /><span className="text-xs">{bn ? "আসছেন না" : "Can't come"}</span></div>
          <div className="rounded-2xl bg-paper-2 py-3"><Count to={23} bn={bn} className="t-num block text-3xl text-ink" /><span className="text-xs">{bn ? "উত্তর বাকি" : "Waiting"}</span></div>
        </div>
        <div className="mt-5 space-y-3">
          {events.map((e, k) => (
            <div key={k}>
              <div className="flex justify-between text-sm"><span className="font-semibold">{bn ? e.bn : e.en}</span><span className="text-ink-soft">{num(e.yes, bn ? "bn" : "en")} / {num(e.of, bn ? "bn" : "en")} {bn ? "জন" : ""}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-2">
                <motion.div className="h-full rounded-full bg-leaf" initial={{ width: 0 }} animate={{ width: `${(e.yes / e.of) * 100}%` }} transition={{ duration: 1.2, delay: 0.4 + k * 0.15, ease: EASE }} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
      <motion.div variants={{ in: { opacity: 0, scale: 0.8, y: 10 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, delay: 1.3, ease: EASE } }, out: { opacity: 0 } }}
        className="absolute -right-2 -top-5 rounded-2xl bg-ink px-4 py-2.5 text-sm text-paper shadow-xl sm:-right-6">
        <span className="t-num text-[#7fe0a8]">+{num(18, bn ? "bn" : "en")}</span> {bn ? "জন আজ উত্তর দিয়েছেন" : "replied today"}
      </motion.div>
    </div>
  );
}
