import { t } from "./i18n";
import type { Invitation } from "./types";

export function inviteTitle(inv: Pick<Invitation, "data">, lang: "en" | "bn" = "en") {
  const d = inv.data;
  const b = t(d.hostB.name, lang);
  return b ? `${t(d.hostA.name, lang)} ${lang === "bn" ? "ও" : "&"} ${b}` : t(d.hostA.name, lang);
}
