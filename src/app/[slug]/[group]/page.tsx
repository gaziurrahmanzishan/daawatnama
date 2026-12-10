import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/invite/InvitationView";
import { withArt } from "@/lib/art";
import { getPublicGroup, getPublicInvitation } from "@/lib/data";
import { t } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[slug]/[group]">): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getPublicInvitation(slug);
  if (!inv) return { title: "Not found" };
  const b = t(inv.data.hostB.name, "en");
  const title = b ? `${t(inv.data.hostA.name, "en")} & ${b}` : t(inv.data.hostA.name, "en");
  return { title, openGraph: { title, images: [`/og/${slug}`] }, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[slug]/[group]">) {
  const { slug, group } = await params;
  const [inv, grp] = await Promise.all([getPublicInvitation(slug), getPublicGroup(slug, group)]);
  if (!inv || !grp) notFound();
  return <InvitationView invitation={withArt(inv)} viewer={{ group: grp }} />;
}
