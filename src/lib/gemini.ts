const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";

export type AspectRatio = "3:4" | "1:1" | "4:3" | "9:16";

/** Generate one image with Gemini. Returns raw bytes and mime type. */
export async function generateImage(prompt: string, aspectRatio: AspectRatio = "3:4") {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio } },
    }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(j?.error?.status === "RESOURCE_EXHAUSTED" ? "quota" : j?.error?.message || "gemini_error");
  const part = j.candidates?.[0]?.content?.parts?.find((p: { inlineData?: unknown }) => p.inlineData);
  if (!part) throw new Error("no_image");
  return { bytes: Buffer.from(part.inlineData.data, "base64"), mime: part.inlineData.mimeType as string };
}

export const ART_STYLES: Record<string, string> = {
  watercolor: "soft watercolor painting, gentle washes, paper texture",
  kantha: "Bangladeshi nakshi kantha embroidery look, running stitches on cotton",
  alpona: "white rice-paste alpona floor art on terracotta, symmetrical folk motifs",
  rickshaw: "bright glossy Bangladeshi rickshaw art painting style",
  gold: "luxurious gold foil line art on deep jewel-tone background",
  minimal: "minimal fine-art photography, lots of negative space, muted tones",
};

export function artPrompt(subject: string, style: string) {
  return `${subject}. Style: ${ART_STYLES[style] ?? ART_STYLES.watercolor}. Decorative background art for a digital invitation card. No text, no letters, no watermark, no realistic human faces. Keep the lower-middle area calm so names can be printed over it.`;
}
