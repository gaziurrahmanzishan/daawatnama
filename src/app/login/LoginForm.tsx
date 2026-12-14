"use client";

import { useRouter } from "next/navigation";
import { safeNext } from "@/lib/safe-next";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import type { Lang } from "@/lib/types";

type Mode = "login" | "signup" | "forgot" | "link";

export default function LoginForm({ lang, next, startMode = "login" }: { lang: Lang; next: string; startMode?: Mode }) {
  const bn = lang === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(startMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentText, setSentText] = useState("");
  const [msg, setMsg] = useState("");
  const safeNextPath = safeNext(next);
  const cb = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  const switchTo = (m: Mode) => { setMode(m); setState("idle"); setMsg(""); };

  async function withTimeout<T>(p: PromiseLike<T>) {
    const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000));
    return Promise.race([p, timeout]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setMsg("");
    const sb = createClient().auth;
    try {
      if (mode === "login") {
        const { error } = await withTimeout(sb.signInWithPassword({ email, password }));
        if (error) throw error;
        router.replace(safeNextPath); router.refresh();
        return;
      }
      if (mode === "signup") {
        const { data, error } = await withTimeout(sb.signUp({ email, password, options: { emailRedirectTo: cb(safeNextPath) } }));
        if (error) throw error;
        if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
        if (data.session) { router.replace(safeNextPath); router.refresh(); return; }
        setSentText(L(`${email} ঠিকানায় একটা ইমেইল গেছে। সেটার লিংকে চাপলেই অ্যাকাউন্ট চালু হয়ে যাবে।`, `We sent an email to ${email}. Tap its link to activate your account.`));
        setState("sent");
        return;
      }
      if (mode === "forgot") {
        const { error } = await withTimeout(sb.resetPasswordForEmail(email, { redirectTo: cb("/auth/reset") }));
        if (error) throw error;
        setSentText(L(`${email} ঠিকানায় পাসওয়ার্ড বদলানোর লিংক পাঠানো হয়েছে।`, `We sent a password reset link to ${email}.`));
        setState("sent");
        return;
      }
      const { error } = await withTimeout(sb.signInWithOtp({ email, options: { emailRedirectTo: cb(safeNextPath) } }));
      if (error) throw error;
      setSentText(L(`${email} ঠিকানায় একটি লগইন লিংক পাঠানো হয়েছে। ইমেইল খুলে লিংকে চাপুন।`, `We sent a login link to ${email}. Open your email and tap it.`));
      setState("sent");
    } catch (err) {
      setMsg(friendlyError(err instanceof Error ? err.message : String(err), bn));
      setState("error");
    }
  }

  async function google() {
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: cb(safeNextPath) } });
  }

  if (state === "sent") {
    return (
      <div className="mt-5 space-y-4">
        <div className="flex items-start gap-3 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">
          <span className="sent-env text-2xl" aria-hidden>💌</span>
          <span>{sentText}</span>
        </div>
        <button type="button" onClick={() => switchTo("login")} className="text-sm font-semibold text-[#7a1f35] underline">{L("← লগইনে ফিরে যান", "← Back to log in")}</button>
      </div>
    );
  }

  const needsPassword = mode === "login" || mode === "signup";
  const cta = { login: L("লগইন", "Log in"), signup: L("অ্যাকাউন্ট খুলুন", "Create account"), forgot: L("রিসেট লিংক পাঠান", "Send reset link"), link: L("লগইন লিংক পাঠান", "Email me a login link") }[mode];
  const busy = { login: L("ঢুকছি", "Logging in"), signup: L("অ্যাকাউন্ট খুলছি", "Creating account"), forgot: L("পাঠাচ্ছি", "Sending"), link: L("লিংক পাঠানো হচ্ছে", "Sending your link") }[mode];

  return (
    <div className="mt-5 space-y-4">
      {(mode === "signup" || mode === "forgot") && (
        <p className="text-lg font-semibold">{mode === "signup" ? L("নতুন অ্যাকাউন্ট খুলুন", "Create your account") : L("পাসওয়ার্ড ভুলে গেছেন?", "Forgot your password?")}</p>
      )}
      {mode === "forgot" && <p className="-mt-2 text-sm text-ink-soft">{L("ইমেইল দিন, নতুন পাসওয়ার্ড দেওয়ার লিংক পাঠিয়ে দেব।", "Enter your email and we'll send a link to set a new password.")}</p>}

      {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1" && (mode === "login" || mode === "signup") && (<>
        <button type="button" onClick={google} className="flex w-full items-center justify-center gap-3 rounded-full border-2 border-[#e3d3c3] bg-white py-4 text-base font-semibold transition hover:-translate-y-0.5 hover:border-[#cdb59c] hover:shadow-md">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>
          {L("Google দিয়ে চালিয়ে যান", "Continue with Google")}
        </button>
        <div className="flex items-center gap-3 py-1 text-sm text-ink-soft"><span className="h-px flex-1 bg-ink/10" />{L("অথবা ইমেইল দিয়ে", "or with your email")}<span className="h-px flex-1 bg-ink/10" /></div>
      </>)}

      <form onSubmit={submit} className="space-y-3">
        <label htmlFor="login-email" className="block text-sm font-semibold">{L("ইমেইল", "Email")}</label>
        <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          className="w-full rounded-2xl border-2 border-[#e3d3c3] px-4 py-3.5 text-base outline-none transition focus:border-[#7a1f35]" />

        {needsPassword && (
          <>
            <div className="flex items-baseline justify-between pt-2">
              <label htmlFor="login-pass" className="text-sm font-semibold">{L("পাসওয়ার্ড", "Password")}</label>
              {mode === "login" && <button type="button" onClick={() => switchTo("forgot")} className="text-sm font-semibold text-[#7a1f35]">{L("ভুলে গেছেন?", "Forgot it?")}</button>}
            </div>
            <div className="relative">
              <input id="login-pass" type={show ? "text" : "password"} required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder={mode === "signup" ? L("অন্তত ৮ অক্ষর", "At least 8 characters") : L("আপনার পাসওয়ার্ড", "Your password")}
                className="w-full rounded-2xl border-2 border-[#e3d3c3] py-3.5 pl-4 pr-14 text-base outline-none transition focus:border-[#7a1f35]" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? L("পাসওয়ার্ড লুকান", "Hide password") : L("পাসওয়ার্ড দেখুন", "Show password")}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-ink/5">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                  {show && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </div>
          </>
        )}

        {state === "error" && <p className="text-sm text-red-600">{msg}</p>}
        <button disabled={state === "sending"} data-sending={state === "sending"} aria-live="polite" className="send-btn maroon !mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-semibold text-paper">
          {state === "sending" ? <span className="flex items-center">{busy}<span className="send-dots ml-1" aria-hidden><span /><span /><span /></span></span> : cta}
        </button>
      </form>

      <div className="space-y-2 pt-1 text-center text-sm">
        {mode === "login" && <>
          <p className="text-ink-soft">{L("নতুন এখানে? ", "New here? ")}<button type="button" onClick={() => switchTo("signup")} className="font-semibold text-[#7a1f35]">{L("অ্যাকাউন্ট খুলুন →", "Sign up →")}</button></p>
          <button type="button" onClick={() => switchTo("link")} className="text-ink-soft underline underline-offset-4">{L("পাসওয়ার্ড ছাড়া, ইমেইলে লিংক নিয়ে ঢুকুন", "No password? Get a login link by email")}</button>
        </>}
        {mode === "signup" && <p className="text-ink-soft">{L("আগেই অ্যাকাউন্ট আছে? ", "Already have an account? ")}<button type="button" onClick={() => switchTo("login")} className="font-semibold text-[#7a1f35]">{L("লগইন →", "Log in →")}</button></p>}
        {(mode === "forgot" || mode === "link") && <button type="button" onClick={() => switchTo("login")} className="font-semibold text-[#7a1f35]">{L("← পাসওয়ার্ড দিয়ে লগইনে ফিরুন", "← Back to log in with password")}</button>}
      </div>
    </div>
  );
}

