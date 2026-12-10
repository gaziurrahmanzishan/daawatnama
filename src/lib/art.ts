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
