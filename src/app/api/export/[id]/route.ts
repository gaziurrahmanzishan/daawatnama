import { getUser } from "@/lib/supabase/server";
import type { InvitationData } from "@/lib/types";

function csv(rows: (string | number | null | undefined)[][]) {
  return "﻿" + rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

/** CSV downloads for the owner: ?type=rsvps | guests | caterer */
export async function GET(req: Request, ctx: RouteContext<"/api/export/[id]">) {
  const { id } = await ctx.params;
  const type = new URL(req.url).searchParams.get("type") ?? "rsvps";
  const { sb, user } = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { data: inv } = await sb.from("invitations").select("slug,data").eq("id", id).single();
  if (!inv) return new Response("Not found", { status: 404 });
  const data = inv.data as InvitationData;
  const evName = (eid: string) => data.events.find((e) => e.id === eid)?.title.en ?? eid;

  let body = "";
  if (type === "guests") {
    const { data: guests } = await sb.from("guests").select("name,phone,code,max_headcount,open_count,opened_at,groups(name)").eq("invitation_id", id).order("created_at");
    body = csv([["Name", "Phone", "Group", "Personal link code", "Max guests", "Opened times", "First opened"],
      ...(guests ?? []).map((g) => [g.name, g.phone, (g.groups as unknown as { name: string } | null)?.name, g.code, g.max_headcount, g.open_count, g.opened_at])]);
  } else if (type === "caterer") {
    const { data: rsvps } = await sb.from("rsvps").select("event_id,attending,headcount").eq("invitation_id", id);
    const rows = data.events.map((e) => {
      const list = (rsvps ?? []).filter((r) => r.event_id === e.id);
      const yes = list.filter((r) => r.attending);
      return [e.title.en, e.date, e.time, e.venueName.en, yes.length, yes.reduce((s, r) => s + r.headcount, 0), list.length - yes.length];
    });
    body = csv([["Event", "Date", "Time", "Venue", "Replies attending", "Total plates (headcount)", "Declined"], ...rows]);
  } else {
    const { data: rsvps } = await sb.from("rsvps").select("event_id,name,phone,attending,headcount,note,side,created_at,guests(name)").eq("invitation_id", id).order("created_at");
    body = csv([["Event", "Name", "Guest link", "Side", "Phone", "Attending", "Headcount", "Note", "Replied at"],
      ...(rsvps ?? []).map((r) => [evName(r.event_id), r.name, (r.guests as unknown as { name: string } | null)?.name, r.side === "a" ? (data.hostA?.name.en || data.hostA?.name.bn) : r.side === "b" ? (data.hostB?.name.en || data.hostB?.name.bn) : "", r.phone, r.attending ? "Yes" : "No", r.headcount, r.note, r.created_at])]);
  }
  return new Response(body, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${inv.slug}-${type}.csv"` },
  });
}
