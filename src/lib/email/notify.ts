import { createPublicClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";
import { inviteTitle } from "@/lib/invite";
import type { InvitationData } from "@/lib/types";
import { sendEmail, siteUrl } from "./send";
import { newRsvpEmail, newWishEmail } from "./templates";
import { pushToOwner } from "@/lib/push";

type Info = { email: string; slug: string; id: string; data: InvitationData; totals: Record<string, number> };

async function info(invitationId: string): Promise<Info | null> {
  const secret = process.env.EMAIL_HOOK_SECRET;
  if (!secret) return null;
  const { data } = await createPublicClient().rpc("notify_info", { p_invitation: invitationId, p_secret: secret });
  return (data as Info) ?? null;
}

export async function notifyRsvp(invitationId: string, guest: string, answers: { eventId: string; attending: boolean; headcount: number }[], note?: string) {
  const i = await info(invitationId);
  if (!i) return;
  const ev = (id: string) => t(i.data.events.find((e) => e.id === id)?.title, "bn") || id;
  const totals = i.data.events.map((e) => `${t(e.title, "bn")}: ${i.totals[e.id] ?? 0} জন`).join(" · ");
  const coming = answers.filter((a) => a.attending);
  const heads = coming.reduce((n, a) => Math.max(n, a.headcount), 0);
  await pushToOwner(invitationId, {
    title: coming.length ? `${guest} আসছেন${heads > 1 ? `, সাথে মোট ${heads} জন` : ""} 🎉` : `${guest} আসতে পারছেন না`,
    body: `${coming.length ? coming.map((a) => ev(a.eventId)).join(", ") + " · " : ""}এ পর্যন্ত ${totals}`,
    url: `/dashboard/${i.id}/responses`,
    tag: `rsvp-${invitationId}`,
  });
  if (i.data.notifyEmail === false) return;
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
  if (!i) return;
  await pushToOwner(invitationId, {
    title: `${name} শুভকামনা পাঠিয়েছেন 💌`,
    body: `${message.slice(0, 120)}${approved ? "" : " · অনুমোদন দিলে দাওয়াতে দেখা যাবে"}`,
    url: `/dashboard/${i.id}/wishes`,
    tag: `wish-${invitationId}`,
  });
  if (i.data.notifyEmail === false) return;
  await sendEmail(i.email, newWishEmail({
    title: inviteTitle({ data: i.data }, "bn"),
    name, message, needsApproval: !approved,
    wishesUrl: `${siteUrl()}/dashboard/${i.id}/wishes`,
  }));
}
