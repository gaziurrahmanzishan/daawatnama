import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { applyCatalog, liveCatalog, type CatalogSettings, type LiveDesign } from "@/lib/catalog";
import { TIERS, type Tier } from "@/designs/registry";
import BulkBar from "./BulkBar";

export const metadata = { title: "Designs & prices" };

const field = "rounded-xl border border-ink/15 bg-[#fffdf8] px-3 py-2 text-sm shadow-[inset_0_1px_2px_rgba(60,30,15,.06)] outline-none transition focus:border-sindoor-400 focus:bg-white focus:ring-4 focus:ring-sindoor-100";
const isTier = (x: string): x is Tier => TIERS.some((t) => t.id === x);
const toPrice = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").replace(/[^\d]/g, "");
  if (!s) return undefined;
  const n = Number(s);
  return n >= 0 && n <= 1_000_000 ? n : undefined;
};

async function saveCatalog(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const { all, settings } = await liveCatalog();
  const bulk = String(form.get("bulk") || "");
  const picked = new Set(all.filter((d) => form.get(`sel_${d.id}`)).map((d) => d.id));
  const bulkPrice = toPrice(form.get("bulk_price"));
  const pct = Math.min(90, Math.max(0, Number(form.get("bulk_pct")) || 0));

  const bulkTier = String(form.get("bulk_tier") || "");
  // Keep the home page's featured design (set at /admin/showcase).
  const value: CatalogSettings = { tierPrices: {}, designs: {}, ...(settings.featured ? { featured: settings.featured } : {}) };
  for (const t of TIERS) {
    const tp = toPrice(form.get(`tier_${t.id}`));
    if (tp !== undefined) value.tierPrices![t.id] = tp;
  }
  const pkgPrice = (t: Tier) => value.tierPrices![t] ?? 0;
  for (const d of all) {
    const tierIn = String(form.get(`tier_of_${d.id}`) || d.tier);
    let tier: Tier = isTier(tierIn) ? tierIn : d.tier;
    let price: number | undefined = toPrice(form.get(`price_${d.id}`));
    let offer: number | undefined = toPrice(form.get(`offer_${d.id}`));
    let hidden = !!form.get(`hidden_${d.id}`);
    let deleted = d.deleted;
    if (picked.has(d.id)) {
      if (bulk === "price" && bulkPrice !== undefined) price = bulkPrice;
      if (bulk === "tier" && isTier(bulkTier)) tier = bulkTier;
      if (bulk === "own_price_off") price = undefined;
      if (bulk === "offer" && pct > 0) offer = Math.round(((price ?? pkgPrice(tier)) * (100 - pct)) / 100 / 10) * 10;
      if (bulk === "no_offer") offer = undefined;
      if (bulk === "hide") hidden = true;
      if (bulk === "show") hidden = false;
      if (bulk === "delete") deleted = true;
      if (bulk === "restore") deleted = false;
    }
    const sells = price ?? pkgPrice(tier);
    value.designs![d.id] = { tier, ...(price !== undefined ? { price } : {}), ...(offer !== undefined && offer < sells ? { offer } : {}), hidden, ...(deleted ? { deleted } : {}) };
  }
  // Payment checks in the database (TrxID auto-match, design-upgrade guard) read public.design_prices, so send the price each design sells at now.
  const prices = Object.fromEntries(applyCatalog(value).map((d) => [d.id, d.price]));
  const { error } = await sb.rpc("admin_set_catalog", { p_value: value, p_prices: prices });
  revalidatePath("/", "layout");
  redirect(error ? `/admin/designs?err=${encodeURIComponent(error.message.slice(0, 80))}` : `/admin/designs?saved=${bulk || "1"}`);
}

const SAVED: Record<string, string> = {
  "1": "সেভ হয়েছে। সাইটে এখন নতুন দাম দেখাচ্ছে।",
  price: "বাছা ডিজাইনগুলোর দাম বদলানো হয়েছে।",
  tier: "বাছা ডিজাইনগুলো নতুন প্যাকেজে সরানো হয়েছে।",
  own_price_off: "বাছা ডিজাইনগুলো এখন প্যাকেজের দামে বিক্রি হবে।",
  offer: "বাছা ডিজাইনগুলোতে অফার চালু হয়েছে।",
  no_offer: "বাছা ডিজাইনগুলোর অফার তুলে নেওয়া হয়েছে।",
  hide: "বাছা ডিজাইনগুলো সাইট থেকে লুকানো হয়েছে।",
  show: "বাছা ডিজাইনগুলো আবার সাইটে দেখাচ্ছে।",
  delete: "বাছা ডিজাইনগুলো ডিলিট হয়েছে। নিচে \"ডিলিট করা ডিজাইন\" থেকে চাইলে ফিরিয়ে আনতে পারবেন।",
  restore: "বাছা ডিজাইনগুলো ফিরিয়ে আনা হয়েছে।",
};

