import type { BiText, Lang } from "./types";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function num(n: string | number, lang: Lang) {
  return lang === "bn" ? toBnDigits(n) : String(n);
}

/** Pick the text for a language, falling back to the other one. */
export function t(text: BiText | undefined | null, lang: Lang): string {
  if (!text) return "";
  return (lang === "bn" ? text.bn || text.en : text.en || text.bn) ?? "";
}

const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BN_DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d, dow: new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay() };
}

export function formatDate(date: string, lang: Lang) {
  if (!date) return "";
  const { y, m, d, dow } = parseDate(date);
  if (lang === "bn") return `${BN_DAYS[dow]}, ${toBnDigits(d)} ${BN_MONTHS[m - 1]} ${toBnDigits(y)}`;
  return `${EN_DAYS[dow]}, ${d} ${EN_MONTHS[m - 1]} ${y}`;
}

export function formatShortDate(date: string, lang: Lang) {
  if (!date) return "";
  const { y, m, d } = parseDate(date);
  if (lang === "bn") return `${toBnDigits(d)} ${BN_MONTHS[m - 1]}, ${toBnDigits(y)}`;
  return `${d} ${EN_MONTHS[m - 1].slice(0, 3)} ${y}`;
}

export function formatTime(time: string, lang: Lang) {
  if (!time) return "";
  const [hh, mm] = time.split(":").map(Number);
  if (lang === "bn") {
    const part = hh < 4 ? "রাত" : hh < 12 ? "সকাল" : hh < 15 ? "দুপুর" : hh < 18 ? "বিকেল" : hh < 20 ? "সন্ধ্যা" : "রাত";
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${part} ${toBnDigits(h12)}:${toBnDigits(String(mm).padStart(2, "0"))}`;
  }
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
}

/** Event start as a Date in Bangladesh time (UTC+6). */
export function eventStart(date: string, time: string) {
  return new Date(`${date}T${time || "00:00"}:00+06:00`);
}

/** Interface strings used on the public invitation pages. */
export const UI = {
  open: { bn: "আমন্ত্রণপত্র খুলুন", en: "Open invitation" },
  tapToOpen: { bn: "খুলতে ছুঁয়ে দিন", en: "Tap to open" },
  dear: { bn: "প্রিয়", en: "Dear" },
  youAreInvited: { bn: "আপনাকে সাদর আমন্ত্রণ", en: "You are warmly invited" },
  countdown: { bn: "আর মাত্র", en: "Counting down" },
  days: { bn: "দিন", en: "Days" },
  hours: { bn: "ঘণ্টা", en: "Hours" },
  minutes: { bn: "মিনিট", en: "Minutes" },
  seconds: { bn: "সেকেন্ড", en: "Seconds" },
  events: { bn: "অনুষ্ঠানসূচি", en: "Celebrations" },
  directions: { bn: "পথনির্দেশ", en: "Directions" },
  addToCalendar: { bn: "ক্যালেন্ডারে যোগ করুন", en: "Add to calendar" },
  dressCode: { bn: "পোশাক", en: "Dress code" },
  story: { bn: "আমাদের গল্প", en: "Our story" },
  gallery: { bn: "স্মৃতির পাতা", en: "Moments" },
  rsvp: { bn: "উপস্থিতি জানান", en: "Kindly RSVP" },
  rsvpBy: { bn: "উত্তর জানানোর শেষ দিন", en: "Kindly reply by" },
  yourName: { bn: "আপনার নাম", en: "Your name" },
  phone: { bn: "ফোন নম্বর", en: "Phone number" },
  attending: { bn: "আসছি", en: "Joyfully attending" },
  notAttending: { bn: "আসতে পারছি না", en: "Regretfully declining" },
  headcount: { bn: "কতজন আসছেন", en: "Number of guests" },
  note: { bn: "কিছু বলার থাকলে লিখুন (ঐচ্ছিক)", en: "Anything you'd like to tell us? (optional)" },
  send: { bn: "পাঠান", en: "Send" },
  sending: { bn: "পাঠানো হচ্ছে…", en: "Sending…" },
  thanks: { bn: "অনেক ধন্যবাদ! আপনার উত্তর আমাদের কাছে পৌঁছে গেছে।", en: "Thank you so much! We've got your reply." },
  update: { bn: "উত্তর বদলান", en: "Change reply" },
  wishes: { bn: "শুভকামনা", en: "Wishes" },
  leaveWish: { bn: "একটি শুভকামনা লিখুন", en: "Leave a wish" },
  wishPlaceholder: { bn: "দুই লাইনে মনের কথা…", en: "A few warm words…" },
  wishPending: { bn: "ধন্যবাদ! পরিবার একবার দেখে নিলেই আপনার শুভকামনা এখানে দেখা যাবে।", en: "Thank you! Your wish will appear here once the family has seen it." },
  wishPosted: { bn: "ধন্যবাদ! আপনার শুভকামনা যোগ হয়ে গেছে।", en: "Thank you! Your wish is up." },
  contacts: { bn: "যোগাযোগ", en: "Contact" },
  withLove: { bn: "ভালোবাসাসহ", en: "WITH LOVE" },
  madeWith: { bn: "দাওয়াতনামা দিয়ে তৈরি", en: "Made with Daawatnama" },
  music: { bn: "গান", en: "Music" },
  forEvents: { bn: "আপনার জন্য অনুষ্ঠান", en: "Your celebrations" },
  and: { bn: "ও", en: "&" },
  error: { bn: "দুঃখিত, পাঠানো গেল না। আরেকবার চেষ্টা করবেন?", en: "Sorry, that didn't go through. Could you try once more?" },
  saveTheDate: { bn: "শুভ দিনটি", en: "Save the date" },
  tapToReveal: { bn: "ছুঁয়ে দিন, তারিখ দেখুন", en: "Tap to reveal the date" },
  schedule: { bn: "দিনের সময়সূচি", en: "The day's timeline" },
  dressPalette: { bn: "পোশাকের রং", en: "Dress code" },
  dressPaletteSub: { bn: "প্রতিটি অনুষ্ঠানের জন্য রঙের পরামর্শ", en: "A palette for each celebration" },
  whichSide: { bn: "আপনি কোন পক্ষের অতিথি?", en: "Whose guest are you?" },
  sideOf: { bn: "পক্ষ", en: "'s side" },
  swipeMore: { bn: "আরও দেখতে সরান", en: "Swipe for more" },
  bismillahTr: { bn: "পরম করুণাময়, অসীম দয়ালু আল্লাহর নামে", en: "In the name of Allah, the Most Gracious, the Most Merciful" },
} satisfies Record<string, BiText>;
