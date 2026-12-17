"use client";

import { useEffect, useRef, useState } from "react";

/** Select-all box and actions (on, off, delete) for the ticked coupons in the same form. */
export default function CouponBulk({ total }: { total: number }) {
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

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-2.5 shadow-sm">
      <label className="flex cursor-pointer items-center gap-2 rounded-full bg-paper-2 px-3.5 py-1.5 text-sm">
        <input type="checkbox" checked={all} disabled={!size} ref={(el) => { if (el) el.indeterminate = count > 0 && !all; }} onChange={toggleAll} className="h-4 w-4 accent-sindoor" />
        সব সিলেক্ট
      </label>
      <span className="px-1 text-sm text-ink-soft">{count ? `${count}টা বাছা হয়েছে` : `মোট ${total}টা কুপন`}</span>
      <span className="flex-1" />
      <button name="op" value="on" disabled={!count} className={`${act} bg-leaf-50 text-leaf ring-1 ring-leaf-100`}>চালু করুন</button>
      <button name="op" value="off" disabled={!count} className={`${act} bg-paper-2 hover:bg-paper`}>বন্ধ করুন</button>
      <button name="op" value="delete" disabled={!count} className={`${act} bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100`}>ডিলিট</button>
    </div>
  );
}