function Row({ d, tierPrice }: { d: LiveDesign; tierPrice: Record<Tier, number> }) {
  const pct = d.offer !== undefined ? Math.round(((d.basePrice - d.offer) / d.basePrice) * 100) : 0;
  return (
    <tr className={`border-t border-ink/5 ${d.hidden && !d.deleted ? "opacity-55" : ""}`}>
      <td className="w-10 p-3 pl-5"><input type="checkbox" name={`sel_${d.id}`} data-sel className="h-4 w-4 accent-sindoor" aria-label={`${d.name.bn} বাছুন`} /></td>
      <td className="p-3">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.thumb ?? d.art} alt="" className="h-14 w-11 rounded-lg object-cover shadow-sm ring-1 ring-ink/10" style={{ filter: d.thumb ? undefined : d.artFilter }} />
          <div><p className="font-semibold">{d.name.bn}</p><p className="text-xs text-ink-soft">{d.name.en}</p></div>
        </div>
      </td>
      <td className="p-3">
        <select name={`tier_of_${d.id}`} defaultValue={d.tier} className={field}>
          {TIERS.map((t) => <option key={t.id} value={t.id}>{t.name.bn}</option>)}
        </select>
      </td>
      <td className="p-3">
        <label className="flex items-center gap-1"><span className="text-ink-soft">৳</span>
          <input name={`price_${d.id}`} type="number" min={0} max={1000000} defaultValue={d.customPrice ? d.basePrice : ""} placeholder={`${tierPrice[d.tier]}`} className={`${field} w-28`} /></label>
      </td>
      <td className="p-3">
        <label className="flex items-center gap-1"><span className="text-ink-soft">৳</span>
          <input name={`offer_${d.id}`} type="number" min={0} max={1000000} defaultValue={d.offer ?? ""} placeholder="নেই" className={`${field} w-28 ${d.offer !== undefined ? "border-turmeric-500 bg-turmeric-50" : ""}`} /></label>
      </td>
      <td className="p-3">
        {d.offer !== undefined ? (
          <div><span className="font-bold text-sindoor">৳{d.price}</span> <s className="text-xs text-ink-soft">৳{d.basePrice}</s>
            <span className="ml-1 rounded-full bg-turmeric-100 px-2 py-0.5 text-[11px] font-semibold text-turmeric-700">{pct}% ছাড়</span></div>
        ) : <span className="font-bold">৳{d.price}</span>}
      </td>
      <td className="p-3">
        {d.deleted ? <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs text-red-700">ডিলিট করা</span> : (
          <label className="flex cursor-pointer items-center gap-2 text-sm"><input name={`hidden_${d.id}`} type="checkbox" defaultChecked={d.hidden} className="h-4 w-4 accent-sindoor" />লুকানো</label>
        )}
      </td>
      <td className="p-3 pr-5 text-right"><a href={`/demo-${d.id}`} target="_blank" className="text-xs whitespace-nowrap text-sindoor underline">নমুনা ↗</a></td>
    </tr>
  );
}

