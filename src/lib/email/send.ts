/** Sends an email through Resend when RESEND_API_KEY and EMAIL_FROM are configured; otherwise does nothing. */
export async function sendEmail(to: string | string[] | undefined | null, mail: { subject: string; html: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM; // e.g. "দাওয়াতনামা <hello@daawatnama.com>"
  const list = (Array.isArray(to) ? to : [to]).filter((x): x is string => !!x && x.includes("@"));
  if (!key || !from || list.length === 0) return { skipped: true };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: list, subject: mail.subject, html: mail.html, reply_to: process.env.EMAIL_REPLY_TO || undefined }),
    });
    if (!res.ok) console.error("email failed", res.status, await res.text());
    return { ok: res.ok };
  } catch (e) {
    console.error("email error", e);
    return { ok: false };
  }
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "https://daawatnama.vercel.app";
export const adminEmails = () => (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim()).filter(Boolean);
