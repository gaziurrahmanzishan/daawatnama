import { getDesign } from "@/designs/registry";
import type { Invitation, InvitationData, Occasion } from "./types";

/** Sample events are always in the future so demos show a live countdown. */
function futureDate(daysAhead: number) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().slice(0, 10);
}

const weddingData = (): InvitationData => ({
  occasion: "wedding",
  hostA: {
    name: { bn: "আরিয়ান", en: "Ariyan" },
    parents: { bn: "জনাব রফিকুল ইসলাম ও মিসেস নাসরিন ইসলামের পুত্র", en: "Son of Mr. Rafiqul Islam & Mrs. Nasrin Islam" },
  },
  hostB: {
    name: { bn: "মেহরিন", en: "Mehrin" },
    parents: { bn: "জনাব হাসান মাহমুদ ও মিসেস শারমিন মাহমুদের কন্যা", en: "Daughter of Mr. Hasan Mahmud & Mrs. Sharmin Mahmud" },
  },
  headline: { bn: "পরিবারের আশীর্বাদে", en: "With the blessings of our families" },
  message: {
    bn: "আমাদের নতুন জীবনের শুরুর দিনে আপনার উপস্থিতি ও দোয়া আমাদের আনন্দকে পূর্ণ করবে। সপরিবারে আমন্ত্রণ রইল।",
    en: "Your presence and prayers on the first day of our new life would make our joy complete. You and your family are warmly invited.",
  },
  quote: { bn: "“আর তিনি তোমাদের মাঝে সৃষ্টি করেছেন ভালোবাসা ও দয়া।”", en: "“And He placed between you affection and mercy.”" },
  events: [
    {
      id: "ev-holud", kind: "holud",
      title: { bn: "গায়ে হলুদ", en: "Gaye Holud" },
      date: futureDate(40), time: "16:00",
      venueName: { bn: "বকুলতলা লন", en: "Bokultola Lawn" },
      address: { bn: "গুলশান ২, ঢাকা", en: "Gulshan 2, Dhaka" },
      lat: 23.7925, lng: 90.4078,
      dressCode: { bn: "হলুদ, গাঁদা-কমলা আর কলাপাতা সবুজ", en: "Turmeric, marigold and banana-leaf green" },
      dressColors: ["#e9a826", "#f08a24", "#6a9a3a", "#f4d77a"],
    },
    {
      id: "ev-wedding", kind: "wedding",
      title: { bn: "বিবাহ অনুষ্ঠান", en: "Wedding Ceremony" },
      date: futureDate(42), time: "19:00",
      venueName: { bn: "শাপলা কনভেনশন হল", en: "Shapla Convention Hall" },
      address: { bn: "বনানী, ঢাকা", en: "Banani, Dhaka" },
      lat: 23.7937, lng: 90.4066,
      dressCode: { bn: "লাল, সোনালি আর ক্রিম", en: "Red, gold and ivory" },
      dressColors: ["#a3201c", "#c9a24a", "#f3e7cf", "#5b1a2a"],
    },
    {
      id: "ev-walima", kind: "walima",
      title: { bn: "ওয়ালিমা", en: "Walima" },
      date: futureDate(44), time: "13:00",
      venueName: { bn: "নীলাম্বর ব্যাঙ্কুয়েট", en: "Nilambor Banquet" },
      address: { bn: "উত্তরা সেক্টর ৭, ঢাকা", en: "Uttara Sector 7, Dhaka" },
      lat: 23.8759, lng: 90.3795,
      dressCode: { bn: "হালকা প্যাস্টেল", en: "Soft pastels" },
      dressColors: ["#cdb4db", "#bde0c6", "#f6d6ad", "#a9c7e8"],
    },
  ],
  story: [
    { id: "s1", year: "2019", title: { bn: "প্রথম দেখা", en: "First hello" }, text: { bn: "বইমেলার ভিড়ে একই বইয়ের দিকে দুজনের হাত।", en: "Two hands reaching for the same book at the Ekushey book fair." } },
    { id: "s2", year: "2023", title: { bn: "প্রস্তাব", en: "The question" }, text: { bn: "বর্ষার এক সন্ধ্যায়, এক কাপ চায়ের সাথে।", en: "One rainy evening, over a cup of tea." } },
    { id: "s3", year: "2027", title: { bn: "চিরদিনের শুরু", en: "Forever begins" }, text: { bn: "এবার আপনাদের সাথে নিয়ে নতুন পথচলা।", en: "Now we begin a new journey, with you by our side." } },
  ],
  gallery: [],
  contacts: [
    { id: "c1", label: { bn: "বর পক্ষ", en: "Groom's family" }, phone: "+8801700000001" },
    { id: "c2", label: { bn: "কনে পক্ষ", en: "Bride's family" }, phone: "+8801800000002" },
  ],
  music: null,
  opening: "thread",
  countdown: true,
  rsvp: { enabled: true, deadline: futureDate(30), maxHeadcount: 10, askSide: true },
  wishes: { enabled: true, moderate: true },
  bismillah: true,
  dateReveal: true,
  schedule: [
    { id: "t1", time: "18:30", title: { bn: "অতিথিদের আগমন", en: "Guests arrive" }, icon: "lantern" },
    { id: "t2", time: "19:00", title: { bn: "বিয়ে পড়ানো", en: "The Nikah" }, icon: "mosque" },
    { id: "t3", time: "19:45", title: { bn: "আংটি বদল", en: "Exchange of rings" }, icon: "rings" },
    { id: "t4", time: "20:30", title: { bn: "নৈশভোজ", en: "Dinner is served" }, icon: "dinner" },
    { id: "t5", time: "22:00", title: { bn: "কনে বিদায়", en: "The Bidaay" }, icon: "palki" },
  ],
  sections: { story: true, gallery: true, contacts: true, map: false, dressCode: true, schedule: true },
  defaultLang: "bn",
  hashtag: "#AriyanWedsMehrin",
});

