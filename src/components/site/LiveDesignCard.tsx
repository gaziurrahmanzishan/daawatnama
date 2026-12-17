import Link from "next/link";
import LivePhone from "./LivePhone";
import { BigPreviewButton } from "./BigPreview";
import type { Design } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/** A design on the home page: a small phone playing it live, with name, price and actions. */
export default function LiveDesignCard({ design, lang }: { design: Design; lang: Lang }) {
  const bn = lang === "bn";
  const price = `৳${num(design.price, lang)}`;
  const item = { id: design.id, name: t(design.name, lang), price };
  return (
    <div className="group flex flex-col">
      <BigPreviewButton item={item} label={bn ? `${item.name} বড় করে দেখুন` : `See ${item.name} bigger`}
        className="relative block w-full rounded-[30px] px-[7%] pb-4 pt-5 transition group-hover:-translate-y-1"
      >
        <span className="absolute inset-x-0 bottom-0 top-[18%] rounded-[30px]" style={{ background: `linear-gradient(180deg, ${design.colors.bg}00, ${design.colors.bg}cc 30%, ${design.colors.surface})` }} />
        <LivePhone design={design.id} poster={design.thumb ?? design.art} posterFilter={design.thumb ? undefined : design.artFilter} bg={design.colors.bg} label={item.name} />
        {design.regularPrice ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-sindoor px-2.5 py-1 text-[11px] font-bold text-paper shadow">
            {bn ? `${num(Math.round((1 - design.price / design.regularPrice) * 100), lang)}% ছাড়` : `${Math.round((1 - design.price / design.regularPrice) * 100)}% off`}
          </span>
        ) : null}
        <span className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/80 px-3 py-1.5 text-[11px] text-paper opacity-0 backdrop-blur transition group-hover:opacity-100">
          {bn ? "বড় করে দেখুন ⤢" : "See it bigger ⤢"}
        </span>
      </BigPreviewButton>
      <div className="mt-2 flex items-start justify-between gap-2 px-1">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-bold text-ink sm:text-base">{item.name}</h3>
          <p className="t-small line-clamp-1 text-xs">{t(design.tagline, lang)}</p>
        </div>
        <p className="shrink-0 text-right leading-tight">
          <span className="t-num block text-base text-sindoor">{price}</span>
          {design.regularPrice ? <s className="t-num block text-xs text-ink-soft">৳{num(design.regularPrice, lang)}</s> : null}
        </p>
      </div>
      <Link href={`/start?design=${design.id}`} className="btn btn-primary mx-1 mt-2 py-2 text-xs sm:text-sm">{bn ? "এটা দিয়ে বানান" : "Use this"}</Link>
    </div>
  );
}
