import Link from "next/link";
import { BigPreviewButton, BigPreviewProvider } from "@/components/site/BigPreview";
import CustomSection from "@/components/site/CustomSection";
import LiveDesignCard from "@/components/site/LiveDesignCard";
import LivePhone from "@/components/site/LivePhone";
import PhoneFrame from "@/components/site/PhoneFrame";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { OPENINGS } from "@/designs/openings";
import { TIERS } from "@/designs/registry";
import Icon from "@/components/site/Icon";
import { liveCatalog } from "@/lib/catalog";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

const FEATURES = [
  { icon: "link", bn: ["প্রত্যেক অতিথির নামে আলাদা লিংক", "খুললেই লেখা “প্রিয় রহিম চাচা”। কে কখন দাওয়াত খুললেন, তাও আপনি দেখবেন।"], en: ["A link in every guest's name", "It opens with “Dear Uncle Rahim”, and you can see who opened it and when."] },
  { icon: "family", bn: ["পরিবার ও দল ধরে অনুষ্ঠান", "কেউ দেখবেন শুধু ওয়ালিমা, কাছের মানুষেরা সব অনুষ্ঠান। কে কোনটা পাবেন, ঠিক করবেন আপনি।"], en: ["Events by family or group", "Some guests see only the walima, close family sees everything. You decide."] },
  { icon: "check", bn: ["প্রতিটি অনুষ্ঠানের আলাদা RSVP", "কে আসছেন, সাথে কতজন, কোন অনুষ্ঠানে, সব এক তালিকায়।"], en: ["RSVP for every event", "Who is coming, with how many, to which event, all in one list."] },
  { icon: "heart", bn: ["শুভকামনার দেয়াল", "অতিথিরা দোয়া আর শুভেচ্ছা লিখে যান। আপনি অনুমোদন দিলে তবেই সবাই দেখতে পাবেন।"], en: ["A wall of wishes", "Guests leave blessings and wishes. They appear only after you approve."] },
  { icon: "plate", bn: ["ক্যাটারারের জন্য প্লেটের হিসাব", "প্রতিটি অনুষ্ঠানে মোট কতজন, এক ক্লিকে ডাউনলোড করে বাবুর্চির হাতে দিন।"], en: ["Plate count for the caterer", "Download the headcount for every event in one click."] },
  { icon: "send", bn: ["হোয়াটসঅ্যাপে পাঠান, মনে করিয়ে দিন", "এক ট্যাপে প্রত্যেকের কাছে পাঠান। যাঁরা এখনো উত্তর দেননি, তাঁদের আলতো করে মনে করিয়ে দিন।"], en: ["Send on WhatsApp, nudge politely", "Send to each guest in one tap, and gently remind those who haven't replied."] },
  { icon: "pin", bn: ["পথনির্দেশ ও ক্যালেন্ডার", "অতিথি এক ট্যাপে গুগল ম্যাপে ভেন্যুর পথ পাবেন, আর তারিখটা তুলে নেবেন নিজের ক্যালেন্ডারে।"], en: ["Directions and calendar", "Guests get directions in Google Maps and save the date to their calendar in a tap."] },
  { icon: "photo", bn: ["আপনাদের গল্প ও ছবি", "প্রথম দেখা থেকে বিয়ে পর্যন্ত গল্প, ছবির গ্যালারি, ড্রেস কোড আর প্রিয় গান।"], en: ["Your story and photos", "Your story from first meeting to wedding day, a photo gallery, dress code and a favourite song."] },
  { icon: "mic", bn: ["বাংলায় বলুন, লেখা হয়ে যাবে", "প্রতিটি ঘরে ভয়েস টাইপিং। আর দাওয়াত বাংলা, ইংরেজি বা দুই ভাষাতেই, অতিথি নিজে বদলাতে পারবেন।"], en: ["Speak in Bangla, it types for you", "Voice typing in every field, and invitations in Bangla, English or both."] },
];

const STEPS = [
  { bn: ["ডিজাইন বাছুন", "জামদানি, নকশি কাঁথা, গাঁদা, শাপলা — দেশের কারুকাজে আঁকা ডিজাইন থেকে পছন্দেরটা নিন।"], en: ["Choose a design", "Jamdani, nakshi kantha, marigold, shapla: pick from designs drawn from Bangladeshi craft."] },
  { bn: ["নিজের মতো সাজান", "নাম, তারিখ, ভেন্যু আর কথাগুলো লিখুন। যা বদলাবেন, পাশেই সাথে সাথে দেখবেন।"], en: ["Make it yours", "Add names, dates, venues and your words. Every change shows beside you instantly."] },
  { bn: ["লিংক পাঠান", "অতিথিদের নাম যোগ করে হোয়াটসঅ্যাপে পাঠান। কে আসছেন, ড্যাশবোর্ডেই দেখবেন।"], en: ["Send the links", "Add your guests and send on WhatsApp. Watch the replies on your dashboard."] },
];

