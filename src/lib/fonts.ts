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
  Tiro_Bangla,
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

// Tiro Bangla: a calm, bookish Bangla serif for headings in the Jamdani (তাঁতঘর) theme.
const tiroBangla = Tiro_Bangla({ subsets: ["bengali", "latin"], weight: "400", style: ["normal", "italic"], variable: "--f-tiro", display: "swap", preload: false });

const amiri = Amiri({ subsets: ["arabic"], weight: "400", variable: "--f-amiri", display: "swap", preload: false });

// Li Ador Noirrit (Lipighor Font Foundry, by Nurul Alom Ador): the site-wide Bangla font, self-hosted.
// Lipighor's terms: free for commercial design, credit Lipighor, never modify or redistribute the font files.
const adorNoirrit = localFont({
  src: [
    { path: "../fonts/AdorNoirrit-ExtraLight.woff2", weight: "200", style: "normal" },
    { path: "../fonts/AdorNoirrit-ExtraLightItalic.woff2", weight: "200", style: "italic" },
    { path: "../fonts/AdorNoirrit-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/AdorNoirrit-LightItalic.woff2", weight: "300", style: "italic" },
    { path: "../fonts/AdorNoirrit-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/AdorNoirrit-Italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/AdorNoirrit-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/AdorNoirrit-SemiBoldItalic.woff2", weight: "600", style: "italic" },
    { path: "../fonts/AdorNoirrit-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/AdorNoirrit-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--f-bn",
  display: "swap",
  fallback: ["Noto Sans Bengali", "system-ui", "sans-serif"],
});

export const fontVariables = [
  adorNoirrit,   fraunces, cormorant, marcellus,
  greatVibes, playfair, poppins, italiana, pinyon, amiri, tiroBangla,
]
  .map((f) => f.variable)
  .join(" ");
