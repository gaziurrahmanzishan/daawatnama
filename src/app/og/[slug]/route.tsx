import { ImageResponse } from "next/og";
import { getDesign } from "@/designs/registry";
import { getPublicInvitation } from "@/lib/data";
import { inviteTitle } from "@/lib/invite";
import { demoInvitation } from "@/lib/sample";

/** Share preview image (1200x630) shown on WhatsApp / Messenger / Facebook. */
export async function GET(_req: Request, ctx: RouteContext<"/og/[slug]">) {
  const { slug } = await ctx.params;
  const inv = slug.startsWith("demo-") ? demoInvitation(slug.slice(5)) : await getPublicInvitation(slug);
  const design = getDesign(inv?.design);
  const c = design.colors;
  const title = inv ? inviteTitle(inv) : "Daawatnama";
  const ev = inv?.data.events[0];
  const date = ev ? new Date(`${ev.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const headline = inv?.data.headline.en ?? "You are invited";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: c.bg, color: c.ink, fontFamily: "serif" }}>
        <div style={{ position: "absolute", inset: 28, border: `2px solid ${c.accent}`, borderRadius: 24, display: "flex" }} />
        <div style={{ position: "absolute", inset: 40, border: `1px dashed ${c.accent}`, borderRadius: 18, display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontSize: 26, letterSpacing: 8, textTransform: "uppercase", color: c.muted }}>{headline}</div>
          <div style={{ fontSize: 96, marginTop: 24, color: c.accent, fontStyle: "italic" }}>{title}</div>
          <div style={{ width: 160, height: 2, background: c.accent, marginTop: 28 }} />
          <div style={{ fontSize: 34, marginTop: 28 }}>{date}</div>
          <div style={{ fontSize: 20, marginTop: 40, color: c.muted, letterSpacing: 4 }}>DAAWATNAMA</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
