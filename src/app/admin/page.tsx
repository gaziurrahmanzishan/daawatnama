import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { getUser } from "@/lib/supabase/server";

export const metadata = { title: "Admin" };

async function setOrder(form: FormData) {
  "use server";
  const { sb } = await getUser();
  await sb.rpc("admin_set_order", { p_order: String(form.get("id")), p_status: String(form.get("status")) });
  revalidatePath("/admin");
}

export default async function Admin() {
  const { sb, user } = await getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) notFound();
  const { data: orders } = await sb.rpc("admin_orders");
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex items-center justify-between"><Link href="/dashboard"><Logo /></Link><span className="rounded-full bg-turmeric/30 px-3 py-1 text-sm">Admin</span></div>
      <h1 className="mt-6 text-3xl font-semibold">Payments</h1>
      <div className="mt-4 overflow-x-auto rounded-3xl border border-ink/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-xs text-ink-soft"><tr><th className="p-3">When</th><th className="p-3">Invitation</th><th className="p-3">Customer</th><th className="p-3">Amount</th><th className="p-3">Method / TrxID / Sender</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
          <tbody>
            {(orders ?? []).map((o: { id: string; created_at: string; slug: string; design: string; owner_email: string; amount: number; method: string; trx_id: string; sender: string; status: string }) => (
              <tr key={o.id} className="border-t border-ink/5">
                <td className="p-3 text-xs">{new Date(o.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
                <td className="p-3">/{o.slug}<br /><span className="text-xs text-ink-soft">{o.design}</span></td>
                <td className="p-3 text-xs">{o.owner_email}</td>
                <td className="p-3">৳{o.amount}</td>
                <td className="p-3 text-xs">{o.method} · <b>{o.trx_id}</b> · {o.sender}</td>
                <td className="p-3">{o.status}</td>
                <td className="p-3">
                  {o.status === "pending" && (
                    <form action={setOrder} className="flex gap-1">
                      <input type="hidden" name="id" value={o.id} />
                      <button name="status" value="paid" className="rounded-full bg-leaf px-3 py-1 text-xs text-white">Approve</button>
                      <button name="status" value="rejected" className="rounded-full px-3 py-1 text-xs text-red-600">Reject</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!orders?.length && <tr><td colSpan={7} className="p-8 text-center text-ink-soft">No payments yet</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