function Table({ list, tierPrice }: { list: LiveDesign[]; tierPrice: Record<Tier, number> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-[#fbf6ec] text-left text-xs text-ink-soft">
          <tr><th className="p-3 pl-5"></th><th className="p-3">ডিজাইন</th><th className="p-3">প্যাকেজ</th><th className="p-3">নিজস্ব দাম</th><th className="p-3">অফার দাম</th><th className="p-3">গ্রাহক দেবেন</th><th className="p-3">সাইটে</th><th className="p-3 pr-5"></th></tr>
        </thead>
        <tbody>{list.map((d) => <Row key={d.id} d={d} tierPrice={tierPrice} />)}</tbody>
      </table>
    </div>
  );
}

export default async function AdminDesigns({ searchParams }: PageProps<"/admin/designs">) {
  await requireAdmin();
  const sp = await searchParams;
  const { all, tierPrice } = await liveCatalog();
  const active = all.filter((d) => !d.deleted);
  const removed = all.filter((d) => d.deleted);
  const missingFn = typeof sp.err === "string" && /admin_set_catalog|function|schema cache/i.test(sp.err);
  const onOffer = active.filter((d) => d.offer !== undefined).length;
  const hiddenCount = active.filter((d) => d.hidden).length;

  return (
    <main className="pb-10">
      <h1 className="text-3xl font-bold">ডিজাইন ও দাম</h1>
      <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
        প্রতিটা দাওয়াতের জন্য তার ডিজাইনের দাম একবার দিতে হয়। ডিজাইন যে প্যাকেজে আছে সেই প্যাকেজের দামে বিক্রি হয়, চাইলে কোনো ডিজাইনের নিজস্ব দাম বা অফার দাম দিন।
        অফার দাম দিলে সাইটে আসল দাম কাটা দেখাবে, গ্রাহক অফার দামে পেমেন্ট করবেন। আগে থেকে যাঁরা পেমেন্ট করে ফেলেছেন, তাঁদের কিছু বদলাবে না।
      </p>

      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full bg-white px-3.5 py-1.5 ring-1 ring-line">সাইটে আছে <b>{active.length - hiddenCount}</b></span>
        <span className="rounded-full bg-white px-3.5 py-1.5 ring-1 ring-line">লুকানো <b>{hiddenCount}</b></span>
        <span className="rounded-full bg-turmeric-50 px-3.5 py-1.5 ring-1 ring-turmeric-100">অফার চলছে <b>{onOffer}</b></span>
        {removed.length > 0 && <span className="rounded-full bg-red-50 px-3.5 py-1.5 text-red-700 ring-1 ring-red-200">ডিলিট করা <b>{removed.length}</b></span>}
      </div>

      {sp.saved && <p className="mt-4 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">{SAVED[String(sp.saved)] ?? SAVED["1"]}</p>}
      {sp.err && (
        <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {missingFn ? "সেভ করা যায়নি, কারণ ডাটাবেসে এই সুবিধাটা এখনো চালু হয়নি। Supabase-এর SQL Editor-এ 0008_catalog_admin.sql ফাইলটা একবার Run করে আবার সেভ করুন।" : `সেভ করা যায়নি (${sp.err})। আবার চেষ্টা করুন।`}
        </p>
      )}

      <form action={saveCatalog} className="mt-6 space-y-6">
        {/* Enter in any field saves everything (the first submit button is the form's default). */}
        <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
        <BulkBar total={all.length} tiers={TIERS.map((t) => ({ id: t.id, name: t.name.bn }))} />

        <section className="panel p-6">
          <h2 className="text-xl font-bold">প্যাকেজের দাম</h2>
          <p className="mt-1 text-sm text-ink-soft">কোনো ডিজাইনের নিজস্ব দাম না দিলে সে তার প্যাকেজের দামেই বিক্রি হবে।</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {TIERS.map((t) => (
              <label key={t.id} className="block rounded-2xl bg-[#fbf6ec] p-4 ring-1 ring-line">
                <span className="text-sm font-semibold">{t.name.bn} <span className="font-normal text-ink-soft">({t.name.en}) · {active.filter((d) => d.tier === t.id).length}টা ডিজাইন</span></span>
                <span className="mt-2 flex items-center gap-2"><span className="text-lg">৳</span>
                  <input name={`tier_${t.id}`} type="number" min={0} max={1000000} defaultValue={tierPrice[t.id]} className={`${field} w-full text-lg`} /></span>
              </label>
            ))}
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="p-6 pb-3">
            <h2 className="text-xl font-bold">সব ডিজাইন ({active.length}টা)</h2>
            <p className="mt-1 text-sm text-ink-soft">&quot;নিজস্ব দাম&quot; ফাঁকা রাখলে প্যাকেজের দাম বসবে, &quot;অফার দাম&quot; ফাঁকা রাখলে কোনো অফার নেই। &quot;লুকানো&quot; দিলে ডিজাইনটা সাইটের তালিকায় দেখাবে না, তবে যাঁরা আগেই এটা দিয়ে দাওয়াত বানিয়েছেন, তাঁদের দাওয়াত ঠিকমতো চলবে।</p>
          </div>
          <Table list={TIERS.flatMap((t) => active.filter((d) => d.tier === t.id))} tierPrice={tierPrice} />
        </section>

        {removed.length > 0 && (
          <details className="panel overflow-hidden">
            <summary className="cursor-pointer p-6 text-lg font-bold">ডিলিট করা ডিজাইন ({removed.length}টা) <span className="text-sm font-normal text-ink-soft">· বেছে &quot;ফিরিয়ে আনুন&quot; চাপলে আবার তালিকায় আসবে</span></summary>
            <Table list={removed} tierPrice={tierPrice} />
          </details>
        )}

        <div className="sticky bottom-4 flex justify-end">
          <button className="btn btn-primary px-8 py-3 text-paper shadow-lg">সব সেভ করুন</button>
        </div>
      </form>
    </main>
  );
}
