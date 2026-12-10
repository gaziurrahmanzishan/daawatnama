import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./server";

/** Server-only client with the service role. Used only after bKash confirms a payment. */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY missing");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
}
