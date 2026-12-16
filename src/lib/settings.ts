import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";

/** A manual "Send Money" method shown on the payment page. Edited at /admin. */
export type PaymentMethod = {
  id: string;
  provider: "bkash" | "nagad" | "rocket" | "upay" | "bank";
  number: string;
  /** personal = Send Money, merchant = Payment, agent = Cash In */
  kind: "personal" | "merchant" | "agent";
  enabled: boolean;
  note?: string;
};
export type SupportSettings = { whatsapp?: string; message?: string; enabled?: boolean };
export type PublicSettings = { payment_methods?: PaymentMethod[]; support?: SupportSettings; catalog?: import("@/lib/catalog").CatalogSettings };

export const PROVIDERS: Record<PaymentMethod["provider"], { name: string; color: string }> = {
  bkash: { name: "bKash", color: "#e2136e" },
  nagad: { name: "Nagad", color: "#ec1c24" },
  rocket: { name: "Rocket", color: "#8c3494" },
  upay: { name: "Upay", color: "#ffc20e" },
  bank: { name: "Bank", color: "#1f4e79" },
};

export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  try {
    const { data } = await createPublicClient().rpc("get_public_settings");
    return (data ?? {}) as PublicSettings;
  } catch {
    return {};
  }
});

/** Manual methods to show; falls back to the old env number until the admin saves some. */
export function activeMethods(s: PublicSettings): PaymentMethod[] {
  const list = (s.payment_methods ?? []).filter((m) => m.enabled && m.number);
  if (list.length) return list;
  const env = process.env.NEXT_PUBLIC_BKASH_NUMBER;
  return env ? [{ id: "env", provider: "bkash", number: env, kind: "personal", enabled: true }] : [];
}

/** wa.me link with digits only; local 01… numbers get the 880 country code. */
export function whatsappLink(number: string, text?: string) {
  let n = number.replace(/\D/g, "");
  if (n.startsWith("0")) n = `88${n}`;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
