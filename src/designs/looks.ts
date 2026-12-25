/**
 * How each design is laid out, so no two designs feel the same: hero layout, how section titles
 * look, the save-the-date piece, the story style, event cards and a page pattern.
 * Change a design's look here; every value is optional and falls back to DEFAULT_LOOK.
 */
export type Look = {
  /** arch: names inside an arched window · fullbleed: picture fills the hero, names at the bottom
   *  medallion: round framed picture with names under it · editorial: magazine cover, huge left-aligned type
   *  letter: a folded letter / card on the page */
  hero: "arch" | "fullbleed" | "medallion" | "editorial" | "letter";
  /** center: small label, title, ornament · editorial: numbered, left-aligned · banner: title on a ribbon */
  titles: "center" | "editorial" | "banner";
  /** The save-the-date piece. */
  date: "calendar" | "flip" | "arch" | "ticket" | "bloom";
  story: "cards" | "timeline" | "polaroid";
  /** Event cards: card = rounded panel · ticket = perforated ticket · framed = double-ruled frame */
  events: "card" | "ticket" | "framed";
  /** Faint page pattern behind everything. */
  pattern: "none" | "jali" | "dots" | "waves" | "grain" | "stars" | "stripes" | "lattice" | "petals";
  /** How names are set: script, caps (spaced capitals), serif (large serif). Bangla always uses Ador Noirrit. */
  names: "script" | "caps" | "serif";
  /** Corner style for panels. */
  radius: "round" | "soft" | "square";
};

export const DEFAULT_LOOK: Look = {
  hero: "fullbleed", titles: "center", date: "calendar", story: "timeline", events: "card", pattern: "none", names: "script", radius: "round",
};

const L = (l: Partial<Look>) => l;

export const LOOKS: Record<string, Partial<Look>> = {
  // ── Premium ──
  shubhojatra: L({ hero: "fullbleed", titles: "center", date: "bloom", story: "cards", events: "framed", names: "script", radius: "soft" }),
  jamdani: L({ hero: "fullbleed", titles: "center", date: "arch", story: "cards", events: "framed", names: "serif", radius: "square" }),
  sadajamdani: L({ hero: "arch", titles: "center", date: "arch", story: "timeline", events: "framed", names: "serif", radius: "square" }),
  noor: L({ hero: "arch", titles: "center", date: "arch", story: "timeline", events: "framed", pattern: "stars", names: "serif", radius: "square" }),
  rajmahal: L({ hero: "arch", titles: "banner", date: "arch", story: "cards", events: "framed", pattern: "jali", names: "caps", radius: "square" }),
  mosleen: L({ hero: "editorial", titles: "editorial", date: "calendar", story: "polaroid", events: "card", pattern: "grain", names: "serif", radius: "soft" }),
  benarosi: L({ hero: "medallion", titles: "banner", date: "bloom", story: "cards", events: "framed", pattern: "lattice", names: "script", radius: "soft" }),
  chandraat: L({ hero: "medallion", titles: "center", date: "flip", story: "timeline", events: "framed", pattern: "stars", names: "caps", radius: "round" }),
  jharbati: L({ hero: "letter", titles: "editorial", date: "ticket", story: "polaroid", events: "ticket", pattern: "grain", names: "script", radius: "square" }),
  panna: L({ hero: "arch", titles: "editorial", date: "flip", story: "cards", events: "framed", pattern: "jali", names: "serif", radius: "square" }),
  nilambori: L({ hero: "fullbleed", titles: "banner", date: "calendar", story: "timeline", events: "card", pattern: "waves", names: "caps", radius: "soft" }),
  sheeshmahal: L({ hero: "medallion", titles: "center", date: "bloom", story: "polaroid", events: "ticket", pattern: "lattice", names: "script", radius: "round" }),
  // ── Standard ──
  nakshi: L({ hero: "letter", titles: "center", date: "bloom", story: "cards", events: "card", names: "script", radius: "soft" }),
  shapla: L({ hero: "medallion", titles: "center", date: "calendar", story: "timeline", events: "card", pattern: "waves", names: "script", radius: "round" }),
  podmo: L({ hero: "medallion", titles: "editorial", date: "bloom", story: "polaroid", events: "card", pattern: "petals", names: "script", radius: "round" }),
  alpona: L({ hero: "arch", titles: "banner", date: "bloom", story: "cards", events: "framed", pattern: "dots", names: "serif", radius: "soft" }),
  terracotta: L({ hero: "editorial", titles: "editorial", date: "ticket", story: "timeline", events: "framed", pattern: "grain", names: "caps", radius: "square" }),
  mehedi: L({ hero: "letter", titles: "banner", date: "calendar", story: "cards", events: "card", pattern: "petals", names: "script", radius: "soft" }),
  shiuli: L({ hero: "fullbleed", titles: "editorial", date: "bloom", story: "polaroid", events: "card", pattern: "petals", names: "serif", radius: "round" }),
  krishnochura: L({ hero: "editorial", titles: "center", date: "flip", story: "timeline", events: "ticket", pattern: "petals", names: "caps", radius: "soft" }),
  josna: L({ hero: "arch", titles: "center", date: "flip", story: "timeline", events: "framed", pattern: "stars", names: "serif", radius: "round" }),
  moyurponkhi: L({ hero: "fullbleed", titles: "banner", date: "ticket", story: "cards", events: "ticket", pattern: "waves", names: "script", radius: "square" }),
  // ── Classic ──
  genda: L({ hero: "fullbleed", titles: "banner", date: "bloom", story: "cards", events: "card", pattern: "dots", names: "script", radius: "round" }),
  rongdhonu: L({ hero: "editorial", titles: "banner", date: "bloom", story: "polaroid", events: "ticket", pattern: "stripes", names: "serif", radius: "round" }),
  kagoj: L({ hero: "letter", titles: "editorial", date: "calendar", story: "timeline", events: "card", pattern: "grain", names: "script", radius: "square" }),
  rojonigondha: L({ hero: "editorial", titles: "center", date: "calendar", story: "timeline", events: "framed", pattern: "none", names: "serif", radius: "square" }),
  chithi: L({ hero: "letter", titles: "editorial", date: "ticket", story: "polaroid", events: "ticket", pattern: "grain", names: "script", radius: "square" }),
  holudbata: L({ hero: "medallion", titles: "banner", date: "bloom", story: "cards", events: "card", pattern: "dots", names: "script", radius: "round" }),
  ghuri: L({ hero: "editorial", titles: "banner", date: "flip", story: "polaroid", events: "ticket", pattern: "stripes", names: "caps", radius: "soft" }),
  belun: L({ hero: "medallion", titles: "center", date: "flip", story: "polaroid", events: "card", pattern: "dots", names: "serif", radius: "round" }),
  chabagan: L({ hero: "fullbleed", titles: "editorial", date: "calendar", story: "timeline", events: "framed", pattern: "waves", names: "serif", radius: "soft" }),
  nouka: L({ hero: "arch", titles: "center", date: "ticket", story: "timeline", events: "card", pattern: "waves", names: "script", radius: "round" }),
};

