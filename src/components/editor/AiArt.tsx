"use client";

import { useState } from "react";
import type { Lang } from "@/lib/types";
import { inputCls, Label } from "./fields";

const STYLES: { id: string; bn: string; en: string }[] = [
  { id: "watercolor", bn: "জলরং", en: "Watercolour" },
  { id: "kantha", bn: "নকশি কাঁথা", en: "Nakshi kantha" },
  { id: "alpona", bn: "আলপনা", en: "Alpona" },
  { id: "rickshaw", bn: "রিকশা আর্ট", en: "Rickshaw art" },
  { id: "gold", bn: "সোনালি রেখা", en: "Gold line art" },
  { id: "minimal", bn: "মিনিমাল", en: "Minimal" },
];

export default function AiArt({ lang, onDone }: { lang: Lang; onDone: (url: string) => void }) {
  const bn = lang === "bn";
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState("watercolor");
  const [state, setState] = useState<"idle" | "busy" | "error" | "quota">("idle");

  async function go() {
    setState("busy");
    const r = await fetch("/api/ai/image", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject, style }) });
    if (r.status === 429) return setState("quota");
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) return setState("error");
    onDone(j.url);
    setState("idle");
  }

  return (
    <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4">
      <p className="font-medium">✨ {bn ? "AI দিয়ে কভার আর্ট (Gemini)" : "AI cover art (Gemini)"}</p>
      <div className="mt-3 space-y-3">
        <div>
          <Label>{bn ? "কী আঁকবে? (ইংরেজিতে লিখলে ভালো হয়)" : "What should it paint?"}</Label>
          <textarea className={inputCls} rows={2} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Red roses and marigolds around a lantern, soft evening light" maxLength={400} />
        </div>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button key={s.id} type="button" onClick={() => setStyle(s.id)} className={`rounded-full border px-3 py-1 text-xs ${style === s.id ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white"}`}>{bn ? s.bn : s.en}</button>
          ))}
        </div>
        <button type="button" disabled={subject.trim().length < 3 || state === "busy"} onClick={go} className="rounded-full bg-ink px-4 py-2 text-sm text-paper disabled:opacity-40">
          {state === "busy" ? (bn ? "আঁকা হচ্ছে… (২০-৪০ সেকেন্ড)" : "Painting… (20-40s)") : bn ? "ছবি বানাও" : "Generate"}
        </button>
        {state === "quota" && <p className="text-xs text-red-600">{bn ? "AI ছবি এই মুহূর্তে বন্ধ আছে। নিজের ছবি আপলোড করুন।" : "AI art is unavailable right now. Please upload your own image."}</p>}
        {state === "error" && <p className="text-xs text-red-600">{bn ? "ছবি বানানো যায়নি, আবার চেষ্টা করুন।" : "Couldn't generate, try again."}</p>}
      </div>
    </div>
  );
}
