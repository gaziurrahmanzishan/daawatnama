"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";

/** One package's designs in a sideways row: swipe on phones, arrow buttons on bigger screens. */
export default function TierCarousel({ children, bn }: { children: React.ReactNode; bn: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = row.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el?.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * Math.max(1, Math.floor(el.clientWidth / step)), behavior: "smooth" });
  };

  const arrow = "absolute top-[38%] z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl text-ink shadow-lg ring-1 ring-ink/10 transition hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-0 sm:flex";
  return (
    <div className="relative mt-8">
      <button type="button" onClick={() => move(-1)} disabled={edge.start} className={`${arrow} -left-3 lg:-left-6`} aria-label={bn ? "আগের ডিজাইন" : "Previous designs"}>‹</button>
      <div ref={row} className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto scroll-smooth px-5 pb-2">
        {Children.map(children, (c) => (
          <div className="w-[68%] shrink-0 snap-start sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">{c}</div>
        ))}
      </div>
      <button type="button" onClick={() => move(1)} disabled={edge.end} className={`${arrow} -right-3 lg:-right-6`} aria-label={bn ? "পরের ডিজাইন" : "Next designs"}>›</button>
    </div>
  );
}