const FAQ = [
  { bn: ["বানাতে কি টাকা লাগে?", "না। ডিজাইন বাছাই, সব তথ্য লেখা আর প্রিভিউ দেখা সম্পূর্ণ ফ্রি। পছন্দ হলে প্রকাশ করার সময় একবার পেমেন্ট করবেন।"], en: ["Does it cost anything to build?", "No. Choosing a design, filling it in and previewing are free. You pay once, only when you publish."] },
  { bn: ["পেমেন্ট কীভাবে করব?", "বিকাশে সেন্ড মানি করে ট্রানজেকশন আইডি (TrxID) দিন। টাকা মিলে গেলেই আপনার দাওয়াত প্রকাশ হয়ে যাবে।"], en: ["How do I pay?", "Send money with bKash and enter the transaction ID (TrxID). Your invitation goes live as soon as the payment is matched."] },
  { bn: ["প্রকাশের পরে কি কিছু বদলানো যাবে?", "হ্যাঁ, যতবার খুশি। নাম, সময়, ভেন্যু বদলালে সাথে সাথে সব অতিথির লিংকে দেখা যাবে, নতুন করে পাঠাতে হবে না।"], en: ["Can I edit after publishing?", "Yes, as often as you like. Changes appear on every guest's link at once; no need to resend."] },
  { bn: ["কতজন অতিথির জন্য আলাদা লিংক বানানো যাবে?", "প্রতিটি দাওয়াতে ৩০০ জন পর্যন্ত অতিথির নামে আলাদা লিংক, কোনো বাড়তি খরচ ছাড়া। আরও লাগলে আমাদের জানান।"], en: ["How many personal guest links can I make?", "Up to 300 personal links per invitation at no extra cost. Need more? Just ask us."] },
  { bn: ["অতিথিদের কি কোনো অ্যাপ নামাতে হবে?", "না। লিংকে চাপ দিলেই যেকোনো ফোনের ব্রাউজারে খুলে যাবে। কিছু ইনস্টল করতে হবে না।"], en: ["Do guests need an app?", "No. The link opens in any phone browser; nothing to install."] },
  { bn: ["দাওয়াত কতদিন অনলাইনে থাকবে?", "শেষ অনুষ্ঠানের পরেও অন্তত এক বছর। স্মৃতি হিসেবে রেখে দিতে পারবেন।"], en: ["How long does it stay online?", "At least a year after your last event, so you can keep it as a keepsake."] },
];