export function lookFor(id: string): Look {
  return { ...DEFAULT_LOOK, ...(LOOKS[id] ?? {}) };
}

export const RADIUS: Record<Look["radius"], string> = { round: "28px", soft: "16px", square: "4px" };

/** Faint CSS pattern painted over the page background (colour = the design's line colour). */
export function patternCss(p: Look["pattern"], line: string, accent: string): string | undefined {
  switch (p) {
    case "jali":
      return `radial-gradient(circle at 50% 50%, transparent 9px, ${line} 10px, transparent 11px) 0 0/28px 28px, radial-gradient(circle at 0 0, transparent 9px, ${line} 10px, transparent 11px) 0 0/28px 28px`;
    case "dots":
      return `radial-gradient(${line} 1.6px, transparent 2px) 0 0/22px 22px`;
    case "waves":
      return `radial-gradient(circle at 50% 120%, transparent 14px, ${line} 15px, transparent 16px) 0 0/34px 18px`;
    case "grain":
      return `repeating-linear-gradient(0deg, ${line} 0 1px, transparent 1px 4px)`;
    case "stars":
      return `radial-gradient(${accent}55 1px, transparent 1.5px) 0 0/46px 46px, radial-gradient(${accent}33 1px, transparent 1.5px) 23px 17px/46px 46px`;
    case "stripes":
      return `repeating-linear-gradient(135deg, ${line} 0 10px, transparent 10px 30px)`;
    case "lattice":
      return `linear-gradient(45deg, transparent 47%, ${line} 48% 52%, transparent 53%) 0 0/30px 30px, linear-gradient(-45deg, transparent 47%, ${line} 48% 52%, transparent 53%) 0 0/30px 30px`;
    case "petals":
      return `radial-gradient(ellipse 5px 9px at 50% 30%, ${line} 90%, transparent 100%) 0 0/40px 40px, radial-gradient(ellipse 5px 9px at 50% 30%, ${line} 90%, transparent 100%) 20px 20px/40px 40px`;
    default:
      return undefined;
  }
}