function friendlyError(m: string, bn: boolean) {
  const s = m.toLowerCase();
  const L = (b: string, e: string) => (bn ? b : e);
  if (s.includes("invalid login credentials")) return L("ইমেইল বা পাসওয়ার্ড মিলছে না। আগে Google বা লিংক দিয়ে ঢুকে থাকলে \"ভুলে গেছেন?\" চেপে পাসওয়ার্ড ঠিক করে নিন।", "Email or password doesn't match. If you used Google or a link before, tap \"Forgot it?\" to set a password.");
  if (s.includes("already registered") || s.includes("already been registered")) return L("এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন, বা \"ভুলে গেছেন?\" চাপুন।", "This email already has an account. Log in, or tap \"Forgot it?\".");
  if (s.includes("email not confirmed")) return L("ইমেইলটা এখনো নিশ্চিত হয়নি। ইমেইলে আসা লিংকে চাপুন।", "Your email isn't confirmed yet. Tap the link we emailed you.");
  if (s.includes("password") && (s.includes("short") || s.includes("at least") || s.includes("weak"))) return L("পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে।", "Password must be at least 8 characters.");
  if (s.includes("rate") || s.includes("seconds") || s.includes("too many")) return L("অল্প সময়ে অনেকবার চেষ্টা হয়ে গেছে। এক মিনিট জিরিয়ে নিয়ে আবার চেষ্টা করুন।", "That was a lot of tries in a short time. Please wait a minute and try again.");
  if (s === "timeout" || s.includes("fetch") || s.includes("network")) return L("সার্ভারে পৌঁছানো যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।", "Couldn't reach the server. Check your connection and try again.");
  if (s.includes("invalid") && s.includes("email")) return L("ইমেইল ঠিকানাটা একবার দেখে নিন, কোথাও একটু ভুল আছে মনে হচ্ছে।", "That email address doesn't look quite right. Could you check it?");
  return L(`দুঃখিত, কাজটা হলো না (${m})। আরেকবার চেষ্টা করে দেখুন।`, `Sorry, that didn't work (${m}). Please try once more.`);
}
