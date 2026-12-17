import Link from "next/link";
import { Backdrop, Divider, HeroFrame } from "@/designs/ornaments";
import type { Design } from "@/designs/registry";
import { OCCASIONS } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { artExists } from "@/lib/art";

export default function DesignCard({ design, lang }: { design: Design; lang: Lang }) {
  const c = design.colors;
  const bn = lang === "bn";
  const single = design.occasions[0] === "birthday" || design.occasions[0] === "holud";
  return (
    <div className="group">
      <Link href={`/demo-${design.id}`} target="_blank" className="relative block aspect-[3/4] overflow-hidden rounded-3xl shadow-sm ring-1 ring-ink/10 transition group-hover:-translate-y-1 group-hover:shadow-xl" style={{ background: c.bg, color: c.ink }}>
        <Backdrop design={design} />
        <div className="absolute inset-3 overflow-hidden rounded-2xl" style={{ background: c.surface }}>
          {design.thumb ? <img src={design.thumb} alt="" className="absolute inset-0 h-full w-full object-cover" /> : artExists(design.art) && <img src={design.art} alt="" style={{ filter: design.artFilter }} className="absolute inset-0 h-full w-full object-cover opacity-80" />}
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${c.surface}00, ${c.surface}e6 55%)` }} />
          <HeroFrame design={design} />
          <div className="absolute inset-x-0 bottom-8 text-center">
            <p className={`text-[10px] uppercase ${bn ? "" : "tracking-[0.3em]"}`} style={{ color: c.muted }}>{bn ? "সাদর আমন্ত্রণ" : "You're invited"}</p>
            <p className="mt-2 px-3 text-[1.65rem] leading-tight" style={{ fontFamily: bn ? design.fonts.bnDisplay : design.fonts.script, color: c.accent }}>
              {single ? (bn ? "আয়েশা" : "Ayesha") : bn ? "আরিয়ান ও মেহরিন" : "Ariyan & Mehrin"}
            </p>
            <Divider design={design} className="!h-6 !w-40" />
          </div>
        </div>
        <span className="absolute right-5 top-5 rounded-full bg-black/55 px-3 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
          {bn ? "ডেমো দেখুন ↗" : "View demo ↗"}
        </span>
        {design.regularPrice && (
          <span className="absolute left-5 top-5 rounded-full bg-sindoor px-3 py-1 text-xs font-semibold text-paper shadow-md">
            {bn ? `${num(Math.round((1 - design.price / design.regularPrice) * 100), lang)}% ছাড়` : `${Math.round((1 - design.price / design.regularPrice) * 100)}% off`}
          </span>
        )}
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <div>
          <h3 className="t-h3">{t(design.name, lang)}</h3>
          <p className="t-small">{t(design.tagline, lang)}</p>
          <p className="mt-1 text-xs text-ink-soft">{design.occasions.slice(0, 3).map((o) => t(OCCASIONS.find((x) => x.id === o)!.label, lang)).join(" · ")}</p>
        </div>
        <div className="text-right">
          {design.regularPrice ? (
            <p className="leading-tight">
              <s className="t-num block text-xs text-ink-soft">৳{num(design.regularPrice, lang)}</s>
              <span className="t-num text-lg text-sindoor">৳{num(design.price, lang)}</span>
            </p>
          ) : <p className="t-num text-lg text-sindoor">৳{num(design.price, lang)}</p>}
          <Link href={`/start?design=${design.id}`} className="mt-1 inline-flex btn btn-primary px-3 py-1.5 text-xs">{bn ? "এটা দিয়ে বানান" : "Use this"}</Link>
        </div>
      </div>
    </div>
  );
}
