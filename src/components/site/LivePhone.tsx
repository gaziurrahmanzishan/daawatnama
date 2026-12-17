"use client";

import { useEffect, useRef, useState } from "react";

/** The phone screen the invitation is laid out for; it is then scaled down to fit the frame. */
const SCREEN_W = 390;
const SCREEN_H = 844;

/** Phones that come into view start one after another, never all at once. */
const GAP_MS = 1800;
let nextSlot = 0;
function takeSlot() {
  const now = Date.now();
  nextSlot = Math.max(now + 400, nextSlot + GAP_MS);
  return nextSlot - now;
}

/**
 * A phone that plays a design by itself (/demo-<id>?live=1): it opens, glides down and starts again.
 * The page inside is only loaded while the phone is on screen, so a page full of them stays light.
 */
export default function LivePhone({ design, poster, posterFilter, bg, size = "sm", className = "", label }: {
  design: string;
  poster?: string;
  posterFilter?: string;
  bg?: string;
  size?: "sm" | "lg";
  className?: string;
  label?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [run, setRun] = useState(0); // bump to play it again from the start

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / SCREEN_W));
    ro.observe(el);
    // Start once it is really on screen (waiting its turn behind the others); stop when it leaves.
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => setNear(true), takeSlot());
      else { setNear(false); setReady(false); }
    }, { threshold: 0.45 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); clearTimeout(timer); };
  }, []);

  const lg = size === "lg";
  return (
    <div className={`relative aspect-[390/844] w-full ${lg ? "rounded-[46px] p-[11px]" : "rounded-[26px] p-[6px]"} bg-[#141210] shadow-[0_24px_50px_-18px_rgba(40,20,10,.55)] ring-1 ring-black/40 ${className}`}>
      {/* side buttons */}
      <span className={`absolute -left-[3px] top-[18%] h-[8%] w-[3px] rounded-l bg-[#2a2622]`} />
      <span className={`absolute -right-[3px] top-[24%] h-[12%] w-[3px] rounded-r bg-[#2a2622]`} />
      <div ref={box} onMouseEnter={() => { if (near) { setReady(false); setRun((r) => r + 1); } }} className={`relative h-full w-full overflow-hidden ${lg ? "rounded-[36px]" : "rounded-[20px]"}`} style={{ background: bg ?? "#f4ede2" }}>
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" aria-hidden loading="lazy" style={{ filter: posterFilter }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`} />
        )}
        {near && scale > 0 && (
          <iframe
            key={run}
            src={`/demo-${design}?live=1`}
            title={label ?? "Live invitation"}
            tabIndex={-1}
            loading="lazy"
            onLoad={() => setTimeout(() => setReady(true), 400)}
            className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
            style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}
          />
        )}
        <span className={`absolute left-1/2 top-[1.4%] z-10 h-[2.6%] w-[30%] -translate-x-1/2 rounded-full bg-[#141210]`} />
        {!ready && (
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-2.5 py-1 text-[10px] text-white backdrop-blur">
            <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-red-400 align-middle" />live
          </span>
        )}
      </div>
    </div>
  );
}
