"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Admin line icons (24px grid, 1.7 stroke), drawn here so the admin needs no icon library.
const ICONS: Record<string, React.ReactNode> = {
  overview: <><rect x="3.5" y="3.5" width="7" height="8" rx="2" /><rect x="13.5" y="3.5" width="7" height="5" rx="2" /><rect x="13.5" y="11.5" width="7" height="9" rx="2" /><rect x="3.5" y="14.5" width="7" height="6" rx="2" /></>,
  receipts: <><path d="M6 3.5h12v17l-2.4-1.6-2.4 1.6-1.2-.8-1.2.8-2.4-1.6L6 20.5v-17Z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></>,
  orders: <><path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4v-9Z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></>,
  methods: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h3" /></>,
  bkash: <><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" /></>,
  support: <><path d="M20 11.5a8 8 0 0 1-11.8 7L4 19.8l1.3-4A8 8 0 1 1 20 11.5Z" /><path d="M9 10h.01M12 10h.01M15 10h.01" /></>,
  designs: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.5-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1a4 4 0 0 0 4-4c0-3.8-3.8-6.9-8.5-6.9Z" /><circle cx="7.8" cy="11" r="1.1" /><circle cx="10.5" cy="7.4" r="1.1" /><circle cx="15" cy="7.6" r="1.1" /></>,
  emails: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></>,
  site: <><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></>,
  coupon: <><path d="M3.5 8.5a2 2 0 0 0 0 7V18a1.5 1.5 0 0 0 1.5 1.5h14A1.5 1.5 0 0 0 20.5 18v-2.5a2 2 0 0 1 0-7V6A1.5 1.5 0 0 0 19 4.5H5A1.5 1.5 0 0 0 3.5 6v2.5Z" /><path d="m9.5 14.5 5-5" /><circle cx="9.8" cy="9.8" r=".9" /><circle cx="14.2" cy="14.2" r=".9" /></>,
  home: <><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1V11Z" /></>,
};

export function AdminIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

type Item = { href: string; label: string; icon: string; badge?: number };

const SECTIONS: Item[] = [
  { href: "/admin#overview", label: "সারসংক্ষেপ", icon: "overview" },
  { href: "/admin#receipts", label: "TrxID মেলান", icon: "receipts" },
  { href: "/admin#orders", label: "অর্ডার", icon: "orders" },
  { href: "/admin#methods", label: "পেমেন্ট মেথড", icon: "methods" },
  { href: "/admin#bkash", label: "বিকাশ গেটওয়ে", icon: "bkash" },
  { href: "/admin#support", label: "সাপোর্ট (WhatsApp)", icon: "support" },
];
const PAGES: Item[] = [
  { href: "/admin/designs", label: "ডিজাইন ও দাম", icon: "designs" },
  { href: "/admin/showcase", label: "হোমের লাইভ ডিজাইন", icon: "designs" },
  { href: "/admin/coupons", label: "কুপন কোড", icon: "coupon" },
  { href: "/admin/emails", label: "ইমেইল টেমপ্লেট", icon: "emails" },
];

