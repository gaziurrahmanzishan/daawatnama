import { createPublicClient } from "./supabase/server";
import type { Group, Invitation, Viewer } from "./types";
import type { ExistingRsvp } from "@/components/invite/RsvpForm";

export async function getPublicInvitation(slug: string): Promise<Invitation | null> {
  const sb = createPublicClient();
  const { data } = await sb.rpc("public_invitation", { p_slug: slug });
  return (data as Invitation) ?? null;
}

export async function getPublicGroup(slug: string, code: string) {
  const sb = createPublicClient();
  const { data } = await sb.rpc("public_group", { p_slug: slug, p_code: code });
  return (data as Pick<Group, "id" | "name" | "code" | "event_ids">) ?? null;
}

export async function getGuestInvite(code: string): Promise<{ invitation: Invitation; viewer: Viewer; rsvps: ExistingRsvp[] } | null> {
  const sb = createPublicClient();
  const { data } = await sb.rpc("public_guest", { p_code: code });
  if (!data) return null;
  return { invitation: data.invitation, viewer: { guest: data.guest, group: data.group }, rsvps: data.rsvps ?? [] };
}
