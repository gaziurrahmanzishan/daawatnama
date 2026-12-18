/* Hand-drawn SVG ornaments, one family per design. All original artwork. */
import type { Design } from "./registry";
import { MOTIFS, paletteFor, size as gridSize, Teeth, ThreadLine, Weave } from "./weave";

type P = { design: Design; className?: string };

/* ---------- shared bits ---------- */

function Marigold({ cx, cy, r, c1, c2 }: { cx: number; cy: number; r: number; c1: string; c2: string }) {
  const petals = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return (
      <ellipse
        key={i}
        cx={cx + Math.cos(a) * r * 0.55}
        cy={cy + Math.sin(a) * r * 0.55}
        rx={r * 0.42}
        ry={r * 0.26}
        transform={`rotate(${(a * 180) / Math.PI} ${cx + Math.cos(a) * r * 0.55} ${cy + Math.sin(a) * r * 0.55})`}
        fill={i % 2 ? c1 : c2}
      />
    );
  });
  return (
    <g>
      {petals}
      <circle cx={cx} cy={cy} r={r * 0.35} fill={c2} />
      <circle cx={cx} cy={cy} r={r * 0.18} fill={c1} opacity={0.8} />
    </g>
  );
}

function Lotus({ x, y, s, petal, inner, stroke }: { x: number; y: number; s: number; petal: string; inner: string; stroke?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={stroke} strokeWidth={stroke ? 1.2 : 0}>
      <path d="M0 0 C -26 -10 -34 -34 -30 -46 C -16 -40 -6 -24 0 0 Z" fill={petal} opacity={0.85} />
      <path d="M0 0 C 26 -10 34 -34 30 -46 C 16 -40 6 -24 0 0 Z" fill={petal} opacity={0.85} />
      <path d="M0 0 C -16 -16 -16 -44 0 -62 C 16 -44 16 -16 0 0 Z" fill={inner} />
      <path d="M0 0 C -40 0 -52 -18 -54 -26 C -36 -26 -14 -14 0 0 Z" fill={petal} opacity={0.65} />
      <path d="M0 0 C 40 0 52 -18 54 -26 C 36 -26 14 -14 0 0 Z" fill={petal} opacity={0.65} />
    </g>
  );
}

function Star8({ x, y, r, fill, stroke }: { x: number; y: number; r: number; fill?: string; stroke?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.62;
    pts.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(" ")} fill={fill ?? "none"} stroke={stroke} strokeWidth={1} />;
}

/* ---------- Divider (between sections) ---------- */

export function Divider({ design, className }: P) {
  const { accent, accent2, ink, muted } = design.colors;
  const cls = `mx-auto block h-10 w-64 ${className ?? ""}`;
  if (design.layers?.divider) return <img src={design.layers.divider} alt="" aria-hidden className={`${cls} object-contain`} />;
  switch (design.family ?? design.id) {
    case "taant": {
      // A woven kalka between two butis, joined by a running thread.
      const pal = paletteFor(design.colors, design.dark);
      const k = gridSize(MOTIFS.kalka, 2.6), b = gridSize(MOTIFS.buti, 2);
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <ThreadLine x1={10} x2={80} y={19} px={2} color={pal.g} />
          <ThreadLine x1={182} x2={252} y={19} px={2} color={pal.g} />
          <Weave grid={MOTIFS.buti} pal={pal} px={2} x={92} y={20 - b.h / 2} />
          <Weave grid={MOTIFS.kalka} pal={pal} px={2.6} x={130 - k.w / 2} y={20 - k.h / 2} />
          <Weave grid={MOTIFS.buti} pal={pal} px={2} x={168 - b.w} y={20 - b.h / 2} />
        </svg>
      );
    }
    case "nakshi":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M8 20 H100" stroke={ink} strokeWidth="1.6" strokeDasharray="6 5" strokeLinecap="round" />
          <path d="M160 20 H252" stroke={ink} strokeWidth="1.6" strokeDasharray="6 5" strokeLinecap="round" />
          <Lotus x={130} y={32} s={0.42} petal={accent} inner={accent2} />
          <circle cx="108" cy="20" r="2.5" fill={accent} />
          <circle cx="152" cy="20" r="2.5" fill={accent} />
        </svg>
      );
    case "genda":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M10 14 Q130 40 250 14" stroke={accent2} strokeWidth="1.5" fill="none" />
          {[30, 70, 110, 150, 190, 230].map((x, i) => (
            <Marigold key={x} cx={x} cy={14 + Math.sin((x / 260) * Math.PI) * 13} r={9} c1={i % 2 ? "#f5b423" : accent} c2={i % 2 ? accent : "#f5b423"} />
          ))}
        </svg>
      );
    case "jamdani":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M10 20 H250" stroke={accent} strokeWidth="0.8" />
          {Array.from({ length: 11 }, (_, i) => 30 + i * 20).map((x) => (
            <path key={x} d={`M${x} 13 L${x + 6} 20 L${x} 27 L${x - 6} 20 Z`} fill={x === 130 ? accent2 : "none"} stroke={accent} strokeWidth="1" />
          ))}
        </svg>
      );
    case "shapla":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M20 32 Q60 26 100 32 T180 32 T240 32" stroke={accent2} strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M50 37 Q90 31 130 37 T210 37" stroke={accent2} strokeWidth="1" fill="none" opacity="0.35" />
          <ellipse cx="88" cy="30" rx="16" ry="5" fill={accent2} opacity="0.5" />
          <ellipse cx="174" cy="30" rx="13" ry="4" fill={accent2} opacity="0.4" />
          <Lotus x={130} y={30} s={0.38} petal={accent} inner="#f6c6d2" />
        </svg>
      );
    case "noor":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M10 20 H105 M155 20 H250" stroke={accent} strokeWidth="0.8" />
          <Star8 x={130} y={20} r={14} stroke={accent} />
          <Star8 x={130} y={20} r={7} fill={accent} />
          <circle cx="112" cy="20" r="2" fill={accent} />
          <circle cx="148" cy="20" r="2" fill={accent} />
        </svg>
      );
    case "rongdhonu":
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          {["#e6397a", "#ffc107", "#00a6a6", "#7b4ce0", "#ff7a2f", "#e6397a", "#ffc107", "#00a6a6", "#7b4ce0"].map((c, i) => (
            <g key={i} transform={`translate(${30 + i * 25} 20)`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-6" rx="3.5" ry="6" fill={c} transform={`rotate(${a})`} />
              ))}
              <circle r="3" fill="#fff" />
            </g>
          ))}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 260 40" className={cls} aria-hidden>
          <path d="M40 20 H112 M148 20 H220" stroke={muted} strokeWidth="0.7" />
          <path d="M130 8 C 124 16 124 24 130 32 C 136 24 136 16 130 8 Z" fill="none" stroke={accent} strokeWidth="1" />
          <path d="M130 20 C 120 14 114 16 112 20 C 120 22 124 22 130 20 Z M130 20 C 140 14 146 16 148 20 C 140 22 136 22 130 20 Z" fill={accent} opacity="0.6" />
        </svg>
      );
  }
}

