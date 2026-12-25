/** Opening animations a guest sees before the invitation. Shared by server and client code. */
export const OPENINGS: { id: string; name: { bn: string; en: string } }[] = [
  { id: "video", name: { bn: "সিনেমাটিক ভিডিও", en: "Cinematic video" } },
  { id: "loom", name: { bn: "তাঁতে বোনা", en: "Woven on the loom" } },
  { id: "royal", name: { bn: "রাজকীয় বাক্স (3D)", en: "Royal box (3D)" } },
  { id: "garland", name: { bn: "গাঁদার মালা (3D)", en: "Marigold curtain (3D)" } },
  { id: "bloom", name: { bn: "শাপলা ফোটা (3D)", en: "Lily bloom (3D)" } },
  { id: "arch", name: { bn: "খিলান দরজা ও ফানুস (3D)", en: "Arch doors & lanterns (3D)" } },
  { id: "popup", name: { bn: "পপ-আপ কার্ড (3D)", en: "Pop-up card (3D)" } },
  { id: "envelope", name: { bn: "কাগজের খাম (3D)", en: "Paper envelope (3D)" } },
  { id: "thread", name: { bn: "সুতোর সেলাই", en: "Kantha thread" } },
  { id: "petals", name: { bn: "পাপড়ি বৃষ্টি", en: "Petal shower" } },
  { id: "gate", name: { bn: "জালির দরজা", en: "Jali doors" } },
  { id: "ink", name: { bn: "কালির ঢেউ", en: "Ink ripple" } },
  { id: "moon", name: { bn: "চাঁদের আলো", en: "Moonrise" } },
  { id: "confetti", name: { bn: "রঙিন কনফেটি", en: "Confetti pop" } },
  { id: "fold", name: { bn: "ভাঁজ খোলা", en: "Paper unfold" } },
  { id: "seal", name: { bn: "সিলমোহর", en: "Wax seal" } },
  { id: "lantern", name: { bn: "ফানুস", en: "Sky lanterns" } },
  { id: "scroll", name: { bn: "পুঁথির পাতা", en: "Scroll" } },
  { id: "shutter", name: { bn: "খড়খড়ি", en: "Shutters" } },
  { id: "diya", name: { bn: "প্রদীপের আলো", en: "Diya glow" } },
];

export const THREE_D = ["royal", "garland", "bloom", "arch", "popup", "envelope"] as const;
