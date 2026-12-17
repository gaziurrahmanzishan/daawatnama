import type { BiText, Occasion } from "@/lib/types";
import { EXTRA_DESIGNS } from "./catalog";

export type Tier = "standard" | "premium" | "vip";

/** Display order, most lavish first. Category and price of each design can be changed at /admin/designs. */
export const TIERS: { id: Tier; name: BiText; blurb: BiText }[] = [
  { id: "vip", name: { bn: "ভিআইপি", en: "VIP" }, blurb: { bn: "রাজকীয় ৩ডি দৃশ্য আর জরির কারুকাজ, সবচেয়ে জমকালো", en: "Royal 3D scenes and gold zari detail, the most lavish" } },
  { id: "premium", name: { bn: "প্রিমিয়াম", en: "Premium" }, blurb: { bn: "দেশি কারুকাজ আর ফুলের থিম, গল্প ও গ্যালারিসহ", en: "Bangladeshi craft and floral themes, with story and gallery" } },
  { id: "standard", name: { bn: "স্ট্যান্ডার্ড", en: "Standard" }, blurb: { bn: "সহজ, সুন্দর আর সাশ্রয়ী", en: "Simple, lovely and affordable" } },
];

export type Design = {
  id: string;
  /** Ornament set (divider, backdrop, frame) borrowed from one of the original designs. Defaults to id. */
  family?: string;
  name: BiText;
  tagline: BiText;
  occasions: Occasion[];
  tier: Tier;
  /** Price in BDT the customer pays, one time per invitation (the offer price when an offer is on). */
  price: number;
  /** Set when an offer is running: the normal price, shown struck through. */
  regularPrice?: number;
  dark: boolean;
  colors: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accent2: string;
    line: string;
  };
  fonts: {
    script: string; // names, large decorative
    display: string; // headings (latin)
    body: string; // body (latin)
    bnDisplay: string; // headings (bangla)
    bnBody: string; // body (bangla)
  };
  defaultOpening: string;
  /** Optional image layers for the 3D "royal" opening (see RoyalOpening). */
  layers?: import("@/components/invite/RoyalOpening").Layers & {
    card?: string;
    /** CSS padding for text on the card, when its painted border is thick. */
    cardPad?: string;
    /** Draw the card as a 9-slice (image px top right bottom left, and the CSS widths they show at) so corner decorations never stretch over the text. */
    cardSlice?: { slice: string; width: string };
    /** Chandelier that drops into the hero and lights up (same framing, off and on). */
    chandelier?: { off: string; on: string; /** width/height when it is not a tall lamp (e.g. a wide toran) */ aspect?: number };
    /** Tall embroidered strip for both page sides (tiles vertically). */
    border?: string;
    /** Timeline rope (tiles vertically) and the bead that slides down it. */
    rope?: string; bead?: string;
    /** Tileable page cloth image. */
    fabric?: string;
    /** Hero background (defaults to stage). */
    hero?: string;
    /** Background for the closing card with the couple's names. */
    closing?: string;
    /** Venue photo shown at the top of each event card. */
    venue?: string;
    /** Soft photo behind the countdown. */
    drape?: string;
    /** Image divider between sections, corner flourish, flower wreath round the date, medallion for the monogram. */
    divider?: string; corner?: string; wreath?: string; medallion?: string;
    /** Dress-code outfit cutouts. */
    outfits?: { women?: string; men?: string };
    /** Little 3D props that sit above sections. */
    props?: { rsvp?: string; wishes?: string; contacts?: string };
    /** Picture icons for the day's timeline, keyed by ScheduleIcon name. */
    icons?: Record<string, string>;
    /** Petal cutouts that drift down after the opening. */
    petals?: string[];
    /** Cloth swatch for the light (ghost) fabric buttons. */
    button?: string;
    /** Round embroidered seal that carries the monogram on the video opening. */
    seal?: string;
    /** Image-built envelope for the "envelope" opening (see PaperEnvelope). */
    envelope?: import("@/components/invite/PaperEnvelope").EnvelopeLayers;
    /** Colour of the monogram pressed into the seal (defaults to the ink colour). */
    sealInk?: string;
    /** Wedding-car journey scenes (see CarRide). */
    ride?: import("@/components/invite/CarRide").Ride;
    /** Little objects above the bride's and the groom's names (bouquet, pagri...). */
    couple?: { bride?: string; groom?: string };
    /** Arched frame for the closing names (inside is a plain panel). inset = text box inside it, CSS padding in %. */
    frame?: { src: string; aspect: number; inset: string; keepsake?: string };
    /** Couple-on-stage scene used as the hero. */
    coupleStage?: string;
    /** Image-built wedding gate opening (see GateOpening); used instead of the royal box. */
    gate?: import("@/components/invite/GateOpening").GateLayers;
    /** Keep a few petals falling the whole time instead of one shower. */
    petalLoop?: boolean;
  };
  /**
   * How the invitation's pieces are "made" (see /mnt/project-files/daawatnama/enveloh-study-and-theme-system.txt).
   * heading: satin = raised satin-stitch embroidery, running = kantha running stitch.
   * button: silk = padded silk with gold stitch, kantha = cotton patch with running stitch.
   * page: CSS background for the whole page (cloth, paper...). Leave out for the default.
   */
  skin?: { heading?: "satin" | "running"; button?: "silk" | "kantha"; page?: string; storyCards?: boolean };
  /** Optional pre-rendered opening video (9:16 mp4) and its first frame. */
  video?: string;
  videoPoster?: string;
  /** Seconds of the video that loop before the tap. 0 holds the first frame still. Default 2. */
  videoLoop?: number;
  /** Path under /public to the AI-generated hero art (Gemini). */
  art: string;
  /** CSS filter to recolour borrowed art until the design gets its own image. */
  artFilter?: string;
  /** Picture for the design's card in listings, when `art` (the hero/background) doesn't show the theme well. */
  thumb?: string;
};

