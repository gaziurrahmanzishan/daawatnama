"use client";

import { useRef, useState } from "react";
import type { Design } from "@/designs/registry";
import { formatShortDate, num, t, UI } from "@/lib/i18n";
import type { EventItem, Lang } from "@/lib/types";

export type ExistingRsvp = { event_id: string; attending: boolean; headcount: number };

type Props = {
  invitationId: string;
  events: EventItem[];
  lang: Lang;
  design: Design;
  guestCode?: string;
  guestName?: string;
  maxHeadcount: number;
  existing: ExistingRsvp[];
  disabled?: boolean;
  /** When set, the guest picks which host's side they belong to. */
  sides?: { a: string; b: string };
};

export default function RsvpForm({ invitationId, events, lang, design, guestCode, guestName, maxHeadcount, existing, disabled, sides }: Props) {
  const c = design.colors;
  const [name, setName] = useState(guestName ?? "");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [side, setSide] = useState<"a" | "b" | null>(null);
  const [answers, setAnswers] = useState<Record<string, { attending: boolean | null; headcount: number }>>(() =>
    Object.fromEntries(events.map((e) => {
      const ex = existing.find((r) => r.event_id === e.id);
      return [e.id, { attending: ex ? ex.attending : null, headcount: ex ? Math.max(1, ex.headcount) : 1 }];
    })),
  );
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(existing.length ? "done" : "idle");

  const [missing, setMissing] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const bn = lang === "bn";

  /** What the guest still has to fill in, in plain words, or "" when the form is complete. */
  function whatsMissing() {
    if (!name.trim()) return bn ? "উপরে আপনার নাম লিখুন।" : "Please write your name at the top.";
    if (sides && !side) return bn ? "আপনি কোন পক্ষের অতিথি, সেটা বেছে নিন।" : "Please choose whose side you're from.";
    const open = events.find((e) => answers[e.id]?.attending === null);
    if (open) return bn ? `"${t(open.title, lang)}"-এ আসছেন কি না বেছে নিন।` : `Please tell us if you're coming to "${t(open.title, lang)}".`;
    return "";
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const m = whatsMissing();
    if (m) {
      setMissing(m);
      if (!name.trim()) { nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); nameRef.current?.focus({ preventScroll: true }); }
      return;
    }
    setMissing("");
    if (disabled) { setState("done"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          invitationId, guestCode, name, phone, note, side: sides ? side : null,
          answers: events.map((e) => ({ eventId: e.id, attending: !!answers[e.id].attending, headcount: answers[e.id].headcount })),
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  const field = "w-full rounded-xl border bg-transparent px-4 py-3 outline-none focus:ring-2";
  const fieldStyle = { borderColor: c.line, color: c.ink, "--tw-ring-color": c.accent } as React.CSSProperties;

  if (state === "done") {
    return (
      <div className="mt-6 rounded-3xl border p-6 text-center" style={{ borderColor: c.line, background: c.surface }}>
        <p className="text-lg">{t(UI.thanks, lang)}</p>
        <ul className="mt-3 text-sm" style={{ color: c.muted }}>
          {events.map((e) => answers[e.id]?.attending !== null && (
            <li key={e.id}>
              {t(e.title, lang)}: {answers[e.id].attending ? `${t(UI.attending, lang)} (${num(answers[e.id].headcount, lang)})` : t(UI.notAttending, lang)}
            </li>
          ))}
        </ul>
        <button onClick={() => setState("idle")} className="mt-4 text-sm underline" style={{ color: c.accent }}>{t(UI.update, lang)}</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border p-6" style={{ borderColor: c.line, background: c.surface }}>
      <input ref={nameRef} className={field} style={{ ...fieldStyle, borderColor: missing && !name.trim() ? "#c0392b" : c.line }} placeholder={t(UI.yourName, lang)} value={name} onChange={(e) => { setName(e.target.value); setMissing(""); }} maxLength={120} />
      {!guestCode && (
        <input className={field} style={fieldStyle} placeholder={t(UI.phone, lang)} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={30} />
      )}
      {sides && (
        <div>
          <p className="mb-2 text-sm" style={{ color: c.muted }}>{t(UI.whichSide, lang)}</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {(["a", "b"] as const).map((k) => (
              <button type="button" key={k} onClick={() => { setSide(k); setMissing(""); }} className="rounded-xl border px-3 py-2 transition"
                style={{ borderColor: side === k ? c.accent : c.line, background: side === k ? c.accent : "transparent", color: side === k ? (design.dark ? c.bg : "#fff") : c.ink }}>
                {lang === "bn" ? `${sides[k]}-এর পক্ষ` : `${sides[k]}${t(UI.sideOf, lang)}`}
              </button>
            ))}
          </div>
        </div>
      )}
      {events.map((e) => {
        const a = answers[e.id];
        return (
          <div key={e.id} className="rounded-2xl border p-4" style={{ borderColor: c.line }}>
            <p style={{ fontFamily: "var(--f-heading)" }}>{t(e.title, lang)} <span className="text-sm" style={{ color: c.muted }}>· {formatShortDate(e.date, lang)}</span></p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {[true, false].map((v) => (
                <button type="button" key={String(v)}
                  onClick={() => { setAnswers({ ...answers, [e.id]: { ...a, attending: v } }); setMissing(""); }}
                  className="rounded-xl border px-3 py-2 transition"
                  style={{ borderColor: a.attending === v ? c.accent : c.line, background: a.attending === v ? c.accent : "transparent", color: a.attending === v ? (design.dark ? c.bg : "#fff") : c.ink }}>
                  {t(v ? UI.attending : UI.notAttending, lang)}
                </button>
              ))}
            </div>
            {a.attending && maxHeadcount > 1 && (
              <div className="mt-3 flex items-center justify-between text-sm">
                <span style={{ color: c.muted }}>{t(UI.headcount, lang)}</span>
                <div className="flex items-center gap-3">
                  <button type="button" className="h-8 w-8 rounded-full border" style={{ borderColor: c.line }} onClick={() => setAnswers({ ...answers, [e.id]: { ...a, headcount: Math.max(1, a.headcount - 1) } })}>−</button>
                  <span className="w-6 text-center tabular-nums">{num(a.headcount, lang)}</span>
                  <button type="button" className="h-8 w-8 rounded-full border" style={{ borderColor: c.line }} onClick={() => setAnswers({ ...answers, [e.id]: { ...a, headcount: Math.min(maxHeadcount, a.headcount + 1) } })}>+</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
      <textarea className={field} style={fieldStyle} rows={2} placeholder={t(UI.note, lang)} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
      {missing && <p role="alert" className="rounded-xl px-4 py-2.5 text-sm" style={{ background: "#c0392b14", color: "#a5281b" }}>{missing}</p>}
      {state === "error" && <p className="text-sm text-red-600">{t(UI.error, lang)}</p>}
      <button disabled={state === "sending"} className={design.skin?.button ? `fabric-btn ${design.skin.button}`+" w-full  py-3 transition disabled:opacity-40" : "w-full rounded-full py-3 transition disabled:opacity-40"} style={{ background: c.accent, color: design.dark ? c.bg : "#fff" }}>
        {state === "sending" ? t(UI.sending, lang) : t(UI.send, lang)}
      </button>
    </form>
  );
}
