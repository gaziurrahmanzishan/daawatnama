import { renderEmail, type EmailContent } from "./layout.ts";

/* ---------- Supabase Auth templates (Go template variables are filled in by Supabase) ---------- */

export const AUTH_TEMPLATES: { key: string; name: string; subject: string; content: EmailContent }[] = [
  {
    key: "magic_link",
    name: "Magic Link",
    subject: "আপনার লগইন লিংক · Your Daawatnama login link",
    content: {
      preheader: "এক ক্লিকে দাওয়াতনামায় লগইন করুন। লিংকটি ১ ঘণ্টা কাজ করবে।",
      eyebrow: "লগইন · Log in",
      titleBn: "ফিরে আসায় স্বাগতম!",
      titleEn: "Welcome back to Daawatnama",
      bodyBn: "নিচের বাটনে চাপ দিলেই আপনার দাওয়াতনামা অ্যাকাউন্টে ঢুকে যাবেন। কোনো পাসওয়ার্ড লাগবে না।",
      bodyEn: "Tap the button below to log in to your account. No password needed.",
      button: { label: "লগইন করুন · Log in", url: "{{ .ConfirmationURL }}" },
      note: "লিংকটি ১ ঘণ্টা কাজ করবে এবং একবারই ব্যবহার করা যাবে। আপনি লগইন চাননি? তাহলে এই ইমেইলটি এড়িয়ে যান।",
      showLinkFallback: true,
    },
  },
  {
    key: "confirmation",
    name: "Confirm signup",
    subject: "দাওয়াতনামায় স্বাগতম! ইমেইল নিশ্চিত করুন · Confirm your email",
    content: {
      preheader: "আপনার অ্যাকাউন্ট চালু করতে ইমেইলটি নিশ্চিত করুন।",
      eyebrow: "নতুন অ্যাকাউন্ট · New account",
      titleBn: "দাওয়াতনামায় আপনাকে স্বাগতম 🌼",
      titleEn: "Let's make an invitation worth remembering",
      bodyBn: "অ্যাকাউন্ট চালু করতে শুধু ইমেইলটি নিশ্চিত করুন। তারপরই পছন্দের ডিজাইন বেছে দশ মিনিটে বানিয়ে ফেলুন আপনার অ্যানিমেটেড দাওয়াতপত্র।",
      bodyEn: "Confirm your email to activate your account, then pick a design and build your animated invitation in ten minutes.",
      button: { label: "ইমেইল নিশ্চিত করুন · Confirm email", url: "{{ .ConfirmationURL }}" },
      note: "আপনি অ্যাকাউন্ট খোলেননি? তাহলে এই ইমেইলটি এড়িয়ে যান।",
      showLinkFallback: true,
    },
  },
  {
    key: "recovery",
    name: "Reset password",
    subject: "পাসওয়ার্ড রিসেট করুন · Reset your password",
    content: {
      preheader: "নতুন পাসওয়ার্ড দিতে নিচের লিংকে যান।",
      eyebrow: "নিরাপত্তা · Security",
      titleBn: "নতুন পাসওয়ার্ড দিন",
      titleEn: "Reset your password",
      bodyBn: "আপনার অ্যাকাউন্টের পাসওয়ার্ড বদলানোর অনুরোধ পেয়েছি। নিচের বাটনে চাপ দিয়ে নতুন পাসওয়ার্ড দিন।",
      bodyEn: "We received a request to reset your password. Use the button below to choose a new one.",
      button: { label: "নতুন পাসওয়ার্ড দিন · Set new password", url: "{{ .ConfirmationURL }}" },
      note: "আপনি অনুরোধ না করে থাকলে কিছু করার দরকার নেই, আপনার পাসওয়ার্ড আগের মতোই থাকবে।",
      showLinkFallback: true,
      tone: "warning",
    },
  },
  {
    key: "email_change",
    name: "Change email address",
    subject: "নতুন ইমেইল নিশ্চিত করুন · Confirm your new email",
    content: {
      preheader: "অ্যাকাউন্টের ইমেইল বদল নিশ্চিত করুন।",
      eyebrow: "ইমেইল বদল · Email change",
      titleBn: "নতুন ইমেইল নিশ্চিত করুন",
      titleEn: "Confirm your new email address",
      bodyBn: "আপনার দাওয়াতনামা অ্যাকাউন্টের ইমেইল <b>{{ .Email }}</b> থেকে <b>{{ .NewEmail }}</b> করার অনুরোধ এসেছে। বদলটি নিশ্চিত করতে নিচের বাটনে চাপ দিন।",
      bodyEn: "Confirm changing your account email from {{ .Email }} to {{ .NewEmail }}.",
      button: { label: "বদল নিশ্চিত করুন · Confirm change", url: "{{ .ConfirmationURL }}" },
      note: "আপনি এই বদল চাননি? তাহলে এই ইমেইল এড়িয়ে যান এবং আমাদের জানান।",
      showLinkFallback: true,
      tone: "warning",
    },
  },
  {
    key: "invite",
    name: "Invite user",
    subject: "দাওয়াতনামায় আপনাকে আমন্ত্রণ · You're invited to Daawatnama",
    content: {
      preheader: "আপনাকে দাওয়াতনামায় যোগ দিতে আমন্ত্রণ জানানো হয়েছে।",
      eyebrow: "আমন্ত্রণ · Invitation",
      titleBn: "আপনার জন্য একটি আমন্ত্রণ 💌",
      titleEn: "You've been invited to Daawatnama",
      bodyBn: "দাওয়াতনামায় অ্যাকাউন্ট খুলে একসাথে দাওয়াতপত্র সাজাতে আপনাকে আমন্ত্রণ জানানো হয়েছে। নিচের বাটনে চাপ দিয়ে যোগ দিন।",
      bodyEn: "You've been invited to create an account and help prepare an invitation. Tap below to join.",
      button: { label: "আমন্ত্রণ গ্রহণ করুন · Accept invite", url: "{{ .ConfirmationURL }}" },
      showLinkFallback: true,
    },
  },
  {
    key: "reauthentication",
    name: "Reauthentication",
    subject: "আপনার যাচাই কোড · Your verification code",
    content: {
      preheader: "নিচের কোডটি দিয়ে পরিচয় নিশ্চিত করুন।",
      eyebrow: "যাচাই · Verify",
      titleBn: "আপনার যাচাই কোড",
      titleEn: "Your verification code",
      bodyBn: "নিরাপত্তার জন্য এই কোডটি দিয়ে নিশ্চিত করুন যে এটা আপনিই।",
      bodyEn: "Enter this code to confirm it's really you.",
      code: "{{ .Token }}",
      note: "কোডটি কাউকে জানাবেন না। দাওয়াতনামা কখনো ফোনে বা মেসেজে কোড চায় না।",
      tone: "warning",
    },
  },
];

