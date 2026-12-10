import { after, NextResponse } from "next/server";
import { notifyRsvp } from "@/lib/email/notify";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

const Body = z.object({
  invitationId: z.string().uuid(),
  guestCode: z.string().max(40).optional().nullable(),
  name: z.string().trim().min(1).max(120),
  phone: z.string().max(30).optional().default(""),
  note: z.string().max(500).optional().default(""),
  answers: z.array(z.object({ eventId: z.string().max(60), attending: z.boolean(), headcount: z.number().int().min(0).max(50) })).min(1).max(20),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const b = parsed.data;
  const sb = createPublicClient();
  for (const a of b.answers) {
    const { error } = await sb.rpc("submit_rsvp", {
      p_invitation: b.invitationId, p_event: a.eventId, p_name: b.name, p_phone: b.phone,
      p_attending: a.attending, p_headcount: a.headcount, p_note: b.note, p_guest_code: b.guestCode ?? null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }
  after(() => notifyRsvp(b.invitationId, b.name, b.answers, b.note || undefined));
  return NextResponse.json({ ok: true });
}
