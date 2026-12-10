"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/types";

export default function LangToggle({ lang, className = "" }: { lang: Lang; className?: string }) {
  const router = useRouter();
  return (
    <button
      className={`rounded-full border border-ink/15 px-3 py-1 text-sm hover:bg-ink/5 ${className}`}
      onClick={() => {
        document.cookie = `dn_lang=${lang === "bn" ? "en" : "bn"}; path=/; max-age=31536000`;
        router.refresh();
      }}
    >
      {lang === "bn" ? "English" : "বাংলা"}
    </button>
  );
}
