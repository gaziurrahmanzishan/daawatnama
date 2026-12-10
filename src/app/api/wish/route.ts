import { after, NextResponse } from "next/server";
import { notifyWish } from "@/lib/email/notify";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("invitationId") ?? "";
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ wishes: [] });
  const { data } = await createPublicClient().rpc("public_wishes", { p_invitation: id });
  return NextResponse.json({ wishes: data ?? [] });
}

const Body = z.object({
  invitationId: z.string().uuid(),
  name: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(600),
  guestCode: z.string().max(40).optional().nullable(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const b = parsed.data;
  const { data, error } = await createPublicClient().rpc("submit_wish", {
    p_invitation: b.invitationId, p_name: b.name, p_message: b.message, p_guest_code: b.guestCode ?? null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  after(() => notifyWish(b.invitationId, b.name, b.message, !!(data as { approved?: boolean })?.approved));
  return NextResponse.json(data);
}
