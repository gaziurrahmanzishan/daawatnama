import Link from "next/link";
import { notFound } from "next/navigation";
import { inviteTitle } from "@/lib/invite";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import Tabs from "./Tabs";
import PushToggle from "@/components/dashboard/PushToggle";
import ShareBox from "@/components/dashboard/ShareBox";
import CopyLinkIcon from "@/components/dashboard/CopyLinkIcon";

export default async function InvitationLayout({ children, params }: LayoutProps<"/dashboard/[id]">) {
  const { id } = await params;
  const { sb } = await getUser();
  const { data } = await sb.from("invitations").select("id,slug,status,data").eq("id", id).maybeSingle();
  if (!data) notFound();
  const inv = data as Invitation;
  const lang = await siteLang();
  const bn = lang === "bn";
  return (
    <div>
      <div className="border-b border-ink/10 bg-white/60">
        <div className="mx-auto max-w-6xl px-5 pt-5">
          <Link href="/dashboard" className="text-sm text-ink-soft">← {bn ? "সব দাওয়াত" : "All invitations"}</Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{inviteTitle(inv, lang)}</h1>
            <span className={`rounded-full px-2.5 py-0.5 text-xs ${inv.status === "published" ? "bg-leaf/15 text-leaf" : "bg-turmeric/25"}`}>
              {inv.status === "published" ? (bn ? "প্রকাশিত" : "Live") : bn ? "খসড়া" : "Draft"}
            </span>
            {inv.status === "published" && <a href={`/${inv.slug}`} target="_blank" className="text-sm text-sindoor underline">/{inv.slug} ↗</a>}
            {inv.status === "published" && <CopyLinkIcon path={`/${inv.slug}`} bn={bn} />}
          </div>
          {inv.status === "published" && <div className="mt-4"><ShareBox path={`/${inv.slug}`} title={inviteTitle(inv, lang)} bn={bn} /></div>}
          <div className="mt-4"><PushToggle bn={bn} /></div>
          <Tabs id={id} lang={lang} />
        </div>
      </div>
      {children}
    </div>
  );
}
