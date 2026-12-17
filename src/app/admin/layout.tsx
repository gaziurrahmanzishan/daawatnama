import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Every page under /admin is gated here too, so a new admin page can never ship without the check. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const sb = await requireAdmin();
  const [{ data: stats }, { data: auth }] = await Promise.all([sb.rpc("admin_stats"), sb.auth.getUser()]);
  const pending = Number((stats as { orders_pending?: number } | null)?.orders_pending ?? 0);
  return <AdminShell pending={pending} email={auth.user?.email ?? ""}>{children}</AdminShell>;
}
