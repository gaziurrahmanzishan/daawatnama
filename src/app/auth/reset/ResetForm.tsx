"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function ResetForm({ bn }: { bn: boolean }) {
  const L = (b: string, e: string) => (bn ? b : e);
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) {
      setErr(error.message.toLowerCase().includes("session") ? L("লিংকের মেয়াদ শেষ। লগইন পেজ থেকে আবার \"ভুলে গেছেন?\" চাপুন।", "This link has expired. Tap \"Forgot it?\" on the login page again.") : error.message);
      return;
    }
    router.replace("/dashboard"); router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-3">
      <input type="password" required minLength={8} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={L("অন্তত ৮ অক্ষর", "At least 8 characters")}
        className="w-full rounded-2xl border-2 border-[#e3d3c3] px-4 py-3.5 text-base outline-none focus:border-[#7a1f35]" />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={busy} className="send-btn maroon flex w-full items-center justify-center rounded-full py-4 text-base font-semibold text-paper">{busy ? "…" : L("পাসওয়ার্ড সেভ করুন", "Save password")}</button>
    </form>
  );
}
