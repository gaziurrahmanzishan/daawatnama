"use client";

import { useEffect, useRef } from "react";

/**
 * When the guest stops touching the page for a few seconds, the invitation glides down on its own,
 * slowly and smoothly. Any touch, wheel, key or click hands control straight back to the guest.
 */
export function useAutoScroll(on: boolean, { idleMs = 4000, speed = 38, onEnd, ignoreReducedMotion }: { idleMs?: number; speed?: number; onEnd?: () => void; ignoreReducedMotion?: boolean } = {}) {
  const endRef = useRef(onEnd);
  useEffect(() => { endRef.current = onEnd; }, [onEnd]);
  useEffect(() => {
    if (!on || typeof window === "undefined") return;
    if (!ignoreReducedMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, timer = 0, last = 0, carry = 0, running = false;

    const step = (t: number) => {
      if (!running) return;
      const dt = last ? Math.min(t - last, 64) : 16;
      last = t;
      carry += (speed * dt) / 1000;
      const px = Math.floor(carry);
      if (px >= 1) {
        carry -= px;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (window.scrollY >= max - 1) { running = false; endRef.current?.(); return; }
        window.scrollBy(0, px);
      }
      raf = requestAnimationFrame(step);
    };
    const start = () => {
      // Never pull the page away while the guest is filling in a form.
      const a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { timer = window.setTimeout(start, idleMs); return; }
      running = true; last = 0; raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false; cancelAnimationFrame(raf); clearTimeout(timer);
      timer = window.setTimeout(start, idleMs);
    };

    const evs = ["touchstart", "touchmove", "wheel", "keydown", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    timer = window.setTimeout(start, idleMs);
    return () => {
      running = false; cancelAnimationFrame(raf); clearTimeout(timer);
      evs.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [on, idleMs, speed, ignoreReducedMotion]);
}
