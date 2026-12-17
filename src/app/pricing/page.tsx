import Link from "next/link";
import Icon from "@/components/site/Icon";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import type { Tier } from "@/designs/registry";
import { liveCatalog } from "@/lib/catalog";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getPublicSettings, whatsappLink } from "@/lib/settings";

export const metadata = { title: "Pricing" };

// Every feature is in every package; packages differ only in how rich the design is.
const TIERS: { id: Tier; name: { bn: string; en: string }; pitch: { bn: string; en: string }; perks: { bn: string; en: string }[] }[] = [
  { id: "standard", name: { bn: "স্ট্যান্ডার্ড", en: "Standard" }, pitch: { bn: "ছোট আয়োজন, ঘরোয়া দাওয়াত", en: "For intimate, homely events" }, perks: [
    { bn: "সহজ, পরিচ্ছন্ন আর মিষ্টি ডিজাইন", en: "Simple, clean and charming designs" },
    { bn: "কাগজ, ঘুড়ি, চা-বাগান, নৌকার মতো হালকা থিম", en: "Light themes: paper, kites, tea gardens, boats" },
    { bn: "সব ফিচার: নামে নামে লিংক, RSVP, শুভকামনা", en: "Every feature: named links, RSVP, wishes" },
  ] },
  { id: "premium", name: { bn: "প্রিমিয়াম", en: "Premium" }, pitch: { bn: "সবচেয়ে বেশি পছন্দের", en: "Most loved" }, perks: [
    { bn: "নকশি কাঁথা, শাপলা, আলপনা, মেহেদির কারুকাজ", en: "Nakshi kantha, shapla, alpona and mehedi craft" },
    { bn: "ফুল আর রঙে ভরা, উৎসবের আমেজ", en: "Full of flowers, colour and festivity" },
    { bn: "সব ফিচার: নামে নামে লিংক, RSVP, শুভকামনা", en: "Every feature: named links, RSVP, wishes" },
  ] },
  { id: "vip", name: { bn: "ভিআইপি", en: "VIP" }, pitch: { bn: "সবচেয়ে জমকালো আয়োজনের জন্য", en: "For the grandest celebrations" }, perks: [
    { bn: "জামদানি, বেনারসি, রাজমহলের রাজকীয় ডিজাইন", en: "Royal jamdani, benarosi and palace designs" },
    { bn: "রাজকীয় ৩ডি খোলার দৃশ্য আর জরির কারুকাজ", en: "Royal 3D openings and gold zari detail" },
    { bn: "সব ফিচার: নামে নামে লিংক, RSVP, শুভকামনা", en: "Every feature: named links, RSVP, wishes" },
  ] },
];

const ALL = [
  { bn: "৩০০ জন পর্যন্ত অতিথির নামে আলাদা লিংক", en: "Up to 300 personal guest links" },
  { bn: "পরিবার ও দল ধরে আলাদা অনুষ্ঠান দেখানো", en: "Show different events to different groups" },
  { bn: "প্রতিটি অনুষ্ঠানের RSVP ও প্লেটের হিসাব", en: "RSVP and plate count for every event" },
  { bn: "শুভকামনার দেয়াল, আপনার অনুমোদনসহ", en: "Wishes wall with your approval" },
  { bn: "পথনির্দেশ বাটন ও ক্যালেন্ডারে যোগ করা", en: "Directions button and add to calendar" },
  { bn: "আমাদের গল্প, গ্যালারি, ড্রেস কোড, গান", en: "Story, gallery, dress code, music" },
  { bn: "বাংলা, ইংরেজি বা দুই ভাষায় দাওয়াত", en: "Bangla, English or both" },
  { bn: "প্রকাশের পরেও যতবার খুশি বদলানো", en: "Edit as often as you like, even after publishing" },
];

