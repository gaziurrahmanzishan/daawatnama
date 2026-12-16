import Link from "next/link";
import { liveDesign } from "@/lib/catalog";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

/** Shown on demo invitations: one tap to start your own with this design. */
export default async function DemoBar({ design }: { design: string }) {
  const lang = await siteLang();
  const bn = lang === "bn";
  const d = await liveDesign(design);
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] flex justify-center p-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-md items-center gap-3 rounded-full bg-ink/90 py-2 pl-5 pr-2 text-paper shadow-lg backdrop-blur" style={{ fontFamily: "var(--font-sans)" }}>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold">{t(d.name, lang)} · ৳{num(d.price, lang)}</p>
          <p className="truncate text-[11px] opacity-70">{bn ? "বানানো ফ্রি, পছন্দ হলে প্রকাশের সময় পেমেন্ট" : "Free to build, pay only when you publish"}</p>
        </div>
        <Link href={`/start?design=${d.id}`} className="btn btn-primary px-4 py-2.5 text-sm">{bn ? "এই ডিজাইনে বানান" : "Use this design"}</Link>
      </div>
    </div>
  );
}