export default async function Home() {
  const [lang, { visible: DESIGNS, tierPrice: TIER_PRICE, featured }] = await Promise.all([siteLang(), liveCatalog()]);
  const bn = lang === "bn";
  const L = (x: { bn: string[]; en: string[] }) => (bn ? x.bn : x.en);

  return (
    <>
      <SiteHeader lang={lang} />
      <BigPreviewProvider bn={bn}>
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-turmeric/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 top-40 h-80 w-80 rounded-full bg-sindoor/15 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_1fr] md:pb-24 md:pt-20">
            <div>
              <p className="t-eyebrow">{bn ? "বিয়ে · গায়ে হলুদ · ওয়ালিমা · জন্মদিন · আকিকা" : "Weddings · Holud · Walima · Birthdays · Aqiqah"}</p>
              <h1 className="t-display mt-5">
                {bn ? <>দাওয়াত হোক<br /><span className="text-sindoor">মনে রাখার মতো</span></> : <>Invitations worth <span className="text-sindoor">remembering</span></>}
              </h1>
              <p className="t-lead mt-6 max-w-xl">
                {bn
                  ? "ফিতা খুলে ধীরে ধীরে মেলে ধরা এক অ্যানিমেটেড দাওয়াতপত্র, যা প্রত্যেক অতিথির কাছে যায় তাঁর নিজের নামে। কে আসছেন, কতজন আসছেন, সব দেখবেন এক জায়গায়।"
                  : "An animated invitation that unties its ribbon and unfolds for each guest, in their own name. See who is coming, and with how many, all in one place."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/#designs" className="btn btn-primary px-7 py-3.5 text-base">
                  {bn ? "দাওয়াত বানানো শুরু করুন" : "Start your invitation"} <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <Link href="/demo-jamdani" target="_blank" className="btn btn-ghost px-6 py-3.5 text-base">
                  {bn ? "একটি নমুনা খুলে দেখুন" : "Open a sample"}
                </Link>
              </div>
              <p className="t-small mt-5 flex items-center gap-2">
                <Icon name="shield" className="h-4 w-4 text-leaf" />
                {bn ? `বানানো ও প্রিভিউ সম্পূর্ণ ফ্রি। পছন্দ হলে তবেই পেমেন্ট, ৳${num(TIER_PRICE.standard, lang)} থেকে।` : `Free to build and preview. Pay only when you publish, from ৳${TIER_PRICE.standard}.`}
              </p>
            </div>
            <div className="relative flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero-landing.webp" alt="" aria-hidden width={720} height={960} fetchPriority="high"
                className="absolute -left-2 top-6 hidden w-64 rotate-[-9deg] rounded-3xl object-cover shadow-2xl ring-8 ring-white md:block lg:-left-6 lg:w-72" />
              <PhoneFrame src="/demo-jamdani" className="rotate-[-3deg]" />
              <div className="absolute -bottom-4 right-4 hidden w-56 rotate-3 rounded-2xl bg-white p-4 shadow-xl md:block">
                <p className="t-small">{bn ? "আজকের উত্তর" : "Replies today"}</p>
                <p className="t-num text-2xl text-leaf">+{num(18, lang)} {bn ? "জন আসছেন" : "attending"}</p>
                <div className="mt-2 h-2 rounded-full bg-paper-2"><div className="h-2 w-3/4 rounded-full bg-leaf" /></div>
              </div>
            </div>
          </div>
          {/* proof strip */}
          <div className="relative border-y border-ink/10 bg-white/50">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-5 px-5 py-6 md:grid-cols-4">
              {[
                [num(DESIGNS.length, lang) + (bn ? "টি" : ""), bn ? "নিজস্ব ডিজাইন" : "original designs"],
                [num(OPENINGS.length, lang) + (bn ? "টি" : ""), bn ? "খোলার অ্যানিমেশন" : "opening animations"],
                [num(300, lang), bn ? "অতিথির নামে লিংক" : "named guest links"],
                [bn ? "২" : "2", bn ? "ভাষা: বাংলা ও ইংরেজি" : "languages: Bangla & English"],
              ].map(([n, l]) => (
                <div key={l} className="text-center">
                  <dt className="t-num text-3xl text-ink">{n}</dt>
                  <dd className="t-small mt-0.5">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* EXPERIENCE: one design, chosen at /admin/showcase, playing live */}
        {featured && (
          <section className="relative overflow-hidden py-20 md:py-24" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${featured.colors.surface} 0%, ${featured.colors.bg} 55%, ${featured.colors.bg} 100%)`, color: featured.colors.ink }}>
            {featured.layers?.fabric && <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `url(${featured.layers.fabric}) 0 0 / 360px auto repeat` }} />}
            <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[1fr_auto_1fr]">
              <div className="text-center md:text-right">
                <p className={`text-sm font-bold uppercase opacity-70 ${bn ? "" : "tracking-[0.25em]"}`}>{bn ? "নিজের চোখে দেখুন" : "Experience our product"}</p>
                <h2 className="t-display mt-4" style={{ color: featured.colors.accent }}>{t(featured.name, lang)}</h2>
                <p className="mt-3 text-lg opacity-80">{t(featured.tagline, lang)}</p>
              </div>
              <div className="mx-auto w-[270px] sm:w-[300px]">
                <LivePhone design={featured.id} size="lg" poster={featured.thumb ?? featured.art} posterFilter={featured.thumb ? undefined : featured.artFilter} bg={featured.colors.bg} label={t(featured.name, lang)} />
              </div>
              <div className="flex flex-col items-center gap-3 md:items-start">
                <p className="max-w-xs text-center opacity-80 md:text-left">{bn ? "অতিথিরা ঠিক এভাবেই দেখবেন: খুলে যায়, ধীরে ধীরে নামে, প্রতিটা অংশ জীবন্ত।" : "Exactly what your guests see: it opens, glides down, every part alive."}</p>
                <BigPreviewButton item={{ id: featured.id, name: t(featured.name, lang), price: `৳${num(featured.price, lang)}` }} className="btn btn-primary px-6 py-3.5 text-base">
                  {bn ? "বড় করে দেখুন" : "See it bigger"} <span aria-hidden>⤢</span>
                </BigPreviewButton>
                <Link href={`/start?design=${featured.id}`} className="text-sm font-semibold underline underline-offset-4 opacity-80 hover:opacity-100">{bn ? `এই ডিজাইনে বানান · ৳${num(featured.price, lang)}` : `Use this design · ৳${featured.price}`}</Link>
              </div>
            </div>
          </section>
        )}

        {/* HOW */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="section-head t-center">
            <p className="t-eyebrow centered">{bn ? "কীভাবে কাজ করে" : "How it works"}</p>
            <h2 className="t-h2">{bn ? "দশ মিনিটে তৈরি, এক ট্যাপে সবার কাছে" : "Ready in ten minutes, sent in a tap"}</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={i} className="card relative overflow-hidden p-7">
                <span className="t-num pointer-events-none absolute right-5 top-3 text-[5.5rem] leading-none text-sindoor/[0.07]">{num(i + 1, lang)}</span>
                <span className="t-num flex h-10 w-10 items-center justify-center rounded-full bg-turmeric text-lg text-ink">{num(i + 1, lang)}</span>
                <h3 className="t-h3 mt-5">{L(s)[0]}</h3>
                <p className="t-body mt-2">{L(s)[1]}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* DESIGNS: every design, by package, each one playing live */}
        <section id="designs" className="scroll-mt-16 bg-paper-2 py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="section-head t-center">
              <p className="t-eyebrow centered">{bn ? `${num(DESIGNS.length, lang)}টি ডিজাইন` : `${DESIGNS.length} designs`}</p>
              <h2 className="t-h2">{bn ? "দেশের সুতোয় বোনা ডিজাইন" : "Designs woven from home"}</h2>
              <p className="t-lead">{bn ? "প্রতিটা ফোনে ডিজাইনটা নিজে নিজে চলছে, ঠিক যেভাবে অতিথিরা দেখবেন। যেকোনোটায় চাপ দিলে বড় করে দেখতে পাবেন।" : "Every phone is playing its design live, exactly as guests will see it. Tap any one to see it bigger."}</p>
            </div>
            <nav className="sticky top-[4.6rem] z-20 mx-auto mt-8 flex w-fit max-w-full gap-1.5 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-sm ring-1 ring-ink/10 backdrop-blur no-scrollbar">
              {TIERS.map((tr) => DESIGNS.some((d) => d.tier === tr.id) && (
                <a key={tr.id} href={`#tier-${tr.id}`} className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-paper">
                  {t(tr.name, lang)} <span className="font-normal opacity-60">৳{num(TIER_PRICE[tr.id], lang)}</span>
                </a>
              ))}
              <a href="#custom" className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-sindoor hover:bg-sindoor hover:text-paper">{bn ? "কাস্টমাইজড" : "Customized"}</a>
            </nav>
            {TIERS.map((tr) => {
              const items = DESIGNS.filter((d) => d.tier === tr.id);
              if (!items.length) return null;
              return (
                <div key={tr.id} id={`tier-${tr.id}`} className="mt-16 scroll-mt-32">
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-4">
                    <div>
                      <h3 className="t-h2">{t(tr.name, lang)}</h3>
                      <p className="t-body mt-1">{t(tr.blurb, lang)}</p>
                    </div>
                    <p className="text-right">
                      <span className="t-num text-3xl text-sindoor">৳{num(TIER_PRICE[tr.id], lang)}</span>
                      <span className="block text-xs text-ink-soft">{bn ? `${num(items.length, lang)}টি ডিজাইন · একবারই পেমেন্ট` : `${items.length} designs · pay once`}</span>
                    </p>
                  </div>
                  <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
                    {items.map((d) => <LiveDesignCard key={d.id} design={d} lang={lang} />)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <CustomSection bn={bn} showcase={featured} />

        {/* OPENINGS */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="section-head t-center">
            <p className="t-eyebrow centered">{bn ? "প্রথম দেখা" : "First impression"}</p>
            <h2 className="t-h2">{bn ? "খোলার মুহূর্তটাই আসল চমক" : "The opening is the surprise"}</h2>
            <p className="t-lead">{bn ? `লিংকে চাপ দিতেই অতিথির চোখের সামনে খুলবে খাম, সরবে পর্দা, কিংবা খুলবে রাজকীয় বাক্সের ফিতা। ${num(OPENINGS.length, lang)}টি অ্যানিমেশন, যেকোনো ডিজাইনের সাথে মিলিয়ে নিন।` : `One tap and an envelope opens, a curtain parts or a royal box unties before your guest's eyes. ${OPENINGS.length} animations to pair with any design.`}</p>
          </div>
          <div className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
            {OPENINGS.map((o) => (
              <span key={o.id} className="rounded-full border border-ink/12 bg-white px-4 py-2 text-sm shadow-xs">{t(o.name, lang)}</span>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="scroll-mt-20 bg-white/60 py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="section-head t-center">
              <p className="t-eyebrow centered">{bn ? "যা যা থাকছে" : "What's included"}</p>
              <h2 className="t-h2">{bn ? "দাওয়াত পাঠানো থেকে প্লেট গোনা পর্যন্ত" : "From sending invites to counting plates"}</h2>
              <p className="t-lead">{bn ? "প্রতিটি ডিজাইনে সব সুবিধা আছে। প্যাকেজ বদলালে বদলায় শুধু ডিজাইনের জৌলুস।" : "Every design comes with every feature. Packages differ only in how lavish the design is."}</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <div key={i} className="card card-hover p-6">
                  <span className="icon-tile"><Icon name={f.icon} /></span>
                  <h3 className="t-h3 mt-4">{L(f)[0]}</h3>
                  <p className="t-body mt-1.5">{L(f)[1]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING teaser */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="relative overflow-hidden rounded-[36px] bg-ink px-8 py-12 text-paper md:flex md:items-center md:justify-between md:gap-10 md:px-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-turmeric/20 blur-3xl" />
            <div className="relative max-w-2xl">
              <p className="t-eyebrow !text-turmeric">{bn ? "মূল্য" : "Pricing"}</p>
              <h2 className="t-h2 mt-3">{bn ? "একবারই পেমেন্ট। সাবস্ক্রিপশন নেই, লুকানো খরচও নেই।" : "Pay once. No subscription, no hidden fees."}</h2>
              <p className="mt-3 text-paper/75">
                {bn ? `স্ট্যান্ডার্ড ৳${num(TIER_PRICE.standard, lang)} · প্রিমিয়াম ৳${num(TIER_PRICE.premium, lang)} · ভিআইপি ৳${num(TIER_PRICE.vip, lang)} · কাস্টমাইজড: আলোচনা সাপেক্ষে` : `Standard ৳${TIER_PRICE.standard} · Premium ৳${TIER_PRICE.premium} · VIP ৳${TIER_PRICE.vip} · Customized: on request`}
              </p>
            </div>
            <Link href="/pricing" className="btn relative mt-6 shrink-0 bg-turmeric px-6 py-3 text-ink md:mt-0">{bn ? "প্যাকেজগুলো দেখুন" : "Compare packages"}</Link>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 pb-20">
          <div className="section-head t-center">
            <p className="t-eyebrow centered">{bn ? "প্রশ্নোত্তর" : "FAQ"}</p>
            <h2 className="t-h2">{bn ? "যা জানতে চান" : "Good to know"}</h2>
          </div>
          <div className="card mt-10 divide-y divide-ink/10">
            {FAQ.map((f, i) => (
              <details key={i} className="group p-5 md:p-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold">
                  {L(f)[0]}<span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-2 text-sindoor transition group-open:rotate-45">+</span>
                </summary>
                <p className="t-body mt-2 pr-10">{L(f)[1]}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="mx-auto max-w-6xl px-5">
          <div className="rounded-[36px] border border-sindoor/15 bg-gradient-to-br from-sindoor-50 via-white to-turmeric-50 px-8 py-14 text-center">
            <h2 className="t-h2">{bn ? "আপনার দাওয়াতনামা আজই সাজিয়ে ফেলুন" : "Start your Daawatnama today"}</h2>
            <p className="t-lead mx-auto mt-3 max-w-xl">{bn ? "ডিজাইন বাছুন, নাম লিখুন, দেখুন কেমন লাগে। পছন্দ না হলে এক টাকাও লাগবে না।" : "Pick a design, add your names and see how it looks. If you don't love it, you pay nothing."}</p>
            <Link href="/#designs" className="btn btn-primary mt-7 px-7 py-3.5 text-base">{bn ? "ডিজাইন বাছাই করুন" : "Choose a design"} <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>
      </BigPreviewProvider>
      <SiteFooter lang={lang} />
    </>
  );
}
