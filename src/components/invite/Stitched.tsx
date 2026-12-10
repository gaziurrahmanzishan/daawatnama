"use client";

import { useLayoutEffect, useRef, useState, useId } from "react";

/**
 * Text that looks embroidered on cloth: satin-stitch thread fill, a running stitch in gold
 * around each letter and a soft raised shadow. Rendered as SVG so it scales to fit its box.
 */
export default function Stitched({ text, variant = "satin", size = 56, thread = "#9e1b2c", outline = "#c9a043", font = "var(--f-script)", className = "", maxWidth }: {
  text: string; variant?: "satin" | "running"; size?: number; thread?: string; outline?: string; font?: string; className?: string; maxWidth?: number;
}) {
  const ref = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const uid = useId().replace(/:/g, "");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => { const b = el.getBBox(); if (b.width) setBox({ x: b.x - 6, y: b.y - 6, w: b.width + 12, h: b.height + 12 }); };
    measure();
    document.fonts?.ready.then(measure);
  }, [text, size, font]);

  const vb = box ? `${box.x} ${box.y} ${box.w} ${box.h}` : `0 ${-size} ${size * text.length * 0.6} ${size * 1.4}`;
  return (
    <svg viewBox={vb} className={`mx-auto block max-w-full overflow-visible ${className}`} role="img" aria-label={text}
      style={{ width: box ? Math.min(box.w, maxWidth ?? box.w) : "100%", height: "auto" }}>
      <defs>
        {/* satin stitch: fine diagonal threads with a sheen */}
        <pattern id={`sat${uid}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <rect width="3" height="3" fill={thread} />
          <rect width="3" height="1" fill="#fff" opacity=".22" />
          <rect y="2" width="3" height=".6" fill="#000" opacity=".22" />
        </pattern>
        <linearGradient id={`sh${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
        <filter id={`raise${uid}`} x="-10%" y="-20%" width="120%" height="140%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.8" floodColor="#3a0a10" floodOpacity=".45" />
        </filter>
      </defs>
      {variant === "running" ? (
        // Kantha: the letter is outlined in a running stitch of the main thread, with a second
        // thread of the accent colour running just inside it, on bare cloth.
        <g fontFamily={font} fontSize={size} textAnchor="start" filter={`url(#raise${uid})`}>
          <text ref={ref} x="0" y="0" fill={thread} stroke={thread} strokeWidth={Math.max(0.8, size / 40)} strokeLinejoin="round">{text}</text>
          <text x="0" y="0" fill="none" stroke="#fff8ec" strokeOpacity=".9" strokeWidth={Math.max(0.6, size / 70)} strokeDasharray={`${size / 18} ${size / 22}`} strokeLinecap="round">{text}</text>
          <text x="0" y="0" fill="none" stroke={outline} strokeWidth={Math.max(0.6, size / 80)} strokeDasharray={`${size / 22} ${size / 14}`} strokeLinecap="round" transform={`translate(${size / 45} ${size / 45})`} opacity=".8">{text}</text>
        </g>
      ) : (
        <g fontFamily={font} fontSize={size} textAnchor="start">
          <text ref={ref} x="0" y="0" fill={`url(#sat${uid})`} filter={`url(#raise${uid})`}>{text}</text>
          <text x="0" y="0" fill={`url(#sh${uid})`}>{text}</text>
          <text x="0" y="0" fill="none" stroke={outline} strokeWidth={Math.max(0.8, size / 55)} strokeDasharray={`${size / 16} ${size / 26}`} strokeLinecap="round">{text}</text>
        </g>
      )}
    </svg>
  );
}
