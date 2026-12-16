"use client";

import { motion } from "motion/react";
import { Divider } from "@/designs/ornaments";
import type { Design } from "@/designs/registry";
import type { Lang } from "@/lib/types";
import { btn, btnStyle } from "./DateReveal";

type Props = { design: Design; lang: Lang; radius: string; slug?: string };

/**
 * Closing note on every invitation: tells guests where the card was made and
 * sends them to the Daawatnama home page to make their own. It takes the
 * theme's colours, ornament and button skin, so it sits inside each design.
 */
export default function MadeWith({ design, lang, radius, slug }: Props) {
  const c = design.colors;
  const bn = lang === "bn";
  const href = `/?ref=invite${slug ? `&from=${encodeURIComponent(slug)}` : ""}`;
  return (
    <motion.aside
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative mt-10 px-6 py-8 text-center"
      style={{ background: `color-mix(in srgb, ${c.surface} 88%, transparent)`, border: `1px solid ${c.line}`, borderRadius: radius, boxShadow: `0 18px 40px -32px ${c.ink}99` }}
    >
      <a href={href} target="_blank" rel="noopener" aria-label={bn ? "দাওয়াতনামা হোমপেজ" : "Daawatnama home page"}
        className="mx-auto flex w-fit items-center gap-2.5 opacity-90 transition-opacity hover:opacity-100">
        <img src="/icon.svg" alt="" aria-hidden className="h-8 w-8" style={{ filter: "drop-shadow(0 3px 5px rgba(0,0,0,.18))" }} />
        <span className="text-left leading-tight">
          <span className="block text-[15px]" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{bn ? "দাওয়াতনামা" : "Daawatnama"}</span>
          <span className="block text-[10px] uppercase tracking-[0.28em]" style={{ color: c.muted }}>{bn ? "ডিজিটাল দাওয়াত কার্ড" : "Digital invitations"}</span>
        </span>
      </a>
      <Divider design={design} className="mt-5" />
      <p className="mx-auto mt-4 max-w-[19rem] text-sm leading-relaxed" style={{ color: c.ink }}>
        {bn ? "এই দাওয়াত কার্ডটি দাওয়াতনামায় বানানো। আপনার বিয়ে বা অনুষ্ঠানের জন্যও এমন একটি বানাতে চান?" : "This invitation was made on Daawatnama. Want one like it for your own wedding or celebration?"}
      </p>
      <a href={href} target="_blank" rel="noopener" className={`mt-5 ${btn(design, false)}`} style={{ ...btnStyle(design, false), fontSize: "0.9rem" }}>
        {bn ? "নিজের দাওয়াতনামা বানান" : "Make your own invitation"}
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </a>
      <p className="mt-3 text-[11px]" style={{ color: c.muted }}>{bn ? "কয়েক মিনিটেই, মোবাইল থেকেই" : "Ready in minutes, right from your phone"}</p>
    </motion.aside>
  );
}
