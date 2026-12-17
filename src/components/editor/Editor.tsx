"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import InvitationView from "@/components/invite/InvitationView";
import { OPENINGS } from "@/designs/openings";
import { DESIGNS, OCCASIONS, TIERS, getDesign, type Tier } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/browser";
import type { BiText, EventItem, Invitation, InvitationData, Lang, Occasion } from "@/lib/types";
import { BiField, inputCls, Label, Panel, PartToggle, Toggle, UploadButton } from "./fields";
import VenueSearch from "./VenueSearch";
import AiArt from "./AiArt";
import ScheduleIcon, { ICON_LABEL, SCHEDULE_ICONS } from "@/components/invite/ScheduleIcon";

/** Live category, price and visibility per design id, from /admin/designs. */
export type DesignPricing = Record<string, { tier: Tier; price: number; hidden: boolean }>;
type Props = { initial: Invitation; lang: Lang; welcome?: boolean; pricing?: DesignPricing };

const uid = () => Math.random().toString(36).slice(2, 9);
const emptyBi: BiText = { bn: "", en: "" };
const blank = (b?: BiText) => !b || (!b.bn?.trim() && !b.en?.trim());

export default function Editor({ initial, lang, welcome, pricing = {} }: Props) {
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
  const [pickDesign, setPickDesign] = useState(false);
  const first = useRef(true);
  const top = useRef<HTMLDivElement>(null);

  const set = <K extends keyof InvitationData>(k: K, v: InvitationData[K]) => setData((d) => ({ ...d, [k]: v }));
  const setSection = (k: keyof InvitationData["sections"], v: boolean) => setData((d) => ({ ...d, sections: { ...d.sections, [k]: v } }));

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
        setSaveErr(error.code === "23505" ? L("এই লিংক নামটা আগেই নেওয়া হয়েছে", "That link name is taken") : error.message.includes("upgrade_required") ? L("পেমেন্ট হয়ে গেছে, তাই এর চেয়ে দামি ডিজাইনে যেতে হলে বাকি টাকা দিতে হবে। আমাদের WhatsApp-এ জানান।", "This invitation is paid, so moving to a pricier design needs the difference paid. Message us on WhatsApp.") : error.message.includes("slug") ? L("লিংক নাম শুধু ইংরেজি অক্ষর, সংখ্যা ও - (৩-৪০ অক্ষর)", "Link name: a-z, 0-9 and - (3-40 chars)") : error.message);
      } else { setSave("saved"); setSaveErr(""); }
    }, 900);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, design, slug]);

  const previewInv = useMemo<Invitation>(() => ({ ...initial, id: `demo-${initial.id}`, design, slug, data }), [initial, design, slug, data]);
  const d = { ...getDesign(design), ...pricing[design] };
  const single = data.occasion === "birthday" || data.occasion === "aqiqah";
  const sec = data.sections;

  const updateEvent = (id: string, patch: Partial<EventItem>) => set("events", data.events.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  // What is still missing, and on which step it gets fixed.
  const S = { parts: 0, names: 1, words: 2, events: 3, extras: 4, look: 5, publish: 6 };
  const issues: { step: number; text: string }[] = [];
  if (blank(data.hostA.name)) issues.push({ step: S.names, text: single ? L("নাম দিন।", "Add the name.") : L("বরের নাম দিন।", "Add the groom's name.") });
  if (!single && blank(data.hostB.name)) issues.push({ step: S.names, text: L("কনের নাম দিন।", "Add the bride's name.") });
  if (blank(data.message)) issues.push({ step: S.words, text: L("আমন্ত্রণ বার্তা লিখুন।", "Write the invitation message.") });
  if (!data.events.length) issues.push({ step: S.events, text: L("অন্তত একটা অনুষ্ঠান যোগ করুন।", "Add at least one event.") });
  data.events.forEach((e) => {
    if (blank(e.title) || blank(e.venueName) || !e.date)
      issues.push({ step: S.events, text: L(`"${t(e.title, "bn") || "নতুন অনুষ্ঠান"}" এর নাম, তারিখ আর ভেন্যু দিন।`, `Fill in the name, date and venue of "${t(e.title, "en") || "new event"}".`) });
  });
  if (sec.schedule && !(data.schedule?.length)) issues.push({ step: S.extras, text: L("সময়সূচিতে অন্তত একটা সময় দিন, বা অংশটা বন্ধ করুন।", "Add a moment to the timeline, or switch it off.") });
  if (sec.story && !data.story.length) issues.push({ step: S.extras, text: L("গল্পে অন্তত একটা মুহূর্ত দিন, বা অংশটা বন্ধ করুন।", "Add a moment to the story, or switch it off.") });
  if (sec.gallery && !data.gallery.length) issues.push({ step: S.extras, text: L("গ্যালারিতে ছবি দিন, বা অংশটা বন্ধ করুন।", "Add a photo to the gallery, or switch it off.") });
  if (sec.contacts && !data.contacts.some((c) => c.phone.trim())) issues.push({ step: S.extras, text: L("যোগাযোগের একটা নম্বর দিন, বা অংশটা বন্ধ করুন।", "Add a contact number, or switch it off.") });
  if (sec.dressCode && !data.events.some((e) => e.dressColors?.length)) issues.push({ step: S.events, text: L("কোনো অনুষ্ঠানে পোশাকের রং দিন, বা অংশটা বন্ধ করুন।", "Add dress colours to an event, or switch it off.") });
  const stepIssues = (i: number) => issues.filter((x) => x.step === i);
  const anyExtras = sec.schedule || sec.story || sec.gallery || sec.contacts || data.rsvp.enabled || data.wishes.enabled || data.music !== undefined;

  // Keep the current step visible in the stepper on small screens.
  useEffect(() => {
    document.querySelector(`[data-step="${step}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [step]);

  const go = (i: number) => { setStep(i); setMobilePreview(false); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const STEPS: { short: string; title: string; body: React.ReactNode }[] = [
    {
      short: L("অংশ", "Parts"),
      title: L("কোন কোন অংশ থাকবে", "Choose the parts"),
      body: (
        <div className="space-y-4">
          <Panel label={L("অনুষ্ঠান আর ডিজাইন", "Occasion & design")}>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <button key={o.id} type="button" onClick={() => set("occasion", o.id as Occasion)} className={`rounded-full border-2 px-4 py-1.5 text-sm ${data.occasion === o.id ? "border-[#7a1f35] bg-[#7a1f35] text-paper" : "border-[#e6d9cb] bg-white"}`}>
                  {t(o.label, lang)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#f7f1e9] p-3">
              <img src={d.art} alt="" className="h-16 w-12 rounded-lg object-cover" style={{ filter: d.artFilter }} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t(d.name, lang)}</p>
                <p className="text-xs text-ink-soft">{t(TIERS.find((tt) => tt.id === d.tier)!.name, lang)} · ৳{num(d.price, lang)}</p>
              </div>
              <button type="button" onClick={() => setPickDesign(!pickDesign)} className="rounded-full border-2 border-[#e6d9cb] bg-white px-4 py-1.5 text-sm">{pickDesign ? L("বন্ধ", "Close") : L("বদলান", "Change")}</button>
            </div>
            {pickDesign && (
              <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto pr-1">
                {DESIGNS.filter((x) => !pricing[x.id]?.hidden || x.id === design).map((x) => ({ ...x, ...pricing[x.id] })).map((x) => (
                  <button key={x.id} type="button" onClick={() => { setDesign(x.id); set("opening", x.defaultOpening); if (!data.heroImage || data.heroImage.startsWith("/art/")) set("heroImage", x.art); }}
                    className={`overflow-hidden rounded-xl border-2 text-left ${design === x.id ? "border-[#7a1f35]" : "border-transparent ring-1 ring-ink/10"}`}>
                    <img src={x.thumb ?? x.art} alt="" className="h-20 w-full object-cover" style={{ filter: x.thumb ? undefined : x.artFilter }} />
                    <span className="block truncate bg-white px-2 py-1 text-[11px]">{t(x.name, lang)} · <b>৳{num(x.price, lang)}</b></span>
                  </button>
                ))}
              </div>
            )}
          </Panel>
          <PartToggle always alwaysLabel={L("সবসময়", "Always")} title={L("নাম, দাওয়াত আর অনুষ্ঠান", "Names, invitation & events")} desc={L("খোলার অ্যানিমেশন, নাম, আমন্ত্রণের কথা, অনুষ্ঠানের তারিখ-ভেন্যু আর শেষে নামসহ বিদায়।", "The opening, the names, your words, event dates and venues, and the closing with your names.")} />
          <PartToggle title={L("শুভ দিনটি (তারিখ)", "Save the date")} desc={L("তারিখটা সুন্দর করে দেখায়, সাথে ক্যালেন্ডারে যোগ করার বাটন।", "Shows the date beautifully, with add-to-calendar buttons.")} checked={!!data.dateReveal} onChange={(v) => set("dateReveal", v)} />
          <PartToggle title={L("কাউন্টডাউন", "Countdown")} desc={L("অনুষ্ঠানের আর কত দিন বাকি।", "Days left until the day.")} checked={data.countdown} onChange={(v) => set("countdown", v)} />
          <PartToggle title={L("বিসমিল্লাহ", "Bismillah")} desc={L("শুরুতে আরবিতে বিসমিল্লাহ আর তার অর্থ।", "Bismillah in Arabic with its meaning, at the top.")} checked={!!data.bismillah} onChange={(v) => set("bismillah", v)} />
          <PartToggle title={L("দিনের সময়সূচি", "Day timeline")} desc={L("কখন কী হবে: আগমন, বিয়ে পড়ানো, খাওয়া, বিদায়।", "What happens when: arrivals, nikah, dinner, farewell.")} checked={!!sec.schedule} onChange={(v) => setSection("schedule", v)} />
          <PartToggle title={L("পোশাকের রং", "Dress code")} desc={L("প্রতিটা অনুষ্ঠানের জন্য রঙের পরামর্শ।", "A colour palette for each event.")} checked={!!sec.dressCode} onChange={(v) => setSection("dressCode", v)} />
          <PartToggle title={single ? L("পথচলার গল্প", "Little milestones") : L("আমাদের গল্প", "Our story")} desc={L("কয়েকটা মুহূর্ত, প্রতিটায় সাল, শিরোনাম আর এক লাইন।", "A few moments, each with a year, a title and a line.")} checked={sec.story} onChange={(v) => setSection("story", v)} />
          <PartToggle title={L("ছবির গ্যালারি", "Photo gallery")} desc={L("১২টা পর্যন্ত ছবি।", "Up to 12 photos.")} checked={sec.gallery} onChange={(v) => setSection("gallery", v)} />
          <PartToggle title={L("উপস্থিতি জানান (RSVP)", "RSVP")} desc={L("অতিথিরা জানাবেন আসছেন কি না, কতজন।", "Guests tell you if they're coming, and how many.")} checked={data.rsvp.enabled} onChange={(v) => set("rsvp", { ...data.rsvp, enabled: v })} />
          <PartToggle title={L("শুভকামনা", "Wishes")} desc={L("অতিথিরা দোয়া আর শুভেচ্ছা লিখে যাবেন।", "Guests leave blessings and wishes.")} checked={data.wishes.enabled} onChange={(v) => set("wishes", { ...data.wishes, enabled: v })} />
          <PartToggle title={L("যোগাযোগ", "Contacts")} desc={L("কাকে ফোন করবেন, যেমন বরের ভাই বা কনের মামা।", "Who to call, like the groom's brother.")} checked={sec.contacts} onChange={(v) => setSection("contacts", v)} />
        </div>
      ),
    },
    {
      short: L("নাম", "Names"),
      title: single ? L("যার জন্য অনুষ্ঠান", "Who is celebrating") : L("বর ও কনে", "The couple"),
      body: <Panel label={L("নাম ও পরিবার", "Names & families")} desc={L("লেখার বদলে মাইকে চেপে বলেও লিখতে পারেন।", "You can also tap the mic and speak instead of typing.")}><div className="space-y-5">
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
        </div></Panel>,
    },
    {
      short: L("কথা", "Words"),
      title: L("আমন্ত্রণের কথা", "Your words"),
      body: <Panel label={L("দাওয়াতের লেখা", "The wording")} desc={L("নমুনা লেখা বদলে নিজের কথা দিন।", "Replace the sample with your own words.")}><div className="space-y-5">
          <BiField label={L("উপরের ছোট লাইন", "Small line on top")} value={data.headline} onChange={(v) => set("headline", v)} />
          <BiField label={L("আমন্ত্রণ বার্তা", "Invitation message")} value={data.message} onChange={(v) => set("message", v)} multiline />
          <BiField label={L("উদ্ধৃতি / আয়াত (ঐচ্ছিক)", "Quote or verse (optional)")} value={data.quote ?? emptyBi} onChange={(v) => set("quote", v)} />
          <div>
            <Label>{L("হ্যাশট্যাগ (ঐচ্ছিক)", "Hashtag (optional)")}</Label>
            <input className={inputCls} value={data.hashtag ?? ""} onChange={(e) => set("hashtag", e.target.value)} placeholder="#AriyanWedsMehrin" />
          </div>
        </div></Panel>,
    },
    {
      short: L("অনুষ্ঠান", "Events"),
      title: L("অনুষ্ঠানসমূহ", "Events"),
      body: <><div className="space-y-4">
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
                {e.lat && <p className="text-xs text-leaf">📍 {L("ডিরেকশন বাটনের লোকেশন বসানো হয়েছে", "Location set for the directions button")} ({e.lat.toFixed(4)}, {e.lng?.toFixed(4)}) <button type="button" className="ml-2 text-red-600" onClick={() => updateEvent(e.id, { lat: undefined, lng: undefined })}>{L("সরান", "clear")}</button></p>}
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
        </div></>,
    },
    {
      short: L("বিশেষ", "Extras"),
      title: L("বিশেষ অংশগুলো", "The extra parts"),
      body: (
        <div className="space-y-4">
          {sec.schedule && <Panel label={L("দিনের সময়সূচি", "Day timeline")} desc={L("মূল দিনে কখন কী হবে।", "What happens when on the main day.")}><div className="space-y-4">          <p className="text-xs text-ink-soft">{L("মূল দিনে কখন কী হবে: অতিথি আগমন, বিয়ে পড়ানো, খাওয়া, বিদায়…", "What happens when on the main day: arrivals, nikah, dinner, farewell…")}</p>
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
        </div></Panel>}
          {sec.story && <Panel label={single ? L("পথচলার গল্প", "Little milestones") : L("আমাদের গল্প", "Our story")}><div className="space-y-4">          {data.story.map((s) => (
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
        </div></Panel>}
          {sec.gallery && <Panel label={L("ছবির গ্যালারি", "Gallery")}><div className="space-y-4">          <div className="grid grid-cols-3 gap-2">
            {data.gallery.map((g) => (
              <div key={g} className="relative">
                <img src={g} alt="" className="aspect-square w-full rounded-xl object-cover" />
                <button type="button" className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-xs text-white" onClick={() => set("gallery", data.gallery.filter((x) => x !== g))}>×</button>
              </div>
            ))}
          </div>
          {data.gallery.length < 12 && <UploadButton label={L("ছবি যোগ করুন (সর্বোচ্চ ১২টি)", "Add photos (up to 12)")} accept="image/*" multiple folder={`inv/${initial.id}/gallery`} onUploaded={(urls) => set("gallery", [...data.gallery, ...urls].slice(0, 12))} />}
        </div></Panel>}
          {(data.rsvp.enabled || data.wishes.enabled) && <Panel label={L("উপস্থিতি ও শুভকামনা", "RSVP & wishes")}><div className="space-y-4">          <div className="grid grid-cols-2 gap-3">
            <div><Label>{L("শেষ তারিখ", "Reply by")}</Label><input type="date" className={inputCls} value={data.rsvp.deadline ?? ""} onChange={(e) => set("rsvp", { ...data.rsvp, deadline: e.target.value })} /></div>
            <div><Label hint={L("১ থেকে ২০", "1 to 20")}>{L("একজন অতিথি সর্বোচ্চ কতজন নিয়ে আসতে পারবেন", "Most people one guest can bring")}</Label><input type="number" min={1} max={20} className={inputCls} value={data.rsvp.maxHeadcount} onChange={(e) => set("rsvp", { ...data.rsvp, maxHeadcount: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} /></div>
          </div>
          <Toggle label={L("অতিথি কোন পক্ষের, সেটা জিজ্ঞেস করুন", "Ask which side the guest is from")} checked={!!data.rsvp.askSide} onChange={(v) => set("rsvp", { ...data.rsvp, askSide: v })} />
          <Toggle label={L("কেউ উত্তর বা শুভকামনা পাঠালেই আমাকে ইমেইল করুন", "Email me whenever someone replies or sends a wish")} checked={data.notifyEmail !== false} onChange={(v) => set("notifyEmail", v)} />
          <p className="text-xs text-ink-soft">{L("ব্যক্তিগত লিংকে প্রতিটি অতিথির আলাদা সীমা দিতে পারবেন (অতিথি ট্যাবে)।", "Personal links can have their own limit (Guests tab).")}</p>          <Toggle label={L("শুভকামনা প্রকাশের আগে আমি অনুমোদন দেব", "I approve wishes before they show")} checked={data.wishes.moderate} onChange={(v) => set("wishes", { ...data.wishes, moderate: v })} />
        </div></Panel>}
          {sec.contacts && <Panel label={L("যোগাযোগ", "Contacts")}><div className="space-y-4">          {data.contacts.map((c) => (
            <div key={c.id} className="space-y-2 card card-sm p-4">
              <BiField label={L("কে", "Who")} value={c.label} onChange={(v) => set("contacts", data.contacts.map((x) => (x.id === c.id ? { ...x, label: v } : x)))} />
              <div className="flex gap-2">
                <input className={inputCls} value={c.phone} onChange={(e) => set("contacts", data.contacts.map((x) => (x.id === c.id ? { ...x, phone: e.target.value } : x)))} placeholder="+8801…" />
                <button type="button" className="text-sm text-red-600" onClick={() => set("contacts", data.contacts.filter((x) => x.id !== c.id))}>{L("মুছুন", "Delete")}</button>
              </div>
            </div>
          ))}
          <button type="button" className="w-full rounded-2xl border border-dashed border-ink/30 py-3 text-sm" onClick={() => set("contacts", [...data.contacts, { id: uid(), label: emptyBi, phone: "" }])}>+ {L("নম্বর যোগ করুন", "Add number")}</button>
        </div></Panel>}
          <Panel label={L("গান", "Music")}><div className="space-y-4">
          <p className="text-sm text-ink-soft">{L("অতিথি দাওয়াত খোলার সাথে সাথে গান বাজবে। MP3 ফাইল দিন (সর্বোচ্চ ৮ MB)।", "Plays when the guest opens the card. Upload an MP3 (max 8 MB).")}</p>
          {data.music?.url && (
            <div className="rounded-xl border border-ink/10 bg-white p-3">
              <audio src={data.music.url} controls className="w-full" />
              <button type="button" className="mt-2 text-sm text-red-600" onClick={() => set("music", null)}>{L("গান সরান", "Remove music")}</button>
            </div>
          )}
          <UploadButton label={L("গান আপলোড", "Upload music")} accept="audio/mpeg,audio/mp3,audio/*" folder={`inv/${initial.id}/music`} onUploaded={([u]) => set("music", { url: u, title: "music" })} />
        </div></Panel>
          {!anyExtras && <p className="text-sm text-ink-soft">{L("প্রথম ধাপে কোনো বিশেষ অংশ চালু নেই।", "No extra parts are switched on in step 1.")}</p>}
          <button type="button" onClick={() => go(S.parts)} className="text-sm text-[#7a1f35] underline">{L("আরো অংশ চালু বা বন্ধ করুন", "Switch parts on or off")}</button>
        </div>
      ),
    },
    {
      short: L("সাজ", "Look"),
      title: L("ছবি, অ্যানিমেশন আর রং", "Cover, opening & colour"),
      body: (
        <div className="space-y-4">
          <Panel label={L("কভারের ছবি", "Cover art")}><div className="space-y-5">
          {data.heroImage && <img src={data.heroImage} alt="" className="h-48 w-full rounded-2xl object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />}
          <div className="flex flex-wrap gap-2">
            <UploadButton label={L("নিজের ছবি আপলোড", "Upload your own")} accept="image/*" folder={`inv/${initial.id}`} onUploaded={([u]) => set("heroImage", u)} />
            <button type="button" className="btn btn-ghost px-4 py-2 text-sm" onClick={() => set("heroImage", d.art)}>{L("ডিজাইনের ছবি", "Design's art")}</button>
            <button type="button" className="btn btn-ghost px-4 py-2 text-sm" onClick={() => set("heroImage", undefined)}>{L("ছবি ছাড়া", "No image")}</button>
          </div>
          {process.env.NEXT_PUBLIC_AI_ART === "1" && <AiArt lang={lang} onDone={(u) => set("heroImage", u)} />}
        </div></Panel>
          <Panel label={L("খোলার অ্যানিমেশন ও রং", "Opening & colour")}><div className="space-y-5">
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
          </div>        </div></Panel>
        </div>
      ),
    },
    {
      short: L("প্রকাশ", "Publish"),
      title: L("প্রকাশ করুন", "Publish"),
      body: (
        <div className="space-y-4">
          <Panel label={L("আপনার লিংক ও ভাষা", "Your link & language")} desc={L("অতিথিরা এই ঠিকানায় দাওয়াত খুলবেন। প্রকাশের পর লিংক বদলায় না, তাই এখনই ঠিক করে নিন।", "Guests open this address. It stays fixed once published, so a shared link never breaks.")}><div className="space-y-5">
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
                  className={`rounded-full border px-4 py-2 text-sm ${(data.langMode ?? "both") === m ? "border-[#7a1f35] bg-[#7a1f35] text-paper" : "border-ink/15 bg-white"}`}>{L(b, e)}</button>
              ))}
            </div>
          </div>
          {(data.langMode ?? "both") === "both" && (
          <div>
            <Label>{L("অতিথি প্রথমে কোন ভাষায় দেখবেন", "Guests see first")}</Label>
            <div className="flex gap-2">
              {(["bn", "en"] as const).map((l) => (
                <button key={l} type="button" onClick={() => { set("defaultLang", l); setPreviewLang(l); }} className={`rounded-full border px-4 py-2 text-sm ${data.defaultLang === l ? "border-[#7a1f35] bg-[#7a1f35] text-paper" : "border-ink/15 bg-white"}`}>{l === "bn" ? "বাংলা" : "English"}</button>
              ))}
            </div>
          </div>
          )}        </div></Panel>
          <section className="rounded-3xl border-2 border-[#efe5d8] bg-white p-5">
            <h3 className="text-2xl text-[#7a1f35]" style={{ fontFamily: "var(--f-un)" }}>{issues.length ? L("প্রকাশের আগে", "Before you publish") : L("সব ঠিক আছে ✓", "All set ✓")}</h3>
            {issues.length ? (
              <ul className="mt-4 space-y-3">
                {issues.map((x, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#d08a1c]" />
                    <button type="button" onClick={() => go(x.step)} className="text-left underline decoration-[#e6d9cb] underline-offset-4 hover:decoration-[#7a1f35]">{x.text}</button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-ink-soft">{L("সব তথ্য দেওয়া হয়েছে। এবার প্রকাশ করুন।", "Everything is filled in. Go ahead and publish.")}</p>}
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#f7f1e9] px-4 py-3">
              <span>{t(d.name, lang)}</span><b>৳{num(d.price, lang)}</b>
            </div>
            <Link href={`/dashboard/${initial.id}/publish`} className="mt-4 block rounded-full bg-[#7a1f35] py-4 text-center text-base font-semibold text-paper shadow-[0_12px_26px_-12px_rgba(122,31,53,.8)]">
              {L("পেমেন্ট করে প্রকাশ করুন →", "Pay & publish →")}
            </Link>
          </section>
        </div>
      ),
    },
  ];

  const cur = STEPS[step];
  const next = STEPS[step + 1];

  return (
    <div className={`mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-4 lg:grid-cols-[1fr_400px] lg:px-5 ${data.langMode && data.langMode !== "both" ? `lang-only-${data.langMode}` : ""}`}>
      <div ref={top} className={`min-w-0 scroll-mt-20 ${mobilePreview ? "hidden lg:block" : ""}`}>
        {/* Stepper */}
        <nav className="no-scrollbar -mx-4 mb-4 overflow-x-auto border-b border-ink/10 bg-[#faf6f0] px-4 pb-3 pt-2 lg:mx-0 lg:rounded-2xl lg:border">
          <ol className="flex min-w-max items-start">
            {STEPS.map((s, i) => {
              const bad = stepIssues(i).length > 0;
              const done = i < step && !bad;
              return (
                <li key={i} className="flex items-start">
                  {i > 0 && <span className={`mt-6 h-px w-5 ${i <= step ? "bg-[#7a1f35]/40" : "bg-ink/15"}`} />}
                  <button type="button" data-step={i} onClick={() => go(i)} className="flex w-14 flex-col items-center gap-1">
                    <span className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg transition ${i === step ? "border-[#7a1f35] bg-[#7a1f35] text-paper shadow-[0_6px_14px_-6px_rgba(122,31,53,.8)]" : done ? "border-[#e6d9cb] bg-[#efe5d8] text-[#7a1f35]" : "border-[#e6d9cb] bg-white text-ink-soft"}`}>
                      {done ? "✓" : num(i + 1, lang)}
                      {bad && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#faf6f0] bg-[#d08a1c]" />}
                    </span>
                    <span className={`text-xs ${i === step ? "font-semibold text-[#7a1f35]" : "text-ink-soft"}`}>{s.short}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {showWelcome && (
          <div className="mb-5 rounded-3xl bg-[#fbefe6] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{L("স্বাগতম! আপনার দাওয়াত তৈরি হয়ে গেছে 🎉", "Welcome! Your invitation is ready to edit 🎉")}</p>
                <p className="mt-1 text-sm text-ink-soft">{L("নমুনা লেখা বসানো আছে, ধাপে ধাপে নিজেরটা দিয়ে বদলে দিন। টাইপ না করে মাইকে চেপে বলেও লিখতে পারেন। সব নিজে থেকেই সেভ হয়।", "Sample text is filled in; replace it step by step. Tap the mic to speak instead of typing. Everything saves by itself.")}</p>
              </div>
              <button type="button" onClick={() => setShowWelcome(false)} className="text-ink-soft" aria-label="Close">✕</button>
            </div>
          </div>
        )}

        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-ink-soft">{L(`ধাপ ${num(step + 1, lang)} / ${num(STEPS.length, lang)}`, `Step ${step + 1} of ${STEPS.length}`)}</p>
            <h2 className="mt-1 text-[2rem] leading-tight text-[#7a1f35]" style={{ fontFamily: "var(--f-un)", fontWeight: 700 }}>{cur.title}</h2>
          </div>
          <span className={`mb-1.5 shrink-0 text-sm font-semibold ${save === "error" ? "text-red-600" : "text-leaf"}`}>
            {save === "saved" ? L("✓ সেভ হয়েছে", "✓ Saved") : save === "saving" ? L("সেভ হচ্ছে…", "Saving…") : save === "dirty" ? "…" : saveErr}
          </span>
        </div>

        {stepIssues(step).length > 0 && step !== S.publish && (
          <div className="mb-4 rounded-2xl border-2 border-[#f0dcb4] bg-[#fbf2df] px-5 py-3.5 text-[15px] leading-relaxed text-[#6b4a10]">
            {stepIssues(step).map((x, i) => <p key={i}>{x.text}</p>)}
          </div>
        )}

        {cur.body}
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
          <div className="relative mx-auto h-[720px] max-h-[calc(100vh-11rem)] w-full max-w-[380px] overflow-hidden rounded-[40px] border-[10px] border-ink bg-white shadow-2xl">
            <div className="absolute inset-0 overflow-y-auto overflow-x-hidden" style={{ transform: "translateZ(0)" }}>
              <InvitationView invitation={previewInv} preview previewLang={previewLang} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar: back, preview, next */}
      <div className="editor-bar fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-[#faf6f0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 lg:px-5">
          <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className="rounded-full border-2 border-[#e6d9cb] bg-white px-6 py-3 font-semibold disabled:opacity-30">{L("পেছনে", "Back")}</button>
          <button type="button" onClick={() => setMobilePreview(!mobilePreview)} className="rounded-full px-4 py-3 text-sm font-semibold text-[#7a1f35] lg:hidden">{mobilePreview ? L("✎ এডিট", "✎ Edit") : L("👁 প্রিভিউ", "👁 Preview")}</button>
          <span className="flex-1" />
          {next ? (
            <button type="button" onClick={() => go(step + 1)} className="rounded-full bg-ink px-6 py-3 font-semibold text-paper shadow-lg">{L("পরের: ", "Next: ")}{next.short}</button>
          ) : (
            <Link href={`/dashboard/${initial.id}/publish`} className="rounded-full bg-[#7a1f35] px-6 py-3 font-semibold text-paper shadow-lg">{L("প্রকাশ করুন", "Publish")}</Link>
          )}
        </div>
      </div>
    </div>
  );
}