export default async function Pricing() {
  const [lang, { visible: DESIGNS, tierPrice: TIER_PRICE }, { support }] = await Promise.all([siteLang(), liveCatalog(), getPublicSettings()]);
  const bn = lang === "bn";
  const wa = support?.whatsapp ? whatsappLink(support.whatsapp, bn ? "আসসালামু আলাইকুম, কাস্টম দাওয়াত নিয়ে কথা বলতে চাই।" : "Hi, I'd like a custom invitation.") : "/#custom";
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-6xl px-5 py-14 md:py-20">
        <div className="section-head t-center">
          <p className="t-eyebrow centered">{bn ? "মূল্য" : "Pricing"}</p>
          <h1 className="t-h1">{bn ? "একবারই পেমেন্ট, সারাজীবনের স্মৃতি" : "Pay once, keep it forever"}</h1>
          <p className="t-lead">{bn ? "বানানো ও প্রিভিউ সম্পূর্ণ ফ্রি। পছন্দ হলে প্রকাশের সময় একবার পেমেন্ট, কোনো সাবস্ক্রিপশন নেই।" : "Building and previewing are free. Pay once when you publish. No subscription."}</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier) => {
            const hot = tier.id === "premium";
            const names = DESIGNS.filter((d) => d.tier === tier.id);
            return (
              <div key={tier.id} className={`relative flex flex-col rounded-[32px] border p-8 ${hot ? "border-sindoor bg-white shadow-xl" : "border-ink/10 bg-white/70"}`}>
                {hot && <span className="absolute -top-3 left-8 rounded-full bg-sindoor px-3 py-1 text-xs font-bold text-paper">{bn ? "সবচেয়ে জনপ্রিয়" : "Most popular"}</span>}
                <h2 className="t-h3">{t(tier.name, lang)}</h2>
                <p className="t-small">{t(tier.pitch, lang)}</p>
                <p className="t-num mt-5 text-5xl">৳{num(TIER_PRICE[tier.id], lang)}</p>
                <p className="t-small">{bn ? "প্রতি দাওয়াত, একবারই" : "per invitation, once"}</p>
                <ul className="mt-6 space-y-3">
                  {tier.perks.map((p, i) => (
                    <li key={i} className="flex gap-2.5"><Icon name="tick" className="mt-0.5 h-5 w-5 shrink-0 text-leaf" /><span>{t(p, lang)}</span></li>
                  ))}
                </ul>
                <p className="t-small mt-6 border-t border-ink/10 pt-4">
                  <b className="text-ink">{bn ? `${num(names.length, lang)}টি ডিজাইন: ` : `${names.length} designs: `}</b>
                  {names.map((d) => t(d.name, lang)).join(", ")}
                </p>
                <Link href={`/#tier-${tier.id}`} className={`btn mt-auto w-full py-3 ${hot ? "btn-primary" : "btn-dark"}`} style={{ marginTop: "1.75rem" }}>
                  {bn ? `${t(tier.name, lang)} ডিজাইনগুলো দেখুন` : `See ${t(tier.name, lang)} designs`}
                </Link>
              </div>
            );
          })}
          {/* Made to order */}
          <div className="relative flex flex-col rounded-[32px] border border-[#7a1f33]/30 bg-[#fbeee6] p-8">
            <h2 className="t-h3">{bn ? "কাস্টমাইজড" : "Customized"}</h2>
            <p className="t-small">{bn ? "আপনার থিম, জীবন্ত হয়ে উঠবে" : "Your theme, brought to life"}</p>
            <p className="t-num mt-5 text-3xl leading-[3rem]">{bn ? "আলোচনা সাপেক্ষে" : "On request"}</p>
            <p className="t-small">{bn ? "আইডিয়া শুনে দাম জানাব" : "We quote after hearing your idea"}</p>
            <ul className="mt-6 space-y-3">
              {[
                { bn: "আপনার ভেন্যু, রং আর রীতিতে একদম নতুন ডিজাইন", en: "A brand-new design from your venue, colours and traditions" },
                { bn: "স্কেচ দেখে আপনার সাথে মিলিয়ে ঠিক করা", en: "Sketched and refined together with you" },
                { bn: "সব ফিচার: নামে নামে লিংক, RSVP, শুভকামনা", en: "Every feature: named links, RSVP, wishes" },
              ].map((p, i) => (
                <li key={i} className="flex gap-2.5"><Icon name="tick" className="mt-0.5 h-5 w-5 shrink-0 text-leaf" /><span>{t(p, lang)}</span></li>
              ))}
            </ul>
            <a href={wa} target={wa.startsWith("http") ? "_blank" : undefined} rel="noopener" className="btn btn-dark mt-auto w-full py-3" style={{ marginTop: "1.75rem" }}>
              {bn ? "হোয়াটসঅ্যাপে আইডিয়া জানান" : "Share your idea on WhatsApp"}
            </a>
          </div>
        </div>

        <section className="card mt-14 p-8 md:p-10">
          <h2 className="t-h2 text-center">{bn ? "সব প্যাকেজেই যা যা পাচ্ছেন" : "Included in every package"}</h2>
          <ul className="mx-auto mt-8 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2">
            {ALL.map((a, i) => (
              <li key={i} className="flex gap-2.5"><Icon name="tick" className="mt-0.5 h-5 w-5 shrink-0 text-sindoor" /><span>{t(a, lang)}</span></li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
