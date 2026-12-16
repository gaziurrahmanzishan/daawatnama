import { createPublicClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { inviteTitle } from "@/lib/invite";
import type { InvitationData } from "@/lib/types";
import { sendEmail, siteUrl } from "./send";
import { newRsvpEmail, newWishEmail } from "./templates";

type Info = { email: string; slug: string; id: string; data: InvitationData; totals: Record<string, number> };

async function info(invitationId: string): Promise<Info | null> {
  const secret = process.env.EMAIL_HOOK_SECRET;
  if (!secret || !(process.env.RESEND_API_KEY || process.env.SMTP_USER)) return null;
  const { data } = await createPublicClient().rpc("notify_info", { p_invitation: invitationId, p_secret: secret });
  return (data as Info) ?? null;
}

export async function notifyRsvp(invitationId: string, guest: string, answers: { eventId: string; attending: boolean; headcount: number }[], note?: string) {
  const i = await info(invitationId);
  if (!i || i.data.notifyEmail === false) return;
  const ev = (id: string) => t(i.data.events.find((e) => e.id === id)?.title, "bn") || id;
  const totals = i.data.events.map((e) => `${t(e.title, "bn")}: ${i.totals[e.id] ?? 0} জন`).join(" · ");
  await sendEmail(i.email, newRsvpEmail({
    title: inviteTitle({ data: i.data }, "bn"),
    guest,
    note,
    lines: answers.map((a) => ({ event: ev(a.eventId), attending: a.attending, headcount: a.headcount })),
    totals,
    responsesUrl: `${siteUrl()}/dashboard/${i.id}/responses`,
  }));
}

export async function notifyWish(invitationId: string, name: string, message: string, approved: boolean) {
  const i = await info(invitationId);
  if (!i || i.data.notifyEmail === false) return;
  await sendEmail(i.email, newWishEmail({
    title: inviteTitle({ data: i.data }, "bn"),
    name, message, needsApproval: !approved,
    wishesUrl: `${siteUrl()}/dashboard/${i.id}/wishes`,
  }));
}
