import Link from "next/link";
import type { Lang } from "@/lib/types";
import Logo from "./Logo";
import WhatsAppButton from "./WhatsAppButton";

export default function SiteFooter({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  return (
    <footer className="mt-24 border-t border-ink/10 bg-paper-2">
      <WhatsAppButton bn={bn} />
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="t-small mt-4 max-w-sm">
            {bn ? "বাংলাদেশের বিয়ে, হলুদ, ওয়ালিমা আর জন্মদিনের জন্য বানানো অ্যানিমেটেড দাওয়াতপত্র। ছাপাখানার ঝামেলা নেই, এক লিংকেই সবার কাছে, প্রত্যেকের নামে।" : "Animated invitations made for Bangladeshi weddings, holud, walima and birthdays. No printing, one link for everyone, in each guest's name."}
          </p>
        </div>
        <div className="text-sm">
          <p className="font-bold text-ink">{bn ? "দাওয়াতনামা" : "Daawatnama"}</p>
          <ul className="mt-3 space-y-2 text-ink-soft">
            <li><Link href="/designs">{bn ? "ডিজাইন" : "Designs"}</Link></li>
            <li><Link href="/pricing">{bn ? "মূল্য" : "Pricing"}</Link></li>
            <li><Link href="/login">{bn ? "লগইন / অ্যাকাউন্ট খুলুন" : "Log in / Sign up"}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-bold text-ink">{bn ? "সাহায্য" : "Help"}</p>
          <ul className="mt-3 space-y-2 text-ink-soft">
            <li><Link href="/#faq">{bn ? "প্রশ্নোত্তর" : "FAQ"}</Link></li>
            <li><Link href="/terms">{bn ? "শর্তাবলি ও গোপনীয়তা" : "Terms & privacy"}</Link></li>
          </ul>
        </div>
      </div>
      <p className="pb-8 text-center text-xs text-ink-soft">© {new Date().getFullYear()} দাওয়াতনামা · Daawatnama · {bn ? "বাংলাদেশে ভালোবাসা দিয়ে বানানো" : "Made with love in Bangladesh"}</p>
      <p className="-mt-6 pb-8 text-center text-[11px] text-ink-soft/70">{bn ? "বাংলা ফন্ট: লি আদর নৈঋত, লিপিঘর ফন্ট ফাউন্ড্রি" : "Bangla font: Li Ador Noirrit by Lipighor Font Foundry"}</p>
    </footer>
  );
}