/** Follows which section of /admin is on screen, so the sidebar can light it up. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    if (!enabled) return;
    const ids = SECTIONS.map((s) => s.href.split("#")[1]);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const line = 140;
      let cur = ids[0];
      for (const el of els) if (el.getBoundingClientRect().top - line <= 0) cur = el.id;
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = els[els.length - 1]?.id ?? cur;
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);
  return active;
}

function Mark() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0 drop-shadow-[0_6px_10px_rgba(0,0,0,.35)]" aria-hidden>
      <path d="M4 12 L20 3 L36 12 V32 a4 4 0 0 1 -4 4 H8 a4 4 0 0 1 -4 -4 Z" fill="#c2361f" />
      <path d="M4 12 L20 23 L36 12" fill="none" stroke="#faf5ec" strokeWidth="2" />
      <circle cx="20" cy="23" r="6" fill="#e9a826" />
      <path d="M20 19.5 c-2 2 -2 5 0 7 c2 -2 2 -5 0 -7z" fill="#c2361f" />
    </svg>
  );
}

export default function AdminShell({ pending, email, children }: { pending: number; email: string; children: React.ReactNode }) {
  const path = usePathname();
  const onMain = path === "/admin";
  const active = useActiveSection(onMain);
  const isOn = (it: Item) => (it.href.includes("#") ? onMain && it.href.endsWith(`#${active}`) : it.href.startsWith("/admin/") && path.startsWith(it.href));
  const sections = SECTIONS.map((s) => (s.icon === "orders" ? { ...s, badge: pending } : s));
  const current = [...sections, ...PAGES].find(isOn);

  const link = (it: Item, dense = false) => {
    const on = isOn(it);
    return (
      <Link
        key={it.href}
        href={it.href}
        aria-current={on ? "page" : undefined}
        className={
          dense
            ? `flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition ${on ? "bg-paper text-ink shadow-md" : "text-paper/75 hover:bg-white/10 hover:text-paper"}`
            : `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition ${on ? "bg-gradient-to-r from-white/[.14] to-white/[.04] text-paper shadow-[inset_0_1px_0_rgba(255,255,255,.12)]" : "text-paper/65 hover:bg-white/[.06] hover:text-paper"}`
        }
      >
        {!dense && <span className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-turmeric transition ${on ? "opacity-100" : "opacity-0"}`} />}
        <AdminIcon name={it.icon} className={dense ? "h-4 w-4" : `h-5 w-5 ${on ? "text-turmeric" : "text-paper/50 group-hover:text-paper/80"}`} />
        <span className="flex-1 truncate">{it.label}</span>
        {!!it.badge && (
          <span className="min-w-6 rounded-full bg-sindoor-500 px-1.5 py-0.5 text-center text-xs font-semibold text-paper shadow-[0_0_0_3px_rgba(194,54,31,.25)]">{it.badge}</span>
        )}
      </Link>
    );
  };

  return (
    <div className="admin min-h-screen bg-[#f6f0e4] lg:grid lg:grid-cols-[272px_1fr]">
      {/* Desktop sidebar: stays put while the page scrolls. */}
      <aside className="admin-rail sticky top-0 hidden h-screen flex-col overflow-y-auto px-4 py-6 text-paper lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <Mark />
          <span className="leading-none">
            <span className="block text-xl font-bold">দাওয়াতনামা</span>
            <span className="mt-1 block text-[10px] tracking-[.35em] text-turmeric/80 uppercase" style={{ fontFamily: "var(--f-fraunces)" }}>Admin studio</span>
          </span>
        </Link>

        <p className="mt-9 px-3 text-xs text-paper/40">পরিচালনা</p>
        <nav className="mt-2 space-y-1">{sections.map((s) => link(s))}</nav>

        <p className="mt-7 px-3 text-xs text-paper/40">সাইট</p>
        <nav className="mt-2 space-y-1">{PAGES.map((s) => link(s))}</nav>

        <div className="mt-auto space-y-1 pt-8">
          {link({ href: "/", label: "সাইট দেখুন", icon: "site" })}
          {link({ href: "/dashboard", label: "আমার ড্যাশবোর্ড", icon: "home" })}
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[.05] p-3">
            <p className="text-xs text-paper/45">লগইন করা আছেন</p>
            <p className="mt-0.5 truncate text-sm text-paper/90" style={{ fontFamily: "var(--f-poppins)" }}>{email}</p>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Mobile and tablet: one fixed bar with the logo and a sliding row of sections. */}
        <header className="admin-rail sticky top-0 z-40 text-paper shadow-lg lg:hidden">
          <div className="flex items-center justify-between px-4 pt-3">
            <Link href="/admin" className="flex items-center gap-2"><Mark /><span className="text-lg font-bold">অ্যাডমিন</span></Link>
            <Link href="/" className="flex items-center gap-1 text-sm text-paper/75"><AdminIcon name="site" className="h-4 w-4" />সাইট</Link>
          </div>
          <nav className="no-scrollbar mt-2 flex gap-1 overflow-x-auto px-3 pb-3">{[...sections, ...PAGES].map((s) => link(s, true))}</nav>
        </header>

        {/* Desktop top bar: fixed at the top of the content column. */}
        <header className="sticky top-0 z-30 hidden items-center justify-between border-b border-line bg-[#f6f0e4]/85 px-10 py-4 backdrop-blur-md lg:flex">
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <span>অ্যাডমিন</span><span className="text-ink/25">/</span>
            <span className="font-semibold text-ink">{current?.label ?? "সারসংক্ষেপ"}</span>
          </div>
          <div className="flex items-center gap-3">
            {pending > 0 && (
              <Link href="/admin?status=pending#orders" className="flex items-center gap-2 rounded-full bg-sindoor-50 px-4 py-1.5 text-sm text-sindoor-600 ring-1 ring-sindoor-200 transition hover:bg-sindoor-100">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sindoor-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-sindoor-500" /></span>
                {pending}টা পেমেন্ট যাচাই বাকি
              </Link>
            )}
            <Link href="/" target="_blank" className="btn btn-ghost px-4 py-1.5 text-sm"><AdminIcon name="site" className="h-4 w-4" />সাইট দেখুন</Link>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
