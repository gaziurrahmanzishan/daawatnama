import Link from "next/link";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { DESIGNS, TIER_PRICE, type Tier } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

export const metadata = { title: "Pricing" };

const TIERS: { id: Tier; name: { bn: string; en: string }; perks: { bn: string; en: string }[] }[] = [
  { id: "classic", name: { bn: "ক্লাসিক", en: "Classic" }, perks: [
    { bn: "সব মূল ফিচার", en: "All core features" },
    { bn: "৩০০টি ব্যক্তিগত অতিথি লিংক", en: "300 personal guest links" },
    { bn: "RSVP, শুভকামনা, ম্যাপ, কাউন্টডাউন", en: "RSVP, wishes, map, countdown" },
  ] },
  { id: "signature", name: { bn: "সিগনেচার", en: "Signature" }, perks: [
    { bn: "ক্লাসিকের সবকিছু", en: "Everything in Classic" },
    { bn: "গ্যালারি ও আমাদের গল্প", en: "Photo gallery & love story" },
    { bn: "ব্যাকগ্রাউন্ড মিউজিক", en: "Background music" },
    { bn: "৫টি AI কভার আর্ট", en: "5 AI cover artworks" },
  ] },
  { id: "premium", name: { bn: "প্রিমিয়াম", en: "Premium" }, perks: [
    { bn: "সিগনেচারের সবকিছু", en: "Everything in Signature" },
    { bn: "রাজকীয় প্রিমিয়াম ডিজাইন", en: "Royal premium designs" },
    { bn: "২০টি AI কভার আর্ট", en: "20 AI cover artworks" },
    { bn: "নিজের পছন্দের লিংক নাম অগ্রাধিকার", en: "Priority custom link name" },
  ] },
];

export default async function Pricing() {
  const lang = await siteLang();
  const bn = lang === "bn";
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="text-center text-5xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "সহজ মূল্য" : "Simple pricing"}</h1>
        <p className="mt-2 text-center text-ink-soft">{bn ? "বানানো ও প্রিভিউ সম্পূর্ণ ফ্রি। শুধু প্রকাশের সময় একবার পেমেন্ট।" : "Building and previewing is free. Pay once when you publish."}</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TIERS.map((tier) => (
            <div key={tier.id} className={`rounded-[32px] border p-8 ${tier.id === "signature" ? "border-sindoor bg-white shadow-xl" : "border-ink/10 bg-white/60"}`}>
              <p className="text-lg font-semibold">{t(tier.name, lang)}</p>
              <p className="mt-2 text-5xl font-semibold" style={{ fontFamily: "var(--font-brand)" }}>৳{num(TIER_PRICE[tier.id], lang)}</p>
              <p className="text-sm text-ink-soft">{bn ? "প্রতি দাওয়াত, একবার" : "per invitation, once"}</p>
              <ul className="mt-6 space-y-2">
                {tier.perks.map((p, i) => <li key={i}>✓ {t(p, lang)}</li>)}
              </ul>
              <p className="mt-6 text-sm text-ink-soft">{bn ? "ডিজাইন: " : "Designs: "}{DESIGNS.filter((d) => d.tier === tier.id).map((d) => t(d.name, lang)).join(", ")}</p>
              <Link href="/dashboard/new" className="mt-6 block rounded-full bg-ink py-3 text-center text-paper hover:bg-sindoor">{bn ? "শুরু করুন" : "Get started"}</Link>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-ink-soft">{bn ? "নিজের মতো কাস্টম ডিজাইন লাগলে যোগাযোগ করুন, আলাদা দাম জানানো হবে।" : "Need a fully custom design? Contact us for a quote."}</p>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
