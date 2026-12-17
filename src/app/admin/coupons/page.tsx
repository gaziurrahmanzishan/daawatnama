import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { liveCatalog } from "@/lib/catalog";
import { cleanCoupon } from "@/lib/coupon";
import CouponBulk from "./CouponBulk";

export const metadata = { title: "Coupons" };

type Coupon = { code: string; kind: "percent" | "flat"; value: number; active: boolean; expires_at: string | null; max_uses: number | null; designs: string[] | null; note: string | null; used: number; pending: number };

const field = "rounded-xl border border-ink/15 bg-[#fffdf8] px-3 py-2 text-sm shadow-[inset_0_1px_2px_rgba(60,30,15,.06)] outline-none transition focus:border-sindoor-400 focus:bg-white focus:ring-4 focus:ring-sindoor-100";

async function saveCoupon(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const code = cleanCoupon(form.get("code"));
  const kind = form.get("kind") === "flat" ? "flat" : "percent";
  const value = Math.round(Number(form.get("value")) || 0);
  if (code.length < 3 || value <= 0 || (kind === "percent" && value > 100)) redirect("/admin/coupons?err=input");
  const expires = String(form.get("expires") || "");
  const designs = form.getAll("designs").map(String).filter(Boolean);
  const { error } = await sb.rpc("admin_save_coupon", {
    p: {
      code, kind, value,
      active: form.get("active") !== null,
      expires_at: expires ? new Date(`${expires}T23:59:59+06:00`).toISOString() : "",
      max_uses: String(form.get("max_uses") || "").replace(/\D/g, ""),
      designs: designs.length ? designs : null,
      note: String(form.get("note") || "").slice(0, 140),
    },
  });
  revalidatePath("/admin/coupons");
  redirect(error ? `/admin/coupons?err=${encodeURIComponent(error.message.slice(0, 80))}` : `/admin/coupons?saved=${code}`);
}

async function bulkCoupons(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const op = String(form.get("op") || "");
  const codes = form.getAll("sel").map(String);
  if (codes.length && ["on", "off", "delete"].includes(op)) await sb.rpc("admin_set_coupons", { p_codes: codes, p_op: op });
  revalidatePath("/admin/coupons");
  redirect(`/admin/coupons?done=${op}`);
}

const DONE: Record<string, string> = { on: "বাছা কুপনগুলো চালু হয়েছে।", off: "বাছা কুপনগুলো বন্ধ হয়েছে।", delete: "বাছা কুপনগুলো ডিলিট হয়েছে।" };
const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" });

