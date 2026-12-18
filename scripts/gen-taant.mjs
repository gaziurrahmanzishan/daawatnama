// Draws the code-made cloth and border tiles for the তাঁতঘর (Jamdani loom) theme into public/art/taant/.
// These stand in until real woven-cloth photos are added. Run: node scripts/gen-taant.mjs
// The motif grids match src/designs/weave.tsx.
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/art/taant/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const BUTI = ["....g....", "...g.g...", "..g.r.g..", ".g.rwr.g.", "g.rwgwr.g", ".g.rwr.g.", "..g.r.g..", "...g.g...", "....g...."];
const TARA = ["g...g...g", ".g..g..g.", "..g.r.g..", "...rgr...", "ggrg.grgg", "...rgr...", "..g.r.g..", ".g..g..g.", "g...g...g"];
const KALKA = ["......g..", ".....g...", "....gg...", "...ggg...", "..ggrgg..", ".ggrrrgg.", ".grrwrrg.", "ggrwwwrgg", "grrwwwrrg", "grrrwrrrg", ".grrrrrg.", "..ggggg..", "...g.g..."];

const grid = (g, pal, px, x0, y0, opacity = 1) =>
  g.flatMap((row, j) => [...row].map((ch, i) => (ch === "." ? "" :
    `<rect x="${x0 + i * px}" y="${y0 + j * px}" width="${px * 0.9}" height="${px * 0.9}" fill="${pal[ch]}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`))).join("");

/** Faint warp and weft so the ground reads as cloth, not paint. */
const threads = (w, h, color, step = 3) => {
  let s = "";
  for (let x = 0; x < w; x += step) s += `<rect x="${x}" y="0" width="1" height="${h}" fill="${color}"/>`;
  for (let y = 0; y < h; y += step * 2) s += `<rect x="0" y="${y}" width="${w}" height="1" fill="${color}" opacity="0.6"/>`;
  return s;
};

function cloth(name, ground, thread, pal) {
  // Kept quiet on purpose: small, soft motifs far apart, so text on top always reads.
  const W = 240, H = 240;
  const body = [
    `<rect width="${W}" height="${H}" fill="${ground}"/>`,
    threads(W, H, thread),
    grid(BUTI, pal, 2, 51, 51, 0.45),
    grid(BUTI, pal, 2, 171, 171, 0.45),
    grid(TARA, pal, 1.4, 173.7, 53.7, 0.3),
    grid(TARA, pal, 1.4, 53.7, 173.7, 0.3),
  ].join("");
  writeFileSync(new URL(name, OUT), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
}

function border(name, ground, edge, pal) {
  // 15 threads wide, one repeat is a kalka and a buti, so it tiles top to bottom.
  const px = 4, W = 15 * px, H = 34 * px;
  let s = `<rect width="${W}" height="${H}" fill="${ground}"/>`;
  s += `<rect x="0" y="0" width="${px}" height="${H}" fill="${edge}"/><rect x="${W - px}" y="0" width="${px}" height="${H}" fill="${edge}"/>`;
  // stepped teeth along both edges, pointing in
  for (let j = 0; j < H / px; j++) {
    const k = j % 6, d = k < 3 ? k + 1 : 6 - k;
    for (let i = 0; i < d; i++) {
      s += `<rect x="${(1 + i) * px}" y="${j * px}" width="${px * 0.9}" height="${px * 0.9}" fill="${pal.g}"/>`;
      s += `<rect x="${W - (2 + i) * px}" y="${j * px}" width="${px * 0.9}" height="${px * 0.9}" fill="${pal.g}"/>`;
    }
  }
  s += grid(KALKA, pal, px * 0.7, (W - 9 * px * 0.7) / 2, 2 * px);
  s += grid(BUTI, pal, px * 0.7, (W - 9 * px * 0.7) / 2, 20 * px);
  writeFileSync(new URL(name, OUT), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`);
}

const DARK = { g: "#d4a94e", r: "#c23a3a", w: "#efe4cf" };
const LIGHT = { g: "#b8892f", r: "#9c2430", w: "#2a1d16" };
cloth("cloth-black.svg", "#14100e", "#ffffff0a", DARK);
cloth("cloth-ivory.svg", "#f4eddf", "#6b4a2a0d", { ...LIGHT, w: "#9c2430" });
border("paar-black.svg", "#14100e", "#efe4cf", DARK);
console.log("wrote public/art/taant/");
