import fs from "node:fs";
import path from "node:path";

/** True when the Gemini-generated art for a design has been added to /public. */
export function artExists(src?: string) {
  if (!src || !src.startsWith("/")) return !!src;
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
