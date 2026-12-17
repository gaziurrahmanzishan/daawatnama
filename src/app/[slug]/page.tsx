import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/invite/InvitationView";
import DemoBar from "@/components/site/DemoBar";
import { withArt } from "@/lib/art";
import { getPublicInvitation } from "@/lib/data";
import { t } from "@/lib/i18n";
import { demoInvitation } from "@/lib/sample";
import { DESIGNS } from "@/designs/registry";
import type { Invitation } from "@/lib/types";
import { inviteTitle } from "@/lib/invite";

async function load(slug: string): Promise<Invitation | null> {
  if (slug.startsWith("demo-")) {
    const id = slug.slice(5);
    return DESIGNS.some((d) => d.id === id) ? demoInvitation(id) : null;
  }
  return getPublicInvitation(slug);
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const inv = await load(slug);
  if (!inv) return { title: "Not found" };
  const title = inviteTitle(inv);
  return {
    title,
    description: t(inv.data.message, inv.data.defaultLang).slice(0, 160),
    openGraph: { title: `${title} · ${t(inv.data.headline, "en")}`, images: [`/og/${slug}`] },
    robots: { index: false },
  };
}

export default async function Page({ params, searchParams }: PageProps<"/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const inv = await load(slug);
  if (!inv) notFound();
  // ?live=1 on a demo: the self-playing version shown inside the small phones on the home page.
  if (slug.startsWith("demo-") && sp.live === "1") return <InvitationView invitation={withArt(inv)} showcase />;
  const view = <InvitationView invitation={withArt(inv)} />;
  return slug.startsWith("demo-") && sp.embed !== "1" ? <>{view}<DemoBar design={slug.slice(5)} /></> : view;
}
