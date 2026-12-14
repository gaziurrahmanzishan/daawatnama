import { notFound } from "next/navigation";
import { getUser } from "@/lib/supabase/server";

/**
 * Server-side gate for every admin page and action. Anyone who is not a signed-in admin
 * (including signed-out visitors) gets a plain 404, so the admin area is not even advertised.
 * The database checks is_admin() again inside every admin RPC.
 */
export async function requireAdmin() {
  const { sb, user } = await getUser();
  if (!user) notFound();
  const { data: isAdmin, error } = await sb.rpc("is_admin");
  if (error || isAdmin !== true) notFound();
  return sb;
}
