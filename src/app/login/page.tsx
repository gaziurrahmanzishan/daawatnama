import Link from "next/link";
import Logo from "@/components/site/Logo";
import { siteLang } from "@/lib/site-lang";
import LoginForm from "./LoginForm";
import { DESIGNS } from "@/designs/registry";
import { num, t } from "@/lib/i18n";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const lang = await siteLang();
  const { next, error } = await searchParams;
  const bn = lang === "bn";
  const nextStr = typeof next === "string" ? next : "/dashboard";
  const picked = DESIGNS.find((d) => nextStr.startsWith("/start?design=") && d.id === nextStr.split("design=")[1]);
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center"><Logo /></Link>
        {picked && (
          <div className="mb-4 flex items-center gap-3 card card-sm p-3">
            <img src={picked.art} style={{ filter: picked.artFilter }} alt="" className="h-16 w-12 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-soft">{bn ? "আপনার বেছে নেওয়া ডিজাইন" : "Your design"}</p>
              <p className="font-semibold">{t(picked.name, lang)} <span className="text-sm font-normal text-sindoor">৳{num(picked.price, lang)}</span></p>
            </div>
            <Link href="/designs" className="text-xs underline">{bn ? "বদলান" : "Change"}</Link>
          </div>
        )}
        <div className="card p-8 shadow-sm">
          <h1 className="text-2xl font-semibold">{picked ? (bn ? "এক ধাপে অ্যাকাউন্ট খুলুন" : "Create your account in one step") : (bn ? "লগইন বা নতুন অ্যাকাউন্ট" : "Log in or sign up")}</h1>
          <p className="mt-1 text-sm text-ink-soft">{bn ? "শুধু ইমেইল দিন। ইমেইলে আসা লিংকে চাপলেই অ্যাকাউন্ট খুলে যাবে আর সোজা আপনার ডিজাইনের এডিটরে চলে যাবেন। পাসওয়ার্ড লাগবে না।" : "Just your email. Tap the link we send and you land straight in your design's editor. No password."}</p>
          {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{lang === "bn" ? "লগইন হয়নি, আবার চেষ্টা করুন।" : "Login failed, please try again."}</p>}
          <LoginForm lang={lang} next={nextStr} />
        </div>
      </div>
    </main>
  );
}
