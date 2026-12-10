import fs from "node:fs";
import path from "node:path";

/** True when the Gemini-generated art for a design has been added to /public. */
const BUILT_IN = new Set(["nakshi", "genda", "jamdani", "shapla", "noor", "rongdhonu", "kagoj"].map((d) => `/art/${d}.webp`));

export function artExists(src?: string) {
  if (!src || !src.startsWith("/")) return !!src;
  if (BUILT_IN.has(src)) return true; // public/ isn't always readable from serverless functions
  try {
    return fs.existsSync(path.join(process.cwd(), "public", src));
  } catch {
    return false;
  }
}

/** Drops a built-in hero image path whose file has not been added yet. */
export function withArt<T extends { data: { heroImage?: string } }>(inv: T): T {
  if (inv.data.heroImage && !artExists(inv.data.heroImage)) return { ...inv, data: { ...inv.data, heroImage: undefined } };
  return inv;
}
