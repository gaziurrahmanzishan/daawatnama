import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getDesign } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import { adminEmails, sendEmail, siteUrl } from "@/lib/email/send";
import { adminNewPaymentEmail, paymentReceivedEmail, publishedEmail } from "@/lib/email/templates";
import { inviteTitle } from "@/lib/invite";
import type { InvitationData } from "@/lib/types";
import { bkashConfigured } from "@/lib/bkash";
import { activeMethods, getPublicSettings, PROVIDERS } from "@/lib/settings";

async function submitPayment(form: FormData) {
  "use server";
  const { sb, user } = await getUser();
  if (!user) return;
  const inv = String(form.get("inv"));
  const { data: row } = await sb.from("invitations").select("design,slug,data").eq("id", inv).single();
  if (!row) return;
  const order = {
    invitation_id: inv,
    amount: getDesign(row.design).price,
    method: String(form.get("method") || "bkash").slice(0, 20),
    trx_id: String(form.get("trx") || "").trim().slice(0, 40),
    sender: String(form.get("sender") || "").trim().slice(0, 20),
  };
  const { data: created, error } = await sb.from("orders").insert(order).select("id").single();
  if (!error && created) {
    // If the admin already entered this TrxID from their bKash app, the order is approved right away.
    const { data: approved } = await sb.rpc("match_my_order", { p_order: created.id });
    const title = inviteTitle({ data: row.data as InvitationData }, "bn");
    const base = siteUrl();
    if (approved) {
      await Promise.all([
        sendEmail(user.email, publishedEmail({ title, amount: order.amount, link: `${base}/${row.slug}`, dashboardUrl: `${base}/dashboard/${inv}/guests` })),
        sendEmail(adminEmails(), adminNewPaymentEmail({ slug: row.slug, email: user.email ?? "", amount: order.amount, method: `${order.method} (auto-matched)`, trx: order.trx_id, sender: order.sender, adminUrl: `${base}/admin` })),
      ]);
    } else {
      await Promise.all([
        sendEmail(user.email, paymentReceivedEmail({ title, amount: order.amount, method: order.method, trx: order.trx_id, slug: row.slug, dashboardUrl: `${base}/dashboard/${inv}` })),
        sendEmail(adminEmails(), adminNewPaymentEmail({ slug: row.slug, email: user.email ?? "", amount: order.amount, method: order.method, trx: order.trx_id, sender: order.sender, adminUrl: `${base}/admin` })),
      ]);
    }
  }
  revalidatePath(`/dashboard/${inv}/publish`);
}

async function setStatus(form: FormData) {
  "use server";
  const { sb } = await getUser();
  const inv = String(form.get("inv"));
  const op = String(form.get("op"));
  if (op === "comp") await sb.rpc("admin_publish", { p_invitation: inv });
  else await sb.from("invitations").update({ status: op === "publish" ? "published" : "draft" }).eq("id", inv);
  revalidatePath(`/dashboard/${inv}`, "layout");
}

