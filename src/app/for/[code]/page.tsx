import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/invite/InvitationView";
import { withArt } from "@/lib/art";
import { getGuestInvite } from "@/lib/data";
import { t } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/for/[code]">): Promise<Metadata> {
  const { code } = await params;
  const g = await getGuestInvite(code);
  if (!g) return { title: "Not found" };
  const d = g.invitation.data;
  const b = t(d.hostB.name, "en");
  const title = b ? `${t(d.hostA.name, "en")} & ${b}` : t(d.hostA.name, "en");
  return {
    title: `${g.viewer.guest?.name}, you're invited · ${title}`,
    openGraph: { title: `${g.viewer.guest?.name}, you're invited · ${title}`, images: [`/og/${g.invitation.slug}`] },
    robots: { index: false },
  };
}

export default async function Page({ params }: PageProps<"/for/[code]">) {
  const { code } = await params;
  const g = await getGuestInvite(code);
  if (!g) notFound();
  return <InvitationView invitation={withArt(g.invitation)} viewer={g.viewer} existingRsvps={g.rsvps} />;
}
