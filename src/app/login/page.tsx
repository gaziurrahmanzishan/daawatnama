import Link from "next/link";
import Logo from "@/components/site/Logo";
import { siteLang } from "@/lib/site-lang";
import LoginForm from "./LoginForm";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const lang = await siteLang();
  const { next, error } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center"><Logo /></Link>
        <div className="rounded-3xl border border-ink/10 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold">{lang === "bn" ? "লগইন বা নতুন অ্যাকাউন্ট" : "Log in or sign up"}</h1>
          <p className="mt-1 text-sm text-ink-soft">{lang === "bn" ? "পাসওয়ার্ড লাগবে না।" : "No password needed."}</p>
          {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{lang === "bn" ? "লগইন হয়নি, আবার চেষ্টা করুন।" : "Login failed, please try again."}</p>}
          <LoginForm lang={lang} next={typeof next === "string" ? next : "/dashboard"} />
        </div>
      </div>
    </main>
  );
}