const holudData = (): InvitationData => {
  const base = weddingData();
  return {
    ...base,
    occasion: "holud",
    headline: { bn: "হলুদ ছোঁয়ার আনন্দে", en: "Come, splash some turmeric with us" },
    message: {
      bn: "গান, মেহেদি আর হলুদের রঙে ভরা এক বিকেল। আপনাকে ছাড়া উৎসব অপূর্ণ।",
      en: "An afternoon of songs, mehendi and turmeric. The celebration is incomplete without you.",
    },
    quote: undefined,
    events: [base.events[0]],
    bismillah: false,
    schedule: [
      { id: "t1", time: "16:00", title: { bn: "অতিথিদের আগমন", en: "Guests arrive" }, icon: "lantern" },
      { id: "t2", time: "16:30", title: { bn: "হলুদ ছোঁয়ানো", en: "Turmeric ceremony" }, icon: "holud" },
      { id: "t3", time: "17:30", title: { bn: "মেহেদি ও গান", en: "Mehendi & songs" }, icon: "music" },
      { id: "t4", time: "19:30", title: { bn: "খাওয়াদাওয়া", en: "Dinner" }, icon: "dinner" },
    ],
    hashtag: "#HoludHangama",
  };
};

const birthdayData = (): InvitationData => ({
  ...weddingData(),
  occasion: "birthday",
  hostA: { name: { bn: "আয়েশা", en: "Ayesha" }, parents: { bn: "পঞ্চম জন্মদিন", en: "is turning five" } },
  hostB: { name: { bn: "", en: "" }, parents: { bn: "", en: "" } },
  headline: { bn: "কেক, বেলুন আর অনেক হাসি", en: "Cake, balloons and lots of giggles" },
  message: {
    bn: "আমাদের ছোট্ট রাজকন্যার জন্মদিনে আপনাকে ও আপনার পরিবারকে নিমন্ত্রণ।",
    en: "Join us to celebrate our little princess's birthday with your family.",
  },
  quote: undefined,
  events: [
    {
      id: "ev-bday", kind: "birthday",
      title: { bn: "জন্মদিনের পার্টি", en: "Birthday Party" },
      date: futureDate(20), time: "17:30",
      venueName: { bn: "রংমহল কিডস ক্যাফে", en: "Rongmohol Kids Café" },
      address: { bn: "ধানমন্ডি ২৭, ঢাকা", en: "Dhanmondi 27, Dhaka" },
      lat: 23.7561, lng: 90.3743,
      dressCode: { bn: "রঙিন আর আরামদায়ক, গোলাপি-হলুদ হলে দারুণ", en: "Bright and comfy, pinks and yellows welcome" },
      dressColors: ["#f7a8c4", "#ffd166", "#8ecae6", "#b9e4a6"],
    },
  ],
  story: [
    { id: "s1", year: "2022", title: { bn: "প্রথম হাসি", en: "First smile" }, text: { bn: "যে হাসিতে পুরো বাড়ি আলো হয়ে গিয়েছিল।", en: "The smile that lit up the whole house." } },
    { id: "s2", year: "2024", title: { bn: "প্রথম পা", en: "First steps" }, text: { bn: "টলমল পায়ে বারান্দা থেকে দাদুর কোলে।", en: "Wobbly steps from the veranda into grandpa's arms." } },
    { id: "s3", year: "2027", title: { bn: "এবার পাঁচ!", en: "Now she's five!" }, text: { bn: "কেক, বেলুন আর আপনাদের সবার দোয়া চাই।", en: "Cake, balloons and all your blessings, please." } },
  ],
  bismillah: false,
  rsvp: { enabled: true, maxHeadcount: 10, askSide: false },
  schedule: [
    { id: "t1", time: "17:30", title: { bn: "খেলাধুলা", en: "Games" }, icon: "balloon" },
    { id: "t2", time: "18:30", title: { bn: "কেক কাটা", en: "Cake cutting" }, icon: "cake" },
    { id: "t3", time: "19:00", title: { bn: "খাওয়াদাওয়া", en: "Dinner" }, icon: "dinner" },
  ],
  sections: { story: true, gallery: true, contacts: true, map: false, dressCode: true, schedule: true },
  hashtag: "#AyeshaTurns5",
});

export function sampleData(occasion: Occasion): InvitationData {
  if (occasion === "holud") return holudData();
  if (occasion === "birthday" || occasion === "anniversary" || occasion === "other") return birthdayData();
  const d = weddingData();
  // A theme starts with its own ceremony only; the host can add holud, walima and others in the editor.
  const own = d.events.filter((e) => e.kind === occasion);
  if (own.length) d.events = own;
  return d;
}

export function demoInvitation(designId: string): Invitation {
  const design = getDesign(designId);
  const data = sampleData(design.occasions[0]);
  data.opening = design.defaultOpening;
  data.heroImage = design.art;
  return {
    id: `demo-${design.id}`,
    slug: `demo-${design.id}`,
    design: design.id,
    status: "published",
    data,
  };
}

/** A blank-ish starting point for a brand-new invitation in the editor. */
export function starterData(occasion: Occasion, designId: string): InvitationData {
  const d = sampleData(occasion);
  d.opening = getDesign(designId).defaultOpening;
  d.heroImage = getDesign(designId).art;
  return d;
}