/* ---------- App emails (sent by the app through Resend) ---------- */

const money = (n: number) => `৳${n.toLocaleString("en-IN")}`;

export function paymentReceivedEmail(p: { title: string; amount: number; method: string; trx: string; slug: string; dashboardUrl: string }) {
  return {
    subject: `পেমেন্ট পেয়েছি, যাচাই চলছে · Payment received (${p.trx})`,
    html: renderEmail({
      preheader: "আপনার পেমেন্ট আমরা পেয়েছি। যাচাই শেষে দাওয়াত প্রকাশ হবে।",
      eyebrow: "পেমেন্ট জমা · Payment submitted",
      titleBn: "ধন্যবাদ! পেমেন্টের তথ্য পেয়েছি",
      titleEn: "Thank you, we've received your payment details",
      bodyBn: `<b>${p.title}</b>-এর দাওয়াতের পেমেন্ট যাচাই করা হচ্ছে। সাধারণত ১-২ ঘণ্টার মধ্যে যাচাই শেষে দাওয়াতটি প্রকাশ হয়ে যাবে, তখন আরেকটি ইমেইল পাবেন।`,
      bodyEn: "We're verifying your payment. Your invitation usually goes live within 1-2 hours; we'll email you again.",
      rows: [
        { label: "দাওয়াত · Invitation", value: `/${p.slug}` },
        { label: "পরিমাণ · Amount", value: money(p.amount) },
        { label: "মাধ্যম · Method", value: p.method === "nagad" ? "Nagad" : "bKash" },
        { label: "ট্রানজেকশন আইডি · TrxID", value: p.trx },
      ],
      button: { label: "ড্যাশবোর্ডে দেখুন · View dashboard", url: p.dashboardUrl },
    }),
  };
}

export function publishedEmail(p: { title: string; amount?: number; link: string; dashboardUrl: string }) {
  return {
    subject: `আপনার দাওয়াত এখন লাইভ! 🎉 · Your invitation is live`,
    html: renderEmail({
      preheader: "পেমেন্ট নিশ্চিত হয়েছে। এখন অতিথিদের লিংক পাঠাতে পারেন।",
      eyebrow: "প্রকাশিত · Published",
      tone: "success",
      titleBn: "অভিনন্দন! দাওয়াত প্রকাশিত হয়েছে 🎉",
      titleEn: "Your invitation is live",
      bodyBn: `<b>${p.title}</b>-এর দাওয়াতপত্র এখন সবার জন্য খোলা। ড্যাশবোর্ডের "অতিথি ও লিংক" থেকে প্রত্যেক অতিথির নামে আলাদা লিংক হোয়াটসঅ্যাপে পাঠান।`,
      bodyEn: "Your invitation is now open. Send personal links to each guest from the \"Guests & links\" tab.",
      rows: [
        { label: "দাওয়াতের লিংক · Link", value: `<a href="${p.link}" style="color:#c2361f">${p.link.replace(/^https?:\/\//, "")}</a>` },
        ...(p.amount ? [{ label: "পরিশোধিত · Paid", value: money(p.amount) }] : []),
      ],
      button: { label: "অতিথিদের লিংক পাঠান · Send to guests", url: p.dashboardUrl },
      note: "দাওয়াতে যেকোনো বদল এডিটরে করলেই সব লিংকে সাথে সাথে দেখা যাবে।",
    }),
  };
}

