/*
 * Jamdani motifs for the তাঁতঘর (loom) theme. Jamdani weavers add each motif by hand, thread by
 * thread, so the shapes are stepped and angular. Here every motif is a small grid of "threads"
 * drawn as squares: g = gold zari, r = red, w = off-white cotton, "." = bare ground.
 * The same grids are copied into scripts/gen-taant.mjs, which draws the cloth and border tiles.
 */
export const MOTIFS = {
  /** Small scattered flower (buti). */
  buti: [
    "....g....",
    "...g.g...",
    "..g.r.g..",
    ".g.rwr.g.",
    "g.rwgwr.g",
    ".g.rwr.g.",
    "..g.r.g..",
    "...g.g...",
    "....g....",
  ],
  /** Star (tara). */
  tara: [
    "g...g...g",
    ".g..g..g.",
    "..g.r.g..",
    "...rgr...",
    "ggrg.grgg",
    "...rgr...",
    "..g.r.g..",
    ".g..g..g.",
    "g...g...g",
  ],
  /** Angular paisley (kalka), the way a loom draws it. */
  kalka: [
    "......g..",
    ".....g...",
    "....gg...",
    "...ggg...",
    "..ggrgg..",
    ".ggrrrgg.",
    ".grrwrrg.",
    "ggrwwwrgg",
    "grrwwwrrg",
    "grrrwrrrg",
    ".grrrrrg.",
    "..ggggg..",
    "...g.g...",
  ],
  /** Big centre medallion for the opening: rings of a stepped diamond. */
  medallion: diamond(10),
} as const;

/** A stepped diamond medallion of radius n, coloured ring by ring like a woven buti. */
function diamond(n: number): string[] {
  const rows: string[] = [];
  for (let y = -n; y <= n; y++) {
    let row = "";
    for (let x = -n; x <= n; x++) {
      const d = Math.abs(x) + Math.abs(y);
      const axis = x === 0 || y === 0;
      let ch = ".";
      if (d === 0) ch = "w";
      else if (d <= 2) ch = "r";
      else if (d === 3) ch = "g";
      else if (d === 5) ch = "g";
      else if (d === 6 && (x + y) % 2 === 0) ch = "r";
      else if (d === 8) ch = "g";
      else if (d === 9 && axis) ch = "g";
      else if (d === 10 && (axis || Math.abs(x) === Math.abs(y))) ch = "g";
      else if (d === 7 && x % 3 === 0) ch = "w";
      row += ch;
    }
    rows.push(row);
  }
  return rows;
}

export type Palette = { g: string; r: string; w: string };

export const paletteFor = (c: { accent: string; accent2: string; ink: string }, dark: boolean): Palette =>
  dark ? { g: c.accent, r: c.accent2, w: c.ink } : { g: c.accent2, r: c.accent, w: c.ink };

/** One row of a motif as squares (a "pick" of weft). */
export function WeaveRow({ row, j, pal, px }: { row: string; j: number; pal: Palette; px: number }) {
  return <>{[...row].map((ch, i) => (ch === "." ? null : (
    <rect key={i} x={i * px} y={j * px} width={px * 0.92} height={px * 0.92} fill={pal[ch as keyof Palette]} />
  )))}</>;
}

/** One motif as squares. Plain SVG, safe in server components; LoomOpening animates it row by row. */
export function Weave({ grid, pal, px = 4, x = 0, y = 0 }: { grid: readonly string[]; pal: Palette; px?: number; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {grid.map((row, j) => <g key={j}><WeaveRow row={row} j={j} pal={pal} px={px} /></g>)}
    </g>
  );
}

export const size = (grid: readonly string[], px: number) => ({ w: grid[0].length * px, h: grid.length * px });

/** A row of stepped triangles (the "teeth" along a sari border), pointing up or down. */
export function Teeth({ width, px, y = 0, color, down }: { width: number; px: number; y?: number; color: string; down?: boolean }) {
  const cells: React.ReactNode[] = [];
  const period = 8;
  const cols = Math.floor(width / px);
  for (let i = 0; i < cols; i++) {
    const k = i % period;
    const h = k < 4 ? k + 1 : period - k;
    for (let j = 0; j < h; j++) {
      cells.push(<rect key={`${i}-${j}`} x={i * px} y={y + (down ? j : 4 - j) * px} width={px * 0.92} height={px * 0.92} fill={color} />);
    }
  }
  return <g>{cells}</g>;
}

/** A dotted "thread" line of tiny squares. */
export function ThreadLine({ x1, x2, y, px, color }: { x1: number; x2: number; y: number; px: number; color: string }) {
  const n = Math.max(0, Math.floor((x2 - x1) / (px * 2)));
  return <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={x1 + i * px * 2} y={y} width={px} height={px} fill={color} />)}</g>;
}
