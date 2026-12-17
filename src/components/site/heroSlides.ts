/**
 * The ten hero slides on the home page, shown one after another with a tab row underneath.
 * Some show a product feature (personal links, guest groups, replies); the occasion slides show three of our themes
 * in phones over a photo. Photos come from /mnt/project-files/daawatnama/prompt-books-site/hero-slides.md and live in
 * public/site/hero/<photo>.webp; a slide without its photo just uses its colour wash.
 */
type Bi = { bn: string; en: string };

export type HeroVisual = "phones" | "groups" | "replies";

export type HeroSlideDef = {
  id: string;
  tab: Bi;
  eyebrow: Bi;
  title: Bi;
  copy: Bi;
  visual: HeroVisual;
  /** Three designs to show in phones, and whose name is on each one. */
  phones?: { design: string; names: Bi; for: Bi }[];
  /** A short line in a pill under the phones. */
  chip?: Bi;
  photo?: string;
  /** Colour wash behind the slide (CSS gradient), so each slide feels different even without a photo. */
  wash: string;
};

const NAVY = "radial-gradient(120% 90% at 75% 40%, #1c2a52 0%, #111a35 45%, #0b1024 100%)";

export const HERO_SLIDES: HeroSlideDef[] = [
  {
    id: "families", visual: "phones", wash: NAVY,
    tab: { bn: "পরিবার", en: "Families" },
    eyebrow: { bn: "নামে নামে লিংক", en: "Personal links" },
    title: { bn: "দাওয়াতে তাঁদের নিজের নাম।", en: "Their name on the invitation." },
    copy: { bn: "প্রত্যেক পরিবার পায় নিজের লিংক: খোলার সময় তাঁদের নাম, শুধু তাঁদের অনুষ্ঠানগুলো, আর তাঁদের উত্তরটাও মনে থাকে।", en: "Every family gets its own link: their name on the opening, only the events they're invited to, and their reply remembered." },
    chip: { bn: "হোয়াটসঅ্যাপে পাঠানো, এক এক পরিবারে", en: "Sent on WhatsApp, one family at a time" },
    phones: [
      { design: "noor", names: { bn: "তাসনিম ও রাফিদ", en: "Tasnim & Rafid" }, for: { bn: "মামুন মামা ও পরিবার", en: "Mamun Mama & family" } },
      { design: "shapla", names: { bn: "ঈশিতা ও সৌমিক", en: "Ishita & Soumik" }, for: { bn: "করিম চাচা ও পরিবার", en: "Karim Chacha & family" } },
      { design: "nakshi", names: { bn: "নাবিলা ও আরিফ", en: "Nabila & Arif" }, for: { bn: "শাথী ও ইমরান", en: "Shathi & Imran" } },
    ],
  },
  {
    id: "guests", visual: "groups", wash: "radial-gradient(120% 90% at 75% 40%, #3a1a2a 0%, #24101b 50%, #140810 100%)",
    tab: { bn: "অতিথি", en: "Guests" },
    eyebrow: { bn: "দল ধরে অনুষ্ঠান", en: "Groups & events" },
    title: { bn: "কে কোন অনুষ্ঠানে, আপনি ঠিক করবেন।", en: "Who sees which event is up to you." },
    copy: { bn: "কাছের আত্মীয়রা দেখবেন হলুদ থেকে ওয়ালিমা, অফিসের সহকর্মীরা শুধু ওয়ালিমা। একবার দল বানালেই হলো।", en: "Close family sees everything from holud to walima, colleagues only the walima. Make the groups once." },
  },
  {
    id: "replies", visual: "replies", wash: "radial-gradient(120% 90% at 75% 40%, #123a33 0%, #0c2622 50%, #071512 100%)",
    tab: { bn: "উত্তর", en: "Replies" },
    eyebrow: { bn: "RSVP, সব এক জায়গায়", en: "RSVP in one place" },
    title: { bn: "কে আসছেন, কতজন, এক নজরে।", en: "Who's coming, at a glance." },
    copy: { bn: "প্রতিটা অনুষ্ঠানের উত্তর আলাদা করে, সাথে কতজন আসছেন। বাবুর্চির প্লেটের হিসাব এক ক্লিকে।", en: "Replies for every event with headcounts, and the caterer's plate count in one click." },
  },
  {
    id: "biye", visual: "phones", photo: "/site/hero/biye.webp", wash: "radial-gradient(120% 90% at 75% 40%, #5a1420 0%, #3a0c15 50%, #1c050a 100%)",
    tab: { bn: "বিয়ে", en: "Biye" },
    eyebrow: { bn: "বিয়ের দাওয়াত", en: "Wedding" },
    title: { bn: "জরি আর জামদানিতে বিয়ের দাওয়াত।", en: "A wedding invitation in zari and jamdani." },
    copy: { bn: "রাজকীয় দরজা খোলে, পাপড়ি ঝরে, তারপর ধীরে ধীরে মেলে ধরে আপনাদের গল্প।", en: "Royal doors open, petals fall, and your story unfolds." },
    phones: [
      { design: "jamdani", names: { bn: "আরিয়ান ও মেহরিন", en: "Ariyan & Mehrin" }, for: { bn: "রহিম চাচা ও পরিবার", en: "Uncle Rahim & family" } },
      { design: "shubhojatra", names: { bn: "সাদিয়া ও তানভীর", en: "Sadia & Tanvir" }, for: { bn: "নানুবাড়ির সবাই", en: "All at Nanu's house" } },
      { design: "noor", names: { bn: "রাইসা ও ফাহিম", en: "Raisa & Fahim" }, for: { bn: "জামান সাহেব ও পরিবার", en: "Mr Zaman & family" } },
    ],
  },
  {
    id: "holud", visual: "phones", photo: "/site/hero/holud.webp", wash: "radial-gradient(120% 90% at 75% 40%, #6b4508 0%, #4a2c05 50%, #231503 100%)",
    tab: { bn: "গায়ে হলুদ", en: "Holud" },
    eyebrow: { bn: "গায়ে হলুদ", en: "Gaye Holud" },
    title: { bn: "গাঁদার রঙে হলুদের দাওয়াত।", en: "A holud invitation in marigold." },
    copy: { bn: "কুলা, ডালা আর মালায় সাজানো। বন্ধুদের কাছে পাঠান, গানের তালিকাটাও জুড়ে দিন।", en: "Dressed with kula, dala and garlands. Send it to friends, add the playlist too." },
    phones: [
      { design: "genda", names: { bn: "মিথিলার গায়ে হলুদ", en: "Mithila's Holud" }, for: { bn: "বান্ধবীরা সবাই", en: "All the girls" } },
      { design: "rongdhonu", names: { bn: "রাফির গায়ে হলুদ", en: "Rafi's Holud" }, for: { bn: "ভার্সিটির বন্ধুরা", en: "Uni friends" } },
      { design: "nakshi", names: { bn: "নাবিলার গায়ে হলুদ", en: "Nabila's Holud" }, for: { bn: "খালামণি ও পরিবার", en: "Khalamoni & family" } },
    ],
  },
  {
    id: "mehndi", visual: "phones", photo: "/site/hero/mehndi.webp", wash: "radial-gradient(120% 90% at 75% 40%, #2f4a16 0%, #1e300d 50%, #0e1806 100%)",
    tab: { bn: "মেহেদি", en: "Mehndi" },
    eyebrow: { bn: "মেহেদি সন্ধ্যা", en: "Mehndi night" },
    title: { bn: "মেহেদির নকশায় সন্ধ্যার দাওয়াত।", en: "A mehndi night, in henna patterns." },
    copy: { bn: "হাতের নকশার মতোই সূক্ষ্ম কারুকাজ। ড্রেস কোডের ছবি দিন, সবাই মিলিয়ে আসবে।", en: "Fine detail like the henna itself. Add the dress code so everyone matches." },
    phones: [
      { design: "nakshi", names: { bn: "মেহেদি সন্ধ্যা", en: "Mehndi Night" }, for: { bn: "কাজিনরা সবাই", en: "All the cousins" } },
      { design: "genda", names: { bn: "আনিকার মেহেদি", en: "Anika's Mehndi" }, for: { bn: "ফুপু ও পরিবার", en: "Phupu & family" } },
      { design: "shapla", names: { bn: "মেহেদি রাত", en: "Mehndi Raat" }, for: { bn: "পাশের বাসার আন্টি", en: "Aunty next door" } },
    ],
  },
  {
    id: "walima", visual: "phones", photo: "/site/hero/walima.webp", wash: "radial-gradient(120% 90% at 75% 40%, #1b2f5a 0%, #111d3a 50%, #080e1e 100%)",
    tab: { bn: "ওয়ালিমা", en: "Walima" },
    eyebrow: { bn: "ওয়ালিমা / বৌভাত", en: "Walima / Reception" },
    title: { bn: "চাঁদের আলোয় ওয়ালিমার দাওয়াত।", en: "A walima invitation by moonlight." },
    copy: { bn: "ভেন্যুর পথনির্দেশ এক ট্যাপে, তারিখটা ক্যালেন্ডারে। অতিথিদের আর ফোন করে জিজ্ঞেস করতে হবে না।", en: "Directions in a tap, the date in their calendar. No more calls asking where and when." },
    phones: [
      { design: "noor", names: { bn: "রাইসা ও ফাহিম", en: "Raisa & Fahim" }, for: { bn: "অফিসের সহকর্মীরা", en: "Office colleagues" } },
      { design: "jamdani", names: { bn: "আরিয়ান ও মেহরিন", en: "Ariyan & Mehrin" }, for: { bn: "হাসান স্যার ও পরিবার", en: "Hasan Sir & family" } },
      { design: "kagoj", names: { bn: "সামিরা ও নাঈম", en: "Samira & Naim" }, for: { bn: "পাড়ার মুরুব্বিরা", en: "Neighbourhood elders" } },
    ],
  },
  {
    id: "engagement", visual: "phones", photo: "/site/hero/engagement.webp", wash: "radial-gradient(120% 90% at 75% 40%, #5a2440 0%, #3a172a 50%, #1c0b14 100%)",
    tab: { bn: "এনগেজমেন্ট", en: "Engagement" },
    eyebrow: { bn: "এনগেজমেন্ট", en: "Engagement" },
    title: { bn: "আংটি বদলের সুখবর, সবার কাছে।", en: "Share the ring news with everyone." },
    copy: { bn: "শাপলার পুকুরে ভোরের আলো, চিঠির খামে মোম সিল। ছোট আয়োজনেও বড় আনন্দ।", en: "Dawn over a lily pond, a wax-sealed letter. Small gatherings, big joy." },
    phones: [
      { design: "shapla", names: { bn: "ঈশিতা ও সৌমিক", en: "Ishita & Soumik" }, for: { bn: "দুই পরিবারের সবাই", en: "Both families" } },
      { design: "kagoj", names: { bn: "তৃষা ও আদনান", en: "Trisha & Adnan" }, for: { bn: "কাছের বন্ধুরা", en: "Close friends" } },
      { design: "nakshi", names: { bn: "লামিয়া ও সাকিব", en: "Lamia & Sakib" }, for: { bn: "বড় আপু ও দুলাভাই", en: "Big sister & brother-in-law" } },
    ],
  },
  {
    id: "birthday", visual: "phones", photo: "/site/hero/birthday.webp", wash: "radial-gradient(120% 90% at 75% 40%, #5a1a5a 0%, #3a1040 50%, #1a0720 100%)",
    tab: { bn: "জন্মদিন", en: "Birthday" },
    eyebrow: { bn: "জন্মদিন · আকিকা", en: "Birthday · Aqiqah" },
    title: { bn: "রঙিন জন্মদিনের দাওয়াত।", en: "A birthday invitation full of colour." },
    copy: { bn: "রিকশা আর্টের রং, বেলুন আর ঘুড়ি। ছোটদের জন্মদিন থেকে আকিকা, সবই হবে।", en: "Rickshaw-art colours, balloons and kites. From kids' birthdays to aqiqah." },
    phones: [
      { design: "rongdhonu", names: { bn: "আয়েশার ৫ম জন্মদিন", en: "Ayesha turns 5" }, for: { bn: "স্কুলের বন্ধুরা", en: "School friends" } },
      { design: "genda", names: { bn: "রাইয়ানের আকিকা", en: "Rayyan's Aqiqah" }, for: { bn: "দাদুবাড়ির সবাই", en: "All at Dadu's" } },
      { design: "shapla", names: { bn: "মায়ের ৬০তম জন্মদিন", en: "Mum's 60th" }, for: { bn: "মামা-খালারা", en: "Uncles & aunts" } },
    ],
  },
  {
    id: "anniversary", visual: "phones", photo: "/site/hero/anniversary.webp", wash: "radial-gradient(120% 90% at 75% 40%, #4a3412 0%, #30220b 50%, #171005 100%)",
    tab: { bn: "বিবাহবার্ষিকী", en: "Anniversary" },
    eyebrow: { bn: "বিবাহবার্ষিকী", en: "Anniversary" },
    title: { bn: "পঁচিশ বছরের গল্প, নতুন করে।", en: "Twenty-five years, told anew." },
    copy: { bn: "প্রথম দেখা থেকে আজ পর্যন্ত, ছবির গ্যালারি আর গল্পসহ। সন্তানেরা দিতে পারেন বাবা-মাকে উপহার।", en: "From the first meeting to today, with story and gallery. A lovely gift from children to parents." },
    phones: [
      { design: "kagoj", names: { bn: "আব্বু ও আম্মু", en: "Abbu & Ammu" }, for: { bn: "পুরো পরিবার", en: "The whole family" } },
      { design: "jamdani", names: { bn: "রশিদ ও নাসরিন", en: "Rashid & Nasrin" }, for: { bn: "পুরনো বন্ধুরা", en: "Old friends" } },
      { design: "noor", names: { bn: "২৫ বছর একসাথে", en: "25 years together" }, for: { bn: "আত্মীয়স্বজন", en: "Relatives" } },
    ],
  },
];
