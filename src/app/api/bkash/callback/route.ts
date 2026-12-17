import { NextResponse } from "next/server";
import { liveDesign } from "@/lib/catalog";
import { executePayment } from "@/lib/bkash";
import { adminEmails, sendEmail, siteUrl } from "@/lib/email/send";
import { adminNewPaymentEmail, publishedEmail } from "@/lib/email/templates";
import { createServiceClient } from "@/lib/supabase/admin";
import { cleanCoupon } from "@/lib/coupon";

/**
 * bKash sends the payer back here: ?inv=…&paymentID=…&status=success|failure|cancel
 * On success we execute the payment with bKash ourselves (never trusting the query string),
 * check the amount and invoice, then record a paid order and publish the invitation.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || url.origin;
  const inv = url.searchParams.get("inv") || "";
  const paymentID = url.searchParams.get("paymentID") || "";
  const status = url.searchParams.get("status");
  const back = `${origin}/dashboard/${inv}/publish`;
  if (status !== "success" || !paymentID) return NextResponse.redirect(`${back}?pay=${status === "cancel" ? "cancelled" : "failed"}`);

  try {
    const res = await executePayment(paymentID);
    const sb = createServiceClient();
    const { data: row } = await sb.from("invitations").select("id,design,slug,owner_id,paid").eq("id", inv).single();
    // A coupon only lowers the expected amount if the database still accepts it for this design.
    const code = cleanCoupon(url.searchParams.get("coupon"));
    const { data: couponPrice } = code && row ? await sb.rpc("dn_coupon_price", { p_code: code, p_design: row.design }) : { data: null };
    const expected = typeof couponPrice === "number" ? couponPrice : row ? (await liveDesign(row.design)).price : Infinity;
    if (!row || !res.ok || res.invoice !== row.id || res.amount < expected) {
      return NextResponse.redirect(`${back}?pay=failed`);
    }
    if (!row.paid) {
      const { error } = await sb.from("orders").insert({
        invitation_id: row.id, owner_id: row.owner_id, amount: Math.round(res.amount), method: "bkash-pgw",
        trx_id: res.trxID, sender: "bKash", status: "paid", gateway_payment_id: paymentID,
        ...(typeof couponPrice === "number" ? { coupon: code } : {}),
      });
      if (!error) {
        await sb.from("invitations").update({ paid: true, plan: "paid", status: "published" }).eq("id", row.id);
        const { data: owner } = await sb.auth.admin.getUserById(row.owner_id);
        const base = siteUrl();
        await Promise.all([
          sendEmail(owner.user?.email, publishedEmail({ title: `/${row.slug}`, amount: Math.round(res.amount), link: `${base}/${row.slug}`, dashboardUrl: `${base}/dashboard/${row.id}/guests` })),
          sendEmail(adminEmails(), adminNewPaymentEmail({ slug: row.slug, email: owner.user?.email ?? "", amount: Math.round(res.amount), method: "bKash (auto)", trx: res.trxID ?? "", sender: "bKash", adminUrl: `${base}/admin` })),
        ]);
      }
    }
    return NextResponse.redirect(`${back}?pay=success`);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(`${back}?pay=error`);
  }
}
