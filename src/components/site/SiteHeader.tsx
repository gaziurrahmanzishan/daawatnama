import Link from "next/link";
import { getUser } from "@/lib/supabase/server";
import type { Lang } from "@/lib/types";
import LangToggle from "./LangToggle";
import Logo from "./Logo";

export default async function SiteHeader({ lang }: { lang: Lang }) {
  const { user } = await getUser().catch(() => ({ user: null }));
  const bn = lang === "bn";
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/"><Logo /></Link>
        <nav className="hidden items-center gap-7 text-[0.95rem] md:flex">
          <Link href="/#designs" className="hover:text-sindoor">{bn ? "ডিজাইন" : "Designs"}</Link>
          <Link href="/#features" className="hover:text-sindoor">{bn ? "ফিচার" : "Features"}</Link>
          <Link href="/#custom" className="hover:text-sindoor">{bn ? "কাস্টমাইজড" : "Customized"}</Link>
          <Link href="/pricing" className="hover:text-sindoor">{bn ? "মূল্য" : "Pricing"}</Link>
          <Link href="/#faq" className="hover:text-sindoor">{bn ? "প্রশ্নোত্তর" : "FAQ"}</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          {!user && <Link href="/login" className="px-1 text-[0.95rem] hover:text-sindoor">{bn ? "লগইন" : "Log in"}</Link>}
          <LangToggle lang={lang} />
          <Link href={user ? "/dashboard" : "/login"} className={`btn btn-dark px-4 py-2 text-sm text-paper hover:bg-sindoor ${user ? "" : "hidden min-[440px]:inline-flex"}`}>
            {user ? (bn ? "আমার দাওয়াত" : "My invitations") : bn ? "দাওয়াত বানান" : "Get started"}
          </Link>
        </div>
      </div>
    </header>
  );
}
