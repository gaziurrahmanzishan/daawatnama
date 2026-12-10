"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import InvitationView from "@/components/invite/InvitationView";
import { OPENINGS } from "@/designs/openings";
import { DESIGNS, OCCASIONS, TIERS, getDesign } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/browser";
import type { BiText, EventItem, Invitation, InvitationData, Lang, Occasion } from "@/lib/types";
import { BiField, inputCls, Label, Toggle, UploadButton } from "./fields";
import VenueSearch from "./VenueSearch";
import AiArt from "./AiArt";
import ScheduleIcon, { ICON_LABEL, SCHEDULE_ICONS } from "@/components/invite/ScheduleIcon";

type Props = { initial: Invitation; lang: Lang; welcome?: boolean };

const uid = () => Math.random().toString(36).slice(2, 9);
const emptyBi: BiText = { bn: "", en: "" };

export default function Editor({ initial, lang, welcome }: Props) {
  const bn = lang === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const [data, setData] = useState<InvitationData>(initial.data);
  const [design, setDesign] = useState(initial.design);
  const [slug, setSlug] = useState(initial.slug);
  const [step, setStep] = useState(0);
  const [save, setSave] = useState<"saved" | "saving" | "dirty" | "error">("saved");
  const [saveErr, setSaveErr] = useState("");
  const [previewLang, setPreviewLang] = useState<Lang>(initial.data.defaultLang);
  const [showWelcome, setShowWelcome] = useState(!!welcome);
  const [mobilePreview, setMobilePreview] = useState(false);
  const first = useRef(true);

  const set = <K extends keyof InvitationData>(k: K, v: InvitationData[K]) => setData((d) => ({ ...d, [k]: v }));

  // Autosave, debounced
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSave("dirty");
    const h = setTimeout(async () => {
      setSave("saving");
      const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+/, "");
      const { error } = await createClient().from("invitations").update({ data, design, slug: cleanSlug }).eq("id", initial.id);
      if (error) {
        setSave("error");
        setSaveErr(error.code === "23505" ? L("এই লিংক নামটা আগেই নেওয়া হয়েছে", "That link name is taken") : error.message.includes("slug") ? L("লিংক নাম শুধু ইংরেজি অক্ষর, সংখ্যা ও - (৩-৪০ অক্ষর)", "Link name: a-z, 0-9 and - (3-40 chars)") : error.message);
      } else { setSave("saved"); setSaveErr(""); }
    }, 900);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, design, slug]);

  const previewInv = useMemo<Invitation>(() => ({ ...initial, id: `demo-${initial.id}`, design, slug, data }), [initial, design, slug, data]);
  const d = getDesign(design);
  const single = data.occasion === "birthday" || data.occasion === "aqiqah";

  const updateEvent = (id: string, patch: Partial<EventItem>) => set("events", data.events.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const STEPS: { title: string; body: React.ReactNode }[] = [
    {
      title: L("অনুষ্ঠান ও ডিজাইন", "Occasion & design"),
      body: (
        <div className="space-y-5">
          <div>
            <Label>{L("অনুষ্ঠানের ধরন", "Occasion")}</Label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <button key={o.id} type="button" onClick={() => set("occasion", o.id as Occasion)} className={`rounded-full border px-3 py-1.5 text-sm ${data.occasion === o.id ? "border-sindoor bg-sindoor text-paper" : "border-ink/15 bg-white"}`}>
                  {t(o.label, lang)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>{L("ডিজাইন", "Design")}</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DESIGNS.map((x) => (
                <button key={x.id} type="button" onClick={() => { setDesign(x.id); set("opening", x.defaultOpening); if (!data.heroImage || data.heroImage.startsWith("/art/")) set("heroImage", x.art); }}
                  className={`overflow-hidden rounded-2xl border-2 text-left ${design === x.id ? "border-sindoor" : "border-transparent ring-1 ring-ink/10"}`}>
                  <span className="flex h-14 items-center justify-center text-xl" style={{ background: x.colors.bg, color: x.colors.accent, fontFamily: bn ? x.fonts.bnDisplay : x.fonts.script }}>{t(x.name, lang)}</span>
                  <span className="flex justify-between bg-white px-2 py-1 text-[11px]"><span>{t(TIERS.find((tt) => tt.id === x.tier)!.name, lang)}</span><b>৳{num(x.price, lang)}</b></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: single ? L("যার জন্য অনুষ্ঠান", "Who is celebrating") : L("বর ও কনে", "The couple"),
      body: (
        <div className="space-y-5">
          <BiField label={single ? L("নাম", "Name") : L("বরের নাম", "Groom's name")} value={data.hostA.name} onChange={(v) => set("hostA", { ...data.hostA, name: v })} />
          <BiField label={single ? L("নামের নিচের লাইন (যেমন: পঞ্চম জন্মদিন)", "Line under the name (e.g. turns five)") : L("বরের বাবা-মা", "Groom's parents")} value={data.hostA.parents} onChange={(v) => set("hostA", { ...data.hostA, parents: v })} />
          {!single && (
            <>
              <BiField label={L("কনের নাম", "Bride's name")} value={data.hostB.name} onChange={(v) => set("hostB", { ...data.hostB, name: v })} />
              <BiField label={L("কনের বাবা-মা", "Bride's parents")} value={data.hostB.parents} onChange={(v) => set("hostB", { ...data.hostB, parents: v })} />
              <div className="grid grid-cols-2 gap-3">
                {(["hostA", "hostB"] as const).map((k) => (
                  <div key={k} className="rounded-xl border border-ink/10 bg-white p-3">
                    <Label>{k === "hostA" ? L("বরের ছবি (ঐচ্ছিক)", "Groom photo") : L("কনের ছবি (ঐচ্ছিক)", "Bride photo")}</Label>
                    {data[k].photo && <img src={data[k].photo} alt="" className="mb-2 h-16 w-16 rounded-full object-cover" />}
                    <div className="flex gap-2">
                      <UploadButton label={L("আপলোড", "Upload")} accept="image/*" folder={`inv/${initial.id}`} onUploaded={([u]) => set(k, { ...data[k], photo: u })} />
                      {data[k].photo && <button type="button" className="text-xs text-red-600" onClick={() => set(k, { ...data[k], photo: undefined })}>{L("সরান", "Remove")}</button>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ),
    },
    {
      title: L("আমন্ত্রণের কথা", "Invitation wording"),
      body: (
        <div className="space-y-5">
          <BiField label={L("উপরের ছোট লাইন", "Small line on top")} value={data.headline} onChange={(v) => set("headline", v)} />
          <BiField label={L("আমন্ত্রণ বার্তা", "Invitation message")} value={data.message} onChange={(v) => set("message", v)} multiline />
          <BiField label={L("উদ্ধৃতি / আয়াত (ঐচ্ছিক)", "Quote or verse (optional)")} value={data.quote ?? emptyBi} onChange={(v) => set("quote", v)} />
          <div>
            <Label>{L("হ্যাশট্যাগ (ঐচ্ছিক)", "Hashtag (optional)")}</Label>
            <input className={inputCls} value={data.hashtag ?? ""} onChange={(e) => set("hashtag", e.target.value)} placeholder="#AriyanWedsMehrin" />
          </div>
        </div>
      ),
    },
    {
      title: L("অনুষ্ঠানসমূহ", "Events"),
      body: (
        <div className="space-y-4">
          {data.events.map((e, i) => (
            <details key={e.id} open={i === data.events.length - 1} className="card card-sm p-4">
              <summary className="cursor-pointer font-medium">{t(e.title, lang) || L("নতুন অনুষ্ঠান", "New event")} <span className="text-sm text-ink-soft">· {e.date}</span></summary>
              <div className="mt-4 space-y-4">
                <BiField label={L("অনুষ্ঠানের নাম", "Event name")} value={e.title} onChange={(v) => updateEvent(e.id, { title: v })} />
                <div className="grid grid-cols-3 gap-2">
                  <div><Label>{L("তারিখ", "Date")}</Label><input type="date" className={inputCls} value={e.date} onChange={(x) => updateEvent(e.id, { date: x.target.value })} /></div>
                  <div><Label>{L("শুরু", "Start")}</Label><input type="time" className={inputCls} value={e.time} onChange={(x) => updateEvent(e.id, { time: x.target.value })} /></div>
                  <div><Label>{L("শেষ", "End")}</Label><input type="time" className={inputCls} value={e.endTime ?? ""} onChange={(x) => updateEvent(e.id, { endTime: x.target.value })} /></div>
                </div>
                <VenueSearch lang={lang} onPick={(v) => updateEvent(e.id, { venueName: { bn: e.venueName.bn || v.name, en: v.name }, address: { bn: e.address.bn || v.address, en: v.address }, lat: v.lat, lng: v.lng })} />
                <BiField label={L("ভেন্যুর নাম", "Venue name")} value={e.venueName} onChange={(v) => updateEvent(e.id, { venueName: v })} />
                <BiField label={L("ঠিকানা", "Address")} value={e.address} onChange={(v) => updateEvent(e.id, { address: v })} />
                {e.lat && <p className="text-xs text-leaf">📍 {L("ম্যাপে লোকেশন বসানো হয়েছে", "Map pin set")} ({e.lat.toFixed(4)}, {e.lng?.toFixed(4)}) <button type="button" className="ml-2 text-red-600" onClick={() => updateEvent(e.id, { lat: undefined, lng: undefined })}>{L("সরান", "clear")}</button></p>}
                <BiField label={L("পোশাক (ঐচ্ছিক)", "Dress code (optional)")} value={e.dressCode ?? emptyBi} onChange={(v) => updateEvent(e.id, { dressCode: v })} />
                <div>
                  <Label hint={L("৬টা পর্যন্ত", "up to 6")}>{L("পোশাকের রং", "Dress-code colours")}</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    {(e.dressColors ?? []).map((col, i) => (
                      <span key={i} className="relative">
                        <input type="color" value={col} className="h-10 w-10 cursor-pointer rounded-lg border border-ink/10"
                          onChange={(x) => updateEvent(e.id, { dressColors: (e.dressColors ?? []).map((c2, j) => (j === i ? x.target.value : c2)) })} />
                        <button type="button" aria-label={L("রং সরান", "Remove colour")} className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full bg-white text-xs text-red-600 shadow"
                          onClick={() => updateEvent(e.id, { dressColors: (e.dressColors ?? []).filter((_, j) => j !== i) })}>×</button>
                      </span>
                    ))}
                    {(e.dressColors?.length ?? 0) < 6 && (
                      <button type="button" className="h-10 rounded-lg border border-dashed border-ink/30 px-3 text-sm"
                        onClick={() => updateEvent(e.id, { dressColors: [...(e.dressColors ?? []), "#c9a24a"] })}>+ {L("রং", "Colour")}</button>
                    )}
                  </div>
                </div>
                <BiField label={L("নোট (ঐচ্ছিক)", "Note (optional)")} value={e.note ?? emptyBi} onChange={(v) => updateEvent(e.id, { note: v })} />
                <button type="button" onClick={() => set("events", data.events.filter((x) => x.id !== e.id))} className="text-sm text-red-600">{L("এই অনুষ্ঠান মুছুন", "Delete this event")}</button>
              </div>
            </details>
          ))}
          <button type="button" className="w-full rounded-2xl border border-dashed border-ink/30 py-3 text-sm"
            onClick={() => set("events", [...data.events, { id: `ev-${uid()}`, kind: data.occasion, title: { bn: "", en: "" }, date: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), time: "19:00", venueName: emptyBi, address: emptyBi }])}>
            + {L("অনুষ্ঠান যোগ করুন", "Add event")}
          </button>
        </div>
      ),
    },
    {
      title: L("দিনের সময়সূচি", "Day timeline"),
      body: (
        <div className="space-y-4">
          <Toggle label={L("সময়সূচি দেখান", "Show the timeline")} checked={!!data.sections.schedule} onChange={(v) => set("sections", { ...data.sections, schedule: v })} />
          <p className="text-xs text-ink-soft">{L("মূল দিনে কখন কী হবে: অতিথি আগমন, বিয়ে পড়ানো, খাওয়া, বিদায়…", "What happens when on the main day: arrivals, nikah, dinner, farewell…")}</p>
          {[...(data.schedule ?? [])].map((it) => {
            const upd = (patch: Partial<typeof it>) => set("schedule", (data.schedule ?? []).map((x) => (x.id === it.id ? { ...x, ...patch } : x)));
            return (
              <div key={it.id} className="space-y-3 card card-sm p-4">
                <div className="flex items-center gap-2">
                  <input type="time" className={`${inputCls} w-32`} value={it.time} onChange={(e) => upd({ time: e.target.value })} />
                  <button type="button" className="ml-auto text-sm text-red-600" onClick={() => set("schedule", (data.schedule ?? []).filter((x) => x.id !== it.id))}>{L("মুছুন", "Delete")}</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SCHEDULE_ICONS.map((ic) => (
                    <button type="button" key={ic} title={ICON_LABEL[ic][lang]} onClick={() => upd({ icon: ic })}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${it.icon === ic ? "border-sindoor bg-sindoor/10 text-sindoor" : "border-ink/10 text-ink-soft"}`}>
                      <ScheduleIcon name={ic} className="h-6 w-6" />
                    </button>
                  ))}
                </div>
                <BiField label={L("কী হবে", "What happens")} value={it.title} onChange={(v) => upd({ title: v })} />
              </div>
            );
          })}
          <button type="button" className="w-full rounded-2xl border border-dashed border-ink/30 py-3 text-sm"
            onClick={() => set("schedule", [...(data.schedule ?? []), { id: uid(), time: "19:00", title: emptyBi, icon: "star" }])}>+ {L("সময় যোগ করুন", "Add a moment")}</button>
        </div>
      ),
    },
    {
      title: L("কভারের ছবি", "Cover art"),
      body: (
        <div className="space-y-5">
          {data.heroImage && <img src={data.heroImage} alt="" className="h-48 w-full rounded-2xl object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />}
          <div className="flex flex-wrap gap-2">
            <UploadButton label={L("নিজের ছবি আপলোড", "Upload your own")} accept="image/*" folder={`inv/${initial.id}`} onUploaded={([u]) => set("heroImage", u)} />
            <button type="button" className="btn btn-ghost px-4 py-2 text-sm" onClick={() => set("heroImage", d.art)}>{L("ডিজাইনের ছবি", "Design's art")}</button>
            <button type="button" className="btn btn-ghost px-4 py-2 text-sm" onClick={() => set("heroImage", undefined)}>{L("ছবি ছাড়া", "No image")}</button>
          </div>
          <AiArt lang={lang} onDone={(u) => set("heroImage", u)} />
        </div>
      ),
    },
    {
      title: L("আমাদের গল্প", "Our story"),
      body: (
        <div className="space-y-4">
          <Toggle label={L("গল্প অংশ দেখান", "Show the story section")} checked={data.sections.story} onChange={(v) => set("sections", { ...data.sections, story: v })} />
          {data.story.map((s) => (
            <div key={s.id} className="space-y-3 card card-sm p-4">
              <div className="flex gap-2">
                <input className={`${inputCls} w-24`} value={s.year} onChange={(e) => set("story", data.story.map((x) => (x.id === s.id ? { ...x, year: e.target.value } : x)))} placeholder="2020" />
                <button type="button" className="ml-auto text-sm text-red-600" onClick={() => set("story", data.story.filter((x) => x.id !== s.id))}>{L("মুছুন", "Delete")}</button>
              </div>
              <BiField label={L("শিরোনাম", "Title")} value={s.title} onChange={(v) => set("story", data.story.map((x) => (x.id === s.id ? { ...x, title: v } : x)))} />
              <BiField label={L("বিবরণ", "Text")} value={s.text} multiline onChange={(v) => set("story", data.story.map((x) => (x.id === s.id ? { ...x, text: v } : x)))} />
            </div>
          ))}
          <button type="button" className="w-full rounded-2xl border border-dashed border-ink/30 py-3 text-sm" onClick={() => set("story", [...data.story, { id: uid(), year: "", title: emptyBi, text: emptyBi }])}>+ {L("গল্পের অংশ যোগ করুন", "Add a moment")}</button>
        </div>
      ),
    },
    {
      title: L("ছবির গ্যালারি", "Gallery"),
      body: (
        <div className="space-y-4">
          <Toggle label={L("গ্যালারি দেখান", "Show gallery")} checked={data.sections.gallery} onChange={(v) => set("sections", { ...data.sections, gallery: v })} />
          <div className="grid grid-cols-3 gap-2">
            {data.gallery.map((g) => (
              <div key={g} className="relative">
                <img src={g} alt="" className="aspect-square w-full rounded-xl object-cover" />
                <button type="button" className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-xs text-white" onClick={() => set("gallery", data.gallery.filter((x) => x !== g))}>×</button>
              </div>
            ))}
          </div>
          {data.gallery.length < 12 && <UploadButton label={L("ছবি যোগ করুন (সর্বোচ্চ ১২টি)", "Add photos (up to 12)")} accept="image/*" multiple folder={`inv/${initial.id}/gallery`} onUploaded={(urls) => set("gallery", [...data.gallery, ...urls].slice(0, 12))} />}
        </div>
      ),
    },
    {
      title: L("ব্যাকগ্রাউন্ড গান", "Music"),
      body: (
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">{L("অতিথি দাওয়াত খোলার সাথে সাথে গান বাজবে। MP3 ফাইল দিন (সর্বোচ্চ ৮ MB)।", "Plays when the guest opens the card. Upload an MP3 (max 8 MB).")}</p>
          {data.music?.url && (
            <div className="rounded-xl border border-ink/10 bg-white p-3">
              <audio src={data.music.url} controls className="w-full" />
              <button type="button" className="mt-2 text-sm text-red-600" onClick={() => set("music", null)}>{L("গান সরান", "Remove music")}</button>
            </div>
          )}
          <UploadButton label={L("গান আপলোড", "Upload music")} accept="audio/mpeg,audio/mp3,audio/*" folder={`inv/${initial.id}/music`} onUploaded={([u]) => set("music", { url: u, title: "music" })} />
        </div>
      ),
    },
    {
      title: L("খোলার অ্যানিমেশন ও রং", "Opening & colour"),
      body: (
        <div className="space-y-5">
          <div>
            <Label hint={L("পুরো প্রিভিউতে দেখুন", "see it in full preview")}>{L("খোলার অ্যানিমেশন", "Opening animation")}</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {OPENINGS.map((o) => (
                <button key={o.id} type="button" onClick={() => set("opening", o.id)} className={`rounded-xl border px-3 py-2 text-sm ${data.opening === o.id ? "border-sindoor bg-sindoor/10" : "border-ink/15 bg-white"}`}>{t(o.name, lang)}</button>
              ))}
            </div>
            <a href={`/dashboard/${initial.id}/preview`} target="_blank" className="mt-2 inline-block text-sm text-sindoor underline">{L("অ্যানিমেশনসহ পুরো প্রিভিউ ↗", "Full preview with animation ↗")}</a>
          </div>
          <div>
            <Label>{L("মূল রং", "Accent colour")}</Label>
            <div className="flex items-center gap-3">
              <input type="color" value={data.accent || d.colors.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-14 rounded" />
              <button type="button" className="text-sm underline" onClick={() => set("accent", undefined)}>{L("ডিজাইনের রঙে ফিরুন", "Reset to design colour")}</button>
            </div>
          </div>
          <Toggle label={L("কাউন্টডাউন দেখান", "Show countdown")} checked={data.countdown} onChange={(v) => set("countdown", v)} />
          <Toggle label={L("শুরুতে বিসমিল্লাহ দেখান", "Show Bismillah at the top")} checked={!!data.bismillah} onChange={(v) => set("bismillah", v)} />
          <Toggle label={L("ছুঁয়ে তারিখ দেখার কার্ড (Save the date)", "Tap-to-reveal \"Save the date\" card")} checked={!!data.dateReveal} onChange={(v) => set("dateReveal", v)} />
          <Toggle label={L("পোশাকের রঙের অংশ দেখান", "Show the dress-code palette")} checked={!!data.sections.dressCode} onChange={(v) => set("sections", { ...data.sections, dressCode: v })} />
          <Toggle label={L("ম্যাপ দেখান", "Show maps")} checked={data.sections.map} onChange={(v) => set("sections", { ...data.sections, map: v })} />
        </div>
      ),
    },
    {
      title: L("RSVP ও শুভকামনা", "RSVP & wishes"),
      body: (
        <div className="space-y-4">
          <Toggle label={L("RSVP চালু", "RSVP on")} checked={data.rsvp.enabled} onChange={(v) => set("rsvp", { ...data.rsvp, enabled: v })} />
          <div className="grid grid-cols-2 gap-3">
            <div><Label>{L("শেষ তারিখ", "Reply by")}</Label><input type="date" className={inputCls} value={data.rsvp.deadline ?? ""} onChange={(e) => set("rsvp", { ...data.rsvp, deadline: e.target.value })} /></div>
            <div><Label>{L("প্রতি উত্তরে সর্বোচ্চ জন", "Max per reply")}</Label><input type="number" min={1} max={20} className={inputCls} value={data.rsvp.maxHeadcount} onChange={(e) => set("rsvp", { ...data.rsvp, maxHeadcount: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} /></div>
          </div>
          <Toggle label={L("অতিথি কোন পক্ষের, সেটা জিজ্ঞেস করুন", "Ask which side the guest is from")} checked={!!data.rsvp.askSide} onChange={(v) => set("rsvp", { ...data.rsvp, askSide: v })} />
          <p className="text-xs text-ink-soft">{L("ব্যক্তিগত লিংকে প্রতিটি অতিথির আলাদা সীমা দিতে পারবেন (অতিথি ট্যাবে)।", "Personal links can have their own limit (Guests tab).")}</p>
          <Toggle label={L("শুভকামনা চালু", "Wishes on")} checked={data.wishes.enabled} onChange={(v) => set("wishes", { ...data.wishes, enabled: v })} />
          <Toggle label={L("শুভকামনা প্রকাশের আগে আমি অনুমোদন দেব", "I approve wishes before they show")} checked={data.wishes.moderate} onChange={(v) => set("wishes", { ...data.wishes, moderate: v })} />
        </div>
      ),
    },
    {
      title: L("যোগাযোগ", "Contacts"),
      body: (
        <div className="space-y-4">
          <Toggle label={L("যোগাযোগ নম্বর দেখান", "Show contact numbers")} checked={data.sections.contacts} onChange={(v) => set("sections", { ...data.sections, contacts: v })} />
          {data.contacts.map((c) => (
            <div key={c.id} className="space-y-2 card card-sm p-4">
              <BiField label={L("কে", "Who")} value={c.label} onChange={(v) => set("contacts", data.contacts.map((x) => (x.id === c.id ? { ...x, label: v } : x)))} />
              <div className="flex gap-2">
                <input className={inputCls} value={c.phone} onChange={(e) => set("contacts", data.contacts.map((x) => (x.id === c.id ? { ...x, phone: e.target.value } : x)))} placeholder="+8801…" />
                <button type="button" className="text-sm text-red-600" onClick={() => set("contacts", data.contacts.filter((x) => x.id !== c.id))}>{L("মুছুন", "Delete")}</button>
              </div>
            </div>
          ))}
          <button type="button" className="w-full rounded-2xl border border-dashed border-ink/30 py-3 text-sm" onClick={() => set("contacts", [...data.contacts, { id: uid(), label: emptyBi, phone: "" }])}>+ {L("নম্বর যোগ করুন", "Add number")}</button>
        </div>
      ),
    },
    {
      title: L("লিংক ও ভাষা", "Link & language"),
      body: (
        <div className="space-y-5">
          <div>
            <Label hint={L("ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও -", "a-z, 0-9 and -")}>{L("দাওয়াতের লিংক", "Invitation link")}</Label>
            <div className="flex items-center rounded-xl border border-ink/15 bg-white px-3">
              <span className="text-sm text-ink-soft">/</span>
              <input className="flex-1 bg-transparent py-2.5 text-sm outline-none" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} />
            </div>
          </div>
          <div>
            <Label hint={L("\"দুটোই\" দিলে অতিথি বাটন চেপে ভাষা বদলাতে পারবেন", "With \"Both\" guests get a switch")}>{L("দাওয়াতের ভাষা", "Invitation language")}</Label>
            <div className="flex flex-wrap gap-2">
              {([["bn", "শুধু বাংলা", "Bangla only"], ["en", "শুধু ইংরেজি", "English only"], ["both", "দুটোই, সুইচসহ", "Both, with a switch"]] as const).map(([m, b, e]) => (
                <button key={m} type="button" onClick={() => { set("langMode", m); if (m !== "both") { set("defaultLang", m); setPreviewLang(m); } }}
                  className={`rounded-full border px-4 py-2 text-sm ${(data.langMode ?? "both") === m ? "border-sindoor bg-sindoor text-paper" : "border-ink/15 bg-white"}`}>{L(b, e)}</button>
              ))}
            </div>
          </div>
          {(data.langMode ?? "both") === "both" && (
          <div>
            <Label>{L("অতিথি প্রথমে কোন ভাষায় দেখবেন", "Guests see first")}</Label>
            <div className="flex gap-2">
              {(["bn", "en"] as const).map((l) => (
                <button key={l} type="button" onClick={() => { set("defaultLang", l); setPreviewLang(l); }} className={`rounded-full border px-4 py-2 text-sm ${data.defaultLang === l ? "border-sindoor bg-sindoor text-paper" : "border-ink/15 bg-white"}`}>{l === "bn" ? "বাংলা" : "English"}</button>
              ))}
            </div>
          </div>
          )}
          <a href={`/dashboard/${initial.id}/publish`} className="block btn btn-primary py-3 text-center text-paper">{L("সব ঠিক আছে? প্রকাশ করুন →", "All good? Publish →")}</a>
        </div>
      ),
    },
  ];

  return (
    <div className={`mx-auto grid max-w-6xl gap-6 px-5 py-6 lg:grid-cols-[1fr_400px] ${data.langMode && data.langMode !== "both" ? `lang-only-${data.langMode}` : ""}`}>
      <div className={mobilePreview ? "hidden lg:block" : ""}>
        {showWelcome && (
          <div className="mb-5 card border-sindoor-200 bg-sindoor-50 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{L("স্বাগতম! আপনার দাওয়াত তৈরি হয়ে গেছে 🎉", "Welcome! Your invitation is ready to edit 🎉")}</p>
                <p className="mt-1 text-sm text-ink-soft">{L("নমুনা লেখা বসানো আছে, শুধু নিজেরটা দিয়ে বদলে দিন। যা বদলাবেন, প্রিভিউতে সাথে সাথে দেখবেন। সব নিজে থেকেই সেভ হয়।", "Sample text is filled in; just replace it with yours. Every change shows in the preview and saves by itself.")}</p>
                <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                  {[L("১. নাম, পরিবার আর তারিখ", "1. Names, families, date"), L("২. অনুষ্ঠান আর ভেন্যু", "2. Events and venue"), L("৩. দেখে নিয়ে প্রকাশ", "3. Check and publish")].map((x) => (
                    <li key={x} className="rounded-xl bg-white px-3 py-2 shadow-xs">{x}</li>
                  ))}
                </ol>
              </div>
              <button type="button" onClick={() => setShowWelcome(false)} className="text-ink-soft" aria-label="Close">✕</button>
            </div>
          </div>
        )}
        <div className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <button key={i} type="button" onClick={() => setStep(i)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${step === i ? "bg-ink text-paper" : "bg-white text-ink-soft ring-1 ring-ink/10"}`}>
              {num(i + 1, lang)}. {s.title}
            </button>
          ))}
        </div>
        <div className="rounded-3xl border border-ink/10 bg-paper-2/50 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{STEPS[step].title}</h2>
            <span className={`text-xs ${save === "error" ? "text-red-600" : "text-ink-soft"}`}>
              {save === "saved" ? L("✓ সেভ হয়েছে", "✓ Saved") : save === "saving" ? L("সেভ হচ্ছে…", "Saving…") : save === "dirty" ? "…" : saveErr}
            </span>
          </div>
          {STEPS[step].body}
          <div className="mt-6 flex justify-between">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-full px-4 py-2 text-sm disabled:opacity-30">← {L("আগের", "Back")}</button>
            {step < STEPS.length - 1 && <button type="button" onClick={() => setStep(step + 1)} className="btn btn-dark px-5 py-2 text-sm text-paper">{L("পরের", "Next")} →</button>}
          </div>
        </div>
      </div>

      <div className={`${mobilePreview ? "" : "hidden"} lg:block`}>
        <div className="sticky top-20">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-ink-soft">{L("লাইভ প্রিভিউ", "Live preview")}</span>
            <div className="flex gap-1">
              {(data.langMode && data.langMode !== "both" ? [data.langMode] : (["bn", "en"] as const)).map((l) => (
                <button key={l} type="button" onClick={() => setPreviewLang(l)} className={`rounded-full px-2.5 py-1 ${previewLang === l ? "bg-ink text-paper" : "bg-white ring-1 ring-ink/10"}`}>{l === "bn" ? "বাং" : "EN"}</button>
              ))}
            </div>
          </div>
          <div className="relative mx-auto h-[720px] w-full max-w-[380px] overflow-hidden rounded-[40px] border-[10px] border-ink bg-white shadow-2xl">
            <div className="absolute inset-0 overflow-y-auto overflow-x-hidden" style={{ transform: "translateZ(0)" }}>
              <InvitationView invitation={previewInv} preview previewLang={previewLang} />
            </div>
          </div>
        </div>
      </div>

      <button type="button" onClick={() => setMobilePreview(!mobilePreview)} className="fixed bottom-5 right-5 z-40 btn btn-primary px-5 py-3 text-sm text-paper shadow-xl lg:hidden">
        {mobilePreview ? L("✎ এডিট", "✎ Edit") : L("👁 প্রিভিউ", "👁 Preview")}
      </button>
    </div>
  );
}
