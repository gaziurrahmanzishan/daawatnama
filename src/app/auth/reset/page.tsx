import Link from "next/link";
import Logo from "@/components/site/Logo";
import { siteLang } from "@/lib/site-lang";
import ResetForm from "./ResetForm";

export const metadata = { title: "New password" };

export default async function ResetPage() {
  const lang = await siteLang();
  const bn = lang === "bn";
  return (
    <main className="flex min-h-screen items-center justify-center px-5" style={{ background: "linear-gradient(180deg, #fbeee6, #f3e2d6)" }}>
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center"><Logo /></Link>
        <div className="rounded-[32px] bg-white p-7 shadow-[0_30px_60px_-30px_rgba(90,40,20,.35)]">
          <h1 className="text-2xl font-bold text-[#7a1f35]">{bn ? "নতুন পাসওয়ার্ড দিন" : "Set a new password"}</h1>
          <ResetForm bn={bn} />
        </div>
      </div>
    </main>
  );
}
