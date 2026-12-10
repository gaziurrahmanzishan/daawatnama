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

export async function deleteInvitation(id: string) {
  const { sb } = await getUser();
  await sb.from("invitations").delete().eq("id", id);
  revalidatePath("/dashboard");
}
