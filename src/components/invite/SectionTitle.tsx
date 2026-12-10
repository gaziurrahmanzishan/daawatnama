"use client";

import type { Design } from "@/designs/registry";
import type { Look } from "@/designs/looks";
import { Divider } from "@/designs/ornaments";
import { num } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import Stitched from "./Stitched";

/**
 * Section heading with a clear hierarchy: a small label, the title, then a short line or ornament.
 * center: centred with the design's ornament · editorial: numbered and left-aligned · banner: title on a ribbon.
 */
export default function SectionTitle({ design, look, lang, title, label, sub, index }: {
  design: Design; look: Look; lang: Lang; title: string; label?: string; sub?: string; index?: number;
}) {
  const c = design.colors;
  const bn = lang === "bn";
  const stitch = design.skin?.heading;
  const titleEl = stitch
    ? <Stitched variant={stitch} text={title} size={bn ? 38 : 42} font="var(--f-heading)" thread={c.accent} outline={c.accent2} maxWidth={320} />
    : <span className="block text-[2rem] leading-tight" style={{ fontFamily: "var(--f-heading)", color: c.ink }}>{title}</span>;

  if (look.titles === "editorial") {
    return (
      <header className="text-left">
        <div className="flex items-baseline gap-3">
          <span className="text-sm tabular-nums" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{index !== undefined ? num(String(index).padStart(2, "0"), lang) : "—"}</span>
          <span className="h-px flex-1" style={{ background: c.line }} />
          {label && <span className="text-[10px] uppercase tracking-[0.3em]" style={{ color: c.muted }}>{label}</span>}
        </div>
        <div className="mt-3 [&_svg]:!mx-0">{titleEl}</div>
        {sub && <p className="mt-1 text-sm" style={{ color: c.muted }}>{sub}</p>}
      </header>
    );
  }

  if (look.titles === "banner") {
    return (
      <header className="text-center">
        {label && <p className="mb-2 text-[10px] uppercase tracking-[0.35em]" style={{ color: c.muted }}>{label}</p>}
        <div className="relative mx-auto inline-block px-10 py-2.5" style={{ background: stitch ? "transparent" : c.accent }}>
          {!stitch && (
            <>
              <span className="absolute -left-3 top-1/2 h-0 w-0 -translate-y-1/2" style={{ borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderRight: `12px solid ${c.accent}` }} />
              <span className="absolute -right-3 top-1/2 h-0 w-0 -translate-y-1/2" style={{ borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderLeft: `12px solid ${c.accent}` }} />
              <span className="pointer-events-none absolute inset-1 border border-dashed" style={{ borderColor: `${c.surface}99` }} />
            </>
          )}
          {stitch ? titleEl : <span className="block text-2xl leading-tight" style={{ fontFamily: "var(--f-heading)", color: design.dark ? c.bg : "#fffaf0" }}>{title}</span>}
        </div>
        {sub && <p className="mt-3 text-sm" style={{ color: c.muted }}>{sub}</p>}
      </header>
    );
  }

  return (
    <header className="text-center">
      {label && <p className="mb-2 text-[10px] uppercase tracking-[0.35em]" style={{ color: c.muted }}>{label}</p>}
      {titleEl}
      {sub && <p className="mt-1 text-sm" style={{ color: c.muted }}>{sub}</p>}
      <Divider design={design} className="mt-2" />
    </header>
  );
}