/**
 * Default price per category. The live prices are set at /admin/designs (stored in Supabase,
 * site_settings key "catalog", and copied to public.design_prices for payment checks); see src/lib/catalog.ts.
 */
export const TIER_PRICE: Record<Tier, number> = {
  standard: 690,
  premium: 1290,
  vip: 2190,
};

const BASE_DESIGNS: Design[] = [
  {
    id: "shubhojatra",
    family: "jamdani",
    name: { bn: "শুভযাত্রা", en: "Shubhojatra" },
    tagline: { bn: "ফুলে সাজানো গাড়িতে বর-কনের শুভযাত্রা", en: "The couple's flower-decked ride to forever" },
    occasions: ["wedding", "engagement", "anniversary"],
    tier: "vip",
    price: TIER_PRICE.vip,
    dark: false,
    colors: {
      bg: "#fbf3ec", surface: "#fffaf5", ink: "#4a1428", muted: "#8a5a66",
      accent: "#a3264f", accent2: "#c9a043", line: "#a3264f33",
    },
    fonts: {
      script: "var(--f-pinyon)", display: "var(--f-playfair)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // The flower gate swings open onto the couple on their stage; petals keep falling.
    defaultOpening: "royal",
    art: "/art/shubhojatra/sky.webp",
    thumb: "/art/shubhojatra/card-thumb.webp",
    skin: { button: "silk" },
    layers: {
      cover: "/art/shubhojatra/cover.webp", coverAspect: 1024 / 1536,
      gate: {
        image: "/art/shubhojatra/gate-scene.webp", left: "/art/shubhojatra/door-left.webp", right: "/art/shubhojatra/door-right.webp", aspect: 1530 / 2720,
        door: { x: 0.2288, y: 0.3779, w: 0.5438, h: 0.4816 },
      },
      stage: "/art/shubhojatra/stage.webp", hero: "/art/shubhojatra/sky.webp", coupleStage: "/art/shubhojatra/stage.webp",
      card: "/art/shubhojatra/card.webp", cardPad: "0 0.25rem",
      cardSlice: { slice: "390 130 360 130", width: "calc(min(33.5rem, 100vw - 2.5rem) * .5) calc(min(33.5rem, 100vw - 2.5rem) * .168) calc(min(33.5rem, 100vw - 2.5rem) * .465) calc(min(33.5rem, 100vw - 2.5rem) * .168)" },
      fabric: "/art/shubhojatra/fabric.webp", button: "/art/shubhojatra/button.webp",
      closing: "/art/shubhojatra/closing.webp", venue: "/art/shubhojatra/venue.webp",
      divider: "/art/shubhojatra/divider.webp", corner: "/art/shubhojatra/corner.webp", wreath: "/art/shubhojatra/wreath.webp", medallion: "/art/shubhojatra/seal.webp", seal: "/art/shubhojatra/seal.webp",
      outfits: { women: "/art/shubhojatra/outfit-women.webp", men: "/art/shubhojatra/outfit-men.webp" },
      props: { rsvp: "/art/shubhojatra/letter.webp", wishes: "/art/shubhojatra/horn.webp", contacts: "/art/shubhojatra/icons/car.webp" },
      icons: {
        rings: "/art/shubhojatra/icons/rings.webp", dinner: "/art/shubhojatra/icons/sweets.webp", cake: "/art/shubhojatra/icons/sweets.webp",
        camera: "/art/shubhojatra/icons/camera.webp", music: "/art/shubhojatra/icons/lantern.webp", lantern: "/art/shubhojatra/icons/lantern.webp",
        holud: "/art/shubhojatra/icons/holud.webp", car: "/art/shubhojatra/icons/car.webp", palki: "/art/shubhojatra/icons/car.webp", star: "/art/shubhojatra/icons/lantern.webp", balloon: "/art/shubhojatra/icons/lantern.webp",
      },
      petals: Array.from({ length: 14 }, (_, i) => `/art/shubhojatra/petals/petal${i}.webp`),
      petalLoop: true,
      couple: { bride: "/art/shubhojatra/bride-bouquet.webp", groom: "/art/shubhojatra/groom-pagri.webp" },
      frame: { src: "/art/shubhojatra/frame.webp", aspect: 760 / 1174, inset: "38% 19% 13% 22%", keepsake: "/art/shubhojatra/icons/car.webp" },
      ride: {
        sky: "/art/shubhojatra/sky.webp", trees: "/art/shubhojatra/trees.webp", road: "/art/shubhojatra/road.webp",
        car: "/art/shubhojatra/car.webp", carAspect: 1200 / 574, tyre: 0.174,
        wheels: [{ src: "/art/shubhojatra/wheel-front.webp", x: 152 / 1200, y: 462 / 574, d: 160 / 1200 }, { src: "/art/shubhojatra/wheel-rear.webp", x: 960 / 1200, y: 460 / 574, d: 160 / 1200 }],
        milestone: "/art/shubhojatra/milestone.webp", milestoneAspect: 700 / 1038, milestoneFace: { top: 0.24, h: 0.5, left: 0.22, w: 0.55 },
        signs: ["/art/shubhojatra/sign0.webp", "/art/shubhojatra/sign1.webp", "/art/shubhojatra/sign2.webp"],
      },
    },
  },
  {
    id: "nakshi",
    name: { bn: "নকশি", en: "Nakshi" },
    tagline: { bn: "কাঁথার সেলাইয়ে বোনা ভালোবাসা", en: "Love, stitched like a kantha" },
    occasions: ["wedding", "engagement", "anniversary"],
    tier: "premium",
    price: TIER_PRICE.premium,
    dark: false,
    colors: {
      bg: "#f6efe2", surface: "#fffaf1", ink: "#1f2a5a", muted: "#5b6285",
      accent: "#b3262e", accent2: "#d9a441", line: "#1f2a5a33",
    },
    fonts: {
      script: "var(--f-pinyon)", display: "var(--f-fraunces)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    defaultOpening: "video",
    art: "/art/nakshi.webp",
    // Bamboo doors with kantha panels swing open onto the village courtyard.
    video: "/art/nakshi/opening.mp4", videoPoster: "/art/nakshi/poster.webp", videoLoop: 0,
    layers: {
      cover: "/art/nakshi/doors.webp", coverAspect: 941 / 1672,
      stage: "/art/nakshi/stage.webp", hero: "/art/nakshi/hero.webp",
      curtain: "/art/nakshi/curtain.webp", card: "/art/nakshi/card.webp",
      chandelier: { off: "/art/nakshi/lantern-off.webp", on: "/art/nakshi/lantern-on.webp" },
      doves: { up: "/art/nakshi/bird-up.webp", down: "/art/nakshi/bird-down.webp" },
      border: "/art/nakshi/border.webp", fabric: "/art/nakshi/fabric.webp", button: "/art/nakshi/button.webp",
      closing: "/art/nakshi/closing.webp", venue: "/art/nakshi/venue.webp", drape: "/art/nakshi/doors-open.webp",
      divider: "/art/nakshi/divider.webp", corner: "/art/nakshi/corner.webp", wreath: "/art/nakshi/wreath.webp",
      medallion: "/art/nakshi/seal.webp", seal: "/art/nakshi/seal.webp",
      outfits: { women: "/art/nakshi/outfit-women.webp", men: "/art/nakshi/outfit-men.webp" },
      props: { rsvp: "/art/nakshi/basket.webp", wishes: "/art/nakshi/bundle.webp", contacts: "/art/nakshi/spool.webp" },
      icons: {
        rings: "/art/nakshi/icons/rings.webp", dinner: "/art/nakshi/icons/thali.webp", camera: "/art/nakshi/icons/camera.webp",
        music: "/art/nakshi/icons/ektara.webp", palki: "/art/nakshi/icons/palki.webp", lantern: "/art/nakshi/icons/lamp.webp",
        car: "/art/nakshi/icons/palki.webp", mosque: "/art/nakshi/icons/lamp.webp", star: "/art/nakshi/icons/lamp.webp",
      },
      petals: Array.from({ length: 12 }, (_, i) => `/art/nakshi/petals/petal${i}.webp`),
    },
    skin: {
      heading: "running", button: "kantha", storyCards: true,
      // soft cotton: fine weave lines over cream
      page: "repeating-linear-gradient(0deg, rgba(31,42,90,.035) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(179,38,46,.03) 0 1px, transparent 1px 4px), #f8f2e6",
    },
  },
  {
    id: "genda",
    name: { bn: "গাঁদা", en: "Genda" },
    tagline: { bn: "হলুদের রঙে গাঁদার উৎসব", en: "Marigold mornings for your holud" },
    occasions: ["holud", "birthday", "other"],
    tier: "standard",
    price: TIER_PRICE.standard,
    dark: false,
    colors: {
      bg: "#fff4d6", surface: "#fffbec", ink: "#3b2a07", muted: "#7a5d22",
      accent: "#e8890c", accent2: "#2f6b2f", line: "#e8890c44",
    },
    fonts: {
      script: "var(--f-greatvibes)", display: "var(--f-playfair)", body: "var(--f-poppins)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // Holud dala doors part under a marigold toran, butterflies fly out, the garland curtains draw back.
    defaultOpening: "royal",
    art: "/art/genda.webp",
    skin: { button: "kantha", storyCards: true },
    layers: {
      cover: "/art/genda/cover.webp", coverAspect: 941 / 1672,
      locket: { x: 0.485, y: 0.8, w: 0.28 },
      stage: "/art/genda/stage.webp", hero: "/art/genda/hero.webp",
      curtain: "/art/genda/curtain.webp", card: "/art/genda/card.webp", cardPad: "4.5rem 4.25rem 5.5rem",
      chandelier: { off: "/art/genda/lamp-off.webp", on: "/art/genda/lamp-on.webp" },
      doves: { up: "/art/genda/butterfly-up.webp", down: "/art/genda/butterfly-down.webp" },
      border: "/art/genda/border.webp", fabric: "/art/genda/fabric.webp", button: "/art/genda/button.webp",
      closing: "/art/genda/closing.webp", venue: "/art/genda/venue.webp", drape: "/art/genda/hero.webp",
      divider: "/art/genda/divider.webp", corner: "/art/genda/corner.webp", wreath: "/art/genda/wreath.webp",
      medallion: "/art/genda/seal.webp", seal: "/art/genda/seal.webp",
      outfits: { women: "/art/genda/outfit-women.webp", men: "/art/genda/outfit-men.webp" },
      props: { rsvp: "/art/genda/pot.webp", wishes: "/art/genda/piri.webp", contacts: "/art/genda/dala.webp" },
      icons: {
        holud: "/art/genda/icons/holud.webp", rings: "/art/genda/icons/mehedi.webp", music: "/art/genda/icons/dhol.webp",
        dinner: "/art/genda/icons/sweets.webp", cake: "/art/genda/icons/sweets.webp", camera: "/art/genda/icons/camera.webp",
        lantern: "/art/genda/icons/diya.webp", star: "/art/genda/icons/diya.webp", mosque: "/art/genda/icons/diya.webp",
        palki: "/art/genda/icons/holud.webp", car: "/art/genda/icons/holud.webp", balloon: "/art/genda/icons/sweets.webp",
      },
      petals: Array.from({ length: 16 }, (_, i) => `/art/genda/petals/petal${i}.webp`),
    },
  },
  {
    id: "jamdani",
    name: { bn: "জামদানি", en: "Jamdani" },
    tagline: { bn: "সোনালি জরির রাজকীয় আমন্ত্রণ", en: "A royal weave of gold" },
    occasions: ["wedding", "walima", "engagement"],
    tier: "vip",
    price: TIER_PRICE.vip,
    dark: false,
    colors: {
      bg: "#fbf8f1", surface: "#fffdf8", ink: "#3b1a14", muted: "#86624c",
      accent: "#9e1b2c", accent2: "#c9a043", line: "#c9a04366",
    },
    fonts: {
      script: "var(--f-pinyon)", display: "var(--f-marcellus)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    defaultOpening: "royal",
    art: "/art/jamdani.webp",
    skin: { heading: "satin", button: "silk", storyCards: true },
    layers: {
      cover: "/art/jamdani/envelope.webp", coverAspect: 941 / 1672,
      stage: "/art/jamdani/corridor.webp", hero: "/art/jamdani/hero-stage.webp",
      card: "/art/jamdani/card-gold.webp", curtain: "/art/jamdani/curtain-white.webp",
      border: "/art/jamdani/border-paisley.webp", rope: "/art/jamdani/rope.webp", bead: "/art/jamdani/bead.webp",
      doves: { up: "/art/jamdani/dove2-up.webp", down: "/art/jamdani/dove2-down.webp" },
      fabric: "/art/jamdani/fabric-motif.webp",
      closing: "/art/jamdani/closing.webp", venue: "/art/jamdani/venue-gate.webp", drape: "/art/jamdani/drape.webp",
      divider: "/art/jamdani/divider.webp", corner: "/art/jamdani/corner.webp", wreath: "/art/jamdani/wreath.webp", medallion: "/art/jamdani/medallion.webp",
      outfits: { women: "/art/jamdani/outfit-women.webp", men: "/art/jamdani/outfit-men.webp" },
      props: { rsvp: "/art/jamdani/letterbox.webp", wishes: "/art/jamdani/giftbox.webp", contacts: "/art/jamdani/paanbox.webp" },
      icons: {
        rings: "/art/jamdani/icons/rings.webp", dinner: "/art/jamdani/icons/plate.webp", camera: "/art/jamdani/icons/camera.webp",
        music: "/art/jamdani/icons/shehnai.webp", car: "/art/jamdani/icons/car.webp", mosque: "/art/jamdani/icons/moon.webp", star: "/art/jamdani/icons/moon.webp",
      },
      petals: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `/art/jamdani/petals/petal${i}.webp`),
    },
  },
  {
    id: "shapla",
    name: { bn: "শাপলা", en: "Shapla" },
    tagline: { bn: "জলের ওপর ফোটা শান্ত শাপলা", en: "Calm as a lily on still water" },
    occasions: ["walima", "engagement", "wedding", "aqiqah"],
    tier: "premium",
    price: TIER_PRICE.premium,
    dark: false,
    colors: {
      bg: "#eef5f1", surface: "#f8fcfa", ink: "#123f3c", muted: "#4f7470",
      accent: "#d9708c", accent2: "#145c57", line: "#145c5733",
    },
    fonts: {
      script: "var(--f-greatvibes)", display: "var(--f-cormorant)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // The closed lily bud parts down the middle like two doors onto the misty pond, dragonflies fly out, reed curtains draw back.
    defaultOpening: "royal",
    art: "/art/shapla.webp",
    skin: { storyCards: true },
    layers: {
      cover: "/art/shapla/cover.webp", coverAspect: 941 / 1672,
      stage: "/art/shapla/stage.webp", hero: "/art/shapla/hero.webp",
      curtain: "/art/shapla/curtain.webp", card: "/art/shapla/card.webp", cardPad: "8rem 26% 8rem 15%",
      chandelier: { off: "/art/shapla/diya-off.webp", on: "/art/shapla/diya-on.webp" },
      doves: { up: "/art/shapla/fly-up.webp", down: "/art/shapla/fly-down.webp" },
      border: "/art/shapla/border.webp", fabric: "/art/shapla/fabric.webp", button: "/art/shapla/button.webp",
      closing: "/art/shapla/closing.webp", venue: "/art/shapla/venue.webp", drape: "/art/shapla/drape.webp",
      divider: "/art/shapla/divider.webp", corner: "/art/shapla/corner.webp", wreath: "/art/shapla/wreath.webp",
      medallion: "/art/shapla/seal.webp", seal: "/art/shapla/seal.webp",
      // women's saree not generated yet: only the panjabi hangs for now.
      outfits: { men: "/art/shapla/outfit-men.webp" },
      props: { rsvp: "/art/shapla/ringbox.webp", wishes: "/art/shapla/boat.webp", contacts: "/art/shapla/lantern.webp" },
      icons: {
        rings: "/art/shapla/icons/rings.webp", lantern: "/art/shapla/icons/lantern.webp", star: "/art/shapla/icons/diya.webp",
        mosque: "/art/shapla/icons/diya.webp", holud: "/art/shapla/icons/diya-unlit.webp", car: "/art/shapla/icons/boat.webp",
        palki: "/art/shapla/icons/boat.webp", music: "/art/shapla/icons/lily.webp", balloon: "/art/shapla/icons/lily.webp",
      },
      petals: Array.from({ length: 12 }, (_, i) => `/art/shapla/petals/petal${i}.webp`),
    },
  },
  {
    id: "noor",
    name: { bn: "নূর", en: "Noor" },
    tagline: { bn: "চাঁদের আলোয় পবিত্র বন্ধন", en: "A sacred bond under moonlight" },
    occasions: ["wedding", "walima", "aqiqah"],
    tier: "vip",
    price: TIER_PRICE.vip,
    dark: true,
    colors: {
      bg: "#0d1530", surface: "#141f42", ink: "#f4ecd8", muted: "#b9b3a0",
      accent: "#e9c46a", accent2: "#8fb3ff", line: "#e9c46a44",
    },
    fonts: {
      script: "var(--f-pinyon)", display: "var(--f-italiana)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // Carved wooden doors with lattice and lanterns part down the middle onto the moonlit courtyard pool,
    // white doves fly out, sheer gold-starred curtains draw back.
    defaultOpening: "royal",
    art: "/art/noor.webp",
    skin: { storyCards: true },
    layers: {
      cover: "/art/noor/cover.webp", coverAspect: 941 / 1672,
      locket: { x: 0.5, y: 0.712, w: 0.17 },
      stage: "/art/noor/stage.webp", hero: "/art/noor/hero.webp",
      curtain: "/art/noor/curtain.webp", card: "/art/noor/card.webp", cardPad: "8.5rem 4.5rem 7rem",
      chandelier: { off: "/art/noor/lantern-off.webp", on: "/art/noor/lantern-on.webp" },
      doves: { up: "/art/noor/fly-up.webp", down: "/art/noor/fly-down.webp" },
      border: "/art/noor/border.webp", fabric: "/art/noor/fabric.webp", button: "/art/noor/button.webp",
      closing: "/art/noor/closing.webp", venue: "/art/noor/venue.webp", drape: "/art/noor/drape.webp",
      // no corner flourish or 6-icon sheet yet: the timeline keeps its drawn icons.
      divider: "/art/noor/divider.webp", wreath: "/art/noor/wreath.webp",
      medallion: "/art/noor/medallion.webp",
      outfits: { women: "/art/noor/outfit-women.webp", men: "/art/noor/outfit-men.webp" },
      props: { rsvp: "/art/noor/scrollbox.webp", wishes: "/art/noor/attar.webp", contacts: "/art/noor/lantern-on.webp" },
      petals: Array.from({ length: 16 }, (_, i) => `/art/noor/petals/petal${i}.webp`),
    },
  },
  {
    id: "rongdhonu",
    name: { bn: "রংধনু", en: "Rongdhonu" },
    tagline: { bn: "রিকশা আর্টের রঙিন আনন্দ", en: "Joyful colours of rickshaw art" },
    occasions: ["birthday", "anniversary", "holud", "other"],
    tier: "standard",
    price: TIER_PRICE.standard,
    dark: false,
    colors: {
      bg: "#fff8ef", surface: "#ffffff", ink: "#2a1631", muted: "#6c5470",
      accent: "#e6397a", accent2: "#00a6a6", line: "#e6397a33",
    },
    fonts: {
      script: "var(--f-bn)", display: "var(--f-bn)", body: "var(--f-poppins)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // Painted rickshaw-art doors with a peacock toran part down the middle onto the painted stage,
    // magpie-robins fly out, the painted curtains draw back; the toran drops over the hero and its bulbs light up.
    defaultOpening: "royal",
    art: "/art/rongdhonu.webp",
    skin: { storyCards: true },
    layers: {
      cover: "/art/rongdhonu/cover.webp", coverAspect: 941 / 1672,
      locket: { x: 0.5, y: 0.509, w: 0.3 },
      stage: "/art/rongdhonu/stage.webp", hero: "/art/rongdhonu/hero.webp",
      curtain: "/art/rongdhonu/curtain.webp", card: "/art/rongdhonu/card.webp", cardPad: "8.5rem 17% 11rem",
      chandelier: { off: "/art/rongdhonu/toran-off.webp", on: "/art/rongdhonu/toran-on.webp", aspect: 900 / 611 },
      doves: { up: "/art/rongdhonu/fly-up.webp", down: "/art/rongdhonu/fly-down.webp" },
      border: "/art/rongdhonu/border.webp", fabric: "/art/rongdhonu/fabric.webp", button: "/art/rongdhonu/button.webp",
      closing: "/art/rongdhonu/closing.webp", venue: "/art/rongdhonu/venue.webp", drape: "/art/rongdhonu/drape.webp",
      divider: "/art/rongdhonu/divider.webp", corner: "/art/rongdhonu/corner.webp", wreath: "/art/rongdhonu/wreath.webp",
      medallion: "/art/rongdhonu/wreath.webp", seal: "/art/rongdhonu/seal.webp",
      outfits: { women: "/art/rongdhonu/outfit-women.webp", men: "/art/rongdhonu/outfit-men.webp" },
      props: { rsvp: "/art/rongdhonu/mailbox.webp", wishes: "/art/rongdhonu/balloons.webp", contacts: "/art/rongdhonu/rickshaw.webp" },
      icons: {
        cake: "/art/rongdhonu/icons/cake.webp", balloon: "/art/rongdhonu/icons/balloon.webp", rings: "/art/rongdhonu/icons/gift.webp",
        holud: "/art/rongdhonu/icons/gift.webp", camera: "/art/rongdhonu/icons/camera.webp", music: "/art/rongdhonu/icons/bell.webp",
        star: "/art/rongdhonu/icons/bell.webp", mosque: "/art/rongdhonu/icons/bell.webp", dinner: "/art/rongdhonu/icons/icecream.webp",
        car: "/art/rongdhonu/icons/balloon.webp", palki: "/art/rongdhonu/icons/gift.webp", lantern: "/art/rongdhonu/icons/bell.webp",
      },
      petals: Array.from({ length: 16 }, (_, i) => `/art/rongdhonu/petals/petal${i}.webp`),
    },
  },
  {
    id: "kagoj",
    name: { bn: "কাগজ", en: "Kagoj" },
    tagline: { bn: "সাদামাটা, তবু মনে রাখার মতো", en: "Quiet, simple, unforgettable" },
    occasions: ["wedding", "engagement", "walima", "birthday", "anniversary", "aqiqah", "holud", "other"],
    tier: "standard",
    price: TIER_PRICE.standard,
    dark: false,
    colors: {
      bg: "#f5f3ee", surface: "#fdfcf9", ink: "#26262a", muted: "#6d6d73",
      accent: "#7d8f69", accent2: "#b08b5a", line: "#26262a22",
    },
    fonts: {
      script: "var(--f-pinyon)", display: "var(--f-cormorant)", body: "var(--f-cormorant)",
      bnDisplay: "var(--f-bn)", bnBody: "var(--f-bn)",
    },
    // The deckle-edged envelope: the wax seal cracks, the flap lifts, paper butterflies fly out,
    // the letter slides up, then vellum curtains part onto the linen tabletop.
    defaultOpening: "envelope",
    art: "/art/kagoj.webp",
    skin: { storyCards: true },
    layers: {
      envelope: {
        front: "/art/kagoj/env-front.webp", flap: "/art/kagoj/env-flap.webp", flapUnder: "/art/kagoj/env-flap-under.webp",
        back: "/art/kagoj/env-back.webp", aspect: 1024 / 1536, letter: "/art/kagoj/letter.webp",
        seal: { src: "/art/kagoj/seal.webp", x: 0.496, y: 0.487, w: 0.25 },
      },
      stage: "/art/kagoj/stage.webp", hero: "/art/kagoj/hero.webp",
      curtain: "/art/kagoj/curtain.webp", card: "/art/kagoj/card.webp", cardSlice: { slice: "260 50 205 50", width: "7.3rem 1.4rem 5.8rem 1.4rem" }, cardPad: "0 1rem 0.5rem",
      chandelier: { off: "/art/kagoj/candle-off.webp", on: "/art/kagoj/candle-on.webp" },
      doves: { up: "/art/kagoj/fly-up.webp", down: "/art/kagoj/fly-down.webp" },
      border: "/art/kagoj/border.webp", fabric: "/art/kagoj/fabric.webp", button: "/art/kagoj/button.webp",
      closing: "/art/kagoj/closing.webp", venue: "/art/kagoj/venue.webp", drape: "/art/kagoj/drape.webp",
      // no corner flourish yet.
      divider: "/art/kagoj/divider.webp", wreath: "/art/kagoj/wreath.webp", medallion: "/art/kagoj/frame.webp", seal: "/art/kagoj/seal.webp", sealInk: "#4a090d",
      outfits: { women: "/art/kagoj/outfit-women.webp", men: "/art/kagoj/outfit-men.webp" },
      props: { rsvp: "/art/kagoj/papers.webp", wishes: "/art/kagoj/inkpot.webp", contacts: "/art/kagoj/candle-on.webp" },
      icons: {
        rings: "/art/kagoj/icons/rings.webp", dinner: "/art/kagoj/icons/dinner.webp", cake: "/art/kagoj/icons/tea.webp",
        camera: "/art/kagoj/icons/camera.webp", music: "/art/kagoj/icons/bouquet.webp", balloon: "/art/kagoj/icons/bouquet.webp",
        star: "/art/kagoj/icons/pen.webp", holud: "/art/kagoj/icons/bouquet.webp",
      },
      petals: Array.from({ length: 16 }, (_, i) => `/art/kagoj/petals/petal${i}.webp`),
    },
  },
];

/** Built-in defaults. Pages that show categories or prices should use liveDesigns() from src/lib/catalog.ts. */
export const DESIGNS: Design[] = [...BASE_DESIGNS, ...EXTRA_DESIGNS].map((d) => ({ ...d, price: TIER_PRICE[d.tier] }));

export function getDesign(id: string | null | undefined): Design {
  return DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
}

export const OCCASIONS: { id: Occasion; label: BiText }[] = [
  { id: "wedding", label: { bn: "বিয়ে", en: "Wedding" } },
  { id: "holud", label: { bn: "গায়ে হলুদ", en: "Gaye Holud" } },
  { id: "walima", label: { bn: "ওয়ালিমা / বৌভাত", en: "Walima / Reception" } },
  { id: "engagement", label: { bn: "এনগেজমেন্ট", en: "Engagement" } },
  { id: "birthday", label: { bn: "জন্মদিন", en: "Birthday" } },
  { id: "aqiqah", label: { bn: "আকিকা", en: "Aqiqah" } },
  { id: "anniversary", label: { bn: "বিবাহবার্ষিকী", en: "Anniversary" } },
  { id: "other", label: { bn: "অন্যান্য", en: "Other" } },
];
