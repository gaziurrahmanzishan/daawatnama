import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";
import { siteLang } from "@/lib/site-lang";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "দাওয়াতনামা · Daawatnama — অ্যানিমেটেড ডিজিটাল দাওয়াত", template: "%s · Daawatnama" },
  description: "বিয়ে, গায়ে হলুদ, ওয়ালিমা, জন্মদিনের জন্য অ্যানিমেটেড ডিজিটাল দাওয়াতপত্র। প্রতিটি অতিথির নামে আলাদা লিংক, RSVP, শুভকামনা আর ড্যাশবোর্ড।",
  openGraph: { siteName: "Daawatnama", type: "website", locale: "bn_BD", images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "দাওয়াতনামা" }] },
  twitter: { card: "summary_large_image", images: ["/og-default.jpg"] },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await siteLang();
  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
