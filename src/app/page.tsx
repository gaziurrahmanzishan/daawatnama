import Link from "next/link";
import DesignCard from "@/components/site/DesignCard";
import PhoneFrame from "@/components/site/PhoneFrame";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { OPENINGS } from "@/designs/openings";
import { DESIGNS, TIER_PRICE } from "@/designs/registry";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

const FEATURES = [
  { icon: "✉️", bn: ["প্রত্যেক অতিথির নামে লিংক", "“প্রিয় রহিম চাচা” লেখা আলাদা লিংক, কে কবে খুলল তাও দেখবেন।"], en: ["A link with every guest's name", "Each guest gets a link that greets them by name, and you see who opened it."] },
  { icon: "👪", bn: ["পরিবার ও দল অনুযায়ী অনুষ্ঠান", "বর পক্ষ শুধু ওয়ালিমা, কাছের মানুষ সব অনুষ্ঠান: কে কোনটা দেখবে আপনি ঠিক করুন।"], en: ["Events by family or group", "Show only the walima to some, every event to close family. You decide."] },
  { icon: "✅", bn: ["অনুষ্ঠানভিত্তিক RSVP", "কে আসছেন, কতজন আসছেন, আলাদা আলাদা অনুষ্ঠানের জন্য।"], en: ["RSVP for each event", "Who is coming and how many, separately for every event."] },
  { icon: "💌", bn: ["শুভকামনার দেয়াল", "অতিথিদের শুভেচ্ছা, আপনি অনুমোদন দিলে তবেই প্রকাশ পাবে।"], en: ["A wall of wishes", "Guests leave wishes; they show only after you approve."] },
  { icon: "🍽️", bn: ["ক্যাটারারের জন্য হিসাব", "এক ক্লিকে প্রতিটি অনুষ্ঠানের মোট প্লেট সংখ্যা ডাউনলোড।"], en: ["Caterer headcount", "Download total plates for every event in one click."] },
  { icon: "📲", bn: ["হোয়াটসঅ্যাপে পাঠান ও রিমাইন্ডার", "প্রতিটি অতিথির কাছে এক ট্যাপে পাঠান, যারা উত্তর দেননি তাদের মনে করিয়ে দিন।"], en: ["WhatsApp sending & reminders", "Send to each guest in one tap and nudge those who haven't replied."] },
  { icon: "🗺️", bn: ["ম্যাপ ও পথনির্দেশ", "ভেন্যু খুঁজে বসিয়ে দিন, অতিথিরা এক ট্যাপে পথ পাবেন।"], en: ["Maps & directions", "Search the venue once; guests get directions in a tap."] },
  { icon: "🎨", bn: ["AI দিয়ে নিজস্ব ছবি", "আপনার থিম লিখুন, Gemini AI বানিয়ে দেবে একদম নতুন কভার আর্ট।"], en: ["Your own AI artwork", "Describe a theme and Gemini AI paints a one-of-a-kind cover."] },
  { icon: "🔤", bn: ["বাংলা ও ইংরেজি", "অতিথি নিজেই ভাষা বদলাতে পারবেন, সংখ্যা ও তারিখও বাংলায়।"], en: ["Bangla & English", "Guests switch language themselves; dates and numbers too."] },
];

const FAQ = [
  { bn: ["দাওয়াতপত্র কতদিন অনলাইনে থাকবে?", "অনুষ্ঠানের পর অন্তত এক বছর লিংক চালু থাকবে, স্মৃতি হিসেবে রেখে দিতে পারবেন।"], en: ["How long does the invitation stay online?", "At least a year after your event, so you can keep it as a keepsake."] },
  { bn: ["পেমেন্ট কীভাবে করব?", "বিকাশ বা নগদে পেমেন্ট করে ট্রানজেকশন আইডি দিন। যাচাইয়ের পর আপনার দাওয়াত প্রকাশ হবে।"], en: ["How do I pay?", "Pay with bKash or Nagad and enter the transaction ID. We publish once it's verified."] },
  { bn: ["প্রকাশের পর কি কিছু বদলানো যায়?", "হ্যাঁ, যতবার খুশি। বদল সাথে সাথে সব লিংকে দেখা যাবে।"], en: ["Can I edit after publishing?", "Yes, any time. Changes show on every link instantly."] },
  { bn: ["কতজন অতিথির লিংক বানানো যাবে?", "প্রতি দাওয়াতে ৩০০ জন পর্যন্ত ব্যক্তিগত লিংক ফ্রি। আরও লাগলে জানাবেন।"], en: ["How many personal guest links can I make?", "Up to 300 personal links free with every invitation. Need more? Just ask."] },
  { bn: ["অ্যাপ নামাতে হবে?", "না। অতিথিরা যেকোনো ফোনের ব্রাউজারে খুলবেন, কিছু ইনস্টল লাগবে না।"], en: ["Do guests need an app?", "No. It opens in any phone browser, nothing to install."] },
];

