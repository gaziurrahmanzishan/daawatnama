import nodemailer, { type Transporter } from "nodemailer";

let smtp: Transporter | null = null;

/**
 * Sends an email. Two ways, whichever is set up in Vercel:
 * - Gmail: SMTP_USER (the Gmail address) + SMTP_PASS (a Google "app password"). Free, no domain needed.
 * - Resend: RESEND_API_KEY + EMAIL_FROM (needs a verified domain to email customers).
 * With neither, nothing is sent.
 */
export async function sendEmail(to: string | string[] | undefined | null, mail: { subject: string; html: string }) {
  const list = (Array.isArray(to) ? to : [to]).filter((x): x is string => !!x && x.includes("@"));
  if (list.length === 0) return { skipped: true };
  const replyTo = process.env.EMAIL_REPLY_TO || undefined;

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS?.replace(/\s/g, "");
  if (user && pass) {
    try {
      smtp ??= nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: (process.env.SMTP_PORT || "465") === "465",
        auth: { user, pass },
      });
      const from = process.env.EMAIL_FROM || `দাওয়াতনামা <${user}>`;
      await smtp.sendMail({ from, to: list, subject: mail.subject, html: mail.html, replyTo });
      return { ok: true };
    } catch (e) {
      console.error("email (smtp) error", e);
      return { ok: false };
    }
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM; // e.g. "দাওয়াতনামা <hello@daawatnama.com>"
  if (!key || !from) return { skipped: true };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: list, subject: mail.subject, html: mail.html, reply_to: replyTo }),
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
