import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/site/Logo";
import LangToggle from "@/components/site/LangToggle";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { siteLang } from "@/lib/site-lang";
import { getUser } from "@/lib/supabase/server";
import { signOut } from "./actions";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const { sb, user } = await getUser();
  if (!user) redirect("/login");
  const lang = await siteLang();
  const { data: isAdmin } = await sb.rpc("is_admin");
  const bn = lang === "bn";
  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/dashboard"><Logo /></Link>
          <div className="flex items-center gap-3 text-sm">
            {isAdmin && <Link href="/admin" className="rounded-full bg-turmeric/30 px-3 py-1">Admin</Link>}
            <LangToggle lang={lang} />
            <span className="hidden text-ink-soft sm:inline">{user.email}</span>
            <form action={signOut}><button className="text-ink-soft hover:text-sindoor">{bn ? "লগআউট" : "Log out"}</button></form>
          </div>
        </div>
      </header>
      {children}
      <WhatsAppButton bn={bn} />
    </div>
  );
}
