"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/types";
import { inputCls, Label } from "./fields";

type R = { name: string; address: string; lat: number; lng: number };

export default function VenueSearch({ lang, onPick }: { lang: Lang; onPick: (r: R) => void }) {
  const bn = lang === "bn";
  const [q, setQ] = useState("");
  const [results, setResults] = useState<R[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (q.trim().length < 3) { setResults([]); return; }
    const h = setTimeout(() => {
      fetch(`/api/venue?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((j) => { setResults(j.results ?? []); setOpen(true); }).catch(() => {});
    }, 400);
    return () => clearTimeout(h);
  }, [q]);
  return (
    <div className="relative">
      <Label hint="OpenStreetMap">{bn ? "ভেন্যু খুঁজুন (পথনির্দেশ বাটনের জন্য)" : "Search venue (for the directions button)"}</Label>
      <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder={bn ? "যেমন: Bashundhara Convention" : "e.g. Bashundhara Convention"} onFocus={() => setOpen(true)} />
      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-ink/10 bg-white shadow-lg">
          {results.map((r, i) => (
            <li key={i}>
              <button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-paper" onClick={() => { onPick(r); setOpen(false); setQ(""); }}>
                <span className="block font-medium">{r.name}</span>
                <span className="block text-xs text-ink-soft">{r.address}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
