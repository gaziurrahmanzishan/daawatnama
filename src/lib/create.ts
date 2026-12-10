import { getDesign } from "@/designs/registry";
import { starterData } from "@/lib/sample";
import type { getUser } from "@/lib/supabase/server";
import type { Occasion } from "@/lib/types";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36);
}

type SB = Awaited<ReturnType<typeof getUser>>["sb"];

/** Creates an invitation for the signed-in user and returns its id. Shared by the form and /start. */
export async function makeInvitation(sb: SB, opts: { occasion?: Occasion; design: string; nameA?: string; nameB?: string; slug?: string }) {
  const occasion = opts.occasion || "wedding";
  const design = getDesign(opts.design).id;
  const nameA = (opts.nameA || "").trim();
  const nameB = (opts.nameB || "").trim();
  let base = slugify(opts.slug || [nameA, nameB].filter(Boolean).join("-")) || "daawat";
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
  return row.id as string;
}

