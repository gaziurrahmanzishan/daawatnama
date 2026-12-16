"use client";

import { useState } from "react";

/**
 * One obvious place to share a live invitation: copy, the phone's own share sheet, WhatsApp, Messenger and Facebook.
 * `compact` is the small row used on dashboard cards.
 */
export default function ShareBox({ path, title, bn, compact = false }: { path: string; title: string; bn: boolean; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const L = (b: string, e: string) => (bn ? b : e);
  const link = () => `${window.location.origin}${path}`;
  const text = () => L(`আসসালামু আলাইকুম! ${title}-এর দাওয়াতপত্র পাঠালাম, খুলে দেখবেন আর আসছেন কিনা জানাবেন:\n${link()}`, `You're invited to ${title}! Open the invitation and let us know if you can come:\n${link()}`);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
    } catch {
      const el = document.createElement("textarea");
      el.value = link();
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: text() });
        return;
      } catch {
        return; // closed the share sheet
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, "_blank");
  }

  const wa = () => window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, "_blank");
  const fb = () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link())}`, "_blank");
  const messenger = () => { window.location.href = `fb-messenger://share?link=${encodeURIComponent(link())}`; };

  if (compact)
    return (
      <div className="flex gap-2">
        <button type="button" onClick={share} className="btn btn-primary flex-1 px-3 py-2 text-sm text-paper">↗ {L("শেয়ার করুন", "Share")}</button>
        <button type="button" onClick={copy} className="btn btn-ghost px-3 py-2 text-sm">{copied ? L("✓ কপি হয়েছে", "✓ Copied") : L("লিংক কপি", "Copy link")}</button>
      </div>
    );

  return (
    <div className="rounded-3xl border border-sindoor/20 bg-gradient-to-br from-sindoor-50 via-white to-turmeric-50 p-5">
      <p className="font-semibold">{L("আপনার দাওয়াতের লিংক", "Your invitation link")}</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-xl bg-white px-3 py-2.5 text-sm ring-1 ring-ink/10">{(process.env.NEXT_PUBLIC_SITE_URL || "https://daawatnama.vercel.app").replace(/^https?:\/\//, "") + path}</code>
        <button type="button" onClick={copy} className="btn btn-dark shrink-0 px-4 py-2.5 text-sm text-paper">{copied ? L("✓ কপি হয়েছে", "✓ Copied") : L("কপি", "Copy")}</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <button type="button" onClick={share} className="btn btn-primary py-2.5 text-paper">↗ {L("শেয়ার করুন", "Share")}</button>
        <button type="button" onClick={wa} className="rounded-full bg-[#25D366] py-2.5 font-semibold text-white">WhatsApp</button>
        <button type="button" onClick={messenger} className="rounded-full bg-[#0084ff] py-2.5 font-semibold text-white">Messenger</button>
        <button type="button" onClick={fb} className="rounded-full bg-[#1877F2] py-2.5 font-semibold text-white">Facebook</button>
      </div>
      <p className="mt-3 text-xs text-ink-soft">{L("এই লিংক সবার জন্য একই। প্রত্যেক অতিথির নামে আলাদা লিংক (\"প্রিয় রহিম চাচা\") পাঠাতে \"অতিথি ও লিংক\" ট্যাবে যান।", "This link is the same for everyone. For a personal link in each guest's name, use the \"Guests & links\" tab.")}</p>
    </div>
  );
}
