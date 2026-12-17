import CustomIdea from "./CustomIdea";
import LivePhone from "./LivePhone";
import type { Design } from "@/designs/registry";
import { artExists } from "@/lib/art";
import { getPublicSettings, whatsappLink } from "@/lib/settings";

/** Pictures made for this section (see the prompt book); until they are added, close stand-ins from the themes are used. */
const pic = (own: string, standIn: string) => (artExists(own) ? own : standIn);

const STEPS = [
  { bn: ["আপনার আইডিয়া জানান", "কয়েকটা লাইন, কিছু ছবি বা একটা মুড বোর্ড"], en: ["Share your idea", "A few lines, photos or a mood board"] },
  { bn: ["আমরা স্কেচ করি", "আর আপনার সাথে বসে ঠিকঠাক করি"], en: ["We sketch it", "And refine it with you"] },
  { bn: ["আপনি অনুমোদন দেন", "সব ফিচারসহ লাইভ হয়ে যায়"], en: ["You approve", "It goes live with every feature"] },
];

/** "Your theme, brought to life": the made-to-order package. */
export default async function CustomSection({ bn, showcase }: { bn: boolean; showcase?: Design }) {
  const { support } = await getPublicSettings();
  const wa = support?.whatsapp;
  const studio = pic("/site/custom-studio.webp", "/art/jamdani/stage.webp");
  const flatlay = pic("/site/custom-flatlay.webp", "/art/jamdani/fabric-white.webp");
  const sketch = pic("/site/custom-sketch.webp", "/art/kagoj/papers.webp");
  const ownFlatlay = flatlay.startsWith("/site/");

  return (
    <section id="custom" className="relative scroll-mt-20 overflow-hidden bg-[#fbeee6] py-20 md:py-28">
      <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-sindoor/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="t-eyebrow">{bn ? "কাস্টমাইজড" : "Customized"}</p>
          <h2 className="t-display mt-4">
            {bn ? <>আপনার থিম,<br /><span className="text-sindoor">জীবন্ত হয়ে উঠবে।</span></> : <>Your theme,<br /><span className="text-sindoor">brought to life.</span></>}
          </h2>
          <p className="t-lead mt-6 max-w-lg">
            {bn
              ? "আপনার গল্পটা বলুন: ভেন্যু, রং, রীতিনীতি, আর সেই ছোট ছোট খুঁটিনাটি যা শুধু আপনার পরিবারই জানে। আমাদের ডিজাইনাররা তা দিয়ে বানাবেন এমন এক দাওয়াত, যা আর কারও নেই।"
              : "Tell us your story: the venue, the colours, the traditions, the little details only your families know. Our designers turn it into an invitation no one else has."}
          </p>
          <ol className="mt-8 max-w-lg space-y-3">
            {STEPS.map((s, i) => (
              <li key={i} className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3.5 shadow-[0_6px_24px_-14px_rgba(80,20,30,.35)]">
                <span className="t-num flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7a1f33] text-paper">{bn ? "১২৩"[i] : i + 1}</span>
                <span>
                  <b className="block text-[15px] text-ink">{(bn ? s.bn : s.en)[0]}</b>
                  <span className="text-sm text-ink-soft">{(bn ? s.bn : s.en)[1]}</span>
                </span>
              </li>
            ))}
          </ol>
          {wa ? (
            <div className="mt-8 flex flex-wrap gap-3">
              <CustomIdea whatsapp={wa} bn={bn} />
              <a href={whatsappLink(wa, bn ? "আসসালামু আলাইকুম, কাস্টম দাওয়াত নিয়ে কথা বলতে চাই।" : "Hi, I'd like to talk about a custom invitation.")} target="_blank" rel="noopener" className="btn btn-ghost px-6 py-3.5 text-base">
                {bn ? "হোয়াটসঅ্যাপে কথা বলুন" : "WhatsApp us"}
              </a>
            </div>
          ) : null}
        </div>

        {/* collage */}
        <div className="relative mx-auto aspect-[1.12] w-full max-w-[620px]">
          <div className="absolute left-0 top-[4%] w-[62%] overflow-hidden rounded-[28px] shadow-2xl ring-[6px] ring-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={studio} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </div>
          <span className="absolute left-[44%] top-0 z-20 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper shadow-lg">{bn ? "আপনার ভেন্যু" : "Your venue"}</span>

          <div className="absolute bottom-0 right-0 z-10 flex h-[88%] w-[52%] items-center justify-center overflow-hidden rounded-[28px] shadow-2xl ring-[6px] ring-white"
            style={{ background: `url(${flatlay}) center / ${ownFlatlay ? "cover" : "260px auto"} #f6efe6` }}>
            {!ownFlatlay && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/art/nakshi/spool.webp" alt="" aria-hidden loading="lazy" className="absolute -right-6 -top-4 w-[42%] rotate-12" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/art/kagoj/inkpot.webp" alt="" aria-hidden loading="lazy" className="absolute -bottom-4 -left-6 w-[46%] -rotate-6" />
              </>
            )}
            {showcase && (
              <div className="relative w-[52%]">
                <LivePhone design={showcase.id} poster={showcase.thumb ?? showcase.art} posterFilter={showcase.thumb ? undefined : showcase.artFilter} bg={showcase.colors.bg} label={bn ? "লাইভ দাওয়াত" : "Live invitation"} />
              </div>
            )}
          </div>
          <span className="absolute right-[-2%] top-[46%] z-20 rounded-full bg-[#7a1f33] px-3.5 py-1.5 text-xs font-semibold text-paper shadow-lg">{bn ? "আমরা বাস্তবে রূপ দিই" : "We give it reality"}</span>

          <div className="absolute bottom-[2%] left-[12%] z-20 w-[30%] rotate-[-5deg] rounded-2xl bg-white p-2 pb-3 shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sketch} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
            <p className={`mt-2 text-center text-[11px] font-bold uppercase text-[#7a1f33] ${bn ? "" : "tracking-[0.18em]"}`}>{bn ? "আপনার কল্পনা" : "Your imagination"}</p>
          </div>
          <span className="absolute bottom-[38%] left-[6%] z-30 -rotate-3 rounded-full bg-turmeric px-3.5 py-1.5 text-xs font-semibold text-ink shadow-lg">{bn ? "আপনার রং" : "Your colours"}</span>
        </div>
      </div>
    </section>
  );
}
