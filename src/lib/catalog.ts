import { cache } from "react";
import { DESIGNS, TIER_PRICE, TIERS, type Design, type Tier } from "@/designs/registry";
import { getPublicSettings } from "@/lib/settings";

/** What the admin sets at /admin/designs. Stored in Supabase site_settings under the key "catalog". */
export type CatalogSettings = {
  tierPrices?: Partial<Record<Tier, number>>;
  designs?: Record<string, { tier?: Tier; price?: number | null; hidden?: boolean }>;
  /** The design that plays live in the home page's "Experience our product" section. Chosen at /admin/showcase. */
  featured?: string;
};

export type LiveDesign = Design & { hidden: boolean; customPrice: boolean };

const isTier = (x: unknown): x is Tier => TIERS.some((t) => t.id === x);
const okPrice = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? Math.round(n) : undefined);

export function tierPrices(c?: CatalogSettings): Record<Tier, number> {
  const out = { ...TIER_PRICE };
  for (const t of TIERS) out[t.id] = okPrice(c?.tierPrices?.[t.id]) ?? TIER_PRICE[t.id];
  return out;
}

/** Designs with the admin's category, price and visibility applied. */
export function applyCatalog(c?: CatalogSettings): LiveDesign[] {
  const prices = tierPrices(c);
  return DESIGNS.map((d) => {
    const o = c?.designs?.[d.id] ?? {};
    const tier = isTier(o.tier) ? o.tier : d.tier;
    const custom = okPrice(o.price);
    return { ...d, tier, price: custom ?? prices[tier], hidden: !!o.hidden, customPrice: custom !== undefined };
  });
}

/** Read once per request. Falls back to the built-in defaults if the settings can't be read. */
export const liveCatalog = cache(async () => {
  const settings = await getPublicSettings();
  const c = settings.catalog;
  const all = applyCatalog(c);
  const visible = all.filter((d) => !d.hidden);
  const featured = visible.find((d) => d.id === c?.featured) ?? visible.find((d) => d.id === "jamdani") ?? visible[0];
  return { all, visible, tierPrice: tierPrices(c), featured, settings: c ?? {} };
});

export async function liveDesigns() {
  return (await liveCatalog()).visible;
}

/** One design with live price (hidden designs still resolve, so existing invitations keep working). */
export async function liveDesign(id: string | null | undefined): Promise<LiveDesign> {
  const { all } = await liveCatalog();
  return all.find((d) => d.id === id) ?? all[0];
}
