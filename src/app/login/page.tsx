import { safeNext } from "@/lib/safe-next";
import { liveDesign, liveDesigns } from "@/lib/catalog";
import Link from "next/link";
import Logo from "@/components/site/Logo";
import { siteLang } from "@/lib/site-lang";
import LoginForm from "./LoginForm";
import { num, t } from "@/lib/i18n";

export const metadata = { title: "Log in" };

/** A string of marigolds and mango leaves across the top, like a toran over a wedding gate. */
function Toran() {
  const n = 13;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-20 overflow-hidden">
      <svg viewBox="0 0 390 80" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-6 w-full">
        <path d="M0 6 Q195 18 390 6" fill="none" stroke="#b8862f" strokeWidth="1.6" />
      </svg>
      <div className="relative flex justify-between px-2">
        {Array.from({ length: n }, (_, i) => {
          const len = i % 2 ? 26 : 38;
          return (
            <span key={i} className="toran-drop flex flex-col items-center" style={{ animationDelay: `${i * 0.12}s` }}>
              <span className="w-px" style={{ height: len, background: "#b8862f" }} />
              <span className="h-[15px] w-[15px] rounded-full" style={{ background: i % 3 === 1 ? "radial-gradient(circle at 40% 35%, #ffe07a, #f0b323 55%, #c9810c)" : "radial-gradient(circle at 40% 35%, #ffb066, #f07a1a 55%, #b8510a)", boxShadow: "0 2px 3px rgba(90,40,0,.25)" }} />
              <span className="-mt-0.5 h-[11px] w-[8px]" style={{ background: "linear-gradient(#3f7a3a, #23533f)", clipPath: "polygon(50% 100%, 0 0, 100% 0)" }} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** A phone showing a real invitation design, tilted like it was just handed to you. */
function PhoneMock({ art, filter, bn }: { art: string; filter?: string; bn: boolean }) {
  return (
    <div className="login-phone relative h-[300px] w-[150px] shrink-0 rotate-[8deg] rounded-[30px] bg-[#16130f] p-[6px] shadow-[0_30px_50px_-20px_rgba(60,20,10,.55)]">
      <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#fbf6ec]">
        <img src={art} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(251,246,236,.1) 0%, rgba(251,246,236,.82) 42%, rgba(251,246,236,.95) 70%)" }} />
        <div className="relative flex h-full flex-col items-center justify-end px-3 pb-6 text-center">
          <p className="text-[6px] uppercase tracking-[0.3em] text-[#7a5a44]">{bn ? "বিয়ের দাওয়াত" : "You're invited"}</p>
          <p className="mt-1 text-[26px] leading-none text-[#8a2232]" style={{ fontFamily: "var(--f-greatvibes), var(--f-bn)" }}>Ariyan</p>
          <p className="text-[12px] text-[#b8862f]" style={{ fontFamily: "var(--f-cormorant)" }}>&amp;</p>
          <p className="text-[26px] leading-none text-[#8a2232]" style={{ fontFamily: "var(--f-greatvibes), var(--f-bn)" }}>Mehrin</p>
          <span className="mt-2 h-px w-10 bg-[#b8862f]" />
          <p className="mt-1.5 text-[7px] tracking-[0.15em] text-[#3a2416]">{bn ? "১৯ জানুয়ারি ২০২৭" : "19 · 01 · 2027"}</p>
          <span className="mt-3 rounded-full bg-[#8a2232] px-3 py-1 text-[6px] uppercase tracking-[0.2em] text-[#fbf6ec]">{bn ? "দাওয়াত খুলুন" : "Open"}</span>
        </div>
      </div>
      <span className="absolute left-1/2 top-[9px] h-[5px] w-10 -translate-x-1/2 rounded-full bg-[#16130f]" />
    </div>
  );
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const lang = await siteLang();
  const { next, error } = await searchParams;
  const bn = lang === "bn";
  const nextStr = safeNext(typeof next === "string" ? next : null);
  const picked = (await liveDesigns()).find((d) => nextStr.startsWith("/start?design=") && d.id === nextStr.split("design=")[1]);
  const show = picked ?? (await liveDesign("jamdani"));

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg, #fbeee6 0%, #f8e9e0 55%, #f3e2d6 100%)" }}>
      <Toran />
      <div className="relative mx-auto max-w-md px-5 pb-10 pt-20">
        <header className="flex items-center justify-between">
          <Link href="/"><Logo /></Link>
          <Link href="/designs" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper shadow-md transition hover:-translate-y-0.5">
            {bn ? "ডিজাইন দেখুন" : "See designs"}
          </Link>
        </header>

        <section className="relative mt-10 flex items-start justify-between gap-2">
          <div className="pt-2">
            <p className={`text-xs font-bold uppercase text-sindoor-700 ${bn ? "text-sm tracking-normal" : "tracking-[0.35em]"}`}>{picked ? (bn ? "শুরু করুন" : "Get started") : (bn ? "লগইন" : "Log in")}</p>
            {bn ? (
              <h1 className="mt-4 font-bold leading-[1.02]" style={{ fontFamily: "var(--f-bn)" }}>
                <span className="block text-[3.3rem] text-ink">{picked ? "চলুন," : "আবারও"}</span>
                <span className="block text-[3.6rem] text-[#b5652a]">{picked ? "শুরু করি।" : "স্বাগতম।"}</span>
              </h1>
            ) : (
              <h1 className="mt-4 uppercase leading-[0.9]" style={{ fontFamily: "var(--f-fraunces)", fontWeight: 900, letterSpacing: "-0.02em" }}>
                <span className="block text-[3.6rem] text-ink">{picked ? "Let's" : "Welcome"}</span>
                <span className="block text-[3.9rem] text-[#b5652a]">{picked ? "begin." : "back."}</span>
              </h1>
            )}
            <p className="mt-4 max-w-[13rem] text-sm leading-relaxed text-ink-soft">
              {bn ? "আপনার দাওয়াতনামা, অতিথির তালিকা আর উত্তর, সব এক জায়গায়।" : "Your invitation, guest list and replies, all in one place."}
            </p>
          </div>
          <div className="-mr-3 mt-2"><PhoneMock art={show.art} filter={show.artFilter} bn={bn} /></div>
        </section>

        {picked && (
          <div className="relative mt-8 flex items-center gap-3 rounded-2xl bg-white/70 p-3 backdrop-blur">
            <img src={picked.art} style={{ filter: picked.artFilter }} alt="" className="h-14 w-11 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-soft">{bn ? "আপনার বেছে নেওয়া ডিজাইন" : "Your design"}</p>
              <p className="font-semibold">{t(picked.name, lang)} <span className="text-sm font-normal text-sindoor">৳{num(picked.price, lang)}</span></p>
            </div>
            <Link href="/designs" className="text-xs underline">{bn ? "বদলান" : "Change"}</Link>
          </div>
        )}

        <div className="relative mt-8 rounded-[32px] bg-white px-6 pb-7 pt-2 shadow-[0_30px_60px_-30px_rgba(90,40,20,.35)]">
          {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{bn ? "লগইন করা গেল না। একটু পরে আরেকবার চেষ্টা করুন।" : "We couldn't log you in. Please try again in a moment."}</p>}
          <LoginForm lang={lang} next={nextStr} startMode={picked ? "signup" : "login"} />
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link href="/designs" className="underline underline-offset-4">{bn ? "আগে ডিজাইনগুলো দেখে নিন" : "Browse the designs first"}</Link>
        </p>
      </div>
    </main>
  );
}
