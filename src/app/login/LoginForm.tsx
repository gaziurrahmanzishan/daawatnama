"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import type { Lang } from "@/lib/types";

export default function LoginForm({ lang, next }: { lang: Lang; next: string }) {
  const bn = lang === "bn";
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setMsg("");
    try {
      const req = createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
      const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000));
      const { error } = await Promise.race([req, timeout]);
      if (error) throw error;
      setState("sent");
    } catch (err) {
      setMsg(friendlyError(err instanceof Error ? err.message : String(err), bn));
      setState("error");
    }
  }

  async function google() {
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (state === "sent") {
    return (
      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">
        <span className="sent-env text-2xl" aria-hidden>💌</span>
        <span>{bn ? `${email} ঠিকানায় একটি লগইন লিংক পাঠানো হয়েছে। ইমেইল খুলে লিংকে ক্লিক করুন।` : `We sent a login link to ${email}. Open your email and click it.`}</span>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1" && (<>
      <button onClick={google} className="flex w-full items-center justify-center gap-3 rounded-full border-2 border-[#e3d3c3] bg-white py-4 text-base font-semibold transition hover:-translate-y-0.5 hover:border-[#cdb59c] hover:shadow-md">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>
        {bn ? "Google দিয়ে চালিয়ে যান" : "Continue with Google"}
      </button>
      <div className="flex items-center gap-3 py-1 text-sm text-ink-soft"><span className="h-px flex-1 bg-ink/10" />{bn ? "অথবা ইমেইল দিয়ে" : "or with your email"}<span className="h-px flex-1 bg-ink/10" /></div>
      </>)}
      <form onSubmit={sendLink} className="space-y-3">
        <label htmlFor="login-email" className="block text-sm font-semibold">{bn ? "ইমেইল" : "Email"}</label>
        <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-2xl border-2 border-[#e3d3c3] px-4 py-3.5 text-base outline-none transition focus:border-[#7a1f35]" />
        <p className="text-xs text-ink-soft">{bn ? "পাসওয়ার্ড লাগবে না। ইমেইলে আসা লিংকে চাপলেই ঢুকে যাবেন।" : "No password needed. Tap the link we email you and you're in."}</p>
        {state === "error" && <p className="text-sm text-red-600">{msg}</p>}
        <button disabled={state === "sending"} data-sending={state === "sending"} aria-live="polite" className="send-btn maroon !mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-semibold text-paper">
          <EnvelopeIcon />
          {state === "sending" ? (
            <span className="flex items-center">{bn ? "লিংক পাঠানো হচ্ছে" : "Sending your link"}<span className="send-dots ml-1" aria-hidden><span /><span /><span /></span></span>
          ) : bn ? "লগইন লিংক পাঠান" : "Email me a login link"}
        </button>
      </form>
    </div>
  );
}

function EnvelopeIcon() {
  return (
    <svg className="env h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </svg>
  );
}

function friendlyError(m: string, bn: boolean) {
  const s = m.toLowerCase();
  if (s.includes("rate") || s.includes("seconds") || s.includes("too many"))
    return bn ? "অল্প সময়ে অনেকবার চেষ্টা হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।" : "Too many attempts. Please try again in a minute.";
  if (s === "timeout" || s.includes("fetch") || s.includes("network"))
    return bn ? "সার্ভারে পৌঁছানো যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।" : "Couldn't reach the server. Check your connection and try again.";
  if (s.includes("invalid") && s.includes("email"))
    return bn ? "ইমেইল ঠিকানাটা সঠিক নয়।" : "That email address looks invalid.";
  return bn ? `লিংক পাঠানো যায়নি (${m})। আবার চেষ্টা করুন।` : `Couldn't send the link (${m}). Please try again.`;
}
