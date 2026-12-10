import {
  Fraunces,
  Cormorant_Garamond,
  Marcellus,
  Great_Vibes,
  Playfair_Display,
  Poppins,
  Italiana,
  Pinyon_Script,
  Amiri,
} from "next/font/google";
import localFont from "next/font/local";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-cormorant", display: "swap", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--f-marcellus", display: "swap", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--f-greatvibes", display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--f-playfair", display: "swap", preload: false });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-poppins", display: "swap", preload: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--f-italiana", display: "swap", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--f-pinyon", display: "swap", preload: false });

const amiri = Amiri({ subsets: ["arabic"], weight: "400", variable: "--f-amiri", display: "swap", preload: false });

// UN Bangla (UNDP, SIL OFL 1.1): the site-wide Bangla font, self-hosted.
const unBangla = localFont({
  src: [
    { path: "../fonts/UNBangla-Thin.woff2", weight: "200", style: "normal" },
    { path: "../fonts/UNBangla-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/UNBangla-RegularItalic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/UNBangla-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/UNBangla-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--f-un",
  display: "swap",
  fallback: ["Noto Sans Bengali", "system-ui", "sans-serif"],
});

export const fontVariables = [
  unBangla,   fraunces, cormorant, marcellus,
  greatVibes, playfair, poppins, italiana, pinyon, amiri,
]
  .map((f) => f.variable)
  .join(" ");
