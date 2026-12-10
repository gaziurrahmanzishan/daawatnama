import GuestManager from "@/components/dashboard/GuestManager";
import { inviteTitle } from "@/lib/invite";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { Group, Guest, Invitation } from "@/lib/types";

export default async function GuestsPage({ params }: PageProps<"/dashboard/[id]/guests">) {
  const { id } = await params;
  const { sb } = await getUser();
  const lang = await siteLang();
  const [{ data: inv }, { data: groups }, { data: guests }, { data: rsvps }] = await Promise.all([
    sb.from("invitations").select("id,slug,status,data").eq("id", id).single(),
    sb.from("groups").select("*").eq("invitation_id", id).order("created_at"),
    sb.from("guests").select("*").eq("invitation_id", id).order("created_at"),
    sb.from("rsvps").select("guest_id").eq("invitation_id", id).not("guest_id", "is", null),
  ]);
  const i = inv as Invitation;
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <GuestManager
        invitationId={id}
        slug={i.slug}
        published={i.status === "published"}
        events={i.data.events}
        title={inviteTitle(i, lang)}
        lang={lang}
        initialGroups={(groups ?? []) as Group[]}
        initialGuests={(guests ?? []) as Guest[]}
        repliedGuestIds={[...new Set((rsvps ?? []).map((r) => r.guest_id as string))]}
      />
    </main>
  );
}
