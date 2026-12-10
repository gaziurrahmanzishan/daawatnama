import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { getUser } from "@/lib/supabase/server";
import { sendEmail, siteUrl } from "@/lib/email/send";
import { paymentRejectedEmail, publishedEmail } from "@/lib/email/templates";
import { bkashConfigured, bkashMode } from "@/lib/bkash";
import { parseReceipts } from "@/lib/trx-parse";
import { getPublicSettings, PROVIDERS, whatsappLink, type PaymentMethod, type SupportSettings } from "@/lib/settings";

export const metadata = { title: "Admin" };

type Order = { id: string; created_at: string; slug: string; design: string; owner_email: string; amount: number; method: string; trx_id: string; sender: string; status: string; flag: string | null; invitation_id: string };
type ReceiptRow = { id: string; trx_id: string; amount: number | null; sender: string | null; matched_slug: string | null; created_at: string };
type Stats = { orders_pending: number; orders_paid: number; orders_rejected: number; orders_today: number; revenue_paid: number; revenue_month: number; invitations: number; published: number; users: number };

async function requireAdmin() {
  const { sb, user } = await getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) notFound();
  return sb;
}

async function setOrder(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const id = String(form.get("id"));
  const status = String(form.get("status"));
  const { error } = await sb.rpc("admin_set_order", { p_order: id, p_status: status });
  if (!error) {
    const { data: list } = await sb.rpc("admin_orders");
    const o = (list ?? []).find((x: Order) => x.id === id) as Order | undefined;
    if (o) {
      const base = siteUrl();
      if (status === "paid") await sendEmail(o.owner_email, publishedEmail({ title: `/${o.slug}`, amount: o.amount, link: `${base}/${o.slug}`, dashboardUrl: `${base}/dashboard/${o.invitation_id}/guests` }));
      if (status === "rejected") await sendEmail(o.owner_email, paymentRejectedEmail({ title: `/${o.slug}`, trx: o.trx_id, publishUrl: `${base}/dashboard/${o.invitation_id}/publish` }));
    }
  }
  revalidatePath("/admin");
}

async function addReceipts(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const items = parseReceipts(String(form.get("text") || ""));
  let q = `found=${items.length}`;
  if (items.length) {
    const { data, error } = await sb.rpc("admin_add_receipts", { p_items: items });
    if (error) q += "&err=1";
    else {
      const res = data as { added: number; duplicates: number; approved: { invitation_id: string; slug: string; amount: number; owner_email: string }[] };
      const base = siteUrl();
      await Promise.all(res.approved.map((o) => sendEmail(o.owner_email, publishedEmail({ title: `/${o.slug}`, amount: o.amount, link: `${base}/${o.slug}`, dashboardUrl: `${base}/dashboard/${o.invitation_id}/guests` }))));
      q += `&added=${res.added}&dup=${res.duplicates}&approved=${res.approved.length}`;
    }
  }
  revalidatePath("/admin");
  redirect(`/admin?${q}#receipts`);
}

async function deleteReceipt(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  await sb.rpc("admin_delete_receipt", { p_id: String(form.get("id")) });
  revalidatePath("/admin");
}

async function saveMethods(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const count = Number(form.get("count") || 0);
  const list: PaymentMethod[] = [];
  for (let i = 0; i <= count; i++) {
    const number = String(form.get(`number_${i}`) || "").trim().slice(0, 40);
    if (!number || form.get(`delete_${i}`)) continue;
    const provider = String(form.get(`provider_${i}`)) as PaymentMethod["provider"];
    const kind = String(form.get(`kind_${i}`)) as PaymentMethod["kind"];
    list.push({
      id: String(form.get(`id_${i}`) || crypto.randomUUID()),
      provider: provider in PROVIDERS ? provider : "bkash",
      kind: ["personal", "merchant", "agent"].includes(kind) ? kind : "personal",
      number,
      enabled: !!form.get(`enabled_${i}`),
      note: String(form.get(`note_${i}`) || "").trim().slice(0, 140) || undefined,
    });
  }
  await sb.rpc("admin_set_setting", { p_key: "payment_methods", p_value: list });
  revalidatePath("/", "layout");
}

