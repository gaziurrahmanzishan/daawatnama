import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getDesign } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import { adminEmails, sendEmail, siteUrl } from "@/lib/email/send";
import { adminNewPaymentEmail, paymentReceivedEmail } from "@/lib/email/templates";
import { inviteTitle } from "@/lib/invite";
import type { InvitationData } from "@/lib/types";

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
  const { error } = await sb.from("orders").insert(order);
  if (!error) {
    await Promise.all([
      sendEmail(user.email, paymentReceivedEmail({ title: inviteTitle({ data: row.data as InvitationData }, "bn"), amount: order.amount, method: order.method, trx: order.trx_id, slug: row.slug, dashboardUrl: `${siteUrl()}/dashboard/${inv}` })),
      sendEmail(adminEmails(), adminNewPaymentEmail({ slug: row.slug, email: user.email ?? "", amount: order.amount, method: order.method, trx: order.trx_id, sender: order.sender, adminUrl: `${siteUrl()}/admin` })),
    ]);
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

export default async function PublishPage({ params }: PageProps<"/dashboard/[id]/publish">) {
  const { id } = await params;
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
  const bkash = process.env.NEXT_PUBLIC_BKASH_NUMBER;

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {inv!.paid ? (
          <section className="rounded-3xl border border-leaf/30 bg-leaf/5 p-6">
            <h2 className="text-xl font-semibold text-leaf">✓ {bn ? "পেমেন্ট সম্পন্ন" : "Paid"}</h2>
            <p className="mt-1 text-sm">{inv!.status === "published" ? (bn ? "আপনার দাওয়াত এখন লাইভ।" : "Your invitation is live.") : bn ? "দাওয়াত এখন বন্ধ আছে।" : "Your invitation is currently offline."}</p>
            <form action={setStatus} className="mt-4">
              <input type="hidden" name="inv" value={id} />
              {inv!.status === "published"
                ? <button name="op" value="unpublish" className="rounded-full border border-ink/20 px-4 py-2 text-sm">{bn ? "সাময়িক বন্ধ করুন" : "Take offline"}</button>
                : <button name="op" value="publish" className="rounded-full bg-sindoor px-5 py-2 text-sm text-paper">{bn ? "আবার চালু করুন" : "Publish"}</button>}
            </form>
          </section>
        ) : (
          <section className="rounded-3xl border border-ink/10 bg-white p-6">
            <h2 className="text-xl font-semibold">{bn ? "প্রকাশ করতে পেমেন্ট করুন" : "Pay to publish"}</h2>
            <p className="mt-1 text-ink-soft">{t(design.name, lang)} · <b className="text-sindoor">৳{num(design.price, lang)}</b> {bn ? "(একবারই)" : "(one time)"}</p>
            {pending ? (
              <div className="mt-5 rounded-2xl bg-turmeric/20 p-4 text-sm">
                {bn ? `আপনার পেমেন্ট (TrxID: ${pending.trx_id}) যাচাই করা হচ্ছে। সাধারণত ১-২ ঘণ্টার মধ্যে দাওয়াত প্রকাশ হয়ে যাবে।` : `We're verifying your payment (TrxID: ${pending.trx_id}). Usually published within 1-2 hours.`}
              </div>
            ) : (
              <>
                <ol className="mt-5 list-decimal space-y-1 pl-5 text-sm">
                  <li>{bn ? "বিকাশ/নগদ অ্যাপ থেকে Send Money করুন:" : "Send Money with bKash/Nagad to:"} <b>{bkash || (bn ? "(নম্বর শীঘ্রই যোগ হবে)" : "(number coming soon)")}</b></li>
                  <li>{bn ? `পরিমাণ: ৳${num(design.price, lang)}, রেফারেন্সে লিখুন: ${inv!.slug}` : `Amount: ৳${design.price}, reference: ${inv!.slug}`}</li>
                  <li>{bn ? "নিচে ট্রানজেকশন আইডি দিন" : "Enter the transaction ID below"}</li>
                </ol>
                <form action={submitPayment} className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="inv" value={id} />
                  <select name="method" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm"><option value="bkash">bKash</option><option value="nagad">Nagad</option></select>
                  <input name="sender" required placeholder={bn ? "যে নম্বর থেকে পাঠিয়েছেন" : "Sender number"} className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm" />
                  <input name="trx" required placeholder="TrxID" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm sm:col-span-2" />
                  <button className="rounded-full bg-sindoor py-3 text-paper sm:col-span-2">{bn ? "পেমেন্ট জমা দিন" : "Submit payment"}</button>
                </form>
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
        <section className="rounded-3xl border border-ink/10 bg-white p-6">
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
      <aside className="rounded-3xl border border-ink/10 bg-white p-6 text-center">
        <p className="font-semibold">{bn ? "QR কোড" : "QR code"}</p>
        <img src={qr} alt="QR" className="mx-auto mt-3 w-56" />
        <a href={qr} download={`${inv!.slug}-qr.png`} className="mt-3 inline-block text-sm underline">{bn ? "ডাউনলোড (কার্ডে ছাপানোর জন্য)" : "Download (for printed cards)"}</a>
      </aside>
    </main>
  );
}
