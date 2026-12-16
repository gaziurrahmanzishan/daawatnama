import Editor, { type DesignPricing } from "@/components/editor/Editor";
import { liveCatalog } from "@/lib/catalog";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import { withArt } from "@/lib/art";

export default async function EditPage({ params, searchParams }: PageProps<"/dashboard/[id]/edit">) {
  const { id } = await params;
  const { welcome } = await searchParams;
  const { sb } = await getUser();
  const { data } = await sb.from("invitations").select("id,slug,design,status,data").eq("id", id).single();
  const [lang, { all }] = await Promise.all([siteLang(), liveCatalog()]);
  const pricing: DesignPricing = Object.fromEntries(all.map((d) => [d.id, { tier: d.tier, price: d.price, hidden: d.hidden }]));
  return <Editor initial={withArt(data as Invitation)} lang={lang} welcome={welcome === "1"} pricing={pricing} />;
}
