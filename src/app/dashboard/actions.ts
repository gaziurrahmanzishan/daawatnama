"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDesign } from "@/designs/registry";
import { starterData } from "@/lib/sample";
import { getUser } from "@/lib/supabase/server";
import type { Occasion } from "@/lib/types";

export async function signOut() {
  const { sb } = await getUser();
  await sb.auth.signOut();
  redirect("/");
}

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36);
}

export async function createInvitation(form: FormData) {
  const { sb, user } = await getUser();
  if (!user) redirect("/login");
  const occasion = (form.get("occasion") as Occasion) || "wedding";
  const design = getDesign(String(form.get("design") || "")).id;
  const nameA = String(form.get("nameA") || "").trim();
  const nameB = String(form.get("nameB") || "").trim();
  let base = slugify(String(form.get("slug") || "") || [nameA, nameB].filter(Boolean).join("-")) || "daawat";
  if (base.length < 3) base = `${base}-daawat`;

  const data = starterData(occasion, design);
  if (nameA) data.hostA.name = { bn: nameA, en: nameA };
  if (nameB) data.hostB.name = { bn: nameB, en: nameB };
  if (occasion === "birthday" || occasion === "aqiqah") data.hostB.name = { bn: "", en: "" };
  data.occasion = occasion;

  let slug = base;
  for (let i = 0; i < 6; i++) {
    const { data: ok } = await sb.rpc("slug_available", { p_slug: slug });
    if (ok) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  const { data: row, error } = await sb.from("invitations").insert({ slug, design, data }).select("id").single();
  if (error || !row) throw new Error(error?.message || "create failed");
  redirect(`/dashboard/${row.id}/edit`);
}

export async function deleteInvitation(id: string) {
  const { sb } = await getUser();
  await sb.from("invitations").delete().eq("id", id);
  revalidatePath("/dashboard");
}