export default async function PublishPage({ params, searchParams }: PageProps<"/dashboard/[id]/publish">) {
  const { id } = await params;
  const { pay } = await searchParams;
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const [{ data: inv }, { data: orders }, { data: isAdmin }] = await Promise.all([
    sb.from("invitations").select("slug,design,status,paid").eq("id", id).single(),
    sb.from("orders").select("*").eq("invitation_id", id).order("created_at", { ascending: false }),
    sb.rpc("is_admin"),
  ]);
  const design = getDesign(inv!.design);
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `https://${h.get("host")}`;
  const link = `${origin}/${inv!.slug}`;
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#1d1b16", light: "#ffffff" } });
  const pending = (orders ?? []).find((o) => o.status === "pending");
  const methods = activeMethods(await getPublicSettings());
  const gateway = bkashConfigured();
  const KIND_BN = { personal: "Send Money", merchant: "Payment", agent: "Cash In" } as const;
  const payMsg: Record<string, [string, string, string]> = {
    success: ["bg-leaf/10 text-leaf", "পেমেন্ট সফল হয়েছে! আপনার দাওয়াত এখন লাইভ।", "Payment successful! Your invitation is live."],
    failed: ["bg-red-50 text-red-700", "পেমেন্ট হয়নি। আবার চেষ্টা করুন বা নিচের নম্বরে Send Money করুন।", "Payment failed. Try again or use Send Money below."],
    cancelled: ["bg-turmeric/20", "পেমেন্ট বাতিল করা হয়েছে।", "Payment cancelled."],
    error: ["bg-red-50 text-red-700", "কিছু একটা সমস্যা হয়েছে। টাকা কেটে থাকলে সাপোর্টে যোগাযোগ করুন।", "Something went wrong. If money was deducted, contact support."],
  };
  const msg = typeof pay === "string" ? payMsg[pay] : undefined;

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {msg && <div className={`rounded-2xl p-4 text-sm ${msg[0]}`}>{bn ? msg[1] : msg[2]}</div>}
        {inv!.paid ? (
          <section className="rounded-3xl border border-leaf/30 bg-leaf/5 p-6">
            <h2 className="text-xl font-semibold text-leaf">✓ {bn ? "পেমেন্ট সম্পন্ন" : "Paid"}</h2>
            <p className="mt-1 text-sm">{inv!.status === "published" ? (bn ? "আপনার দাওয়াত এখন লাইভ।" : "Your invitation is live.") : bn ? "দাওয়াত এখন বন্ধ আছে।" : "Your invitation is currently offline."}</p>
            <form action={setStatus} className="mt-4">
              <input type="hidden" name="inv" value={id} />
              {inv!.status === "published"
                ? <button name="op" value="unpublish" className="btn btn-ghost px-4 py-2 text-sm">{bn ? "সাময়িক বন্ধ করুন" : "Take offline"}</button>
                : <button name="op" value="publish" className="btn btn-primary px-5 py-2 text-sm text-paper">{bn ? "আবার চালু করুন" : "Publish"}</button>}
            </form>
          </section>
        ) : (
          <section className="card p-6">
            <h2 className="text-xl font-semibold">{bn ? "প্রকাশ করতে পেমেন্ট করুন" : "Pay to publish"}</h2>
            <p className="mt-1 text-ink-soft">{t(design.name, lang)} · <b className="text-sindoor">৳{num(design.price, lang)}</b> {bn ? "(একবারই)" : "(one time)"}</p>
            {pending ? (
              <div className="mt-5 rounded-2xl bg-turmeric/20 p-4 text-sm">
                {bn ? `আপনার পেমেন্ট (TrxID: ${pending.trx_id}) যাচাই করা হচ্ছে। সাধারণত ১-২ ঘণ্টার মধ্যে দাওয়াত প্রকাশ হয়ে যাবে।` : `We're verifying your payment (TrxID: ${pending.trx_id}). Usually published within 1-2 hours.`}
              </div>
            ) : (
              <>
                {gateway && (
                  <form action="/api/bkash/create" method="post" className="mt-5">
                    <input type="hidden" name="inv" value={id} />
                    <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e2136e] py-3.5 font-semibold text-white shadow-md transition hover:brightness-110">
                      {bn ? `বিকাশ দিয়ে পে করুন · ৳${num(design.price, lang)}` : `Pay with bKash · ৳${design.price}`}
                    </button>
                    <p className="mt-1.5 text-center text-xs text-ink-soft">{bn ? "পেমেন্ট হলেই দাওয়াত সাথে সাথে লাইভ হবে" : "Goes live instantly after payment"}</p>
                  </form>
                )}
                {methods.length > 0 ? (
                  <>
                    {gateway && <p className="mt-6 text-center text-xs text-ink-soft">{bn ? "অথবা নিজে টাকা পাঠান" : "or send money manually"}</p>}
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {methods.map((m) => (
                        <div key={m.id} className="rounded-2xl border border-ink/10 bg-paper p-3 text-sm">
                          <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: PROVIDERS[m.provider].color }} /><b>{PROVIDERS[m.provider].name}</b><span className="text-xs text-ink-soft">{KIND_BN[m.kind]}</span></p>
                          <p className="mt-1 font-mono text-lg tracking-wide">{m.number}</p>
                          {m.note && <p className="text-xs text-ink-soft">{m.note}</p>}
                        </div>
                      ))}
                    </div>
                    <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
                      <li>{bn ? `উপরের যেকোনো নম্বরে ৳${num(design.price, lang)} পাঠান, রেফারেন্সে লিখুন: ${inv!.slug}` : `Send ৳${design.price} to any number above, reference: ${inv!.slug}`}</li>
                      <li>{bn ? "নিচে ট্রানজেকশন আইডি দিন" : "Enter the transaction ID below"}</li>
                    </ol>
                    <form action={submitPayment} className="mt-4 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="inv" value={id} />
                      <select name="method" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm">
                        {[...new Set(methods.map((m) => m.provider))].map((p) => <option key={p} value={p}>{PROVIDERS[p].name}</option>)}
                      </select>
                      <input name="sender" required placeholder={bn ? "যে নম্বর থেকে পাঠিয়েছেন" : "Sender number"} className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm" />
                      <input name="trx" required placeholder="TrxID" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm sm:col-span-2" />
                      <button className="btn btn-primary py-3 text-paper sm:col-span-2">{bn ? "পেমেন্ট জমা দিন" : "Submit payment"}</button>
                    </form>
                  </>
                ) : !gateway && (
                  <p className="mt-5 rounded-2xl bg-turmeric/20 p-4 text-sm">{bn ? "পেমেন্ট নম্বর শীঘ্রই যোগ হবে। এখনই প্রকাশ করতে সাপোর্টে যোগাযোগ করুন।" : "Payment numbers coming soon. Contact support to publish now."}</p>
                )}
              </>
            )}
            {isAdmin && (
              <form action={setStatus} className="mt-6 border-t border-ink/10 pt-4">
                <input type="hidden" name="inv" value={id} />
                <button name="op" value="comp" className="rounded-full bg-turmeric px-4 py-2 text-sm">Admin: {bn ? "বিনা পেমেন্টে প্রকাশ (টেস্ট)" : "Publish free (test)"}</button>
              </form>
            )}
          </section>
        )}
        <section className="card p-6">
          <h3 className="font-semibold">{bn ? "শেয়ার করুন" : "Share"}</h3>
          <code className="mt-2 block break-all rounded-lg bg-paper px-3 py-2 text-sm">{link}</code>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <a href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" className="rounded-full bg-[#25D366] px-4 py-2 text-white">WhatsApp</a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" className="rounded-full bg-[#1877F2] px-4 py-2 text-white">Facebook</a>
            <a href={`fb-messenger://share?link=${encodeURIComponent(link)}`} className="rounded-full bg-[#0084ff] px-4 py-2 text-white">Messenger</a>
          </div>
          <p className="mt-3 text-xs text-ink-soft">{bn ? "প্রত্যেক অতিথির নামে আলাদা লিংক পাঠাতে \"অতিথি ও লিংক\" ট্যাবে যান।" : "For personal links per guest, use the \"Guests & links\" tab."}</p>
        </section>
      </div>
      <aside className="card p-6 text-center">
        <p className="font-semibold">{bn ? "QR কোড" : "QR code"}</p>
        <img src={qr} alt="QR" className="mx-auto mt-3 w-56" />
        <a href={qr} download={`${inv!.slug}-qr.png`} className="mt-3 inline-block text-sm underline">{bn ? "ডাউনলোড (কার্ডে ছাপানোর জন্য)" : "Download (for printed cards)"}</a>
      </aside>
    </main>
  );
}
