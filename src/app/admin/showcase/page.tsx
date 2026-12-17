import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { requireAdmin } from "@/lib/admin-guard";
import { applyCatalog, liveCatalog, type CatalogSettings } from "@/lib/catalog";
import { TIERS } from "@/designs/registry";

export const metadata = { title: "Home showcase" };

async function saveFeatured(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const { all, settings } = await liveCatalog();
  const id = String(form.get("featured") ?? "");
  if (!all.some((d) => d.id === id)) redirect("/admin/showcase?err=bad");
  const value: CatalogSettings = { ...settings, featured: id };
  // admin_set_catalog also rewrites design_prices, so send the same prices the site shows now.
  const prices = Object.fromEntries(applyCatalog(value).map((d) => [d.id, d.price]));
  const { error } = await sb.rpc("admin_set_catalog", { p_value: value, p_prices: prices });
  revalidatePath("/", "layout");
  redirect(error ? `/admin/showcase?err=${encodeURIComponent(error.message.slice(0, 80))}` : "/admin/showcase?saved=1");
}

export default async function AdminShowcase({ searchParams }: PageProps<"/admin/showcase">) {
  await requireAdmin();
  const sp = await searchParams;
  const { visible, featured } = await liveCatalog();

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex items-center justify-between">
        <Link href="/dashboard"><Logo /></Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/admin/designs" className="text-ink-soft hover:text-sindoor">ডিজাইন ও দাম</Link>
          <Link href="/admin" className="text-ink-soft hover:text-sindoor">← অ্যাডমিন</Link>
        </div>
      </div>

      <h1 className="mt-8 text-3xl font-semibold">হোমপেজের লাইভ ডিজাইন</h1>
      <p className="mt-2 max-w-3xl text-ink-soft">
        হোমপেজের “আমাদের প্রোডাক্ট নিজে দেখুন” অংশে ফোনের ভেতরে যে ডিজাইনটা নিজে নিজে চলবে, সেটা এখান থেকে বাছুন। সেভ করলেই সাইটে বদলে যাবে।
      </p>
      {sp.saved && <p className="mt-4 rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">সেভ হয়েছে। হোমপেজে এখন এই ডিজাইনটা চলছে।</p>}
      {sp.err && <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">সেভ করা যায়নি ({String(sp.err)})। আবার চেষ্টা করুন।</p>}

      <form action={saveFeatured} className="mt-8">
        {TIERS.map((tier) => {
          const items = visible.filter((d) => d.tier === tier.id);
          if (!items.length) return null;
          return (
            <section key={tier.id} className="mb-8">
              <h2 className="text-lg font-semibold">{tier.name.bn}</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {items.map((d) => (
                  <label key={d.id} className="group relative block cursor-pointer">
                    <input type="radio" name="featured" value={d.id} defaultChecked={d.id === featured?.id} className="peer sr-only" />
                    <div className="overflow-hidden rounded-2xl ring-2 ring-transparent transition peer-checked:ring-sindoor peer-focus-visible:ring-ink">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.thumb ?? d.art} alt="" style={{ filter: d.thumb ? undefined : d.artFilter, background: d.colors.bg }} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                    </div>
                    <span className="absolute right-2 top-2 hidden rounded-full bg-sindoor px-2 py-0.5 text-[11px] text-white peer-checked:block">বাছাই করা</span>
                    <p className="mt-1.5 text-sm font-semibold">{d.name.bn} <span className="font-normal text-ink-soft">· {d.name.en}</span></p>
                  </label>
                ))}
              </div>
            </section>
          );
        })}
        <div className="sticky bottom-4 flex justify-end">
          <button className="btn btn-primary px-6 py-3 shadow-lg">সেভ করুন</button>
        </div>
      </form>
    </main>
  );
}
