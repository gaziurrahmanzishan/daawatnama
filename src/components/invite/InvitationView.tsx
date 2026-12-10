"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDesign } from "@/designs/registry";
import { Ampersand, Backdrop, Divider, HeroFrame } from "@/designs/ornaments";
import { Chandelier, SideBorders } from "./SceneLayers";
import Stitched from "./Stitched";
import { formatDate, formatShortDate, formatTime, num, t, UI } from "@/lib/i18n";
import type { Invitation, Lang, Viewer } from "@/lib/types";
import Opening from "./Opening";
import Countdown from "./Countdown";
import Events from "./Events";
import RsvpForm, { type ExistingRsvp } from "./RsvpForm";
import Wishes from "./Wishes";
import DateReveal from "./DateReveal";
import Schedule from "./Schedule";
import DressCode from "./DressCode";

type Props = {
  invitation: Invitation;
  viewer?: Viewer;
  existingRsvps?: ExistingRsvp[];
  /** Editor preview: skip the opening, no network calls, renders inside a frame. */
  preview?: boolean;
  previewLang?: Lang;
};

export default function InvitationView({ invitation, viewer, existingRsvps = [], preview, previewLang }: Props) {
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
    "--btn-a": colors.accent, "--btn-stitch": colors.accent2, "--btn-ink": colors.ink, "--btn-paper": colors.surface, color: colors.ink, fontFamily: "var(--f-text)",
  } as React.CSSProperties;
  const themed = { ...design, colors };
  const stitch = !!design.skin?.heading;
  const stitchVariant = design.skin?.heading ?? "satin";
  const hs = { stitch, bn, thread: colors.accent, outline: colors.accent2, variant: stitchVariant };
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
  const firstEvent = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

  // Count the visit once the card is opened.
  useEffect(() => {
    if (!opened || preview || isDemo) return;
    fetch("/api/open", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ invitationId: invitation.id, guestCode: viewer?.guest?.code }) }).catch(() => {});
  }, [opened, preview, isDemo, invitation.id, viewer?.guest?.code]);

  const onOpen = () => {
    setOpened(true);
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
      {!preview && (
        <Opening
          design={themed}
          lang={lang}
          opening={d.opening}
          title={coupleTitle}
          subtitle={firstEvent ? formatShortDate(firstEvent.date, lang) : t(d.headline, lang)}
          guestName={viewer?.guest?.name ?? viewer?.group?.name}
          monogram={single ? initial(t(d.hostA.name, "en")) : `${initial(t(d.hostA.name, "en"))}&${initial(t(d.hostB.name, "en"))}`}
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

      <main className="relative mx-auto max-w-xl px-5 pb-16">
        {/* HERO */}
        <section className="relative mx-auto mt-6 min-h-[560px] overflow-hidden rounded-[28px]" style={{ background: colors.surface }}>
          {(d.heroImage || design.layers?.chandelier) && (
            <motion.img
              src={d.heroImage || design.layers?.stage}
              alt=""
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ opacity: design.dark ? 0.55 : 0.9, filter: d.heroImage === design.art ? design.artFilter : undefined }}
              initial={{ scale: 1.12 }}
              animate={opened ? { scale: 1 } : {}}
              transition={{ duration: 3, ease: "easeOut" }}
            />
          )}
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${colors.surface}00 0%, ${colors.surface}cc 45%, ${colors.surface}f2 70%)` }} />
          <HeroFrame design={themed} />
          {design.layers?.chandelier && <Chandelier off={design.layers.chandelier.off} on={design.layers.chandelier.on} play={opened} delay={preview ? 0.3 : 3.6} />}
          <div className={`relative flex min-h-[560px] flex-col items-center justify-end px-8 pb-14 text-center ${design.layers?.chandelier ? "pt-72" : "pt-40"}`}>
            {d.quote && t(d.quote, lang) && (
              <motion.p {...reveal} className="mb-5 max-w-sm text-sm italic opacity-80">{t(d.quote, lang)}</motion.p>
            )}
            <motion.p {...reveal} className="text-xs uppercase tracking-[0.3em]" style={{ color: colors.muted }}>
              {t(d.headline, lang)}
            </motion.p>
            <motion.div {...reveal} className="mt-4 w-full">
              {stitch ? <Stitched variant={stitchVariant} text={t(d.hostA.name, lang)} size={bn ? 64 : 72} thread={colors.accent} outline={colors.accent2} maxWidth={340} />
                : <h1 className="text-5xl leading-[1.1] sm:text-6xl" style={{ fontFamily: "var(--f-script)", color: colors.accent }}>{t(d.hostA.name, lang)}</h1>}
            </motion.div>
            {!single && (
              <>
                <Ampersand design={themed} />
                <motion.div {...reveal} className=" w-full">
              {stitch ? <Stitched variant={stitchVariant} text={t(d.hostB.name, lang)} size={bn ? 64 : 72} thread={colors.accent} outline={colors.accent2} maxWidth={340} />
                : <h1 className="text-5xl leading-[1.1] sm:text-6xl" style={{ fontFamily: "var(--f-script)", color: colors.accent }}>{t(d.hostB.name, lang)}</h1>}
            </motion.div>
              </>
            )}
            {single && t(d.hostA.parents, lang) && (
              <p className="mt-2 text-lg" style={{ fontFamily: "var(--f-heading)" }}>{t(d.hostA.parents, lang)}</p>
            )}
            {firstEvent && (
              <motion.p {...reveal} className="mt-6 text-sm tracking-widest" style={{ fontFamily: "var(--f-heading)" }}>
                {formatDate(firstEvent.date, lang)}
              </motion.p>
            )}
          </div>
        </section>

        {(viewer?.guest || viewer?.group) && (
          <motion.div {...reveal} className="mt-10 text-center">
            <p className="text-sm" style={{ color: colors.muted }}>{t(UI.dear, lang)}</p>
            <p className="text-2xl" style={{ fontFamily: "var(--f-heading)", color: colors.accent }}>{viewer.guest?.name ?? viewer.group?.name}</p>
            <p className="mt-1 text-sm" style={{ color: colors.muted }}>{t(UI.youAreInvited, lang)}</p>
          </motion.div>
        )}

        {/* MESSAGE + PARENTS */}
        <motion.section {...reveal} className={`mt-12 text-center ${design.layers?.card ? "relative px-10 py-14 sm:px-14" : ""}`}
          style={design.layers?.card ? { background: `url(${design.layers.card}) center/100% 100% no-repeat`, color: "#3a2416", filter: "drop-shadow(0 18px 30px rgba(0,0,0,.35))" } : undefined}>
          {d.bismillah && (
            <div className="mb-8">
              <p dir="rtl" lang="ar" className="text-3xl leading-loose" style={{ fontFamily: "var(--f-amiri), serif", color: mAccent }}>بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
              <p className="mt-1 text-sm italic" style={{ color: mMuted }}>{t(UI.bismillahTr, lang)}</p>
            </div>
          )}
          <Divider design={themed} />
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed">{t(d.message, lang)}</p>
          {!single && (
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {[d.hostA, d.hostB].map((p, i) => (
                <div key={i}>
                  {p.photo && <img src={p.photo} alt="" className="mx-auto mb-3 h-28 w-28 rounded-full object-cover" style={{ border: `3px solid ${mAccent}` }} />}
                  <p className="text-2xl" style={{ fontFamily: "var(--f-heading)", color: mAccent }}>{t(p.name, lang)}</p>
                  <p className="mt-1 text-sm" style={{ color: mMuted }}>{t(p.parents, lang)}</p>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* SAVE THE DATE */}
        {d.dateReveal && firstEvent && (
          <motion.section {...reveal} className="mt-16">
            <DateReveal date={firstEvent.date} lang={lang} design={themed} preview={preview} />
          </motion.section>
        )}

        {/* COUNTDOWN */}
        {d.countdown && firstEvent && (
          <motion.section {...reveal} className="mt-14">
            <Countdown date={firstEvent.date} time={firstEvent.time} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* EVENTS */}
        <motion.section {...reveal} className="mt-14">
          <H2 s={hs} className="text-center text-3xl">{t(viewer?.group ? UI.forEvents : UI.events, lang)}</H2>
          <Divider design={themed} className="mt-2" />
          <Events events={events} lang={lang} design={themed} showMap={d.sections.map} coupleTitle={coupleTitle} />
        </motion.section>

        {/* DAY TIMELINE */}
        {d.sections.schedule && (d.schedule?.length ?? 0) > 0 && (
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.schedule, lang)}</H2>
            {firstEvent && <p className="mt-1 text-center text-sm" style={{ color: colors.muted }}>{t(firstEvent.title, lang)} · {formatShortDate(firstEvent.date, lang)}</p>}
            <Divider design={themed} className="mt-2" />
            <Schedule items={d.schedule!} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* DRESS CODE */}
        {d.sections.dressCode && events.some((e) => e.dressColors?.length) && (
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.dressPalette, lang)}</H2>
            <p className="mt-1 text-center text-sm" style={{ color: colors.muted }}>{t(UI.dressPaletteSub, lang)}</p>
            <Divider design={themed} className="mt-2" />
            <DressCode events={events} lang={lang} design={themed} />
          </motion.section>
        )}

        {/* STORY */}
        {d.sections.story && d.story.length > 0 && (
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.story, lang)}</H2>
            <Divider design={themed} className="mt-2" />
{design.skin?.storyCards ? (
            <ol className="relative mx-4 mt-8 space-y-7">
              {d.story.map((s, k) => (
                <motion.li key={s.id} className="story-card relative rounded-2xl px-6 py-5 text-center"
                  style={{ rotate: k % 2 ? 1.2 : -1.2 }}
                  initial={{ opacity: 0, y: 28, rotate: k % 2 ? 4 : -4 }} whileInView={{ opacity: 1, y: 0, rotate: k % 2 ? 1.2 : -1.2 }}
                  viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, ease: "easeOut" }}>
                  <span className="mx-auto mb-2 inline-block rounded-full px-3 py-0.5 text-xs tracking-widest" style={{ background: colors.accent, color: "#fff8e8" }}>{num(s.year, lang)}</span>
                  <p className="text-xl" style={{ fontFamily: "var(--f-heading)", color: colors.accent }}>{t(s.title, lang)}</p>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: colors.muted }}>{t(s.text, lang)}</p>
                </motion.li>
              ))}
            </ol>
          ) : (
                        <ol className="relative mt-8 space-y-8 border-l pl-6" style={{ borderColor: colors.line }}>
              {d.story.map((s) => (
                <li key={s.id} className="relative">
                  <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full" style={{ background: colors.accent }} />
                  <p className="text-xs tracking-widest" style={{ color: colors.accent }}>{num(s.year, lang)}</p>
                  <p className="text-xl" style={{ fontFamily: "var(--f-heading)" }}>{t(s.title, lang)}</p>
                  <p className="mt-1" style={{ color: colors.muted }}>{t(s.text, lang)}</p>
                </li>
              ))}
            </ol>
          )}
          </motion.section>
        )}

        {/* GALLERY */}
        {d.sections.gallery && d.gallery.length > 0 && (
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.gallery, lang)}</H2>
            <Divider design={themed} className="mt-2" />
            <div className="mt-6 columns-2 gap-3">
              {d.gallery.map((src, i) => (
                <img key={i} src={src} alt="" className="mb-3 w-full rounded-2xl object-cover" loading="lazy" />
              ))}
            </div>
          </motion.section>
        )}

        {/* RSVP */}
        {d.rsvp.enabled && events.length > 0 && (
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.rsvp, lang)}</H2>
            {d.rsvp.deadline && (
              <p className="mt-1 text-center text-sm" style={{ color: colors.muted }}>{t(UI.rsvpBy, lang)} {formatShortDate(d.rsvp.deadline, lang)}</p>
            )}
            <Divider design={themed} className="mt-2" />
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
          <motion.section {...reveal} className="mt-16">
            <H2 s={hs} className="text-center text-3xl">{t(UI.wishes, lang)}</H2>
            <Divider design={themed} className="mt-2" />
            <Wishes invitationId={invitation.id} lang={lang} design={themed} guestCode={viewer?.guest?.code} guestName={viewer?.guest?.name} disabled={preview || isDemo} />
          </motion.section>
        )}

        {/* CONTACTS */}
        {d.sections.contacts && d.contacts.length > 0 && (
          <motion.section {...reveal} className="mt-16 text-center">
            <H2 s={hs} className="text-3xl">{t(UI.contacts, lang)}</H2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {d.contacts.map((c) => (
                <a key={c.id} href={`tel:${c.phone}`} className="rounded-2xl border px-5 py-3 text-left" style={{ borderColor: colors.line, background: colors.surface }}>
                  <span className="block text-xs" style={{ color: colors.muted }}>{t(c.label, lang)}</span>
                  <span className="block">{num(c.phone, lang)}</span>
                </a>
              ))}
            </div>
          </motion.section>
        )}

        <footer className="mt-20 text-center">
          {stitch && (
            <motion.div {...reveal} className="mb-8">
              <p className="text-sm tracking-[0.3em]" style={{ color: colors.muted }}>{t(UI.withLove, lang)}</p>
              <div className="mt-3"><Stitched variant={stitchVariant} text={coupleTitle} size={bn ? 44 : 50} thread={colors.accent} outline={colors.accent2} maxWidth={340} /></div>
            </motion.div>
          )}
          {d.hashtag && <p className="text-lg" style={{ color: colors.accent, fontFamily: "var(--f-heading)" }}>{d.hashtag}</p>}
          <Divider design={themed} className="mt-4" />
          <Link href="/" className="mt-4 inline-block text-xs opacity-60 hover:opacity-100">{t(UI.madeWith, lang)}</Link>
        </footer>
      </main>
    </div>
  );
}

function H2({ s, className, children }: { s: { stitch: boolean; bn: boolean; thread: string; outline: string; variant: "satin" | "running" }; className?: string; children: string }) {
  return s.stitch
    ? <h2 className={className}><Stitched variant={s.variant} text={children} size={s.bn ? 40 : 44} font="var(--f-heading)" thread={s.thread} outline={s.outline} maxWidth={330} /></h2>
    : <h2 className={className} style={{ fontFamily: "var(--f-heading)" }}>{children}</h2>;
}

const initial = (s: string) => (s.trim()[0] ?? "").toUpperCase();