/* ---------- Backdrop (full page texture) ---------- */

export function Backdrop({ design }: { design: Design }) {
  const { accent, ink, line } = design.colors;
  const id = `bd-${design.id}`;
  let tile: React.ReactNode = null;
  let size = 60;
  switch (design.family ?? design.id) {
    case "nakshi":
      size = 48;
      tile = (
        <>
          <path d="M0 24 H48" stroke={line} strokeWidth="1" strokeDasharray="4 4" />
          <path d="M24 6 l4 6 -4 6 -4 -6z" fill="none" stroke={line} strokeWidth="1" />
        </>
      );
      break;
    case "genda":
      size = 44;
      tile = <circle cx="22" cy="22" r="2" fill={line} />;
      break;
    case "jamdani":
      size = 40;
      tile = (
        <>
          <path d="M20 4 L36 20 L20 36 L4 20 Z" fill="none" stroke={line} strokeWidth="1" />
          <path d="M20 14 L26 20 L20 26 L14 20 Z" fill={line} />
        </>
      );
      break;
    case "shapla":
      size = 80;
      tile = <path d="M0 60 Q20 54 40 60 T80 60" stroke={line} fill="none" strokeWidth="1" />;
      break;
    case "noor":
      size = 70;
      tile = (
        <>
          <Star8 x={35} y={35} r={18} stroke={line} />
          <circle cx="0" cy="0" r="2" fill={line} />
          <circle cx="70" cy="70" r="2" fill={line} />
        </>
      );
      break;
    case "rongdhonu":
      size = 36;
      tile = (
        <>
          <circle cx="9" cy="9" r="2.5" fill="#ffc10733" />
          <circle cx="27" cy="27" r="2.5" fill={`${accent}22`} />
        </>
      );
      break;
    default:
      size = 6;
      tile = <circle cx="3" cy="3" r="0.5" fill={`${ink}10`} />;
  }
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          {tile}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* ---------- Hero frame (around names) ---------- */

export function HeroFrame({ design }: { design: Design }) {
  const { accent, accent2, ink } = design.colors;
  const svgCls = "pointer-events-none absolute inset-0 h-full w-full";
  switch (design.family ?? design.id) {
    case "taant": {
      // The sari's border (paar) woven across the top and bottom of the hero.
      const pal = paletteFor(design.colors, design.dark);
      const band = (flip: boolean) => (
        <svg viewBox="0 0 400 34" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-x-0 h-9 w-full ${flip ? "bottom-0 -scale-y-100" : "top-0"}`} aria-hidden>
          <rect width="400" height="34" fill={design.colors.bg} />
          <rect y="2" width="400" height="2" fill={pal.w} opacity="0.7" />
          {Array.from({ length: 17 }, (_, i) => <Weave key={i} grid={MOTIFS.buti} pal={pal} px={1.8} x={4 + i * 24} y={7} />)}
          <Teeth width={400} px={2} y={24} color={pal.g} down />
        </svg>
      );
      return <>{band(false)}{band(true)}</>;
    }
    case "nakshi":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" className={svgCls} aria-hidden>
          <rect x="14" y="14" width="372" height="532" rx="8" fill="none" stroke={ink} strokeWidth="1.6" strokeDasharray="7 6" />
          <rect x="26" y="26" width="348" height="508" rx="6" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="3 6" />
          {[[40, 40], [360, 40], [40, 520], [360, 520]].map(([x, y]) => (
            <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
              <path d="M0 -10 L10 0 L0 10 L-10 0 Z" fill={accent2} />
              <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={accent} />
            </g>
          ))}
        </svg>
      );
    case "genda":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMin meet" className={svgCls} aria-hidden>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const x = 25 + i * 50;
            const len = 70 + (i % 2) * 40 + (i === 3 || i === 4 ? 30 : 0);
            return (
              <g key={i}>
                <line x1={x} y1={0} x2={x} y2={len} stroke={accent2} strokeWidth="1" />
                {Array.from({ length: Math.floor(len / 18) }, (_, k) => (
                  <Marigold key={k} cx={x} cy={12 + k * 18} r={8} c1={k % 2 ? "#f5b423" : accent} c2={k % 2 ? accent : "#f5b423"} />
                ))}
              </g>
            );
          })}
        </svg>
      );
    case "jamdani":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" className={svgCls} aria-hidden>
          <rect x="12" y="12" width="376" height="536" fill="none" stroke={accent} strokeWidth="1" />
          <rect x="20" y="20" width="360" height="520" fill="none" stroke={accent} strokeWidth="0.6" />
          {Array.from({ length: 17 }, (_, i) => 32 + i * 21).map((x) => (
            <g key={x}>
              <path d={`M${x} 28 l5 6 -5 6 -5 -6z`} fill={accent} opacity="0.8" />
              <path d={`M${x} 520 l5 6 -5 6 -5 -6z`} fill={accent} opacity="0.8" />
            </g>
          ))}
        </svg>
      );
    case "shapla":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMax meet" className={svgCls} aria-hidden>
          <path d="M0 520 Q100 505 200 520 T400 520" stroke={accent2} fill="none" opacity="0.4" />
          <path d="M0 540 Q100 525 200 540 T400 540" stroke={accent2} fill="none" opacity="0.25" />
          <ellipse cx="70" cy="515" rx="40" ry="10" fill={accent2} opacity="0.35" />
          <ellipse cx="330" cy="520" rx="34" ry="9" fill={accent2} opacity="0.3" />
          <Lotus x={80} y={512} s={0.75} petal={accent} inner="#f6c6d2" />
          <Lotus x={320} y={518} s={0.55} petal={accent} inner="#f6c6d2" />
        </svg>
      );
    case "noor":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" className={svgCls} aria-hidden>
          <path d="M40 545 V200 C40 110 120 50 200 20 C280 50 360 110 360 200 V545" fill="none" stroke={accent} strokeWidth="1.4" />
          <path d="M54 545 V206 C54 124 128 68 200 38 C272 68 346 124 346 206 V545" fill="none" stroke={accent} strokeWidth="0.6" />
          {[90, 310].map((x, i) => (
            <g key={x}>
              <line x1={x} y1={0} x2={x} y2={70 + i * 20} stroke={accent} strokeWidth="0.8" />
              <path d={`M${x - 9} ${78 + i * 20} h18 l-4 22 h-10 z`} fill={accent} opacity="0.85" />
              <circle cx={x} cy={90 + i * 20} r="3" fill="#fff6d0" />
            </g>
          ))}
        </svg>
      );
    case "rongdhonu":
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" className={svgCls} aria-hidden>
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={`t${i}`} cx={10 + i * 20.5} cy={6} r={10} fill={["#e6397a", "#ffc107", "#00a6a6", "#7b4ce0"][i % 4]} />
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={`b${i}`} cx={10 + i * 20.5} cy={554} r={10} fill={["#00a6a6", "#7b4ce0", "#e6397a", "#ffc107"][i % 4]} />
          ))}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" className={svgCls} aria-hidden>
          <rect x="18" y="18" width="364" height="524" fill="none" stroke={ink} strokeOpacity="0.25" strokeWidth="0.8" />
          <rect x="24" y="24" width="352" height="512" fill="none" stroke={ink} strokeOpacity="0.15" strokeWidth="0.5" />
        </svg>
      );
  }
}

export function Ampersand({ design }: { design: Design }) {
  return (
    <span
      className="mx-auto my-1 block text-center text-4xl"
      style={{ fontFamily: design.fonts.script, color: design.colors.accent }}
    >
      &amp;
    </span>
  );
}
