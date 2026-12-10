import Link from "next/link";
import Logo from "@/components/site/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <Logo />
      <p className="t-num mt-10 text-7xl text-sindoor/25">৪০৪</p>
      <h1 className="t-h2 mt-2" style={{ fontFamily: "var(--f-un)" }}>এই দাওয়াতটি খুঁজে পাওয়া যায়নি</h1>
      <p className="t-body mt-3 max-w-md">লিংকটা হয়তো ভুল টাইপ হয়েছে, অথবা দাওয়াতটি এখনো প্রকাশ হয়নি। যিনি পাঠিয়েছেন, তাঁর কাছে লিংকটা আরেকবার চেয়ে নিন।</p>
      <p className="t-small mt-2">This invitation doesn&apos;t exist or isn&apos;t published yet. Please ask the host for the link again.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-dark px-5 py-2.5">দাওয়াতনামা হোম</Link>
        <Link href="/designs" className="btn btn-ghost px-5 py-2.5">ডিজাইনগুলো দেখুন</Link>
      </div>
    </main>
  );
}
