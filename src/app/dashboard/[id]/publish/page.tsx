import QRCode from "qrcode";
import { liveDesign } from "@/lib/catalog";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import { adminEmails, sendEmail, siteUrl } from "@/lib/email/send";
import { adminNewPaymentEmail, paymentReceivedEmail, publishedEmail } from "@/lib/email/templates";
import { inviteTitle } from "@/lib/invite";
import type { InvitationData } from "@/lib/types";
import { bkashConfigured } from "@/lib/bkash";
import { activeMethods, getPublicSettings, PROVIDERS } from "@/lib/settings";
import { checkCoupon, cleanCoupon } from "@/lib/coupon";
import { redirect } from "next/navigation";

async function submitPayment(form: FormData) {
  "use server";
  const { sb, user } = await getUser();
  if (!user) return;
  const inv = String(form.get("inv"));
  const { data: row } = await sb.from("invitations").select("design,slug,data").eq("id", inv).single();
  if (!row) return;
  const code = cleanCoupon(form.get("coupon"));
  const coupon = code ? await checkCoupon(sb, code, inv) : null;
  if (code && !coupon?.ok) redirect(`/dashboard/${inv}/publish?coupon=${encodeURIComponent(code)}`);
  const order = {
    invitation_id: inv,
    amount: coupon?.ok ? coupon.price : (await liveDesign(row.design)).price,
    ...(coupon?.ok ? { coupon: coupon.code } : {}),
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
  const { pay, coupon: couponIn } = await searchParams;
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const [{ data: inv }, { data: orders }, { data: isAdmin }] = await Promise.all([
    sb.from("invitations").select("slug,design,status,paid").eq("id", id).single(),
    sb.from("orders").select("*").eq("invitation_id", id).order("created_at", { ascending: false }),
    sb.rpc("is_admin"),
  ]);
  const baseDesign = await liveDesign(inv!.design);
  const couponCode = cleanCoupon(couponIn);
  const coupon = couponCode && !inv!.paid ? await checkCoupon(sb, couponCode, id) : null;
  // The price the customer pays now: the coupon price when a code works, else the design's (offer) price.
  const design = coupon?.ok ? { ...baseDesign, price: coupon.price, regularPrice: baseDesign.regularPrice ?? coupon.full } : baseDesign;
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `https://${h.get("host")}`;
  const link = `${origin}/${inv!.slug}`;
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#1d1b16", light: "#ffffff" } });
  const pending = (orders ?? []).find((o) => o.status === "pending");
  const methods = activeMethods(await getPublicSettings());
  const gateway = bkashConfigured();
  const KIND_BN = { personal: "Send Money", merchant: "Payment", agent: "Cash In" } as const;
  const payMsg: Record<string, [string, string, string]> = {
    success: ["bg-leaf/10 text-leaf", "পেমেন্ট পেয়ে গেছি, অনেক ধন্যবাদ! আপনার দাওয়াত এখন অতিথিরা খুলতে পারবেন।", "Payment received, thank you! Your invitation is now live for your guests."],
    failed: ["bg-red-50 text-red-700", "পেমেন্টটা হয়নি। আরেকবার চেষ্টা করুন, অথবা নিচের নম্বরে সেন্ড মানি করে দিন।", "The payment didn't go through. Please try again, or use Send Money below."],
    cancelled: ["bg-turmeric/20", "পেমেন্টটা মাঝপথে বাতিল হয়েছে। তৈরি হলে আবার শুরু করতে পারেন।", "The payment was cancelled. You can start again whenever you're ready."],
    error: ["bg-red-50 text-red-700", "দুঃখিত, আমাদের দিকে কোথাও একটা গোলমাল হয়েছে। টাকা কেটে থাকলে হোয়াটসঅ্যাপে জানান, আমরা দেখে ঠিক করে দেব।", "Sorry, something went wrong on our side. If money was taken, message us on WhatsApp and we'll put it right."],
  };
  const msg = typeof pay === "string" ? payMsg[pay] : undefined;

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {msg && <div className={`rounded-2xl p-4 text-sm ${msg[0]}`}>{bn ? msg[1] : msg[2]}</div>}
        {inv!.paid ? (
          <section className="rounded-3xl border border-leaf/30 bg-leaf/5 p-6">
            <h2 className="text-xl font-semibold text-leaf">✓ {bn ? "পেমেন্ট সম্পন্ন" : "Paid"}</h2>
            <p className="mt-1 text-sm">{inv!.status === "published" ? (bn ? "আপনার দাওয়াত এখন লাইভ।" : "Your invitation is live.") : bn ? "দাওয়াতটা এখন বন্ধ রাখা আছে, অতিথিরা খুলতে পারবেন না।" : "Your invitation is offline for now, so guests can't open it."}</p>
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
            <p className="mt-1 text-ink-soft">{t(design.name, lang)} · {design.regularPrice && <s className="mr-1 text-sm">৳{num(design.regularPrice, lang)}</s>}<b className="text-sindoor">৳{num(design.price, lang)}</b> {bn ? "(একবারই)" : "(one time)"}{design.regularPrice && <span className="ml-2 rounded-full bg-turmeric/30 px-2 py-0.5 text-xs text-ink">{coupon?.ok ? (bn ? "কুপন" : "Coupon") : bn ? "অফার চলছে" : "Offer"}</span>}</p>
            {!pending && (
              <form method="get" className="mt-4 flex flex-wrap items-center gap-2">
                <input name="coupon" defaultValue={couponCode} placeholder={bn ? "কুপন কোড থাকলে লিখুন" : "Coupon code"} className="min-w-0 flex-1 rounded-xl border border-ink/15 px-3 py-2.5 font-mono text-sm uppercase" />
                <button className="btn btn-ghost px-5 py-2.5 text-sm">{bn ? "কুপন দিন" : "Apply"}</button>
                {coupon?.ok && <p className="w-full text-sm text-leaf">✓ {bn ? `কুপন ${coupon.code} বসেছে, এখন দিতে হবে ৳${num(coupon.price, lang)}` : `Coupon ${coupon.code} applied, you now pay ৳${coupon.price}`} · <a href="?" className="underline">{bn ? "সরান" : "Remove"}</a></p>}
                {couponCode && coupon && !coupon.ok && <p className="w-full text-sm text-red-600">{bn ? "এই কুপনটা কাজ করছে না। বানান ঠিক আছে কিনা, বা মেয়াদ শেষ কিনা দেখুন।" : "This coupon doesn't work. Check the spelling, or it may have expired."}</p>}
              </form>
            )}
            {pending ? (
              <div className="mt-5 rounded-2xl bg-turmeric/20 p-4 text-sm">
                {bn ? `ধন্যবাদ! আপনার পেমেন্ট (TrxID: ${pending.trx_id}) মিলিয়ে দেখছি। সাধারণত ১-২ ঘণ্টার মধ্যেই দাওয়াত চালু হয়ে যায়, হলেই ইমেইলে জানিয়ে দেব।` : `Thank you! We're checking your payment (TrxID: ${pending.trx_id}). It usually goes live within 1-2 hours, and we'll email you when it does.`}
              </div>
            ) : (
              <>
                {gateway && (
                  <form action="/api/bkash/create" method="post" className="mt-5">
                    <input type="hidden" name="inv" value={id} />
                    {coupon?.ok && <input type="hidden" name="coupon" value={coupon.code} />}
                    <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e2136e] py-3.5 font-semibold text-white shadow-md transition hover:brightness-110">
                      {bn ? `বিকাশ দিয়ে পে করুন · ৳${num(design.price, lang)}` : `Pay with bKash · ৳${design.price}`}
                    </button>
                    <p className="mt-1.5 text-center text-xs text-ink-soft">{bn ? "পেমেন্ট হওয়ামাত্র দাওয়াত চালু হয়ে যাবে" : "Your invitation goes live the moment you pay"}</p>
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
                      <li>{bn ? "তারপর বিকাশের মেসেজে আসা ট্রানজেকশন আইডি (TrxID) নিচে লিখুন" : "Then type the transaction ID (TrxID) from your bKash message below"}</li>
                    </ol>
                    <form action={submitPayment} className="mt-4 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="inv" value={id} />
                      {coupon?.ok && <input type="hidden" name="coupon" value={coupon.code} />}
                      <select name="method" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm">
                        {[...new Set(methods.map((m) => m.provider))].map((p) => <option key={p} value={p}>{PROVIDERS[p].name}</option>)}
                      </select>
                      <input name="sender" required placeholder={bn ? "যে নম্বর থেকে পাঠিয়েছেন" : "Sender number"} className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm" />
                      <input name="trx" required placeholder="TrxID" className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm sm:col-span-2" />
                      <button className="btn btn-primary py-3 text-paper sm:col-span-2">{bn ? "পেমেন্ট জমা দিন" : "Submit payment"}</button>
                    </form>
                  </>
                ) : !gateway && (
                  <p className="mt-5 rounded-2xl bg-turmeric/20 p-4 text-sm">{bn ? "পেমেন্টের নম্বর খুব শিগগির যোগ হচ্ছে। এখনই প্রকাশ করতে চাইলে হোয়াটসঅ্যাপে আমাদের লিখুন।" : "We're adding payment numbers very soon. To publish right now, just message us on WhatsApp."}</p>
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
        {inv!.status !== "published" && (
          <section className="card p-6 text-sm text-ink-soft">
            {bn ? "পেমেন্ট হয়ে দাওয়াত প্রকাশ হলেই উপরে লিংক কপি আর শেয়ারের বাটন চলে আসবে।" : "Once your invitation is published, the copy and share buttons appear at the top."}
          </section>
        )}
      </div>
      <aside className="card p-6 text-center">
        <p className="font-semibold">{bn ? "QR কোড" : "QR code"}</p>
        <img src={qr} alt="QR" className="mx-auto mt-3 w-56" />
        <a href={qr} download={`${inv!.slug}-qr.png`} className="mt-3 inline-block text-sm underline">{bn ? "ডাউনলোড (কার্ডে ছাপানোর জন্য)" : "Download (for printed cards)"}</a>
      </aside>
    </main>
  );
}