async function saveSupport(form: FormData) {
  "use server";
  const sb = await requireAdmin();
  const value: SupportSettings = {
    whatsapp: String(form.get("whatsapp") || "").trim().slice(0, 20),
    message: String(form.get("message") || "").trim().slice(0, 200),
    enabled: !!form.get("enabled"),
  };
  await sb.rpc("admin_set_setting", { p_key: "support", p_value: value });
  revalidatePath("/", "layout");
}

const KIND = { personal: "Send Money (পার্সোনাল)", merchant: "Payment (মার্চেন্ট)", agent: "Cash In (এজেন্ট)" };
const STATUS_BN: Record<string, string> = { pending: "যাচাই বাকি", paid: "পেইড", rejected: "বাতিল" };
const field = "rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm";

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const sb = await requireAdmin();
  const sp = await searchParams;
  const filter = typeof sp.status === "string" ? sp.status : "all";
  const [{ data: orders }, { data: statsRaw }, settings, { data: receiptsRaw }] = await Promise.all([sb.rpc("admin_orders"), sb.rpc("admin_stats"), getPublicSettings(), sb.rpc("admin_receipts")]);
  const receipts = (receiptsRaw ?? []) as ReceiptRow[];
  const one = (k: string) => (typeof sp[k] === "string" ? Number(sp[k]) : undefined);
  const result = sp.found !== undefined ? { found: one("found") ?? 0, added: one("added") ?? 0, dup: one("dup") ?? 0, approved: one("approved") ?? 0, err: !!sp.err } : null;
  const stats = (statsRaw ?? {}) as Partial<Stats>;
  const all = (orders ?? []) as Order[];
  const shown = filter === "all" ? all : all.filter((o) => o.status === filter);
  const methods = settings.payment_methods ?? [];
  const support = settings.support ?? {};
  const gw = bkashConfigured();
  const mode = bkashMode();
  const env = (k: string) => !!process.env[k];

  const tiles: [string, string | number, string?][] = [
    ["যাচাই বাকি", stats.orders_pending ?? 0, "text-sindoor"],
    ["আজকের অর্ডার", stats.orders_today ?? 0],
    ["মোট পেইড অর্ডার", stats.orders_paid ?? 0],
    ["এই মাসের আয়", `৳${(stats.revenue_month ?? 0).toLocaleString("en-IN")}`],
    ["মোট আয়", `৳${(stats.revenue_paid ?? 0).toLocaleString("en-IN")}`],
    ["দাওয়াত (লাইভ/মোট)", `${stats.published ?? 0}/${stats.invitations ?? 0}`],
    ["ইউজার", stats.users ?? 0],
    ["বাতিল", stats.orders_rejected ?? 0],
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex items-center justify-between">
        <Link href="/dashboard"><Logo /></Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/admin/emails" className="text-ink-soft hover:text-sindoor">ইমেইল টেমপ্লেট</Link>
          <span className="rounded-full bg-turmeric/30 px-3 py-1">Admin</span>
        </div>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        {[["#overview", "সারসংক্ষেপ"], ["#receipts", "TrxID মেলান"], ["#orders", "অর্ডার"], ["#methods", "পেমেন্ট মেথড"], ["#bkash", "বিকাশ গেটওয়ে"], ["#support", "সাপোর্ট (WhatsApp)"]].map(([h, l]) => (
          <a key={h} href={h} className="btn btn-ghost px-4 py-1.5">{l}</a>
        ))}
      </nav>

      <section id="overview" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([label, value, cls]) => (
          <div key={label} className="card-sm p-4">
            <p className="text-xs text-ink-soft">{label}</p>
            <p className={`mt-1 text-2xl font-semibold ${cls ?? ""}`}>{value}</p>
          </div>
        ))}
      </section>

      <section id="receipts" className="mt-10 scroll-mt-6">
        <h2 className="text-2xl font-semibold">বিকাশ থেকে TrxID মেলান (অটো অনুমোদন)</h2>
        <p className="mt-1 text-sm text-ink-soft">বিকাশ অ্যাপ বা SMS থেকে টাকা পাওয়ার মেসেজ পুরোটা কপি করে এখানে পেস্ট করুন। চাইলে শুধু TrxID আর টাকার পরিমাণও লিখতে পারেন, প্রতি লাইনে একটা। কাস্টমারের দেওয়া TrxID মিলে গেলে আর টাকা ঠিক থাকলে অর্ডার নিজে থেকেই অনুমোদন হবে, দাওয়াত লাইভ হবে। আগে আপনি দিন বা আগে কাস্টমার দিক, যেকোনো ক্রমেই মিলবে।</p>
        {result && (
          <div className={`mt-3 rounded-2xl p-4 text-sm ${result.err ? "bg-red-50 text-red-700" : result.approved ? "bg-leaf/10 text-leaf" : "bg-paper-2"}`}>
            {result.err ? "সেভ করা যায়নি, আবার চেষ্টা করুন।" : result.found === 0 ? "কোনো TrxID খুঁজে পাইনি। মেসেজে \"TrxID\" লেখাটা আছে কিনা দেখুন।" : `${result.found}টা TrxID পেয়েছি · ${result.added}টা নতুন সেভ হয়েছে${result.dup ? ` · ${result.dup}টা আগেই ছিল` : ""} · ${result.approved}টা অর্ডার অটো অনুমোদন হয়েছে`}
          </div>
        )}
        <form action={addReceipts} className="mt-4 card p-5">
          <textarea name="text" rows={5} required placeholder={"যেমন:\nYou have received Tk 1,290.00 from 017XXXXXXXX. Fee Tk 0.00. Balance Tk 5,420.50. TrxID BKA7H3K9QZ at 10/12/2026 22:10\n\nঅথবা: BKA7H3K9QZ 1290"} className={`${field} w-full font-mono`} />
          <button className="btn btn-primary mt-3 px-6 py-2.5 text-paper">মেলান ও সেভ করুন</button>
        </form>
        {receipts.length > 0 && (
          <div className="mt-4 overflow-x-auto card">
            <table className="w-full text-sm">
              <thead className="bg-paper text-left text-xs text-ink-soft"><tr><th className="p-3">TrxID</th><th className="p-3">টাকা</th><th className="p-3">প্রেরক</th><th className="p-3">অবস্থা</th><th className="p-3">যোগ করেছেন</th><th className="p-3"></th></tr></thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id} className="border-t border-ink/5">
                    <td className="p-3 font-mono">{r.trx_id}</td>
                    <td className="p-3">{r.amount != null ? `৳${r.amount}` : "-"}</td>
                    <td className="p-3 text-xs">{r.sender ?? "-"}</td>
                    <td className="p-3">{r.matched_slug ? <span className="text-leaf">✓ মিলেছে: /{r.matched_slug}</span> : <span className="text-ink-soft">কাস্টমারের অপেক্ষায়</span>}</td>
                    <td className="p-3 text-xs">{new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
                    <td className="p-3">{!r.matched_slug && <form action={deleteReceipt}><input type="hidden" name="id" value={r.id} /><button className="text-xs text-red-600">মুছুন</button></form>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="orders" className="mt-10 scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-semibold">অর্ডার</h2>
          <div className="flex gap-1 text-sm">
            {["all", "pending", "paid", "rejected"].map((s) => (
              <Link key={s} href={s === "all" ? "/admin#orders" : `/admin?status=${s}#orders`} className={`rounded-full px-3 py-1 ${filter === s ? "bg-ink text-paper" : "bg-paper-2"}`}>
                {s === "all" ? `সব (${all.length})` : `${STATUS_BN[s]} (${all.filter((o) => o.status === s).length})`}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto card">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-ink-soft"><tr><th className="p-3">সময়</th><th className="p-3">দাওয়াত</th><th className="p-3">কাস্টমার</th><th className="p-3">টাকা</th><th className="p-3">মেথড / TrxID / প্রেরক</th><th className="p-3">স্ট্যাটাস</th><th className="p-3"></th></tr></thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o.id} className="border-t border-ink/5">
                  <td className="p-3 text-xs">{new Date(o.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
                  <td className="p-3"><a href={`/${o.slug}`} target="_blank" className="underline">/{o.slug}</a><br /><span className="text-xs text-ink-soft">{o.design}</span></td>
                  <td className="p-3 text-xs">{o.owner_email}</td>
                  <td className="p-3">৳{o.amount}</td>
                  <td className="p-3 text-xs">{o.method === "bkash-pgw" ? "bKash (অটো)" : o.method} · <b>{o.trx_id}</b>{o.sender ? ` · ${o.sender}` : ""}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs ${o.status === "paid" ? "bg-leaf/15 text-leaf" : o.status === "pending" ? "bg-turmeric/30" : "bg-red-50 text-red-700"}`}>{STATUS_BN[o.status] ?? o.status}</span>
                    {o.status === "pending" && o.flag && <span className="mt-1 block text-xs text-red-600">{o.flag === "amount_low" ? "⚠ টাকা কম এসেছে" : "⚠ এই TrxID আগেই ব্যবহার হয়েছে"}</span>}</td>
                  <td className="p-3">
                    {o.status === "pending" && (
                      <form action={setOrder} className="flex gap-1">
                        <input type="hidden" name="id" value={o.id} />
                        <button name="status" value="paid" className="rounded-full bg-leaf px-3 py-1 text-xs text-white">অনুমোদন</button>
                        <button name="status" value="rejected" className="rounded-full px-3 py-1 text-xs text-red-600">বাতিল</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={7} className="p-8 text-center text-ink-soft">এখনো কোনো অর্ডার নেই</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-soft">ম্যানুয়াল পেমেন্ট: আপনার বিকাশ/নগদ অ্যাপে TrxID মিলিয়ে &quot;অনুমোদন&quot; চাপুন, দাওয়াত সাথে সাথে লাইভ হবে আর কাস্টমার ইমেইল পাবে। গেটওয়ে দিয়ে আসা পেমেন্ট নিজে থেকেই পেইড হয়।</p>
      </section>

      <section id="methods" className="mt-10 scroll-mt-6">
        <h2 className="text-2xl font-semibold">পেমেন্ট মেথড</h2>
        <p className="mt-1 text-sm text-ink-soft">কাস্টমার পেমেন্ট পেজে এই নম্বরগুলো দেখবে। চালু করা মেথডগুলোই দেখাবে। নতুন যোগ করতে শেষ খালি সারিতে লিখে সেভ করুন।</p>
        <form action={saveMethods} className="mt-4 card space-y-3 p-5">
          <input type="hidden" name="count" value={methods.length} />
          {[...methods, null].map((m, i) => (
            <div key={m?.id ?? "new"} className={`grid gap-2 rounded-2xl p-3 md:grid-cols-[130px_1fr_190px_1fr_auto_auto] md:items-center ${m ? "bg-paper" : "border border-dashed border-ink/20"}`}>
              {m && <input type="hidden" name={`id_${i}`} value={m.id} />}
              <select name={`provider_${i}`} defaultValue={m?.provider ?? "bkash"} className={field}>
                {Object.entries(PROVIDERS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}
              </select>
              <input name={`number_${i}`} defaultValue={m?.number} placeholder={m ? "" : "+ নতুন নম্বর, যেমন 01XXXXXXXXX"} className={field} />
              <select name={`kind_${i}`} defaultValue={m?.kind ?? "personal"} className={field}>
                {Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <input name={`note_${i}`} defaultValue={m?.note} placeholder="নোট (ঐচ্ছিক), যেমন: রেফারেন্সে লিংকের নাম লিখুন" className={field} />
              <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name={`enabled_${i}`} defaultChecked={m ? m.enabled : true} /> চালু</label>
              {m ? <label className="flex items-center gap-1.5 text-sm text-red-600"><input type="checkbox" name={`delete_${i}`} /> মুছুন</label> : <span />}
            </div>
          ))}
          <button className="btn btn-primary px-6 py-2.5 text-paper">সেভ করুন</button>
        </form>
      </section>

      <section id="bkash" className="mt-10 scroll-mt-6">
        <h2 className="text-2xl font-semibold">বিকাশ পেমেন্ট গেটওয়ে (অটো পেমেন্ট)</h2>
        <div className="mt-4 card p-5">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            স্ট্যাটাস:
            {gw ? <span className="rounded-full bg-leaf/15 px-3 py-1 text-leaf">চালু · {mode === "live" ? "লাইভ" : "স্যান্ডবক্স (টেস্ট)"}</span> : <span className="rounded-full bg-turmeric/30 px-3 py-1">এখনো সেটআপ হয়নি</span>}
          </p>
          <p className="mt-3 text-sm text-ink-soft">চালু হলে কাস্টমার &quot;বিকাশ দিয়ে পে করুন&quot; বাটনে চাপ দিয়ে বিকাশের পেজে পিন দিয়ে পে করবে, আর দাওয়াত নিজে থেকেই লাইভ হয়ে যাবে। TrxID মেলানোর দরকার হবে না।</p>
          <h3 className="mt-5 font-semibold">কীভাবে চালু করবেন</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
            <li>বিকাশ থেকে পাওয়া Tokenized Checkout ক্রেডেনশিয়াল হাতে রাখুন: username, password, app key, app secret।</li>
            <li><a className="underline" href="https://vercel.com/my-hobbi1/daawatnama/settings/environment-variables" target="_blank">Vercel → daawatnama → Settings → Environment Variables</a> খুলুন। নিচের প্রতিটা নাম দিয়ে মান বসান (Production)। এগুলো কাউকে চ্যাটে পাঠাবেন না।</li>
            <li>সব সেভ করে Vercel-এ Deployments → সর্বশেষটা → Redeploy চাপুন। এই অংশে স্ট্যাটাস &quot;চালু&quot; দেখাবে।</li>
            <li>প্রথমে স্যান্ডবক্স ক্রেডেনশিয়াল দিয়ে টেস্ট করুন। লাইভে যেতে BKASH_BASE_URL-এ বিকাশের দেওয়া লাইভ URL বসিয়ে আবার Redeploy করুন।</li>
          </ol>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {[
                  ["BKASH_USERNAME", "বিকাশের দেওয়া username"],
                  ["BKASH_PASSWORD", "বিকাশের দেওয়া password"],
                  ["BKASH_APP_KEY", "app key"],
                  ["BKASH_APP_SECRET", "app secret"],
                  ["BKASH_BASE_URL", "লাইভ: https://tokenized.pay.bka.sh/v1.2.0-beta (খালি রাখলে স্যান্ডবক্স)"],
                  ["SUPABASE_SERVICE_ROLE_KEY", "Supabase → Project Settings → API Keys → service_role (secret)"],
                ].map(([k, d]) => (
                  <tr key={k} className="border-t border-ink/5">
                    <td className="py-2 pr-3"><code className="rounded bg-paper px-2 py-0.5">{k}</code></td>
                    <td className="py-2 pr-3 text-ink-soft">{d}</td>
                    <td className="py-2 text-right">{env(k) ? <span className="text-leaf">✓ বসানো আছে</span> : k === "BKASH_BASE_URL" ? <span className="text-ink-soft">ঐচ্ছিক</span> : <span className="text-sindoor">বাকি</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink-soft">গেটওয়ে চালু থাকলেও উপরের ম্যানুয়াল নম্বরগুলো বিকল্প হিসেবে দেখাবে।</p>
        </div>
      </section>

      <section id="support" className="mt-10 scroll-mt-6 pb-16">
        <h2 className="text-2xl font-semibold">সাপোর্ট (WhatsApp)</h2>
        <p className="mt-1 text-sm text-ink-soft">চালু করলে ওয়েবসাইট আর ড্যাশবোর্ডের নিচে ডানে একটা সবুজ WhatsApp বাটন দেখাবে। চাপলে কাস্টমার সরাসরি আপনাকে মেসেজ করতে পারবে।</p>
        <form action={saveSupport} className="mt-4 card grid gap-3 p-5 md:grid-cols-2">
          <label className="text-sm">WhatsApp নম্বর<input name="whatsapp" defaultValue={support.whatsapp} placeholder="01XXXXXXXXX" className={`${field} mt-1 w-full`} /></label>
          <label className="text-sm">শুরুর মেসেজ (ঐচ্ছিক)<input name="message" defaultValue={support.message} placeholder="আসসালামু আলাইকুম, দাওয়াতনামা নিয়ে জানতে চাই।" className={`${field} mt-1 w-full`} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="enabled" defaultChecked={support.enabled} /> সাইটে বাটন দেখাও</label>
          <div className="flex items-center gap-3 md:justify-end">
            {support.whatsapp && <a href={whatsappLink(support.whatsapp, support.message)} target="_blank" className="text-sm underline">টেস্ট করুন</a>}
            <button className="btn btn-primary px-6 py-2.5 text-paper">সেভ করুন</button>
          </div>
        </form>
      </section>
    </main>
  );
}
