import { formatShortDate, num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { InvitationData } from "@/lib/types";

export default async function Responses({ params, searchParams }: PageProps<"/dashboard/[id]/responses">) {
  const { id } = await params;
  const { event } = await searchParams;
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const [{ data: inv }, { data: rsvps }] = await Promise.all([
    sb.from("invitations").select("data").eq("id", id).single(),
    sb.from("rsvps").select("id,event_id,name,phone,attending,headcount,note,side,created_at,updated_at,guests(name)").eq("invitation_id", id).order("updated_at", { ascending: false }),
  ]);
  const data = inv!.data as InvitationData;
  const list = (rsvps ?? []).filter((r) => !event || r.event_id === event);
  const sideName = (sd: string | null) => (sd === "a" ? t(data.hostA?.name, lang) : sd === "b" ? t(data.hostB?.name, lang) : "");
  const hasSide = list.some((r) => r.side);
  const evTitle = (eid: string) => t(data.events.find((e) => e.id === eid)?.title, lang);
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex gap-1 overflow-x-auto text-sm">
          <a href="?" className={`rounded-full px-3 py-1.5 ${!event ? "bg-ink text-paper" : "bg-white ring-1 ring-ink/10"}`}>{bn ? "সব" : "All"}</a>
          {data.events.map((e) => (
            <a key={e.id} href={`?event=${e.id}`} className={`whitespace-nowrap rounded-full px-3 py-1.5 ${event === e.id ? "bg-ink text-paper" : "bg-white ring-1 ring-ink/10"}`}>{t(e.title, lang)} · {formatShortDate(e.date, lang)}</a>
          ))}
        </div>
        <div className="flex gap-2 text-sm">
          <a href={`/api/export/${id}?type=rsvps`} className="btn btn-ghost px-4 py-2">⬇ CSV</a>
          <a href={`/api/export/${id}?type=caterer`} className="btn btn-ghost px-4 py-2">⬇ {bn ? "ক্যাটারার" : "Caterer"}</a>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-soft">
        {num(list.filter((r) => r.attending).reduce((s, r) => s + r.headcount, 0), lang)} {bn ? "জন আসছেন" : "attending"} · {num(list.length, lang)} {bn ? "টি উত্তর" : "replies"}
      </p>
      <div className="mt-3 overflow-x-auto card">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-xs text-ink-soft">
            <tr><th className="p-3">{bn ? "নাম" : "Name"}</th><th className="p-3">{bn ? "অনুষ্ঠান" : "Event"}</th>{hasSide && <th className="p-3">{bn ? "পক্ষ" : "Side"}</th>}<th className="p-3">{bn ? "উত্তর" : "Reply"}</th><th className="p-3">{bn ? "জন" : "Count"}</th><th className="p-3">{bn ? "নোট" : "Note"}</th></tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className="border-t border-ink/5">
                <td className="p-3"><b>{r.name}</b>{(r.guests as unknown as { name: string } | null)?.name && <span className="block text-xs text-ink-soft">🔗 {(r.guests as unknown as { name: string }).name}</span>}{r.phone && <span className="block text-xs text-ink-soft">{r.phone}</span>}</td>
                <td className="p-3">{evTitle(r.event_id)}</td>
                {hasSide && <td className="p-3 text-xs">{sideName(r.side)}</td>}
                <td className="p-3">{r.attending ? <span className="text-leaf">✓ {bn ? "আসছেন" : "Yes"}</span> : <span className="text-sindoor">✗ {bn ? "না" : "No"}</span>}</td>
                <td className="p-3">{num(r.headcount, lang)}</td>
                <td className="p-3 text-ink-soft">{r.note}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-ink-soft">{bn ? "এখনো কেউ উত্তর দেননি। অতিথিরা জানালেই এখানে দেখতে পাবেন।" : "No replies yet. They'll show up here as your guests respond."}</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
