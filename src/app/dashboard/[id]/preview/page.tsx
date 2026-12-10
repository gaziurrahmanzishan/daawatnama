import { notFound } from "next/navigation";
import InvitationView from "@/components/invite/InvitationView";
import { getUser } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import { withArt } from "@/lib/art";

/** Owner-only full preview of a draft, with the opening animation. */
export default async function Preview({ params }: PageProps<"/dashboard/[id]/preview">) {
  const { id } = await params;
  const { sb } = await getUser();
  const { data } = await sb.from("invitations").select("id,slug,design,status,data").eq("id", id).maybeSingle();
  if (!data) notFound();
  const inv = { ...(data as Invitation), id: `demo-${data.id}` };
  return <div className="fixed inset-0 z-40 overflow-y-auto"><InvitationView invitation={withArt(inv)} /></div>;
}
