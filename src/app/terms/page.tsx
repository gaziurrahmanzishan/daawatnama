import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { siteLang } from "@/lib/site-lang";

export const metadata = { title: "Terms & privacy" };

export default async function Terms() {
  const lang = await siteLang();
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="prose mx-auto max-w-3xl px-5 py-12 leading-relaxed">
        <h1 className="text-4xl" style={{ fontFamily: "var(--font-brand)" }}>Terms &amp; privacy</h1>
        <p className="mt-4">Daawatnama lets you create digital invitation pages. You own the content you add. Guest names and phone numbers you enter are used only to build personal invitation links and are never sold or shared.</p>
        <p className="mt-4">Guests who reply or leave a wish share their name (and phone, if given) with the host only. Wishes appear publicly only after the host approves them.</p>
        <p className="mt-4">Payments are one-time per invitation and are non-refundable once an invitation is published. Invitations stay online for at least one year after the last event date.</p>
        <p className="mt-4">Do not upload content you do not have rights to. We may remove content that breaks the law or these terms.</p>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
