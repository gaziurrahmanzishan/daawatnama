import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/server";

const Body = z.object({ invitationId: z.string().uuid(), guestCode: z.string().max(40).optional().nullable() });

export async function POST(req: Request) {
  if (rateLimited(`open:${clientIp(req)}`, 30, 60_000)) return NextResponse.json({ ok: true });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  await createPublicClient().rpc("track_open", { p_invitation: parsed.data.invitationId, p_guest_code: parsed.data.guestCode ?? null });
  return NextResponse.json({ ok: true });
}
