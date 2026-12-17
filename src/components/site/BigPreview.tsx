"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Item = { id: string; name: string; price: string };
const Ctx = createContext<(item: Item) => void>(() => {});

/** Holds the one "see it big" phone that every live design on the page can open. */
export function BigPreviewProvider({ bn, children }: { bn: boolean; children: React.ReactNode }) {
  const [item, setItem] = useState<Item | null>(null);
  const close = useCallback(() => setItem(null), []);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [item, close]);

  return (
    <Ctx.Provider value={setItem}>
      {children}
      {item && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#120c08]/85 p-3 backdrop-blur-md sm:p-6" onClick={close} role="dialog" aria-modal aria-label={item.name}>
          <div className="mb-3 flex w-full max-w-[min(440px,calc((100dvh-150px)*390/844+24px))] items-center justify-between gap-3 text-paper" onClick={(e) => e.stopPropagation()}>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{item.name}</p>
              <p className="text-xs opacity-70">{bn ? "ভেতরে চাপ দিয়ে খুলুন, স্ক্রল করে দেখুন" : "Tap inside to open, scroll to explore"}</p>
            </div>
            <button onClick={close} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl hover:bg-white/25" aria-label={bn ? "বন্ধ করুন" : "Close"}>×</button>
          </div>
          <div className="relative aspect-[390/844] h-[calc(100dvh-150px)] max-h-[900px] max-w-full rounded-[46px] bg-[#141210] p-[11px] shadow-2xl ring-1 ring-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-white">
              <iframe src={`/demo-${item.id}?embed=1`} title={item.name} className="h-full w-full border-0" />
              <span className="pointer-events-none absolute left-1/2 top-[1.4%] z-10 h-[2.6%] w-[30%] -translate-x-1/2 rounded-full bg-[#141210]" />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            <a href={`/start?design=${item.id}`} className="btn btn-primary px-5 py-2.5 text-sm">{bn ? `এই ডিজাইনে বানান · ${item.price}` : `Use this design · ${item.price}`}</a>
            <a href={`/demo-${item.id}`} target="_blank" className="btn bg-white/15 px-5 py-2.5 text-sm text-paper hover:bg-white/25">{bn ? "পুরো পর্দায় খুলুন ↗" : "Open full screen ↗"}</a>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Any element that opens the big phone for one design. */
export function BigPreviewButton({ item, className, children, label }: { item: Item; className?: string; children: React.ReactNode; label?: string }) {
  const open = useContext(Ctx);
  return <button type="button" onClick={() => open(item)} className={className} aria-label={label}>{children}</button>;
}
