import Link from "next/link";
import DesignCard from "@/components/site/DesignCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { DESIGNS, OCCASIONS } from "@/designs/registry";
import { t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

export const metadata = { title: "Designs" };

export default async function DesignsPage({ searchParams }: PageProps<"/designs">) {
  const lang = await siteLang();
  const { occasion } = await searchParams;
  const list = occasion ? DESIGNS.filter((d) => d.occasions.includes(occasion as never)) : DESIGNS;
  const bn = lang === "bn";
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="text-5xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "ডিজাইন" : "Designs"}</h1>
        <p className="mt-2 text-ink-soft">{bn ? "যেকোনো ডিজাইনে ক্লিক করে পুরো ডেমো দেখুন।" : "Click any design to open its full demo."}</p>
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
          <Link href="/designs" className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${!occasion ? "border-ink bg-ink text-paper" : "border-ink/15"}`}>{bn ? "সব" : "All"}</Link>
          {OCCASIONS.map((o) => (
            <Link key={o.id} href={`/designs?occasion=${o.id}`} className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${occasion === o.id ? "border-ink bg-ink text-paper" : "border-ink/15"}`}>
              {t(o.label, lang)}
            </Link>
          ))}
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => <DesignCard key={d.id} design={d} lang={lang} />)}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
