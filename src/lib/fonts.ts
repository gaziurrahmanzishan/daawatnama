import {
  Anek_Bangla,
  Fraunces,
  Tiro_Bangla,
  Noto_Serif_Bengali,
  Hind_Siliguri,
  Galada,
  Baloo_Da_2,
  Cormorant_Garamond,
  Marcellus,
  Great_Vibes,
  Playfair_Display,
  Poppins,
  Italiana,
  Pinyon_Script,
  Atma,
} from "next/font/google";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--f-anek", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", display: "swap" });
const tiro = Tiro_Bangla({ subsets: ["bengali", "latin"], weight: "400", variable: "--f-tiro", display: "swap" });
const notoSerifBn = Noto_Serif_Bengali({ subsets: ["bengali"], variable: "--f-notoserifbn", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["300", "400", "500", "600"], variable: "--f-hind", display: "swap" });
const galada = Galada({ subsets: ["bengali", "latin"], weight: "400", variable: "--f-galada", display: "swap" });
const baloo = Baloo_Da_2({ subsets: ["bengali", "latin"], variable: "--f-baloo", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-cormorant", display: "swap" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--f-marcellus", display: "swap" });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--f-greatvibes", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--f-playfair", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-poppins", display: "swap" });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--f-italiana", display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--f-pinyon", display: "swap" });
const atma = Atma({ subsets: ["bengali", "latin"], weight: ["400", "600"], variable: "--f-atma", display: "swap" });

export const fontVariables = [
  anek, fraunces, tiro, notoSerifBn, hind, galada, baloo, cormorant, marcellus,
  greatVibes, playfair, poppins, italiana, pinyon, atma,
]
  .map((f) => f.variable)
  .join(" ");
