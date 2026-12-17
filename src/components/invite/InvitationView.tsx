"use client";

import MadeWith from "./MadeWith";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDesign } from "@/designs/registry";
import { Backdrop, Divider } from "@/designs/ornaments";
import { lookFor, patternCss, RADIUS } from "@/designs/looks";
import { PetalRain, Prop, SideBorders } from "./SceneLayers";
import Hero, { Name } from "./Hero";
import SectionTitle from "./SectionTitle";
import Story from "./Story";
import Stitched from "./Stitched";
import { formatDate, formatShortDate, num, t, UI } from "@/lib/i18n";
import type { Invitation, Lang, Viewer } from "@/lib/types";
import Opening from "./Opening";
import Countdown from "./Countdown";
import Events from "./Events";
import RsvpForm, { type ExistingRsvp } from "./RsvpForm";
import Wishes from "./Wishes";
import DateReveal, { btn, btnStyle } from "./DateReveal";
import Schedule from "./Schedule";
import DressCode from "./DressCode";
import CarRide from "./CarRide";
import StageScene from "./StageScene";
import { useAutoScroll } from "./useAutoScroll";

type Props = {
  invitation: Invitation;
  viewer?: Viewer;
  existingRsvps?: ExistingRsvp[];
  /** Editor preview: skip the opening, no network calls, renders inside a frame. */
  preview?: boolean;
  previewLang?: Lang;
  /** Home page showcase (?live=1 inside a small phone): opens by itself, glides to the end, then starts over. Silent. */
  showcase?: boolean;
};

