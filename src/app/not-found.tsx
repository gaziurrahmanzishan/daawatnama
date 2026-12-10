import Link from "next/link";
import Logo from "@/components/site/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <Logo />
      <h1 className="mt-8 text-3xl" style={{ fontFamily: "var(--f-galada)" }}>দাওয়াতটি খুঁজে পাওয়া যায়নি</h1>
      <p className="mt-2 text-ink-soft">This invitation doesn&apos;t exist or isn&apos;t published yet.</p>
      <Link href="/" className="mt-6 rounded-full bg-ink px-5 py-2.5 text-paper">দাওয়াতনামা হোম</Link>
    </main>
  );
}
