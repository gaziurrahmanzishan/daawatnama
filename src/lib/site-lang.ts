import { cookies } from "next/headers";
import type { Lang } from "./types";

export async function siteLang(): Promise<Lang> {
  const c = await cookies();
  return c.get("dn_lang")?.value === "en" ? "en" : "bn";
}