export function paymentRejectedEmail(p: { title: string; trx: string; publishUrl: string }) {
  return {
    subject: `পেমেন্ট যাচাই করা যায়নি · We couldn't verify your payment`,
    html: renderEmail({
      preheader: "ট্রানজেকশন আইডিটা মেলেনি। একবার দেখে নিয়ে আবার দিন।",
      eyebrow: "পেমেন্ট সমস্যা · Payment issue",
      tone: "warning",
      titleBn: "পেমেন্টটা মেলাতে পারিনি",
      titleEn: "We couldn't match your payment",
      bodyBn: `<b>${p.title}</b>-এর জন্য দেওয়া ট্রানজেকশন আইডি <b>${p.trx}</b> আমাদের হিসাবে মেলেনি। আইডিটি ঠিক আছে কিনা দেখে আবার জমা দিন, অথবা আমাদের সাথে যোগাযোগ করুন।`,
      bodyEn: "The transaction ID you entered didn't match our records. Please check it and submit again, or contact us.",
      button: { label: "আবার জমা দিন · Submit again", url: p.publishUrl },
    }),
  };
}

export function newRsvpEmail(p: { title: string; guest: string; lines: { event: string; attending: boolean; headcount: number }[]; note?: string; totals: string; responsesUrl: string }) {
  const yes = p.lines.some((l) => l.attending);
  return {
    subject: `${p.guest} ${yes ? "আসছেন" : "আসতে পারছেন না"} · New RSVP for ${p.title}`,
    html: renderEmail({
      preheader: `${p.guest} উত্তর দিয়েছেন। ${p.totals}`,
      eyebrow: "নতুন RSVP · New RSVP",
      tone: yes ? "success" : "default",
      titleBn: `${p.guest} উত্তর দিয়েছেন`,
      titleEn: `${p.guest} replied to your invitation`,
      bodyBn: p.note ? `তাঁর বার্তা: “${p.note}”` : "কে কোন অনুষ্ঠানে আসছেন, নিচে দেখুন।",
      rows: [
        ...p.lines.map((l) => ({ label: l.event, value: l.attending ? `✓ আসছেন · ${l.headcount} জন` : "✗ আসছেন না" })),
        { label: "মোট এ পর্যন্ত · Total so far", value: p.totals },
      ],
      button: { label: "সব উত্তর দেখুন · See all replies", url: p.responsesUrl },
    }),
  };
}

export function newWishEmail(p: { title: string; name: string; message: string; needsApproval: boolean; wishesUrl: string }) {
  return {
    subject: `${p.name} শুভকামনা পাঠিয়েছেন 💌 · New wish for ${p.title}`,
    html: renderEmail({
      preheader: p.message.slice(0, 90),
      eyebrow: "নতুন শুভকামনা · New wish",
      titleBn: `${p.name}-এর শুভকামনা`,
      titleEn: "A new wish has arrived",
      bodyBn: `<span style="display:block;padding:16px 18px;border-left:3px solid #e9a826;background:#fdf6e3;border-radius:10px;font-size:17px">“${p.message}”</span>`,
      bodyEn: p.needsApproval ? "It will appear on your invitation after you approve it." : "It's already showing on your invitation.",
      button: { label: p.needsApproval ? "অনুমোদন দিন · Review & approve" : "সব শুভকামনা দেখুন · See all wishes", url: p.wishesUrl },
    }),
  };
}

export function adminNewPaymentEmail(p: { slug: string; email: string; amount: number; method: string; trx: string; sender: string; adminUrl: string }) {
  return {
    subject: `নতুন পেমেন্ট যাচাই করুন: ${money(p.amount)} · ${p.trx}`,
    html: renderEmail({
      preheader: `${p.email} · ${p.method} · ${p.trx}`,
      eyebrow: "অ্যাডমিন · Admin",
      titleBn: "নতুন পেমেন্ট এসেছে",
      titleEn: "A payment is waiting for review",
      bodyBn: "বিকাশ/নগদ অ্যাপে ট্রানজেকশনটি মিলিয়ে অনুমোদন দিন।",
      rows: [
        { label: "দাওয়াত", value: `/${p.slug}` },
        { label: "গ্রাহক", value: p.email },
        { label: "পরিমাণ", value: money(p.amount) },
        { label: "মাধ্যম", value: p.method },
        { label: "TrxID", value: p.trx },
        { label: "প্রেরকের নম্বর", value: p.sender },
      ],
      button: { label: "অ্যাডমিন প্যানেল", url: p.adminUrl },
    }),
  };
}
