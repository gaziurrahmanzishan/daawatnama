import { revalidatePath } from "next/cache";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";

async function setApproved(form: FormData) {
  "use server";
  const { sb } = await getUser();
  const id = String(form.get("id"));
  const op = String(form.get("op"));
  if (op === "delete") await sb.from("wishes").delete().eq("id", id);
  else await sb.from("wishes").update({ approved: op === "approve" }).eq("id", id);
  revalidatePath(`/dashboard/${form.get("inv")}/wishes`);
}

export default async function WishesPage({ params }: PageProps<"/dashboard/[id]/wishes">) {
  const { id } = await params;
  const { sb } = await getUser();
  const lang = await siteLang();
  const bn = lang === "bn";
  const { data: wishes } = await sb.from("wishes").select("*").eq("invitation_id", id).order("created_at", { ascending: false });
  const pending = (wishes ?? []).filter((w) => !w.approved);
  const approved = (wishes ?? []).filter((w) => w.approved);
  const Card = ({ w }: { w: { id: string; name: string; message: string; approved: boolean; created_at: string } }) => (
    <div className="rounded-2xl border border-ink/10 bg-white p-4">
      <p>“{w.message}”</p>
      <p className="mt-1 text-sm text-sindoor">— {w.name}</p>
      <form action={setApproved} className="mt-3 flex gap-2 text-sm">
        <input type="hidden" name="id" value={w.id} />
        <input type="hidden" name="inv" value={id} />
        {w.approved
          ? <button name="op" value="hide" className="rounded-full border border-ink/20 px-3 py-1">{bn ? "লুকান" : "Hide"}</button>
          : <button name="op" value="approve" className="rounded-full bg-leaf px-3 py-1 text-white">{bn ? "অনুমোদন" : "Approve"}</button>}
        <button name="op" value="delete" className="rounded-full px-3 py-1 text-red-600">{bn ? "মুছুন" : "Delete"}</button>
      </form>
    </div>
  );
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-2">
      <section>
        <h2 className="font-semibold">{bn ? "অনুমোদনের অপেক্ষায়" : "Waiting for approval"} ({pending.length})</h2>
        <div className="mt-3 space-y-3">{pending.map((w) => <Card key={w.id} w={w} />)}{!pending.length && <p className="text-sm text-ink-soft">—</p>}</div>
      </section>
      <section>
        <h2 className="font-semibold">{bn ? "প্রকাশিত" : "Showing on the invitation"} ({approved.length})</h2>
        <div className="mt-3 space-y-3">{approved.map((w) => <Card key={w.id} w={w} />)}{!approved.length && <p className="text-sm text-ink-soft">—</p>}</div>
      </section>
    </main>
  );
}
