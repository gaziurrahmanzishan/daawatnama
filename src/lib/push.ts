import { sendNotification, setVapidDetails, type PushSubscription } from "web-push";
import { createPublicClient } from "@/lib/supabase/server";
import { VAPID_PUBLIC_KEY } from "@/lib/push-key";

export type PushPayload = { title: string; body: string; url: string; tag?: string };

/** Sends a browser notification to every device where the invitation's owner turned notifications on. */
export async function pushToOwner(invitationId: string, payload: PushPayload) {
  const secret = process.env.EMAIL_HOOK_SECRET;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!secret || !privateKey) return;
  const sb = createPublicClient();
  const { data, error } = await sb.rpc("push_targets", { p_invitation: invitationId, p_secret: secret });
  if (error || !Array.isArray(data) || data.length === 0) return;
  setVapidDetails(process.env.NEXT_PUBLIC_SITE_URL || "https://daawatnama.vercel.app", VAPID_PUBLIC_KEY, privateKey);
  const body = JSON.stringify(payload);
  await Promise.all(
    (data as PushSubscription[]).map(async (sub) => {
      try {
        await sendNotification(sub, body, { TTL: 60 * 60 * 24, urgency: "high" });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        // 404/410: the browser dropped this subscription (app uninstalled, permission removed).
        if (code === 404 || code === 410) await sb.rpc("push_forget", { p_endpoint: sub.endpoint, p_secret: secret });
        else console.error("push failed", code ?? e);
      }
    }),
  );
}
