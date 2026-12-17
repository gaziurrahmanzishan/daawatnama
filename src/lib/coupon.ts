import type { SupabaseClient } from "@supabase/supabase-js";

export type CouponCheck = { ok: true; code: string; price: number; full: number } | { ok: false };

/** Normalises what a customer typed: capitals, letters, digits, _ and - only. */
export const cleanCoupon = (v: unknown) => String(v ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);

/** Asks the database whether the signed-in owner can use this code on this invitation, and the price it gives. */
export async function checkCoupon(sb: SupabaseClient, code: string, invitationId: string): Promise<CouponCheck> {
  if (code.length < 3) return { ok: false };
  const { data, error } = await sb.rpc("check_coupon", { p_code: code, p_invitation: invitationId });
  if (error || !data?.ok) return { ok: false };
  return { ok: true, code: data.code, price: Number(data.price), full: Number(data.full) };
}
