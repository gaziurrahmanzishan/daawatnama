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
    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    if (error) { setMsg(error.message); setState("error"); } else setState("sent");
  }

  async function google() {
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (state === "sent") {
    return (
      <div className="mt-6 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">
        {bn ? `${email} ঠিকানায় একটি লগইন লিংক পাঠানো হয়েছে। ইমেইল খুলে লিংকে ক্লিক করুন।` : `We sent a login link to ${email}. Open your email and click it.`}
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1" && (<>
      <button onClick={google} className="flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 py-3 hover:bg-ink/5">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>
        {bn ? "Google দিয়ে চালিয়ে যান" : "Continue with Google"}
      </button>
      <div className="flex items-center gap-3 text-xs text-ink-soft"><span className="h-px flex-1 bg-ink/10" />{bn ? "অথবা" : "or"}<span className="h-px flex-1 bg-ink/10" /></div>
      </>)}
      <form onSubmit={sendLink} className="space-y-3">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={bn ? "আপনার ইমেইল" : "Your email"} className="w-full rounded-xl border border-ink/15 px-4 py-3 outline-none focus:border-sindoor" />
        {state === "error" && <p className="text-sm text-red-600">{msg}</p>}
        <button disabled={state === "sending"} className="w-full rounded-full bg-sindoor py-3 text-paper disabled:opacity-50">
          {state === "sending" ? "…" : bn ? "ইমেইলে লগইন লিংক পাঠান" : "Email me a login link"}
        </button>
      </form>
    </div>
  );
}
