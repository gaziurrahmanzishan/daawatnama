import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { requireAdmin } from "@/lib/admin-guard";
import { applyCatalog, liveCatalog, type CatalogSettings } from "@/lib/catalog";
import { TIERS, type Tier } from "@/designs/registry";

export const metadata = { title: "Designs & prices" };

const field = "rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm";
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
  // Keep the home page's featured design (set at /admin/showcase).
  const value: CatalogSettings = { tierPrices: {}, designs: {}, ...(settings.featured ? { featured: settings.featured } : {}) };
  for (const t of TIERS) {
    const p = toPrice(form.get(`tier_${t.id}`));
    if (p !== undefined) value.tierPrices![t.id] = p;
  }
  for (const d of all) {
    const tier = String(form.get(`tier_of_${d.id}`) || d.tier);
    const price = toPrice(form.get(`price_${d.id}`));
    value.designs![d.id] = { tier: isTier(tier) ? tier : d.tier, ...(price !== undefined ? { price } : {}), hidden: !!form.get(`hidden_${d.id}`) };
  }
  // Payment checks in the database (TrxID auto-match, design-upgrade guard) read public.design_prices, so send the final price of every design too.
  const prices = Object.fromEntries(applyCatalog(value).map((d) => [d.id, d.price]));
  const { error } = await sb.rpc("admin_set_catalog", { p_value: value, p_prices: prices });
  revalidatePath("/", "layout");
  redirect(error ? `/admin/designs?err=${encodeURIComponent(error.message.slice(0, 80))}` : "/admin/designs?saved=1");
}

export default async function AdminDesigns({ searchParams }: PageProps<"/admin/designs">) {
  await requireAdmin();
  const sp = await searchParams;
  const { all, tierPrice } = await liveCatalog();
  const missingFn = typeof sp.err === "string" && /admin_set_catalog|function|schema cache/i.test(sp.err);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex items-center justify-between">
        <Link href="/dashboard"><Logo /></Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/admin/showcase" className="text-ink-soft hover:text-sindoor">হোমের লাইভ ডিজাইন</Link>
          <Link href="/admin" className="text-ink-soft hover:text-sindoor">← অ্যাডমিন</Link>
          <span className="rounded-full bg-turmeric/30 px-3 py-1">Admin</span>
        </div>
      </div>

      <h1 className="mt-8 text-3xl font-semibold">ডিজাইন ও দাম</h1>
      <p className="mt-2 max-w-3xl text-ink-soft">
        এখান থেকে প্রতিটা ক্যাটাগরির দাম ঠিক করুন, কোন ডিজাইন কোন ক্যাটাগরিতে থাকবে সেটা বদলান, চাইলে কোনো ডিজাইনের আলাদা দাম দিন, বা ডিজাইন সাইট থেকে লুকিয়ে রাখুন।
        সেভ করলেই হোম, ডিজাইন, দাম আর পেমেন্ট পেজে নতুন দাম দেখাবে। আগে থেকে যাঁরা পেমেন্ট করে ফেলেছেন, তাঁদের কিছু বদলাবে না।
      </p>

      {sp.saved && <p className="mt-4 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">সেভ হয়েছে। সাইটে এখন নতুন দাম আর ক্যাটাগরি দেখাচ্ছে।</p>}
      {sp.err && (
        <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {missingFn ? "সেভ করা যায়নি, কারণ ডাটাবেসে এই সুবিধাটা এখনো চালু হয়নি। Supabase-এর SQL Editor-এ 0008_catalog_admin.sql ফাইলটা একবার Run করে আবার সেভ করুন।" : `সেভ করা যায়নি (${sp.err})। আবার চেষ্টা করুন।`}
        </p>
      )}

      <form action={saveCatalog} className="mt-8 space-y-8">
        <section className="card p-6">
          <h2 className="text-xl font-semibold">ক্যাটাগরির দাম</h2>
          <p className="mt-1 text-sm text-ink-soft">কোনো ডিজাইনের আলাদা দাম না দিলে সে তার ক্যাটাগরির দামেই বিক্রি হবে।</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {TIERS.map((t) => (
              <label key={t.id} className="block">
                <span className="text-sm font-semibold">{t.name.bn} ({t.name.en})</span>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-lg">৳</span>
                  <input name={`tier_${t.id}`} type="number" min={0} max={1000000} defaultValue={tierPrice[t.id]} className={`${field} w-full text-lg`} />
                </div>
              </label>
            ))}
          </div>
        </section>

        <section className="card overflow-x-auto">
          <div className="p-6 pb-2">
            <h2 className="text-xl font-semibold">ডিজাইনগুলো ({all.length}টা)</h2>
            <p className="mt-1 text-sm text-ink-soft">&quot;আলাদা দাম&quot; ফাঁকা রাখলে ক্যাটাগরির দাম বসবে। &quot;লুকান&quot; দিলে ডিজাইনটা সাইটের তালিকায় দেখাবে না, তবে যাঁরা আগেই এটা দিয়ে দাওয়াত বানিয়েছেন, তাঁদের দাওয়াত ঠিকমতো চলবে।</p>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-ink-soft">
              <tr><th className="p-3">ডিজাইন</th><th className="p-3">ক্যাটাগরি</th><th className="p-3">আলাদা দাম (৳)</th><th className="p-3">এখনকার দাম</th><th className="p-3">লুকান</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {TIERS.flatMap((t) => all.filter((d) => d.tier === t.id)).map((d) => (
                <tr key={d.id} className={`border-t border-ink/5 ${d.hidden ? "opacity-50" : ""}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.art} alt="" className="h-12 w-9 rounded-md object-cover" style={{ filter: d.artFilter }} />
                      <div><p className="font-semibold">{d.name.bn}</p><p className="text-xs text-ink-soft">{d.name.en}</p></div>
                    </div>
                  </td>
                  <td className="p-3">
                    <select name={`tier_of_${d.id}`} defaultValue={d.tier} className={field}>
                      {TIERS.map((t) => <option key={t.id} value={t.id}>{t.name.bn}</option>)}
                    </select>
                  </td>
                  <td className="p-3">
                    <input name={`price_${d.id}`} type="number" min={0} max={1000000} defaultValue={d.customPrice ? d.price : ""} placeholder={`${tierPrice[d.tier]}`} className={`${field} w-28`} />
                  </td>
                  <td className="p-3 font-semibold">৳{d.price}</td>
                  <td className="p-3"><input name={`hidden_${d.id}`} type="checkbox" defaultChecked={d.hidden} className="h-5 w-5 accent-sindoor" /></td>
                  <td className="p-3"><a href={`/demo-${d.id}`} target="_blank" className="text-xs underline">নমুনা ↗</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="sticky bottom-4 flex justify-end">
          <button className="btn btn-primary px-8 py-3 text-paper shadow-lg">সব সেভ করুন</button>
        </div>
      </form>
    </main>
  );
}