export default async function Home() {
  const lang = await siteLang();
  const bn = lang === "bn";
  const L = (x: { bn: string[]; en: string[] }) => (bn ? x.bn : x.en);

  return (
    <>
      <SiteHeader lang={lang} />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-turmeric/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 top-40 h-80 w-80 rounded-full bg-sindoor/15 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
            <div>
              <p className="inline-block rounded-full border border-sindoor/30 bg-sindoor/5 px-3 py-1 text-sm text-sindoor">
                {bn ? "বিয়ে · হলুদ · ওয়ালিমা · জন্মদিন · আকিকা" : "Wedding · Holud · Walima · Birthday · Aqiqah"}
              </p>
              <h1 className="mt-5 text-5xl leading-[1.15] md:text-6xl" style={{ fontFamily: bn ? "var(--f-galada)" : "var(--f-fraunces)" }}>
                {bn ? <>দাওয়াত হোক <span className="text-sindoor">মনে রাখার মতো</span></> : <>Invitations worth <span className="text-sindoor">remembering</span></>}
              </h1>
              <p className="mt-5 max-w-lg text-lg text-ink-soft">
                {bn
                  ? "অ্যানিমেশনে খোলা ডিজিটাল দাওয়াতপত্র, প্রতিটি অতিথির নামে আলাদা লিংক। RSVP, শুভকামনা, ম্যাপ আর ড্যাশবোর্ড — সব এক জায়গায়, দশ মিনিটে তৈরি।"
                  : "Digital invitations that open with an animation, with a personal link for every guest. RSVPs, wishes, maps and a dashboard, all in one place, ready in ten minutes."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/dashboard/new" className="rounded-full bg-sindoor px-6 py-3 text-paper shadow-lg shadow-sindoor/30 hover:bg-sindoor-dark">
                  {bn ? "ফ্রি-তে বানানো শুরু করুন" : "Start for free"}
                </Link>
                <Link href="/designs" className="rounded-full border border-ink/20 px-6 py-3 hover:bg-ink/5">
                  {bn ? "ডিজাইনগুলো দেখুন" : "Browse designs"}
                </Link>
              </div>
              <p className="mt-4 text-sm text-ink-soft">
                {bn ? `বানানো ও প্রিভিউ ফ্রি। প্রকাশের সময় মাত্র ৳${num(TIER_PRICE.classic, lang)} থেকে।` : `Building and previewing is free. Publish from just ৳${TIER_PRICE.classic}.`}
              </p>
            </div>
            <div className="relative flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero-landing.webp" alt="" aria-hidden width={720} height={960} fetchPriority="high"
                className="absolute -left-2 top-6 hidden w-64 rotate-[-9deg] rounded-3xl object-cover shadow-2xl ring-8 ring-white md:block lg:-left-6 lg:w-72" />
              <PhoneFrame src="/demo-jamdani" className="rotate-[-3deg]" />
              <div className="absolute -bottom-4 right-4 hidden w-56 rotate-3 rounded-2xl bg-white p-4 shadow-xl md:block">
                <p className="text-xs text-ink-soft">{bn ? "আজকের RSVP" : "RSVPs today"}</p>
                <p className="text-2xl font-semibold text-leaf">+{num(18, lang)} {bn ? "জন আসছেন" : "attending"}</p>
                <div className="mt-2 h-2 rounded-full bg-paper-2"><div className="h-2 w-3/4 rounded-full bg-leaf" /></div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-center text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "তিন ধাপে দাওয়াত" : "Three steps to send"}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: 1, bn: ["ডিজাইন বাছুন", "আমাদের নিজস্ব দেশি নকশার ডিজাইন থেকে পছন্দেরটা নিন।"], en: ["Pick a design", "Choose from our own designs inspired by Bangladeshi craft."] },
              { n: 2, bn: ["তথ্য দিন, লাইভ দেখুন", "নাম, তারিখ, ভেন্যু লিখুন; পাশেই সাথে সাথে দেখবেন কেমন দেখাচ্ছে।"], en: ["Fill in, watch it live", "Names, dates, venues; see every change instantly beside you."] },
              { n: 3, bn: ["লিংক পাঠান", "অতিথিদের নাম যোগ করে হোয়াটসঅ্যাপে পাঠিয়ে দিন, বাকিটা ড্যাশবোর্ডে।"], en: ["Send links", "Add guests, send on WhatsApp, track everything on your dashboard."] },
            ].map((s) => (
              <div key={s.n} className="rounded-3xl border border-ink/10 bg-white/60 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-turmeric text-lg font-semibold">{num(s.n, lang)}</span>
                <p className="mt-4 text-xl font-semibold">{L(s)[0]}</p>
                <p className="mt-2 text-ink-soft">{L(s)[1]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* DESIGNS */}
        <section className="bg-paper-2 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "দেশের সুতোয় বোনা ডিজাইন" : "Designs woven from home"}</h2>
                <p className="mt-2 text-ink-soft">{bn ? "নকশি কাঁথা, জামদানি, রিকশা আর্ট, শাপলা — প্রতিটি ডিজাইন আমাদের নিজের আঁকা।" : "Nakshi kantha, jamdani, rickshaw art, shapla — every design drawn by us."}</p>
              </div>
              <Link href="/designs" className="hidden text-sm underline md:block">{bn ? "সব ডিজাইন →" : "All designs →"}</Link>
            </div>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {DESIGNS.slice(0, 4).map((d) => <DesignCard key={d.id} design={d} lang={lang} />)}
            </div>
          </div>
        </section>

        {/* OPENINGS */}
        <section className="mx-auto max-w-6xl px-5 py-16 text-center">
          <h2 className="text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? `${num(OPENINGS.length, lang)}টি খোলার অ্যানিমেশন` : `${OPENINGS.length} opening animations`}</h2>
          <p className="mt-2 text-ink-soft">{bn ? "অতিথি ছুঁয়ে দিলেই খুলবে আপনার দাওয়াত — যেকোনো ডিজাইনে যেকোনোটা।" : "Your invitation opens with a touch. Mix any animation with any design."}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {OPENINGS.map((o) => (
              <span key={o.id} className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm">{t(o.name, lang)}</span>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <h2 className="text-center text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "যা যা পাচ্ছেন" : "Everything included"}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={i} className="rounded-3xl border border-ink/10 bg-white/70 p-6">
                <span className="text-3xl">{f.icon}</span>
                <p className="mt-3 text-lg font-semibold">{L(f)[0]}</p>
                <p className="mt-1 text-ink-soft">{L(f)[1]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PRICING teaser */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="rounded-[36px] bg-ink px-8 py-12 text-paper md:flex md:items-center md:justify-between">
            <div>
              <h2 className="text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "একবারই পেমেন্ট, কোনো সাবস্ক্রিপশন নেই" : "Pay once. No subscription."}</h2>
              <p className="mt-2 text-paper/70">
                {bn ? `ক্লাসিক ৳${num(TIER_PRICE.classic, lang)} · সিগনেচার ৳${num(TIER_PRICE.signature, lang)} · প্রিমিয়াম ৳${num(TIER_PRICE.premium, lang)}` : `Classic ৳${TIER_PRICE.classic} · Signature ৳${TIER_PRICE.signature} · Premium ৳${TIER_PRICE.premium}`}
              </p>
            </div>
            <Link href="/pricing" className="mt-6 inline-block rounded-full bg-turmeric px-6 py-3 text-ink md:mt-0">{bn ? "বিস্তারিত দেখুন" : "See pricing"}</Link>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-16">
          <h2 className="text-center text-4xl" style={{ fontFamily: "var(--font-brand)" }}>{bn ? "প্রশ্নোত্তর" : "Questions"}</h2>
          <div className="mt-8 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white/70">
            {FAQ.map((f, i) => (
              <details key={i} className="group p-5">
                <summary className="cursor-pointer list-none font-semibold">{L(f)[0]}<span className="float-right transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-ink-soft">{L(f)[1]}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
