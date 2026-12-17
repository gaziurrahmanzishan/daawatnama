"use client";

import { useEffect, useRef, useState } from "react";

/** Select-all box plus the actions for the ticked designs. Works on the rows' data-sel checkboxes in the same form. */
export default function BulkBar({ total, tiers }: { total: number; tiers: { id: string; name: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [size, setSize] = useState(0);
  const boxes = () => Array.from(ref.current?.closest("form")?.querySelectorAll<HTMLInputElement>("input[data-sel]") ?? []);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const update = () => { const b = boxes(); setSize(b.length); setCount(b.filter((x) => x.checked).length); };
    update();
    form.addEventListener("change", update);
    return () => form.removeEventListener("change", update);
  }, []);

  const all = count > 0 && count === size;
  const toggleAll = () => {
    const next = !all;
    boxes().forEach((b) => (b.checked = next));
    setCount(next ? size : 0);
  };

  const act = "rounded-full px-3.5 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";
  const off = count === 0;

  return (
    <div ref={ref} className="sticky top-[104px] z-20 lg:top-[66px]">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white/95 p-2.5 shadow-lg backdrop-blur">
        <label className="flex cursor-pointer items-center gap-2 rounded-full bg-paper-2 px-3.5 py-1.5 text-sm">
          <input type="checkbox" checked={all} ref={(el) => { if (el) el.indeterminate = count > 0 && !all; }} onChange={toggleAll} className="h-4 w-4 accent-sindoor" />
          সব সিলেক্ট
        </label>
        <span className="px-1 text-sm text-ink-soft">{count ? `${count}টা বাছা হয়েছে` : `মোট ${total}টা ডিজাইন`}</span>
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-paper-2 py-0.5 pl-1 pr-0.5">
            <select name="bulk_tier" className="bg-transparent py-1 pl-2 text-sm outline-none">
              {tiers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button name="bulk" value="tier" disabled={off} className={`${act} bg-ink text-paper`}>প্যাকেজে সরান</button>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-paper-2 py-0.5 pl-3 pr-0.5">
            <span className="text-sm text-ink-soft">নিজস্ব দাম ৳</span>
            <input name="bulk_price" type="number" min={0} max={1000000} placeholder="১৫৯০" className="w-20 bg-transparent py-1 text-sm outline-none" />
            <button name="bulk" value="price" disabled={off} className={`${act} bg-ink text-paper`}>বসান</button>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-paper-2 py-0.5 pl-3 pr-0.5">
            <span className="text-sm text-ink-soft">অফার</span>
            <input name="bulk_pct" type="number" min={1} max={90} placeholder="২০" className="w-12 bg-transparent py-1 text-sm outline-none" />
            <span className="text-sm text-ink-soft">% ছাড়</span>
            <button name="bulk" value="offer" disabled={off} className={`${act} bg-turmeric text-ink`}>দিন</button>
          </span>
          <button name="bulk" value="own_price_off" disabled={off} className={`${act} bg-paper-2 hover:bg-paper`}>প্যাকেজের দামে ফেরান</button>
          <button name="bulk" value="no_offer" disabled={off} className={`${act} bg-paper-2 hover:bg-paper`}>অফার তুলুন</button>
          <button name="bulk" value="hide" disabled={off} className={`${act} bg-paper-2 hover:bg-paper`}>লুকান</button>
          <button name="bulk" value="show" disabled={off} className={`${act} bg-paper-2 hover:bg-paper`}>দেখান</button>
          <button name="bulk" value="delete" disabled={off} className={`${act} bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100`}>ডিলিট</button>
          <button name="bulk" value="restore" disabled={off} className={`${act} bg-leaf-50 text-leaf ring-1 ring-leaf-100`}>ফিরিয়ে আনুন</button>
        </div>
      </div>
    </div>
  );
}
