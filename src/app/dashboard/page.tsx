import Link from "next/link";
import { getDesign } from "@/designs/registry";
import { formatShortDate, num, t } from "@/lib/i18n";
import { inviteTitle } from "@/lib/invite";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import DeleteDraft from "@/components/dashboard/DeleteDraft";
import PushToggle from "@/components/dashboard/PushToggle";
import ShareBox from "@/components/dashboard/ShareBox";
import CopyLinkIcon from "@/components/dashboard/CopyLinkIcon";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const { data } = await sb.from("invitations").select("id,slug,design,status,paid,data,created_at").order("created_at", { ascending: false });
  const list = (data ?? []) as Invitation[];
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-h1">{bn ? "আমার দাওয়াত" : "My invitations"}</h1>
          <p className="t-body mt-1">{bn ? "খসড়া সাজান, অতিথি যোগ করুন, উত্তরগুলো দেখুন।" : "Finish drafts, add guests and follow the replies."}</p>
        </div>
        <Link href="/designs" className="btn btn-primary px-5 py-2.5 text-paper">+ {bn ? "নতুন দাওয়াত" : "New invitation"}</Link>
      </div>
      {list.length > 0 && <div className="mt-6"><PushToggle bn={bn} /></div>}
      {list.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-ink/20 p-12 text-center">
          <h2 className="t-h3">{bn ? "এখনো কোনো দাওয়াত বানানো হয়নি" : "No invitations yet"}</h2>
          <p className="t-body mx-auto mt-2 max-w-md">{bn ? "একটা ডিজাইন বেছে নিন, নাম আর তারিখ লিখুন। দশ মিনিটেই আপনার প্রথম দাওয়াত তৈরি হয়ে যাবে।" : "Pick a design and add your names and date. Your first invitation takes about ten minutes."}</p>
          <Link href="/designs" className="mt-6 inline-flex btn btn-primary px-6 py-3">{bn ? "প্রথম দাওয়াত বানান" : "Create your first"}</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((inv) => {
            const d = getDesign(inv.design);
            const ev = inv.data.events[0];
            return (
              <div key={inv.id} className="relative overflow-hidden card transition hover:shadow-lg">
              {inv.status !== "published" && !(inv as Invitation & { paid?: boolean }).paid && <DeleteDraft id={inv.id} bn={bn} />}
              <Link href={`/dashboard/${inv.id}`} className="group block">
                <div className="flex h-28 items-end p-5" style={{ background: d.colors.bg, color: d.colors.accent }}>
                  <span className="line-clamp-1 text-3xl" style={{ fontFamily: bn ? d.fonts.bnDisplay : d.fonts.script }}>{inviteTitle(inv, lang)}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{t(d.name, lang)}{ev ? ` · ${formatShortDate(ev.date, lang)}` : ""}</span>
                    <span className="flex items-center gap-1.5">
                      {inv.status === "published" && <CopyLinkIcon path={`/${inv.slug}`} bn={bn} />}
                      <span className={`rounded-full px-2.5 py-0.5 text-xs ${inv.status === "published" ? "bg-leaf/15 text-leaf" : "bg-turmeric/25"}`}>
                        {inv.status === "published" ? (bn ? "প্রকাশিত" : "Live") : bn ? "খসড়া" : "Draft"}
                      </span>
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm text-ink-soft">/{inv.slug}</p>
                  <p className="mt-1 text-xs text-ink-soft">{num(inv.data.events.length, lang)} {bn ? "টি অনুষ্ঠান" : "events"}</p>
                </div>
              </Link>
              {inv.status === "published" && <div className="px-5 pb-5"><ShareBox compact path={`/${inv.slug}`} title={inviteTitle(inv, lang)} bn={bn} /></div>}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
