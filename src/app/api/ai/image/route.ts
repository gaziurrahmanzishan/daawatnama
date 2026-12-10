import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimited, tooMany } from "@/lib/rate-limit";
import { getUser } from "@/lib/supabase/server";
import { artPrompt, generateImage } from "@/lib/gemini";

export const maxDuration = 60;

const Body = z.object({
  subject: z.string().trim().min(3).max(400),
  style: z.string().max(30).default("watercolor"),
  aspect: z.enum(["3:4", "1:1", "4:3", "9:16"]).default("3:4"),
});

export async function POST(req: Request) {
  const { sb, user } = await getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (rateLimited(`ai:${user.id}`, 10, 60 * 60_000)) return tooMany();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    const { bytes, mime } = await generateImage(artPrompt(parsed.data.subject, parsed.data.style), parsed.data.aspect);
    const ext = mime.includes("jpeg") ? "jpg" : "png";
    const path = `${user.id}/ai/${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("media").upload(path, bytes, { contentType: mime });
    if (error) throw error;
    const { data } = sb.storage.from("media").getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    if (msg !== "quota") console.error(e);
    return NextResponse.json({ error: msg === "quota" ? "quota" : "failed" }, { status: msg === "quota" ? 429 : 500 });
  }
}
