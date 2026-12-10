import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { siteLang } from "@/lib/site-lang";

export const metadata = { title: "Terms & privacy" };

const SECTIONS = [
  {
    bn: ["আপনার দাওয়াত, আপনার লেখা", "দাওয়াতনামায় আপনি ডিজিটাল দাওয়াতপত্র বানাতে পারেন। আপনি যে লেখা ও ছবি দেন, তার মালিক আপনিই।"],
    en: ["Your invitation, your content", "Daawatnama lets you create digital invitation pages. You own the words and photos you add."],
  },
  {
    bn: ["অতিথিদের তথ্য", "অতিথিদের নাম ও ফোন নম্বর শুধু তাঁদের ব্যক্তিগত লিংক বানাতে ব্যবহার হয়। এসব তথ্য আমরা কখনো বিক্রি করি না, কারও সাথে শেয়ারও করি না।"],
    en: ["Guest information", "Guest names and phone numbers are used only to build personal invitation links. We never sell or share them."],
  },
  {
    bn: ["RSVP ও শুভকামনা", "অতিথি উত্তর দিলে বা শুভকামনা লিখলে তাঁর নাম (আর দিলে ফোন নম্বর) শুধু আয়োজক দেখতে পান। শুভকামনা আয়োজক অনুমোদন দিলে তবেই দাওয়াতে দেখা যায়।"],
    en: ["Replies and wishes", "When guests reply or leave a wish, their name (and phone, if given) is shared with the host only. Wishes appear publicly only after the host approves them."],
  },
  {
    bn: ["পেমেন্ট", "প্রতিটি দাওয়াতের জন্য একবারই পেমেন্ট। দাওয়াত প্রকাশ হয়ে যাওয়ার পর টাকা ফেরত দেওয়া হয় না। শেষ অনুষ্ঠানের পরেও অন্তত এক বছর দাওয়াত অনলাইনে থাকবে।"],
    en: ["Payment", "Payment is one-time per invitation and non-refundable once the invitation is published. Invitations stay online for at least a year after the last event."],
  },
  {
    bn: ["যা দেওয়া যাবে না", "যে ছবি বা লেখা ব্যবহারের অধিকার আপনার নেই, তা দেবেন না। আইন বা এই শর্ত ভাঙে এমন কিছু থাকলে আমরা তা সরিয়ে দিতে পারি।"],
    en: ["What not to upload", "Do not upload content you do not have the rights to. We may remove content that breaks the law or these terms."],
  },
];

export default async function Terms() {
  const lang = await siteLang();
  const bn = lang === "bn";
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-3xl px-5 py-14">
        <p className="t-eyebrow">{bn ? "নিয়মকানুন" : "The fine print"}</p>
        <h1 className="t-h1 mt-3">{bn ? "শর্তাবলি ও গোপনীয়তা" : "Terms & privacy"}</h1>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((s, i) => {
            const [h, p] = bn ? s.bn : s.en;
            return (
              <section key={i}>
                <h2 className="t-h3">{h}</h2>
                <p className="t-body mt-2">{p}</p>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
