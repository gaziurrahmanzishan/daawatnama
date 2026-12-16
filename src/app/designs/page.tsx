import Link from "next/link";
import DesignCard from "@/components/site/DesignCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { OCCASIONS, TIERS } from "@/designs/registry";
import { liveCatalog } from "@/lib/catalog";
import { num } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

export const metadata = { title: "Designs" };

export default async function DesignsPage({ searchParams }: PageProps<"/designs">) {
  const [lang, { visible: DESIGNS, tierPrice: TIER_PRICE }] = await Promise.all([siteLang(), liveCatalog()]);
  const { occasion } = await searchParams;
  const list = occasion ? DESIGNS.filter((d) => d.occasions.includes(occasion as never)) : DESIGNS;
  const bn = lang === "bn";
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <div className="section-head">
          <p className="t-eyebrow">{bn ? `${num(DESIGNS.length, lang)}টি নিজস্ব ডিজাইন` : `${DESIGNS.length} original designs`}</p>
          <h1 className="t-h1">{bn ? "আপনার অনুষ্ঠানের ডিজাইন বাছুন" : "Choose a design for your day"}</h1>
          <p className="t-lead">{bn ? "যেকোনো ডিজাইনে চাপ দিলে পুরো নমুনা খুলবে, ঠিক যেভাবে অতিথিরা দেখবেন। পছন্দ হলে “এটা দিয়ে বানান”।" : "Tap any design to open the full sample, exactly as your guests will see it. Love it? Hit “Use this”."}</p>
        </div>
        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
          <Link href="/designs" className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${!occasion ? "border-ink bg-ink text-paper" : "border-ink/15"}`}>{bn ? "সব" : "All"}</Link>
          {OCCASIONS.map((o) => (
            <Link key={o.id} href={`/designs?occasion=${o.id}`} className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${occasion === o.id ? "border-ink bg-ink text-paper" : "border-ink/15"}`}>
              {t(o.label, lang)}
            </Link>
          ))}
        </div>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {TIERS.map((tr) => (
            <a key={tr.id} href={`#${tr.id}`} className="rounded-full bg-paper-2 px-4 py-1.5 hover:bg-ink hover:text-paper">
              {t(tr.name, lang)} · ৳{num(TIER_PRICE[tr.id], lang)}
            </a>
          ))}
        </nav>
        {TIERS.map((tr) => {
          const items = list.filter((d) => d.tier === tr.id);
          if (!items.length) return null;
          return (
            <section key={tr.id} id={tr.id} className="mt-14 scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <h2 className="t-h2">{t(tr.name, lang)}</h2>
                  <p className="t-body mt-1">{t(tr.blurb, lang)}</p>
                </div>
                <p className="text-right">
                  <span className="t-num text-3xl text-sindoor">৳{num(TIER_PRICE[tr.id], lang)}</span>
                  <span className="block text-xs text-ink-soft">{bn ? `${num(items.length, lang)}টি ডিজাইন · একবারই পেমেন্ট` : `${items.length} designs · pay once`}</span>
                </p>
              </div>
              <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((d) => <DesignCard key={d.id} design={d} lang={lang} />)}
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
