import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getUser } from "@/lib/supabase/server";
import { renderEmail } from "@/lib/email/layout";
import {
  AUTH_TEMPLATES, adminNewPaymentEmail, newRsvpEmail, newWishEmail, paymentReceivedEmail, paymentRejectedEmail, publishedEmail,
} from "@/lib/email/templates";
import EmailCard from "./EmailCard";

export const metadata = { title: "Email templates" };

const SAMPLE_URL = "https://daawatnama.vercel.app/auth/callback?code=sample";

export default async function EmailsPage() {
  const { sb, user } = await getUser();
  if (!user) redirect("/login?next=/admin/emails");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) notFound();

  const base = "https://daawatnama.vercel.app";
  const auth = AUTH_TEMPLATES.map((tpl) => {
    const html = renderEmail(tpl.content);
    const preview = html.replaceAll("{{ .ConfirmationURL }}", SAMPLE_URL).replaceAll("{{ .Token }}", "482913").replaceAll("{{ .Email }}", "old@example.com").replaceAll("{{ .NewEmail }}", "new@example.com");
    return { key: tpl.key, name: tpl.name, subject: tpl.subject, html, preview };
  });
  const app = [
    { key: "payment_received", name: "পেমেন্ট জমা (গ্রাহককে)", ...paymentReceivedEmail({ title: "আরিয়ান ও মেহরিন", amount: 1290, method: "bkash", trx: "BKX7Q2M9AZ", slug: "ariyan-weds-mehrin", dashboardUrl: `${base}/dashboard` }) },
    { key: "published", name: "দাওয়াত প্রকাশিত (গ্রাহককে)", ...publishedEmail({ title: "আরিয়ান ও মেহরিন", amount: 1290, link: `${base}/ariyan-weds-mehrin`, dashboardUrl: `${base}/dashboard` }) },
    { key: "payment_rejected", name: "পেমেন্ট মেলেনি (গ্রাহককে)", ...paymentRejectedEmail({ title: "আরিয়ান ও মেহরিন", trx: "BKX7Q2M9AZ", publishUrl: `${base}/dashboard` }) },
    { key: "new_rsvp", name: "নতুন RSVP (গ্রাহককে)", ...newRsvpEmail({ title: "আরিয়ান ও মেহরিন", guest: "রহিম চাচা", note: "ইনশাআল্লাহ সবাই মিলে আসব!", lines: [{ event: "গায়ে হলুদ", attending: true, headcount: 4 }, { event: "বিবাহ অনুষ্ঠান", attending: true, headcount: 3 }], totals: "হলুদ: ৪৮ জন · বিয়ে: ১৮২ জন", responsesUrl: `${base}/dashboard` }) },
    { key: "new_wish", name: "নতুন শুভকামনা (গ্রাহককে)", ...newWishEmail({ title: "আরিয়ান ও মেহরিন", name: "নাবিলা", message: "দুজনের জন্য অনেক অনেক ভালোবাসা আর দোয়া। নতুন জীবন সুন্দর হোক!", needsApproval: true, wishesUrl: `${base}/dashboard` }) },
    { key: "admin_payment", name: "নতুন পেমেন্ট (অ্যাডমিনকে)", ...adminNewPaymentEmail({ slug: "ariyan-weds-mehrin", email: "customer@example.com", amount: 1290, method: "bkash", trx: "BKX7Q2M9AZ", sender: "01711000000", adminUrl: `${base}/admin` }) },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link href="/admin" className="text-sm text-ink-soft">← Admin</Link>
      <h1 className="mt-2 text-3xl font-semibold">ইমেইল টেমপ্লেট</h1>
      <p className="mt-1 text-ink-soft">লগইন ইমেইলগুলো Supabase-এ বসাতে: <a className="text-sindoor underline" target="_blank" href="https://supabase.com/dashboard/project/aetepjfyeljfgtombhid/auth/templates">Supabase → Auth → Email Templates</a> খুলে প্রতিটির Subject আর HTML কপি করে বসান।</p>
      <h2 className="mt-8 text-xl font-semibold">লগইন ও অ্যাকাউন্ট (Supabase)</h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {auth.map((e) => <EmailCard key={e.key} name={e.name} subject={e.subject} preview={e.preview} copyHtml={e.html} />)}
      </div>
      <h2 className="mt-12 text-xl font-semibold">পেমেন্ট ও নোটিফিকেশন (অ্যাপ থেকে পাঠানো)</h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {app.map((e) => <EmailCard key={e.key} name={e.name} subject={e.subject} preview={e.html} />)}
      </div>
    </main>
  );
}
