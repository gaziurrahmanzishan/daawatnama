import { NextResponse } from "next/server";
import { liveDesign } from "@/lib/catalog";
import { bkashConfigured, createPayment } from "@/lib/bkash";
import { getUser } from "@/lib/supabase/server";
import { checkCoupon, cleanCoupon } from "@/lib/coupon";

/** POST (form) inv=<invitation id> → redirects the owner to bKash's payment page. */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || url.origin;
  const form = await req.formData();
  const inv = String(form.get("inv") || "");
  const back = `${origin}/dashboard/${inv}/publish`;
  if (!bkashConfigured()) return NextResponse.redirect(`${back}?pay=unavailable`, 303);
  const { sb, user } = await getUser();
  if (!user) return NextResponse.redirect(`${origin}/login`, 303);
  const { data: row } = await sb.from("invitations").select("id,design,slug,paid").eq("id", inv).single();
  if (!row || row.paid) return NextResponse.redirect(back, 303);
  const code = cleanCoupon(form.get("coupon"));
  const coupon = code ? await checkCoupon(sb, code, row.id) : null;
  if (code && !coupon?.ok) return NextResponse.redirect(`${back}?coupon=${encodeURIComponent(code)}`, 303);
  try {
    const { url: payUrl } = await createPayment({
      amount: coupon?.ok ? coupon.price : (await liveDesign(row.design)).price,
      invoice: `${row.id}`,
      payer: row.slug,
      callbackURL: `${origin}/api/bkash/callback?inv=${row.id}${coupon?.ok ? `&coupon=${coupon.code}` : ""}`,
    });
    return NextResponse.redirect(payUrl, 303);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(`${back}?pay=error`, 303);
  }
}