export default function InvitationView({ invitation, viewer, existingRsvps = [], preview, previewLang, showcase }: Props) {
  const design = getDesign(invitation.design);
  const d = invitation.data;
  const langMode = d.langMode ?? "both";
  const [ownLang, setLang] = useState<Lang>(langMode === "both" ? (d.defaultLang ?? "bn") : langMode);
  const lang = previewLang ?? ownLang;
  const [opened, setOpened] = useState(!!preview);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const bn = lang === "bn";
  const isDemo = invitation.id.startsWith("demo-");

  const colors = { ...design.colors, accent: d.accent || design.colors.accent };
  const style = {
    "--c-bg": colors.bg, "--c-surface": colors.surface, "--c-ink": colors.ink, "--c-muted": colors.muted,
    "--c-accent": colors.accent, "--c-accent2": colors.accent2, "--c-line": colors.line,
    "--f-heading": bn ? design.fonts.bnDisplay : design.fonts.display,
    "--f-text": bn ? design.fonts.bnBody : design.fonts.body,
    "--f-script": bn ? design.fonts.bnDisplay : design.fonts.script,
    background: design.layers?.fabric ? `url(${design.layers.fabric}) 0 0 / 360px auto repeat, ${colors.bg}` : design.skin?.page ?? colors.bg,
    "--btn-a": colors.accent, "--btn-stitch": colors.accent2, "--btn-ink": colors.ink, "--btn-paper": design.layers?.button ? `url(${design.layers.button}) center / cover ${colors.surface}` : colors.surface, color: colors.ink, fontFamily: "var(--f-text)",
  } as React.CSSProperties;
  const themed = { ...design, colors };
  const stitch = !!design.skin?.heading;
  const stitchVariant = design.skin?.heading ?? "satin";
  const look = lookFor(design.id);
  const radius = RADIUS[look.radius];
  const pattern = design.layers?.fabric ? undefined : patternCss(look.pattern, colors.line, colors.accent);
  const st = { design: themed, look, lang };
  const ride = design.layers?.ride;
  let sectionNo = 0;
  const next = () => ++sectionNo;
  // Sections printed on an ivory card image need dark ink.
  const onCard = !!design.layers?.card;
  const mAccent = onCard ? "#8a2232" : colors.accent;
  const mMuted = onCard ? "#7a5a44" : colors.muted;

  const single = !t(d.hostB.name, "en") && !t(d.hostB.name, "bn");
  const coupleTitle = single ? t(d.hostA.name, lang) : `${t(d.hostA.name, lang)} ${t(UI.and, lang)} ${t(d.hostB.name, lang)}`;

  // Which events this viewer may see: a group restricts the list.
  const events = useMemo(() => {
    const ids = viewer?.group?.event_ids;
    return ids && ids.length ? d.events.filter((e) => ids.includes(e.id)) : d.events;
  }, [d.events, viewer?.group?.event_ids]);
  const monogram = single ? initial(t(d.hostA.name, "en")) : `${initial(t(d.hostA.name, "en"))}&${initial(t(d.hostB.name, "en"))}`;
  const firstEvent = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

  // After the opening, the page glides down by itself whenever the guest pauses.
  const [round, setRound] = useState(0);
  useAutoScroll(opened && !preview, showcase ? {
    idleMs: 2200, speed: 55, ignoreReducedMotion: true,
    // At the end: pause, jump back to the top and play the opening again.
    onEnd: () => window.setTimeout(() => { window.scrollTo(0, 0); setOpened(false); setRound((r) => r + 1); }, 2500),
  } : undefined);

  // Showcase: nobody taps, so "tap" the middle of the opening ourselves after a short look at the cover.
  useEffect(() => {
    if (!showcase || opened) return;
    const id = window.setTimeout(() => {
      const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2) as HTMLElement | null;
      el?.click();
    }, 3000);
    return () => clearTimeout(id);
  }, [showcase, opened, round]);

  // Count the visit once the card is opened.
  useEffect(() => {
    if (!opened || preview || isDemo) return;
    fetch("/api/open", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ invitationId: invitation.id, guestCode: viewer?.guest?.code }) }).catch(() => {});
  }, [opened, preview, isDemo, invitation.id, viewer?.guest?.code]);

  const onOpen = () => {
    setOpened(true);
    if (showcase) return;
    if (d.music?.url && audio.current) {
      audio.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    if (!audio.current) return;
    if (playing) { audio.current.pause(); setPlaying(false); }
    else audio.current.play().then(() => setPlaying(true)).catch(() => {});
  };

  const reveal = {
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.8, ease: "easeOut" as const },
  };

  return (
    <div className="invite relative min-h-full overflow-x-hidden" style={style} lang={lang}>
      {/* Invitations scroll without a visible scrollbar, on phones and computers alike. */}
      {!preview && <style>{"html,body{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}"}</style>}
      {!preview && (
        <Opening
          key={round}
          design={themed}
          lang={lang}
          opening={d.opening}
          title={coupleTitle}
          subtitle={firstEvent ? formatShortDate(firstEvent.date, lang) : t(d.headline, lang)}
          guestName={viewer?.guest?.name ?? viewer?.group?.name}
          monogram={monogram}
          heroImage={d.heroImage}
          layers={design.layers}
          onOpen={onOpen}
        />
      )}
      {d.music?.url && <audio ref={audio} src={d.music.url} loop preload="none" />}

      {/* floating controls */}
      <div className={`${preview ? "absolute" : "fixed"} right-3 top-3 z-40 flex gap-2`}>
        {langMode === "both" && <button
          onClick={() => setLang(bn ? "en" : "bn")}
          className="rounded-full border px-3 py-1 text-xs backdrop-blur"
          style={{ borderColor: colors.line, background: `${colors.surface}cc`, color: colors.ink }}
          aria-label="Switch language"
        >
          {bn ? "EN" : "বাং"}
        </button>}
        {d.music?.url && (
          <button onClick={toggleMusic} className="rounded-full border px-3 py-1 text-xs backdrop-blur" style={{ borderColor: colors.line, background: `${colors.surface}cc`, color: colors.ink }} aria-label={t(UI.music, lang)}>
            {playing ? "❚❚" : "♪"}
          </button>
        )}
      </div>

      {!design.layers?.fabric && !design.skin?.page && <Backdrop design={themed} />}
      {design.layers?.border && !preview && <SideBorders src={design.layers.border} />}
      {design.layers?.petals && !preview && <PetalRain petals={design.layers.petals} play={opened} loop={design.layers.petalLoop} />}

      {pattern && <div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ background: pattern, opacity: design.dark ? 0.3 : 0.4 }} />}

      <main className="relative z-[1] mx-auto max-w-xl px-5 pb-16">
        {design.layers?.coupleStage ? (
          // The gate opens straight onto this: the couple seated together on their stage.
          <StageScene src={design.layers.coupleStage} radius={radius} font="var(--f-script)" names={coupleTitle} className="mt-6"
            eyebrow={bn ? "শুভ বিবাহ" : "The wedding of"} sub={firstEvent ? formatDate(firstEvent.date, lang) : undefined} />
        ) : <Hero design={themed} look={look} d={d} lang={lang} opened={opened} preview={preview} single={single} firstEvent={firstEvent} monogram={monogram} />}

        {/* WEDDING-CAR JOURNEY 1: right to left, past the milestone with the date */}
        {ride && (
          <div className="mt-10">
            <CarRide ride={ride} dir="left" preview={preview} font="var(--f-script)" ink={colors.accent}
              caption={single ? undefined : (bn ? "শুভযাত্রা শুরু" : "Our journey begins")}
              stops={ride.milestone && firstEvent ? (() => {
                // The day big and bold, then month and year, then the ceremony.
                const [day, ...rest] = formatShortDate(firstEvent.date, lang).split(" ");
                return [{ img: ride.milestone, aspect: ride.milestoneAspect ?? 867 / 1299, big: day, title: rest.join(" ").replace(/^,\s*/, ""), sub: t(firstEvent.title, lang), face: ride.milestoneFace ?? { top: 0.35, h: 0.43, left: 0.31, w: 0.41 } }];
              })() : []} />
          </div>
        )}

        {(viewer?.guest || viewer?.group) && (
          <motion.div {...reveal} className="mx-auto mt-12 max-w-xs px-6 py-5 text-center" style={{ borderTop: `1px solid ${colors.line}`, borderBottom: `1px solid ${colors.line}` }}>
            <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: colors.muted }}>{t(UI.dear, lang)}</p>
            <p className="mt-1 text-2xl" style={{ fontFamily: "var(--f-heading)", color: colors.accent }}>{viewer.guest?.name ?? viewer.group?.name}</p>
            <p className="mt-1 text-sm" style={{ color: colors.muted }}>{t(UI.youAreInvited, lang)}</p>
          </motion.div>
        )}

        {/* MESSAGE + PARENTS */}
        <motion.section {...reveal} className={`mt-16 text-center ${design.layers?.card ? "relative px-12 pb-20 pt-16 sm:px-16" : ""}`}
          style={design.layers?.card ? (design.layers.cardSlice
            // 9-slice: the decorated corners keep their size however long the text gets; only the plain middle stretches.
            ? { borderStyle: "solid", borderColor: "transparent", borderWidth: design.layers.cardSlice.width, borderImage: `url(${design.layers.card}) ${design.layers.cardSlice.slice} fill / ${design.layers.cardSlice.width} stretch`, color: "#3a2416", filter: "drop-shadow(0 18px 30px rgba(0,0,0,.35))", padding: design.layers.cardPad }
            : { background: `url(${design.layers.card}) center/100% 100% no-repeat`, color: "#3a2416", filter: "drop-shadow(0 18px 30px rgba(0,0,0,.35))", padding: design.layers.cardPad }) : undefined}>
          {d.bismillah && (
            <div className="mb-8">
              <p dir="rtl" lang="ar" className="text-3xl leading-loose" style={{ fontFamily: "var(--f-amiri), serif", color: mAccent }}>بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
              <p className="mt-1 text-sm italic" style={{ color: mMuted }}>{t(UI.bismillahTr, lang)}</p>
            </div>
          )}
          <Divider design={themed} />
          <p className="mx-auto mt-6 max-w-md text-[1.15rem] leading-relaxed">{t(d.message, lang)}</p>
          {!single && (
            <div className="mt-10">
              <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: mMuted }}>{t(d.headline, lang)}</p>
              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-start gap-2">
                {[d.hostA, d.hostB].map((p, i) => {
                  // Bride or groom, read from the parents line (daughter of / son of).
                  const pr = `${t(p.parents, "en")} ${t(p.parents, "bn")}`.toLowerCase();
                  const role = /daughter|কন্যা/.test(pr) ? "bride" : /son of|পুত্র|ছেলে/.test(pr) ? "groom" : null;
                  const item = role ? design.layers?.couple?.[role] : undefined;
                  const cell = (
                    <div key={i} className="flex flex-col items-center">
                      {item && <motion.img src={item} alt="" aria-hidden loading="lazy" className="mb-3 h-24 w-24 object-contain sm:h-28 sm:w-28"
                        style={{ filter: "drop-shadow(0 10px 12px rgba(70,20,10,.25))" }}
                        initial={{ opacity: 0, y: 14, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.15 }} />}
                      {p.photo && !item && <img src={p.photo} alt="" className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" style={{ border: `3px solid ${mAccent}` }} />}
                      {role && <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: onCard ? "#4a2a1e" : colors.ink }}>{bn ? (role === "bride" ? "কনে" : "বর") : (role === "bride" ? "The bride" : "The groom")}</p>}
                      <p className="mt-2 text-2xl leading-tight sm:text-3xl" style={{ fontFamily: "var(--f-heading)", color: mAccent }}>{t(p.name, lang)}</p>
                      <p className="mt-2 text-sm leading-snug" style={{ color: mMuted }}>{t(p.parents, lang)}</p>
                    </div>
                  );
                  return i === 0 ? cell : [<span key="amp" className="self-center pt-6 text-3xl" style={{ fontFamily: "var(--f-script)", color: colors.accent2 }}>&amp;</span>, cell];
                })}
              </div>
            </div>
          )}
        </motion.section>

        {/* SAVE THE DATE */}
        {d.dateReveal && firstEvent && (
          <section className="mt-20">
            <SectionTitle {...st} title={t(UI.saveTheDate, lang)} label={bn ? "তারিখ" : "Save the date"} index={next()} />
            <div className="mt-8">
              <DateReveal event={firstEvent} events={events} coupleTitle={coupleTitle} lang={lang} design={themed} look={look} preview={preview} />
            </div>
          </section>
        )}

        {/* COUNTDOWN */}
        {d.countdown && firstEvent && (
          <motion.section {...reveal} className="mt-14">
            <Countdown date={firstEvent.date} time={firstEvent.time} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* WEDDING-CAR JOURNEY 2: left to right, past a signboard for each event */}
        {ride && events.length > 0 && (
          <div className="mt-20">
            <CarRide ride={ride} dir="right" preview={preview} font="var(--f-heading)" ink={colors.accent}
              caption={bn ? "অনুষ্ঠানের পথে" : "On the way to the celebrations"}
              stops={(ride.signs ?? []).length ? events.slice(0, 3).map((e, i) => ({ img: ride.signs![i % ride.signs!.length], aspect: 449 / 641, title: t(e.title, lang), sub: formatShortDate(e.date, lang), face: { top: 0.21, h: 0.23, left: 0.21, w: 0.58 } })) : []} />
          </div>
        )}

        {/* EVENTS */}
        <motion.section {...reveal} className="mt-20">
          <SectionTitle {...st} title={t(viewer?.group ? UI.forEvents : UI.events, lang)} label={bn ? "অনুষ্ঠান" : "The celebrations"} index={next()} />
          <Events events={events} lang={lang} design={themed} look={look} coupleTitle={coupleTitle} />
        </motion.section>

        {/* DAY TIMELINE */}
        {d.sections.schedule && (d.schedule?.length ?? 0) > 0 && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.schedule, lang)} label={bn ? "সন্ধ্যার আয়োজন" : "How the evening unfolds"} index={next()}
              sub={firstEvent ? `${t(firstEvent.title, lang)} · ${formatShortDate(firstEvent.date, lang)}` : undefined} />
            <Schedule items={d.schedule!} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* DRESS CODE */}
        {d.sections.dressCode && events.some((e) => e.dressColors?.length) && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.dressPalette, lang)} label={bn ? "সাজপোশাক" : "What to wear"} sub={t(UI.dressPaletteSub, lang)} index={next()} />
            <DressCode events={events} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* STORY */}
        {d.sections.story && d.story.length > 0 && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={single ? (bn ? "পথচলার গল্প" : "Little milestones") : t(UI.story, lang)} label={bn ? "গল্প" : "Our story"} index={next()} />
            <Story items={d.story} design={themed} look={look} lang={lang} />
          </motion.section>
        )}

        {/* GALLERY */}
        {d.sections.gallery && d.gallery.length > 0 && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.gallery, lang)} label={bn ? "ছবি" : "Moments"} index={next()} />
            <div className="mt-6 columns-2 gap-3">
              {d.gallery.map((src, i) => (
                <img key={i} src={src} alt="" className="mb-3 w-full object-cover" style={{ borderRadius: radius }} loading="lazy" />
              ))}
            </div>
          </motion.section>
        )}

        {/* RSVP */}
        {d.rsvp.enabled && events.length > 0 && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.rsvp, lang)} label={bn ? "আসবেন তো?" : "Will you join us"} index={next()}
              sub={d.rsvp.deadline ? `${t(UI.rsvpBy, lang)} ${formatShortDate(d.rsvp.deadline, lang)}` : undefined} />
            {design.layers?.props?.rsvp && <div className="mt-6"><Prop src={design.layers.props.rsvp} /></div>}
            <RsvpForm
              invitationId={invitation.id}
              events={events}
              lang={lang}
              design={themed}
              guestCode={viewer?.guest?.code}
              guestName={viewer?.guest?.name}
              maxHeadcount={viewer?.guest?.max_headcount ?? d.rsvp.maxHeadcount}
              existing={existingRsvps}
              disabled={preview || isDemo}
              sides={d.rsvp.askSide && !single ? { a: t(d.hostA.name, lang), b: t(d.hostB.name, lang) } : undefined}
            />
          </motion.section>
        )}

        {/* WISHES */}
        {d.wishes.enabled && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.wishes, lang)} label={bn ? "দোয়া ও ভালোবাসা" : "Leave a wish"} index={next()} />
            {design.layers?.props?.wishes && <div className="mt-6"><Prop src={design.layers.props.wishes} className="w-28" /></div>}
            <Wishes invitationId={invitation.id} lang={lang} design={themed} guestCode={viewer?.guest?.code} guestName={viewer?.guest?.name} disabled={preview || isDemo} />
          </motion.section>
        )}

        {/* CONTACTS */}
        {d.sections.contacts && d.contacts.length > 0 && (
          <motion.section {...reveal} className="mt-20">
            <SectionTitle {...st} title={t(UI.contacts, lang)} label={bn ? "কোনো প্রশ্ন?" : "Questions?"} index={next()} />
            {design.layers?.props?.contacts && <div className="mt-6"><Prop src={design.layers.props.contacts} className="w-32" /></div>}
            <div className="mt-7 grid gap-3">
              {d.contacts.map((c) => (
                <div key={c.id} className="flex items-center gap-4 px-5 py-4" style={{ background: colors.surface, border: `1px solid ${colors.line}`, borderRadius: radius }}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: `${colors.accent}18`, color: colors.accent }}>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg>
                  </span>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm" style={{ fontFamily: "var(--f-heading)", color: colors.ink }}>{t(c.label, lang)}</p>
                    <p className="text-xs tabular-nums" style={{ color: colors.muted }}>{num(c.phone, lang)}</p>
                  </div>
                  <a href={`tel:${c.phone}`} className={btn(themed, false)} style={{ ...btnStyle(themed, false), padding: "0.45rem 1rem", fontSize: "0.8rem" }}>{bn ? "কল করুন" : "Call"}</a>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* CLOSING, inside the design's arched frame */}
        {design.layers?.frame ? (
          <motion.section className="relative mx-auto mt-24 w-full max-w-md" style={{ aspectRatio: String(design.layers.frame.aspect) }}
            initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1, ease: "easeOut" }}>
            <img src={design.layers.frame.src} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 24px 30px rgba(70,20,30,.28))" }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ padding: design.layers.frame.inset }}>
              <p className="text-[10px] uppercase tracking-[0.35em]" style={{ color: "#7a5a44" }}>{bn ? "আপনার অপেক্ষায়" : "We can't wait to see you"}</p>
              <div className="mt-3 w-full">
                <Name text={coupleTitle} design={themed} look={look} lang={lang} size={single ? 0.7 : 0.5} />
              </div>
              {firstEvent && <p className="mt-3 text-xs tracking-[0.15em]" style={{ fontFamily: "var(--f-heading)", color: "#4a2a1e" }}>{formatDate(firstEvent.date, lang)}</p>}
              {d.hashtag && <p className="mt-2 text-sm" style={{ color: colors.accent, fontFamily: "var(--f-heading)" }}>{d.hashtag}</p>}
              {design.layers.frame.keepsake && (
                <motion.img src={design.layers.frame.keepsake} alt="" aria-hidden loading="lazy" className="mt-4 w-[55%]" style={{ filter: "drop-shadow(0 12px 12px rgba(70,20,10,.3))" }}
                  animate={{ y: [0, -4, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />
              )}
            </div>
          </motion.section>
        ) : (
        <motion.section {...reveal} className="relative mt-24 overflow-hidden px-6 pb-12 pt-14 text-center" style={{ background: colors.surface, borderRadius: radius, boxShadow: `0 0 0 1px ${colors.line}, 0 30px 60px -40px ${colors.ink}88` }}>
          {design.layers?.closing ? (
            <>
              <img src={design.layers.closing} alt="" aria-hidden loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 100%" }} />
              <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(180deg, ${colors.surface}f2 0%, ${colors.surface}d9 55%, ${colors.surface}40 100%)` }} />
            </>
          ) : (d.heroImage || design.layers?.stage) && (
            <img src={d.heroImage || design.layers?.stage} alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 w-full object-cover"
              style={{ opacity: 0.35, filter: d.heroImage === design.art ? design.artFilter : undefined, maskImage: "linear-gradient(#000, transparent)", WebkitMaskImage: "linear-gradient(#000, transparent)" }} />
          )}
          {design.layers?.corner && [["left-0 top-0", ""], ["right-0 top-0", "scaleX(-1)"]].map(([pos, tf]) => (
            <img key={pos} src={design.layers!.corner} alt="" aria-hidden className={`pointer-events-none absolute ${pos} w-24 sm:w-28`} style={{ transform: tf || undefined }} />
          ))}
          <div className={`relative ${design.layers?.closing ? "pb-48" : ""}`}>
            {design.layers?.medallion ? (
              <span className="relative mx-auto flex h-24 w-24 items-center justify-center">
                <img src={design.layers.medallion} alt="" aria-hidden className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 8px 12px rgba(90,40,10,.3))" }} />
                <span className="relative text-lg" style={design.dark ? { color: colors.accent, fontFamily: design.fonts.display, textShadow: "0 1px 6px rgba(0,0,0,.6)" } : { color: "#6b1420", fontFamily: design.fonts.display, textShadow: "0 1px 0 rgba(255,236,180,.8)" }}>{monogram}</span>
              </span>
            ) : <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-sm" style={{ border: `1px solid ${colors.accent2}`, color: colors.accent, fontFamily: design.fonts.display, background: colors.surface }}>{monogram}</span>}
            <p className="mt-6 text-[11px] uppercase tracking-[0.4em]" style={{ color: colors.muted }}>{bn ? "আপনার অপেক্ষায়" : "We can't wait to see you"}</p>
            <p className="mt-2 text-sm" style={{ color: colors.muted }}>{t(UI.withLove, lang)}</p>
            <div className="mt-4">
              {stitch ? <Stitched variant={stitchVariant} text={coupleTitle} size={bn ? 44 : 50} thread={colors.accent} outline={colors.accent2} maxWidth={320} />
                : <Name text={coupleTitle} design={themed} look={look} lang={lang} size={single ? 0.8 : 0.62} />}
            </div>
            {firstEvent && <p className="mt-5 text-sm tracking-[0.2em]" style={{ fontFamily: "var(--f-heading)", color: colors.ink }}>{formatDate(firstEvent.date, lang)}</p>}
            {d.hashtag && <p className="mt-4 text-lg" style={{ color: colors.accent, fontFamily: "var(--f-heading)" }}>{d.hashtag}</p>}
            <Divider design={themed} className="mt-6" />
          </div>
        </motion.section>
        )}

        <MadeWith design={themed} lang={lang} radius={radius} slug={isDemo ? undefined : invitation.slug} />
      </main>
    </div>
  );
}

const initial = (s: string) => (s.trim()[0] ?? "").toUpperCase();
