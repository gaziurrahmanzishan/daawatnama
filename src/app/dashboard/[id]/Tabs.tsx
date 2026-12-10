"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/types";

export default function Tabs({ id, lang }: { id: string; lang: Lang }) {
  const path = usePathname();
  const bn = lang === "bn";
  const tabs = [
    { href: `/dashboard/${id}`, label: bn ? "সারসংক্ষেপ" : "Overview" },
    { href: `/dashboard/${id}/edit`, label: bn ? "এডিট" : "Edit" },
    { href: `/dashboard/${id}/guests`, label: bn ? "অতিথি ও লিংক" : "Guests & links" },
    { href: `/dashboard/${id}/responses`, label: bn ? "RSVP" : "RSVPs" },
    { href: `/dashboard/${id}/wishes`, label: bn ? "শুভকামনা" : "Wishes" },
    { href: `/dashboard/${id}/publish`, label: bn ? "প্রকাশ" : "Publish" },
  ];
  return (
    <nav className="no-scrollbar mt-4 flex gap-1 overflow-x-auto">
      {tabs.map((t) => {
        const active = path === t.href;
        return (
          <Link key={t.href} href={t.href} className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm ${active ? "border-sindoor font-semibold text-sindoor" : "border-transparent text-ink-soft hover:text-ink"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
