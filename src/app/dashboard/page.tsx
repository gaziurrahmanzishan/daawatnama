import Link from "next/link";
import { getDesign } from "@/designs/registry";
import { formatShortDate, num, t } from "@/lib/i18n";
import { inviteTitle } from "@/lib/invite";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import DeleteDraft from "@/components/dashboard/DeleteDraft";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const { data } = await sb.from("invitations").select("id,slug,design,status,paid,data,created_at").order("created_at", { ascending: false });
  const list = (data ?? []) as Invitation[];
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "আমার দাওয়াত" : "My invitations"}</h1>
        <Link href="/designs" className="btn btn-primary px-5 py-2.5 text-paper">+ {bn ? "নতুন দাওয়াত" : "New invitation"}</Link>
      </div>
      {list.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-ink/20 p-12 text-center">
          <p className="text-lg">{bn ? "এখনো কোনো দাওয়াত বানাননি।" : "No invitations yet."}</p>
          <Link href="/designs" className="mt-4 inline-block btn btn-dark px-5 py-2.5 text-paper">{bn ? "প্রথমটা বানান" : "Create your first"}</Link>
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
                  <span className="text-3xl" style={{ fontFamily: bn ? d.fonts.bnDisplay : d.fonts.script }}>{inviteTitle(inv, lang)}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{t(d.name, lang)}{ev ? ` · ${formatShortDate(ev.date, lang)}` : ""}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${inv.status === "published" ? "bg-leaf/15 text-leaf" : "bg-turmeric/25"}`}>
                      {inv.status === "published" ? (bn ? "প্রকাশিত" : "Live") : bn ? "খসড়া" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm text-ink-soft">/{inv.slug}</p>
                  <p className="mt-1 text-xs text-ink-soft">{num(inv.data.events.length, lang)} {bn ? "টি অনুষ্ঠান" : "events"}</p>
                </div>
              </Link>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
