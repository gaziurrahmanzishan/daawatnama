import { NextResponse } from "next/server";
import { makeInvitation } from "@/lib/create";
import { DESIGNS, getDesign } from "@/designs/registry";
import { getUser } from "@/lib/supabase/server";

/**
 * One-click start from a design: /start?design=jamdani
 * Signed out: go to login, then come straight back here. Signed in: the invitation is created
 * with that design and sample content, and the editor opens with a short welcome.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const wanted = url.searchParams.get("design") ?? "";
  if (!DESIGNS.some((d) => d.id === wanted)) return NextResponse.redirect(new URL("/designs", url.origin));
  const { sb, user } = await getUser();
  if (!user) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(`/start?design=${wanted}`)}`, url.origin));
  const design = getDesign(wanted);
  const id = await makeInvitation(sb, { design: design.id, occasion: design.occasions[0] });
  return NextResponse.redirect(new URL(`/dashboard/${id}/edit?welcome=1`, url.origin));
}
