"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import type { BiText } from "@/lib/types";

export const inputCls = "w-full rounded-2xl border-2 border-[#e6d9cb] bg-white px-4 py-3 text-[15px] outline-none transition focus:border-[#7a1f35]";

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-sm font-medium">{children}</span>
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </div>
  );
}

/** A pair of inputs: Bangla and English. Each has a mic so people can speak instead of type. */
export function BiField({ label, value, onChange, multiline, placeholder, hint }: { label: string; value: BiText; onChange: (v: BiText) => void; multiline?: boolean; placeholder?: BiText; hint?: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["bn", "en"] as const).map((k) => (
          <div key={k} data-lang={k}>
            <VoiceInput lang={k} multiline={multiline} value={value?.[k] ?? ""} placeholder={placeholder?.[k]}
              onChange={(text) => onChange({ ...value, [k]: text })} />
          </div>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

/* ── Voice typing (Web Speech API: Chrome on Android/desktop, Edge, Safari 14.5+) ── */
type SR = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
function getSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** A text box with a language tag and a mic. Tap the mic and speak: Bangla fields listen in Bangla, English fields in English. */
export function VoiceInput({ lang, value, onChange, multiline, placeholder, className = "" }: { lang: "bn" | "en"; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string; className?: string }) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [err, setErr] = useState("");
  const [supported, setSupported] = useState(false);
  const rec = useRef<SR | null>(null);
  const base = useRef("");
  useEffect(() => { setSupported(!!getSR()); return () => rec.current?.abort(); }, []);

  function toggle() {
    if (listening) { rec.current?.stop(); return; }
    const C = getSR(); if (!C) return;
    const r = new C();
    r.lang = lang === "bn" ? "bn-BD" : "en-US";
    r.interimResults = true; r.continuous = !!multiline;
    base.current = value ? value.replace(/\s*$/, " ") : "";
    r.onresult = (e) => {
      let fin = "", mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) fin += res[0].transcript; else mid += res[0].transcript;
      }
      if (fin) { base.current = `${base.current}${fin.trim()} `; onChange(base.current.trimEnd()); }
      setInterim(mid);
    };
    r.onerror = (e) => {
      setErr(e.error === "not-allowed" || e.error === "service-not-allowed"
        ? (lang === "bn" ? "মাইকের অনুমতি দিন, তারপর আবার চাপুন" : "Allow the microphone, then tap again")
        : e.error === "no-speech" ? (lang === "bn" ? "কিছু শোনা যায়নি, আবার বলুন" : "Didn't hear anything, try again") : "");
    };
    r.onend = () => { setListening(false); setInterim(""); };
    rec.current = r; setErr(""); setListening(true);
    try { r.start(); } catch { setListening(false); }
  }

  const Tag = multiline ? "textarea" : "input";
  const shown = listening && interim ? `${value}${value ? " " : ""}${interim}` : value;
  return (
    <div className={className}>
      <div className="relative">
        <Tag
          className={`${inputCls} ${multiline ? "pb-12" : ""} pr-[6.5rem] ${listening ? "!border-[#7a1f35]" : ""}`}
          rows={multiline ? 4 : undefined}
          value={shown}
          lang={lang}
          placeholder={placeholder}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
        />
        <div className={`absolute right-1.5 flex items-center gap-0.5 rounded-full p-1 ${multiline ? "bottom-2" : "top-1/2 -translate-y-1/2"} ${listening ? "bg-[#7a1f35] text-white shadow-[0_0_0_4px_rgba(122,31,53,.15)]" : "bg-[#f4ece2] text-ink"}`}>
          <span className="px-2 text-xs font-semibold">{lang === "bn" ? "বাং" : "EN"}</span>
          {supported && (
            <button type="button" onClick={toggle} aria-label={lang === "bn" ? "বাংলায় বলে লিখুন" : "Speak in English"} title={lang === "bn" ? "বাংলায় বলে লিখুন" : "Speak in English"}
              className={`flex h-8 w-8 items-center justify-center rounded-full ${listening ? "animate-pulse" : "hover:bg-white"}`}>
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
            </button>
          )}
        </div>
      </div>
      {listening && <p className="mt-1.5 text-xs font-semibold text-[#7a1f35]">{lang === "bn" ? "বাংলায় শুনছি… বলুন। শেষ হলে মাইকে আবার চাপুন" : "Listening in English… speak now. Tap the mic again to stop"}</p>}
      {err && !listening && <p className="mt-1.5 text-xs text-red-600">{err}</p>}
    </div>
  );
}

/** A card with a title, a line about it and an on/off switch, for choosing which parts the invitation has. */
export function PartToggle({ title, desc, checked, onChange, always, alwaysLabel }: { title: string; desc: string; checked?: boolean; onChange?: (v: boolean) => void; always?: boolean; alwaysLabel?: string }) {
  return (
    <label className={`flex items-start justify-between gap-4 rounded-3xl bg-white px-5 py-4 shadow-[0_10px_30px_-24px_rgba(60,30,10,.5)] ${always ? "" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block text-[17px] font-semibold leading-snug">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{desc}</span>
      </span>
      {always ? (
        <span className="shrink-0 rounded-full bg-[#efe5d8] px-3 py-1 text-xs italic text-ink-soft">{alwaysLabel}</span>
      ) : (
        <>
          <span className={`relative mt-0.5 h-8 w-14 shrink-0 rounded-full border-2 transition ${checked ? "border-[#7a1f35] bg-[#7a1f35]" : "border-[#ddd0c0] bg-[#e9dfd2]"}`}>
            <span className={`absolute top-[2px] h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-[26px]" : "left-[2px]"}`} />
          </span>
          <input type="checkbox" className="sr-only" checked={!!checked} onChange={(e) => onChange?.(e.target.checked)} />
        </>
      )}
    </label>
  );
}

/** A white card with a small coloured caps label on top, to group fields on a step. */
export function Panel({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-[0_10px_30px_-24px_rgba(60,30,10,.5)]">
      <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#7a1f35]">{label}</p>
      {desc && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3">
      <span className="text-sm">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-leaf" : "bg-ink/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** Uploads a file to Supabase storage under the user's folder and returns its public URL. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const sb = createClient();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) throw new Error("auth");
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${u.user.id}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export function UploadButton({ label, accept, folder, onUploaded, multiple, maxMb = 8 }: { label: string; accept: string; folder: string; onUploaded: (urls: string[]) => void; multiple?: boolean; maxMb?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="btn btn-ghost px-4 py-2 text-sm hover:bg-ink/5 disabled:opacity-50">
        {busy ? "…" : label}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          if (!files.length) return;
          if (files.some((f) => f.size > maxMb * 1024 * 1024)) { setErr(`Max ${maxMb} MB`); return; }
          setBusy(true); setErr("");
          try {
            const urls = await Promise.all(files.map((f) => uploadMedia(f, folder)));
            onUploaded(urls);
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Upload failed");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
