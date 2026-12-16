"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Design } from "@/designs/registry";
import { t, UI } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type W = { id: string; name: string; message: string; created_at: string };

const DEMO: W[] = [
  { id: "1", name: "Nabila", message: "দুজনের জন্য অনেক অনেক ভালোবাসা আর দোয়া! 💛", created_at: "" },
  { id: "2", name: "Tanvir Bhai", message: "Wishing you a lifetime of laughter together.", created_at: "" },
  { id: "3", name: "রুমানা খালা", message: "আল্লাহ তোমাদের জীবন সুখ, ধৈর্য আর বরকতে ভরিয়ে দিন।", created_at: "" },
];

export default function Wishes({ invitationId, lang, design, guestCode, guestName, disabled }: { invitationId: string; lang: Lang; design: Design; guestCode?: string; guestName?: string; disabled?: boolean }) {
  const c = design.colors;
  const [list, setList] = useState<W[]>(disabled ? DEMO : []);
  const [name, setName] = useState(guestName ?? "");
  const [msg, setMsg] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "pending" | "posted" | "error">("idle");

  useEffect(() => {
    if (disabled) return;
    fetch(`/api/wish?invitationId=${invitationId}`).then((r) => r.json()).then((d) => setList(d.wishes ?? [])).catch(() => {});
  }, [invitationId, disabled]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled) {
      setList([{ id: String(Date.now()), name, message: msg, created_at: "" }, ...list]);
      setMsg(""); setState("posted"); return;
    }
    setState("sending");
    const res = await fetch("/api/wish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ invitationId, name, message: msg, guestCode }) });
    if (!res.ok) return setState("error");
    const d = await res.json();
    if (d.approved) setList([{ id: String(Date.now()), name, message: msg, created_at: new Date().toISOString() }, ...list]);
    setMsg("");
    setState(d.approved ? "posted" : "pending");
  }

  const field = "w-full rounded-xl border bg-transparent px-4 py-3 outline-none";
  return (
    <div className="mt-6">
      <form onSubmit={submit} className="space-y-3 rounded-3xl border p-6" style={{ borderColor: c.line, background: c.surface }}>
        <p className="text-sm" style={{ color: c.muted }}>{t(UI.leaveWish, lang)}</p>
        <input className={field} style={{ borderColor: c.line }} placeholder={t(UI.yourName, lang)} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
        <textarea className={field} style={{ borderColor: c.line }} rows={3} placeholder={t(UI.wishPlaceholder, lang)} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={600} required />
        {state === "pending" && <p className="text-sm" style={{ color: c.accent }}>{t(UI.wishPending, lang)}</p>}
        {state === "posted" && <p className="text-sm" style={{ color: c.accent }}>{t(UI.wishPosted, lang)}</p>}
        {state === "error" && <p className="text-sm text-red-600">{t(UI.error, lang)}</p>}
        <button disabled={state === "sending"} className={design.skin?.button ? `fabric-btn ${design.skin.button}`+" w-full  py-3 disabled:opacity-40" : "w-full rounded-full py-3 disabled:opacity-40"} style={{ background: c.accent, color: design.dark ? c.bg : "#fff" }}>
          {state === "sending" ? t(UI.sending, lang) : t(UI.send, lang)}
        </button>
      </form>
      {list.length > 0 && (
        <>
          <div className="wish-track -mx-5 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 pt-4">
            {list.map((w, i) => (
              <motion.figure
                key={w.id}
                className="relative w-[78%] shrink-0 snap-center rounded-3xl border p-6 pt-8"
                style={{ borderColor: c.line, background: c.surface, rotate: i % 2 ? 1.2 : -1.2 }}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: Math.min(i, 4) * 0.08 }}
              >
                <span className="absolute left-5 top-1 text-5xl leading-none" style={{ color: c.accent, fontFamily: "Georgia, serif" }} aria-hidden>“</span>
                <blockquote className="leading-relaxed">{w.message}</blockquote>
                <figcaption className="mt-3 text-sm" style={{ color: c.accent }}>— {w.name}</figcaption>
              </motion.figure>
            ))}
          </div>
          {list.length > 1 && <p className="mt-1 text-center text-xs" style={{ color: c.muted }}>{t(UI.swipeMore, lang)} →</p>}
        </>
      )}
    </div>
  );
}
