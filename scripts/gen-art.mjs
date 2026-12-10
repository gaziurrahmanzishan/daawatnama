// Generates the hero artwork for each design with Google Gemini.
// Usage: GEMINI_API_KEY=... node scripts/gen-art.mjs [designId...]
import fs from "node:fs/promises";
import sharp from "sharp";

const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing");

const common = "Vertical 3:4 decorative background artwork for a digital invitation card. No text, no letters, no people, no faces. Leave the lower-middle area calm and softly lit so names can be printed over it. High detail, elegant, print quality.";
const PROMPTS = {
  nakshi: "Bangladeshi nakshi kantha embroidery on cream cotton: indigo and red running-stitch lotus flowers, fish, vines and a stitched border, soft natural daylight, flat lay, textile texture.",
  genda: "Gaye holud celebration decor: cascading strings of orange and yellow marigold garlands hanging from the top, green banana leaves, brass bowls of turmeric, warm sunny haze, bokeh.",
  jamdani: "Deep maroon silk jamdani sari weave with intricate gold zari geometric motifs and diamond lattice, luxurious, dramatic soft light, close-up fabric texture, royal mood.",
  shapla: "Watercolor painting of pink water lilies (shapla) and round green lily pads on a calm teal pond at dawn, gentle mist, soft pastel palette, airy and serene.",
  noor: "Midnight blue sky with a thin golden crescent moon and stars above an elegant Mughal arch silhouette with hanging brass lanterns glowing warmly, Islamic geometric patterns, serene and sacred.",
  rongdhonu: "Bangladeshi rickshaw art style illustration: bold bright pink, teal, yellow flowers, peacocks and paisleys framing the edges, glossy enamel paint look, joyful and festive, center left plain cream.",
  kagoj: "Minimal fine-art still life: handmade deckle-edge ivory paper with a single delicate dried sprig of white flowers and soft shadow, muted sage and beige tones, lots of negative space.",
};

async function gen(id) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${PROMPTS[id]} ${common}` }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } },
    }),
  });
  const j = await res.json();
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error(`${id}: ${JSON.stringify(j).slice(0, 400)}`);
  const buf = Buffer.from(part.inlineData.data, "base64");
  await sharp(buf).resize({ width: 900 }).webp({ quality: 80 }).toFile(`public/art/${id}.webp`);
  console.log("ok", id);
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PROMPTS);
await Promise.all(ids.map((id) => gen(id).catch((e) => console.error(e.message))));
