import { cache } from "react";
import { DESIGNS, TIER_PRICE, TIERS, type Design, type Tier } from "@/designs/registry";
import { getPublicSettings } from "@/lib/settings";

/**
 * What the admin sets at /admin/designs. Stored in Supabase site_settings under the key "catalog".
 * Each design sits in a package (tier) and sells at the package price unless it has its own price.
 * An offer price, when set and lower, is what the customer pays; the normal price is then shown struck through.
 */
export type CatalogSettings = {
  tierPrices?: Partial<Record<Tier, number>>;
  designs?: Record<string, { tier?: Tier; price?: number | null; offer?: number | null; hidden?: boolean; deleted?: boolean }>;
  /** The design that plays live in the home page's "Experience our product" section. Chosen at /admin/showcase. */
  featured?: string;
};

export type LiveDesign = Design & {
  /** Hidden from the site's lists (hidden or deleted). Existing invitations keep working. */
  hidden: boolean;
  /** Removed by the admin; listed apart at /admin/designs and can be restored. */
  deleted: boolean;
  /** The design's normal price; price is the offer price when an offer is on. */
  basePrice: number;
  /** True when the design has its own price instead of its package price. */
  customPrice: boolean;
  offer?: number;
};

const okPrice = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? Math.round(n) : undefined);

const isTier = (x: unknown): x is Tier => TIERS.some((t) => t.id === x);

export function tierPrices(c?: CatalogSettings): Record<Tier, number> {
  const out = { ...TIER_PRICE };
  for (const t of TIERS) out[t.id] = okPrice(c?.tierPrices?.[t.id]) ?? TIER_PRICE[t.id];
  return out;
}

/** Designs with the admin's package, price, offer and visibility applied. */
export function applyCatalog(c?: CatalogSettings): LiveDesign[] {
  const prices = tierPrices(c);
  return DESIGNS.map((d) => {
    const o = c?.designs?.[d.id] ?? {};
    const tier = isTier(o.tier) ? o.tier : d.tier;
    const own = okPrice(o.price);
    const base = own ?? prices[tier];
    const offerRaw = okPrice(o.offer);
    const offer = offerRaw !== undefined && offerRaw < base ? offerRaw : undefined;
    return {
      ...d,
      tier,
      price: offer ?? base,
      regularPrice: offer !== undefined ? base : undefined,
      basePrice: base,
      customPrice: own !== undefined,
      offer,
      hidden: !!o.hidden || !!o.deleted,
      deleted: !!o.deleted,
    };
  });
}

/** Read once per request. Falls back to the built-in defaults if the settings can't be read. */
export const liveCatalog = cache(async () => {
  const settings = await getPublicSettings();
  const c = settings.catalog;
  const all = applyCatalog(c);
  const visible = all.filter((d) => !d.hidden);
  const prices = (visible.length ? visible : all).map((d) => d.price);
  const featured = visible.find((d) => d.id === c?.featured) ?? visible.find((d) => d.id === "jamdani") ?? visible[0];
  return { all, visible, tierPrice: tierPrices(c), minPrice: Math.min(...prices), maxPrice: Math.max(...prices), featured, settings: c ?? {} };
});

export async function liveDesigns() {
  return (await liveCatalog()).visible;
}

/** One design with live price (hidden designs still resolve, so existing invitations keep working). */
export async function liveDesign(id: string | null | undefined): Promise<LiveDesign> {
  const { all } = await liveCatalog();
  return all.find((d) => d.id === id) ?? all[0];
}
