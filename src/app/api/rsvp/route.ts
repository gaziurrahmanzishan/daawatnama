import { after, NextResponse } from "next/server";
import { notifyRsvp } from "@/lib/email/notify";
import { z } from "zod";
import { clientIp, rateLimited, tooMany } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/server";

const Body = z.object({
  invitationId: z.string().uuid(),
  guestCode: z.string().max(40).optional().nullable(),
  name: z.string().trim().min(1).max(120),
  phone: z.string().max(30).optional().default(""),
  note: z.string().max(500).optional().default(""),
  side: z.enum(["a", "b"]).optional().nullable(),
  answers: z.array(z.object({ eventId: z.string().max(60), attending: z.boolean(), headcount: z.number().int().min(0).max(50) })).min(1).max(20),
});

export async function POST(req: Request) {
  if (rateLimited(`rsvp:${clientIp(req)}`, 20, 10 * 60_000)) return tooMany();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const b = parsed.data;
  const sb = createPublicClient();
  for (const a of b.answers) {
    const args = {
      p_invitation: b.invitationId, p_event: a.eventId, p_name: b.name, p_phone: b.phone,
      p_attending: a.attending, p_headcount: a.headcount, p_note: b.note, p_guest_code: b.guestCode ?? null,
    };
    let { error } = await sb.rpc("submit_rsvp", b.side ? { ...args, p_side: b.side } : args);
    // Older database without the p_side parameter: save the answer without the side.
    if (error && b.side && /p_side|function/i.test(error.message)) ({ error } = await sb.rpc("submit_rsvp", args));
    if (error) return NextResponse.json({ error: publicError(error.message) }, { status: /slow_down|limit_reached/.test(error.message) ? 429 : 400 });
  }
  after(() => notifyRsvp(b.invitationId, b.name, b.answers, b.note || undefined));
  return NextResponse.json({ ok: true });
}

/** Pass on only the known reasons, never raw database messages. */
function publicError(msg: string) {
  return msg.match(/not_found|rsvp_closed|bad_event|slow_down|limit_reached/)?.[0] ?? "failed";
}
