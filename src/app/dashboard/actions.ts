"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { makeInvitation } from "@/lib/create";
import { getUser } from "@/lib/supabase/server";
import type { Occasion } from "@/lib/types";

export async function signOut() {
  const { sb } = await getUser();
  await sb.auth.signOut();
  redirect("/");
}


export async function createInvitation(form: FormData) {
  const { sb, user } = await getUser();
  if (!user) redirect("/login");
  const id = await makeInvitation(sb, {
    occasion: (form.get("occasion") as Occasion) || "wedding",
    design: String(form.get("design") || ""),
    nameA: String(form.get("nameA") || ""), nameB: String(form.get("nameB") || ""), slug: String(form.get("slug") || ""),
  });
  redirect(`/dashboard/${id}/edit?welcome=1`);
}

/** Deletes the user's own draft. Live/paid invitations, or ones with a payment under review, are kept. */
export async function deleteDraft(form: FormData) {
  const { sb, user } = await getUser();
  if (!user) redirect("/login");
  const id = String(form.get("id") || "");
  const { count } = await sb.from("orders").select("id", { count: "exact", head: true }).eq("invitation_id", id).neq("status", "rejected");
  if (count) return;
  await sb.from("invitations").delete().eq("id", id).eq("owner_id", user.id).eq("paid", false).eq("status", "draft");
  revalidatePath("/dashboard");
}
