import Link from "next/link";
import { formatShortDate, num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { InvitationData } from "@/lib/types";

export default async function Overview({ params }: PageProps<"/dashboard/[id]">) {
  const { id } = await params;
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const [{ data: inv }, { count: views }, { data: guests }, { data: rsvps }, { count: pendingWishes }] = await Promise.all([
    sb.from("invitations").select("data,status,slug").eq("id", id).single(),
    sb.from("views").select("id", { count: "exact", head: true }).eq("invitation_id", id),
    sb.from("guests").select("id,opened_at").eq("invitation_id", id),
    sb.from("rsvps").select("event_id,attending,headcount,guest_id").eq("invitation_id", id),
    sb.from("wishes").select("id", { count: "exact", head: true }).eq("invitation_id", id).eq("approved", false),
  ]);
  const data = inv!.data as InvitationData;
  const opened = (guests ?? []).filter((g) => g.opened_at).length;
  const replied = new Set((rsvps ?? []).map((r) => r.guest_id).filter(Boolean)).size;

  const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
    <div className="rounded-3xl border border-ink/10 bg-white p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
      {sub && <p className="text-xs text-ink-soft">{sub}</p>}
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      {inv!.status !== "published" && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-turmeric/20 p-5">
          <p>{bn ? "এটা এখনো খসড়া। অতিথিরা লিংক খুললে দেখতে পাবেন না।" : "This is still a draft. Guests can't open it yet."}</p>
          <div className="flex gap-2">
            <Link href={`/dashboard/${id}/preview`} className="rounded-full border border-ink/20 px-4 py-2 text-sm">{bn ? "প্রিভিউ" : "Preview"}</Link>
            <Link href={`/dashboard/${id}/publish`} className="rounded-full bg-sindoor px-4 py-2 text-sm text-paper">{bn ? "প্রকাশ করুন" : "Publish"}</Link>
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={bn ? "মোট ভিজিট" : "Total visits"} value={num(views ?? 0, lang)} />
        <Stat label={bn ? "অতিথি লিংক খুলেছেন" : "Guests opened"} value={`${num(opened, lang)}/${num(guests?.length ?? 0, lang)}`} />
        <Stat label={bn ? "উত্তর দিয়েছেন" : "Guests replied"} value={num(replied, lang)} />
        <Stat label={bn ? "অনুমোদনের অপেক্ষায়" : "Wishes to review"} value={num(pendingWishes ?? 0, lang)} />
      </div>
      <h2 className="mt-10 text-xl font-semibold">{bn ? "অনুষ্ঠানভিত্তিক হিসাব" : "By event"}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {data.events.map((e) => {
          const list = (rsvps ?? []).filter((r) => r.event_id === e.id);
          const yes = list.filter((r) => r.attending);
          const heads = yes.reduce((s, r) => s + r.headcount, 0);
          return (
            <div key={e.id} className="rounded-3xl border border-ink/10 bg-white p-5">
              <p className="font-semibold">{t(e.title, lang)}</p>
              <p className="text-sm text-ink-soft">{formatShortDate(e.date, lang)}</p>
              <p className="mt-3 text-3xl font-semibold text-leaf">{num(heads, lang)} <span className="text-sm font-normal text-ink-soft">{bn ? "জন আসছেন" : "attending"}</span></p>
              <p className="text-sm text-ink-soft">{num(yes.length, lang)} {bn ? "টি হ্যাঁ" : "yes"} · {num(list.length - yes.length, lang)} {bn ? "টি না" : "no"}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap gap-2 text-sm">
        <a href={`/api/export/${id}?type=caterer`} className="rounded-full border border-ink/20 px-4 py-2">⬇ {bn ? "ক্যাটারারের হিসাব (CSV)" : "Caterer sheet (CSV)"}</a>
        <a href={`/api/export/${id}?type=rsvps`} className="rounded-full border border-ink/20 px-4 py-2">⬇ {bn ? "সব RSVP (CSV)" : "All RSVPs (CSV)"}</a>
        <a href={`/api/export/${id}?type=guests`} className="rounded-full border border-ink/20 px-4 py-2">⬇ {bn ? "অতিথি তালিকা (CSV)" : "Guest list (CSV)"}</a>
      </div>
    </main>
  );
}