export default async function AdminCoupons({ searchParams }: PageProps<"/admin/coupons">) {
  const sb = await requireAdmin();
  const sp = await searchParams;
  const [{ data, error }, { all }] = await Promise.all([sb.rpc("admin_coupons"), liveCatalog()]);
  const list = (data ?? []) as Coupon[];
  const edit = typeof sp.edit === "string" ? list.find((c) => c.code === sp.edit) : undefined;
  const designName = (id: string) => all.find((d) => d.id === id)?.name.bn ?? id;
  const notReady = !!error;

  return (
    <main className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold">কুপন কোড</h1>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
          কুপন বানিয়ে গ্রাহককে দিন। পেমেন্ট পেজে কোডটা লিখলে দাম সাথে সাথে কমে যাবে, বিকাশ গেটওয়ে আর সেন্ড মানি দুই জায়গাতেই।
          কুপন ডিজাইনের এখনকার দামের (অফার চললে অফার দামের) উপর বসে।
        </p>
      </div>

      {notReady && (
        <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          কুপন চালু করতে ডাটাবেসে একবার <b>0010_coupons.sql</b> চালাতে হবে: Supabase-এর SQL Editor খুলে ফাইলটার পুরো লেখা পেস্ট করে Run চাপুন। তারপর এই পেজটা রিফ্রেশ করুন।
        </p>
      )}
      {sp.saved && <p className="rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">কুপন {String(sp.saved)} সেভ হয়েছে।</p>}
      {typeof sp.done === "string" && DONE[sp.done] && <p className="rounded-2xl bg-leaf/10 p-4 text-sm text-leaf">{DONE[sp.done]}</p>}
      {sp.err && <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{sp.err === "input" ? "কোড কমপক্ষে ৩ অক্ষরের হতে হবে, আর ছাড় ০-এর বেশি (শতাংশ হলে ১০০-এর মধ্যে)।" : `সেভ করা যায়নি (${sp.err})।`}</p>}

      <form action={saveCoupon} className="panel grid gap-4 p-6 md:grid-cols-6">
        <h2 className="text-xl font-bold md:col-span-6">{edit ? `কুপন বদলান: ${edit.code}` : "নতুন কুপন"}</h2>
        <label className="text-sm md:col-span-2">কোড
          <input name="code" required minLength={3} maxLength={24} defaultValue={edit?.code} readOnly={!!edit} placeholder="যেমন EID20" className={`${field} mt-1 w-full font-mono uppercase`} />
        </label>
        <label className="text-sm md:col-span-2">ছাড়ের ধরন
          <select name="kind" defaultValue={edit?.kind ?? "percent"} className={`${field} mt-1 w-full`}>
            <option value="percent">শতাংশ (%)</option>
            <option value="flat">নির্দিষ্ট টাকা (৳)</option>
          </select>
        </label>
        <label className="text-sm md:col-span-2">ছাড় কত
          <input name="value" type="number" required min={1} max={1000000} defaultValue={edit?.value} placeholder="২০" className={`${field} mt-1 w-full`} />
        </label>
        <label className="text-sm md:col-span-2">মেয়াদ শেষ (ঐচ্ছিক)
          <input name="expires" type="date" defaultValue={edit?.expires_at ? new Date(edit.expires_at).toISOString().slice(0, 10) : ""} className={`${field} mt-1 w-full`} />
        </label>
        <label className="text-sm md:col-span-2">সর্বোচ্চ কতবার (ঐচ্ছিক)
          <input name="max_uses" type="number" min={1} defaultValue={edit?.max_uses ?? ""} placeholder="সীমা নেই" className={`${field} mt-1 w-full`} />
        </label>
        <label className="text-sm md:col-span-2">নোট (ঐচ্ছিক)
          <input name="note" maxLength={140} defaultValue={edit?.note ?? ""} placeholder="যেমন: ফেসবুক ঈদ অফার" className={`${field} mt-1 w-full`} />
        </label>
        <details className="md:col-span-6" open={!!edit?.designs?.length}>
          <summary className="cursor-pointer text-sm font-semibold">শুধু কিছু ডিজাইনে চালাতে চাইলে বেছে নিন (কিছু না বাছলে সব ডিজাইনে চলবে)</summary>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {all.filter((d) => !d.deleted).map((d) => (
              <label key={d.id} className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#fbf6ec] px-3 py-2 text-sm ring-1 ring-line">
                <input type="checkbox" name="designs" value={d.id} defaultChecked={!!edit?.designs?.includes(d.id)} className="h-4 w-4 accent-sindoor" />{d.name.bn}
              </label>
            ))}
          </div>
        </details>
        <div className="flex flex-wrap items-center gap-4 md:col-span-6">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={edit ? edit.active : true} className="h-4 w-4 accent-sindoor" />চালু</label>
          <button disabled={notReady} className="btn btn-primary px-7 py-2.5 text-paper">{edit ? "পরিবর্তন সেভ করুন" : "কুপন বানান"}</button>
          {edit && <Link href="/admin/coupons" className="text-sm text-ink-soft underline">বাতিল</Link>}
        </div>
      </form>

      <form action={bulkCoupons} className="space-y-3">
        <CouponBulk total={list.length} />
        <section className="panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#fbf6ec] text-left text-xs text-ink-soft">
              <tr><th className="p-3 pl-5"></th><th className="p-3">কোড</th><th className="p-3">ছাড়</th><th className="p-3">কোন ডিজাইনে</th><th className="p-3">মেয়াদ</th><th className="p-3">ব্যবহার</th><th className="p-3">অবস্থা</th><th className="p-3 pr-5"></th></tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const expired = !!c.expires_at && new Date(c.expires_at) < new Date();
                const full = c.max_uses !== null && c.used + c.pending >= c.max_uses;
                return (
                  <tr key={c.code} className={`border-t border-ink/5 ${!c.active || expired ? "opacity-60" : ""}`}>
                    <td className="w-10 p-3 pl-5"><input type="checkbox" name="sel" value={c.code} data-sel className="h-4 w-4 accent-sindoor" aria-label={`${c.code} বাছুন`} /></td>
                    <td className="p-3"><span className="rounded-lg border border-dashed border-sindoor-300 bg-sindoor-50 px-2.5 py-1 font-mono font-semibold tracking-wide text-sindoor-600">{c.code}</span>{c.note && <p className="mt-1 text-xs text-ink-soft">{c.note}</p>}</td>
                    <td className="p-3 font-semibold">{c.kind === "percent" ? `${c.value}%` : `৳${c.value}`}</td>
                    <td className="p-3 text-xs">{c.designs?.length ? c.designs.map(designName).join(", ") : "সব ডিজাইন"}</td>
                    <td className="p-3 text-xs">{c.expires_at ? `${fmtDate(c.expires_at)} পর্যন্ত` : "নেই"}</td>
                    <td className="p-3 text-xs"><b className="text-sm">{c.used}</b>{c.max_uses ? ` / ${c.max_uses}` : ""} পেইড{c.pending ? ` · ${c.pending} যাচাই বাকি` : ""}</td>
                    <td className="p-3">
                      {expired ? <span className="rounded-full bg-paper-2 px-2.5 py-1 text-xs">মেয়াদ শেষ</span>
                        : full ? <span className="rounded-full bg-turmeric-100 px-2.5 py-1 text-xs text-turmeric-700">সীমা পূর্ণ</span>
                        : c.active ? <span className="rounded-full bg-leaf-50 px-2.5 py-1 text-xs text-leaf">চালু</span>
                        : <span className="rounded-full bg-paper-2 px-2.5 py-1 text-xs">বন্ধ</span>}
                    </td>
                    <td className="p-3 pr-5 text-right"><Link href={`/admin/coupons?edit=${c.code}`} className="text-xs text-sindoor underline">বদলান</Link></td>
                  </tr>
                );
              })}
              {!list.length && <tr><td colSpan={8} className="p-10 text-center text-ink-soft">এখনো কোনো কুপন নেই। উপরে প্রথম কুপনটা বানান।</td></tr>}
            </tbody>
          </table>
        </section>
      </form>
    </main>
  );
}
